"""3D scene knowledge base. Offline, Python 3.10+ standard library only."""
import argparse
from collections import Counter
import csv
from datetime import date, datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "archive/drive-2026-12-24"
METHODS = ROOT / "records/methods.json"
INDEX = ROOT / "records/README.md"
# Each collection owns its index. Search, review and ID validation span collections.
COLLECTIONS = (
    (METHODS, INDEX, "方法台账"),
    (ROOT / "records/water-methods.json", ROOT / "records/water-index.md", "水体方法台账"),
)
EVIDENCE = ROOT / "cases/lihua-v77/evidence"
STATES = ("采用", "试验", "待复核", "已替换")
LEVELS = {"项目实测", "复盘", "工程建议", "公开线索"}
TODAY = datetime.now(timezone(timedelta(hours=8))).date()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def require(condition, why):
    if not condition:
        raise ValueError(str(why))


def rows(prefix):
    with next(ARCHIVE.glob(prefix + "*.csv")).open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def checked_path(path):
    path = path.resolve()
    require(path.is_relative_to(ROOT) and path.is_file(), f"文件无效 {path}")
    return path


def validate(items):
    require(isinstance(items, list) and len(items) > 0, "缺少方法")
    fields = "id topic name status evidence scope test trigger source reviewed".split()
    for m in items:
        for k in fields:
            require(isinstance(m.get(k), str) and m[k].strip(), f"{m.get('id')} 缺少 {k}")
            require("|" not in m[k] and "\n" not in m[k], f"{m['id']} 字段不能跨行或表格")
        require(re.fullmatch("[A-Z]+[0-9]+", m["id"]), "无效编号")
        require(m["status"] in STATES and m["evidence"] in LEVELS, m["id"]+" 状态或证据未知")
        require(m["status"] != "采用" or m["evidence"] != "公开线索", m["id"]+" 仅有公开线索")
        checked_path(ROOT / m["source"])
        reviewed = date.fromisoformat(m["reviewed"])
        if m["status"] != "已替换":
            require(date.fromisoformat(m.get("review_on") or "") > reviewed, m["id"]+" 复核日期")
            require(not m.get("replacement"), m["id"]+" 非历史项带替代项")
    by_id = {m["id"]: m for m in items}
    require(len(by_id) == len(items), "编号重复")
    for m in items:
        seen = set()
        while m["status"] == "已替换":
            require(m["id"] not in seen, "替代链循环")
            seen.add(m["id"])
            require(m.get("replacement") in by_id, m["id"]+" 缺少替代项")
            m = by_id[m["replacement"]]
    return items


def status(m, day):
    if m["status"] in ("待复核", "已替换"):
        return m["status"]
    return "到期待查" if date.fromisoformat(m["review_on"]) <= day else m["status"]


def render(items, source=METHODS, title="方法台账"):
    lines = [
        f"# {title}", "",
        f"[首页](../README.md) · [研究队列](backlog.md) · [取舍原则](../docs/evolution.md) · [编辑源]({source.name})", "",
        "表内状态为最近一次评审结论。日期和触发条件取较早者。查今天仍在适用期的建议可用 `python3 tools/kb.py find --current`，复核清单用 `python3 tools/kb.py review`。", "",
        "采用表示在相应条件下优先尝试。证据类型另列，工程建议仍需在本项目验证。过期、待复核或已替换的方法不会进入命令行当前推荐。", ""
    ]
    for state in STATES:
        group = [m for m in items if m["status"] == state]
        if not group and source != METHODS:
            continue
        lines += [f"## {state} · {len(group)}", "",
                  "| 编号与依据 | 方法与适用范围 | 怎么检验 | 上次评审 → 复核或替代 |",
                  "|---|---|---|---|"]
        for m in group:
            target = m.get("replacement") or m["review_on"]
            lines.append(f"| [{m['id']} · {m['topic']}](../{m['source']})<br>{m['evidence']} "
                         f"| **{m['name']}**<br>{m['scope']} | {m['test']} "
                         f"| {m['reviewed']} → {target}<br>{m['trigger']} |")
        lines.append("")
    return "\n".join(lines)


def check_archive():
    manifest = read_json(ROOT / "archive/manifest.json")
    files = manifest["files"]
    require(len(files) == 5 and {p.name for p in ARCHIVE.iterdir()} == {f["name"] for f in files},
            "归档文件集与首批资料不符")
    for f in files:
        path = ARCHIVE / f["name"]
        require(path.stat().st_size == f["bytes"] and digest(path) == f["sha256"], path.name)
    cases, sources = rows("案例"), rows("源文件")
    require(len(cases) == len({r["案例ID"] for r in cases}) == 169, "案例计数或编号冲突")
    require(len(sources) == len({(r["仓库"], r["固定提交"], r["源文件路径"]) for r in sources}) == 280,
            "来源计数或路径冲突")
    for r in sources:
        for k, n in (("固定提交", 40), ("Git blob SHA1", 40), ("SHA256", 64)):
            require(re.fullmatch("[a-f0-9]{%d}" % n, r[k]), r["源文件路径"])
    print("归档一致 · 5 份源文件 · 169 个候选 · 280 条核验记录")


def check_links():
    n = 0
    for path in ROOT.rglob("*.md"):
        if ARCHIVE in path.parents or ".build" in path.parts:
            continue
        body = path.read_text(encoding="utf-8")
        require(body.count("```") % 2 == 0, f"代码块未闭合 {path}")
        for href in re.findall(r"\[[^]\n]*\]\(([^)\n]+)\)", body):
            dest = unquote(href.split("#", 1)[0])
            if not dest or dest.startswith(("https://", "http://")):
                continue
            checked_path(path.parent / dest)
            n += 1
    return n


def check_logs():
    report = read_json(EVIDENCE / "checksums.json")
    for file, sha in report["logs"].items():
        require(digest(checked_path(EVIDENCE / file)) == sha, "日志变化 "+file)
    require(len(report["inputs"]) == 166, "V77 输入数变化")
    audit = (EVIDENCE / "audit.log").read_text(encoding="utf-8")
    require("109 routes 718 passed 0 flagged 222184 samples" in audit, "V77 基线变化")
    print(f"V77 · {len(report['logs'])} 份日志摘要一致，场景本体另验")


def search(items, args):
    def match(s):
        return all(t.casefold() in s.casefold() for t in args.terms)
    n = 0
    for m in items:
        st = status(m, args.on)
        if args.current and st != "采用":
            continue
        if match(" ".join(str(v) for v in m.values()) + st):
            print(f"{m['id']} [{st} / {m['evidence']}] {m['name']} · {m['source']}")
            print(" ", m["scope"], "→", m["test"], "·", m.get("replacement") or m["review_on"])
            n += 1
    if args.all and not args.current:
        for label, prefix, key, dest in (("线索","案例","中文标题","原始帖子"),
                                         ("来源","源文件","源文件路径","原始公开链接")):
            for r in rows(prefix):
                if match(" ".join(r.values())):
                    print(f"[{label}] {r.get('案例ID','')} {r[key]} · {r[dest]}")
                    n += 1
    print(f"共 {n} 条")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    sub = cli.add_subparsers(dest="action", required=True)
    sub.add_parser("check", help="核对原件、日志、索引、替代关系和仓库内文档路径")
    sub.add_parser("build", help="从方法台账生成阅读索引")
    find = sub.add_parser("find", help="检索台账，可选扩展至原始索引")
    find.add_argument("terms", nargs="*")
    mode = find.add_mutually_exclusive_group()
    mode.add_argument("--current", action="store_true", help="只看未到期的采用项")
    mode.add_argument("--all", action="store_true", help="同时查首批案例与来源")
    review = sub.add_parser("review", help="查看待复核与到期项")
    for parser in (find, review):
        parser.add_argument("--on", type=date.fromisoformat, default=TODAY, metavar="YYYY-MM-DD")
    args = cli.parse_args()
    collections = [(src, index, title, read_json(src)) for src, index, title in COLLECTIONS]
    for src, _, _, entries in collections:
        require(isinstance(entries, list) and entries, "缺少方法 " + src.name)
    items = validate([entry for _, _, _, entries in collections for entry in entries])
    if args.action == "build":
        for src, index, title, entries in collections:
            index.write_text(render(entries, src, title), encoding="utf-8", newline="\n")
    elif args.action == "find":
        search(items, args)
    elif args.action == "review":
        pending = [m for m in items if status(m,args.on) in ("待复核","到期待查")]
        for m in sorted(pending, key=lambda x: x["review_on"]):
            print(m["review_on"], m["id"], status(m,args.on), m["name"], "·", m["trigger"])
        print(args.on, "待处理", len(pending))
    else:
        check_archive()
        check_logs()
        for src, index, title, entries in collections:
            require(index.read_text(encoding="utf-8") == render(entries, src, title),
                    "请先运行 build 重建索引 " + index.name)
        print("方法", len(items), dict(Counter(m["status"] for m in items)))
        print("本地文档链接", check_links(), "处路径存在。未联网验证外部链接。")


if __name__ == "__main__":
    try:
        main()
    except (OSError, KeyError, TypeError, ValueError, StopIteration) as exc:
        sys.exit(f"检查失败 {exc}")
