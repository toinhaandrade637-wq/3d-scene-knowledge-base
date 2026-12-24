"""Re-render the HTML's own fragment shader on Linux with Mesa EGL / GLES 3.

Produces uncompressed PPMs, checks both sides of the two single-variable
comparisons against independent renders, and never overwrites the book plates.
"""
import argparse
from ctypes import (CDLL, POINTER, byref, c_char_p as Str, c_float as F,
                    c_int as I, c_uint as U, c_void_p as P, create_string_buffer)
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "lab/render-lab.html"
BASE = dict(split=0., yaw=.44, tilt=.26, power=1., rough=.26, sun=-.88, ao=1.,
            detail=1., zoom=1., mode=0., fine=1., edge=1., reference=0.)
PLATES = {"base": dict(split=1.), "finish": {}, "satin": dict(rough=.62),
          "contact-off": dict(ao=0.),
          "close": dict(yaw=-.35, tilt=.13, rough=.23, sun=-1.03, zoom=1.63)}
VERTEX = """#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}"""


def bind(lib, name, result, *types):
    fn = getattr(lib, name)
    fn.argtypes = types
    fn.restype = result
    return fn


def context(w, h):
    os.environ.setdefault("EGL_PLATFORM", "surfaceless")
    egl = CDLL("libEGL.so.1")
    display = bind(egl, "eglGetDisplay", P, P)(None)
    def check(result):
        if not result:
            error = bind(egl, "eglGetError", U)()
            raise RuntimeError(f"EGL error {error:#x}")
        return result
    check(bind(egl, "eglInitialize", U, P, P, P)(display, None, None))
    check(bind(egl, "eglBindAPI", U, U)(0x30A0))  # GLES
    cfg, count = P(), I()
    attrs = (I*11)(0x3033, 1, 0x3040, 64, 0x3024, 8, 0x3023, 8, 0x3022, 8, 0x3038)
    choose = bind(egl, "eglChooseConfig", U, P, P, P, I, P)
    check(choose(display, attrs, byref(cfg), 1, byref(count)) and count.value)
    size = (I*5)(0x3057, w, 0x3056, h, 0x3038)
    surf = check(bind(egl, "eglCreatePbufferSurface", P, P, P, P)(display, cfg, size))
    ctx = check(bind(egl, "eglCreateContext", P, P, P, P, P)(
        display, cfg, None, (I*3)(0x3098, 3, 0x3038)))
    current = bind(egl, "eglMakeCurrent", U, P, P, P, P)
    check(current(display, surf, surf, ctx))
    def close():
        current(display, None, None, None)
        bind(egl, "eglDestroyContext", U, P, P)(display, ctx)
        bind(egl, "eglDestroySurface", U, P, P)(display, surf)
        bind(egl, "eglTerminate", U, P)(display)
    return close


def program(gl, source):
    def verify(kind, obj, param):
        ok = I()
        bind(gl, "glGet"+kind+"iv", None, U, U, P)(obj, param, byref(ok))
        if not ok.value:
            info = create_string_buffer(8192)
            bind(gl, "glGet"+kind+"InfoLog", None, U, I, P, P)(obj, len(info), None, info)
            raise RuntimeError(info.value.decode(errors="replace"))
    prog = bind(gl, "glCreateProgram", U)()
    for kind, src in ((0x8B31, VERTEX), (0x8B30, source)):
        shader = bind(gl, "glCreateShader", U, U)(kind)
        code = Str(src.encode())
        bind(gl, "glShaderSource", None, U, I, POINTER(Str), P)(shader, 1, byref(code), None)
        bind(gl, "glCompileShader", None, U)(shader)
        verify("Shader", shader, 0x8B81)
        bind(gl, "glAttachShader", None, U, U)(prog, shader)
        bind(gl, "glDeleteShader", None, U)(shader)
    bind(gl, "glLinkProgram", None, U)(prog)
    verify("Program", prog, 0x8B82)
    bind(gl, "glUseProgram", None, U)(prog)
    return prog


def frame(gl, prog, w, h, parameters):
    bind(gl, "glViewport", None, I, I, I, I)(0, 0, w, h)
    location = bind(gl, "glGetUniformLocation", I, U, Str)
    bind(gl, "glUniform2f", None, I, F, F)(location(prog, b"res"), w, h)
    set_float = bind(gl, "glUniform1f", None, I, F)
    for name, val in parameters.items():
        loc = location(prog, name.encode())
        if loc < 0:
            raise RuntimeError("Missing uniform "+name)
        set_float(loc, val)
    bind(gl, "glDrawArrays", None, U, I, I)(4, 0, 3)
    buf = create_string_buffer(w*h*4)
    bind(gl, "glReadPixels", None, I, I, I, I, U, U, P)(0, 0, w, h, 0x1908, 0x1401, buf)
    err = bind(gl, "glGetError", U)()
    if err:
        raise RuntimeError(f"GL error {err:#x}")
    data = buf.raw
    rgb = bytearray(w*h*3)
    for c in range(3):
        rgb[c::3] = data[c::4]
    return b"".join(rgb[y*w*3:(y+1)*w*3] for y in reversed(range(h)))


def render(out, w, h):
    html = HTML.read_text(encoding="utf-8")
    src = re.search(r'<script id="scene"[^>]*>(.*?)</script>', html, re.S)[1]
    gl = CDLL("libGLESv2.so.2")
    st = bind(gl, "glGetString", Str, U)
    meta = {"renderer": st(0x1F01).decode(), "version": st(0x1F02).decode(),
            "resolution": [w,h], "fragment_sha256": sha256(src.encode()).hexdigest(),
            "images": {}, "comparisons": {}}
    print(meta["renderer"], meta["version"], w, h, flush=True)
    prog = program(gl, src)
    pixels = {}
    head = f"P6\n{w} {h}\n255\n".encode()
    for name, changes in PLATES.items():
        params = BASE | changes
        pixels[name] = frame(gl, prog, w, h, params)
        data = head + pixels[name]
        (out / (name + ".ppm")).write_bytes(data)
        meta["images"][name] = {"uniforms": params, "ppm_sha256": sha256(data).hexdigest()}
        print(name, meta["images"][name]["ppm_sha256"], flush=True)
    if len(set(pixels.values())) != len(PLATES):
        raise RuntimeError("Unexpected duplicate frames")
    for target in ("satin", "contact-off"):
        mixed = frame(gl, prog, w, h, BASE | PLATES[target] | {"split": .5, "reference": 1.})
        pixels_left = pixels["finish"]
        pixels_right = pixels[target]
        half = w*3//2
        expected = b"".join(pixels_left[i:i+half]+pixels_right[i+half:i+2*half]
                            for i in range(0,len(mixed),2*half))
        diff = sum(a != b for a, b in zip(expected, mixed))
        meta["comparisons"][target] = {"different_channels": diff, "total_channels": len(mixed)}
        print("split against independent frames", target, diff, "different RGB channels", flush=True)
    (out / "render.json").write_text(json.dumps(meta,indent=2)+"\n", encoding="utf-8")
    if any(t["different_channels"] for t in meta["comparisons"].values()):
        raise RuntimeError("Review the per-channel differences on this driver")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width", type=int, default=1440, help="multiple of 6, from 120 to 2160")
    parser.add_argument("--output", type=Path, default=ROOT / ".build/render")
    args = parser.parse_args()
    if not 120 <= args.width <= 2160 or args.width % 6:
        parser.error("invalid width")
    args.output.mkdir(parents=True, exist_ok=True)
    w, h = args.width, args.width*2//3
    done = context(w, h)
    try:
        render(args.output, w, h)
    finally:
        done()


if __name__ == "__main__":
    try:
        main()
    except (OSError, RuntimeError) as exc:
        sys.exit(str(exc))
