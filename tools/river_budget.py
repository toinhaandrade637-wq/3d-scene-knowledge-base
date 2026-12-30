"""离线河水模拟量级试算。输入同一水位下的水体积，扣掉空气和固体。

python3 tools/river_budget.py 20 .04 --fine 2.5 .02 --gpu-gb 8

参考 https://github.com/jackspiluttini/film-river/tree/3a746470bf3ce5f3f45e2d4328446d57115f8795
README.md、.claude/skills/film-river/references/settings.md 和 scripts/river.py。
20 m³、格宽 0.04 m 由公式得到 250 万粒，设置表示例写约 270 万。
这里不据表反调系数，也不估计求解器分配上限、拼接、渲染或网页帧率。
"""
import argparse
import math


def particles_million(volume, cell):
    """按每个充水格 8 粒估算，体积 m³、格宽 m，返回百万粒。"""
    if not all(math.isfinite(x) and x > 0 for x in (volume, cell)):
        raise ValueError("体积和格宽须为有限正数")
    try:
        count = 8 * volume / cell**3 / 1e6
    except (ZeroDivisionError, OverflowError) as exc:
        raise ValueError("请检查体积和格宽的单位") from exc
    if not math.isfinite(count) or count < 1e-6:
        raise ValueError("结果溢出或不足一粒，请检查单位")
    return count


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("volume", type=float, help="全河水体积，m³，含局部区域")
    parser.add_argument("cell", type=float, help="全河格宽，m")
    parser.add_argument("--fine", nargs=2, type=float, metavar=("M3", "M"),
                        help="局部盒内水体积与更细的格宽")
    parser.add_argument("--gpu-gb", type=float, help="可用显存 GB，含预留的 2 GB")
    args = parser.parse_args(argv)
    if args.gpu_gb is not None and not (0 < args.gpu_gb < math.inf):
        parser.error("可用显存须为有限正数")
    try:
        stages = {"全河": particles_million(args.volume, args.cell)}
        if args.fine:
            stages["局部盒"] = particles_million(*args.fine)
            if args.fine[0] > args.volume or args.fine[1] >= args.cell:
                parser.error("局部水量不能超过全河，局部格宽须更小")
    except ValueError as exc:
        parser.error(str(exc))

    print("离线试算（未测硬件） · 每百万粒约 0.2 GB")
    for name, value in stages.items():
        print(f"{name}约 {value:.6g} 百万粒，约 {value * .2:.5g} GB")
    peak = max(stages.values()) * .2
    print(f"串行模拟按较大阶段估约 {peak:.5g} GB，另留 2 GB，共约 {peak + 2:.5g} GB")
    if args.gpu_gb is not None:
        margin = args.gpu_gb - 2 - peak
        if math.isclose(margin, 0, abs_tol=1e-10):
            print("预留后已到估算边界，请先减小范围或增大格宽")
        elif margin < 0:
            print(f"预留后估算超出 {-margin:.5g} GB，请减小范围或增大格宽")
        else:
            print(f"预留后账面余量约 {margin:.5g} GB，先小段实测")
    print("粗估可能偏低。上游局部盒约 5000 万粒按公式约 10 GB，作者列出 15.5 GB。")


if __name__ == "__main__":
    main()
