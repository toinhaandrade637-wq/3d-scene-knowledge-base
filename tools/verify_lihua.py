"""Compare a local project checkout to the V77 evidence. Does not execute project code."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "cases/lihua-v77/evidence/checksums.json"


def identical_pairs(hashes):
    pairs = []
    for path, digest in sorted(hashes.items()):
        for suffix in ("-closed.webp", "-open.webp"):
            if path.endswith(suffix):
                base = path[:-len(suffix)] + ".webp"
                if hashes.get(base) == digest:
                    pairs.append((base, path))
    return pairs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    parser.add_argument("--strict", action="store_true", help="Return 2 on identical door stills")
    args = parser.parse_args()
    exp = json.loads(MANIFEST.read_text(encoding="utf-8"))["inputs"]
    actual, missing, changed = {}, [], []
    for name, digest in exp.items():
        path = args.project / name
        if not path.is_file():
            missing.append(name)
            continue
        actual[name] = sha256(path.read_bytes()).hexdigest()
        if actual[name] != digest:
            changed.append(name)
    print(f"V77 byte matches {len(actual)-len(changed)}/{len(exp)}")
    for kind, problems in (("absent", missing), ("changed", changed)):
        for name in problems:
            print(kind, name)
    pairs = identical_pairs(actual)
    for base, variant in pairs:
        print("REVIEW identical door states", base, variant)
    if missing or changed:
        print("Outside the recorded baseline. Review differences before drawing conclusions.")
        return 1
    if pairs and args.strict:
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
