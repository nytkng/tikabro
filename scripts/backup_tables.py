# نسخة احتياطية كاملة لكل جداول public (خاصة، أسبوعية). هذا الملف ما يتصل بحتى موقع: curl في backup.yml هو اللي يجيب.
#   python3 scripts/backup_tables.py plan openapi.json      -> سطر لكل جدول: "table<TAB>order"  (الترتيب بالمفتاح الأساسي باش الصفحات ما يتخلطوش)
#   python3 scripts/backup_tables.py pack raw out DATE      -> out/DATE/<table>.json.gz + manifest.json (sha256 + عدد الأسطر)
#   python3 scripts/backup_tables.py verify out check DATE  -> يقارن البصمات
import gzip, hashlib, json, os, re, sys

NAME = re.compile(r"^[a-z_][a-z0-9_]{0,62}$")


def plan(spec_path):
    spec = json.load(open(spec_path, encoding="utf-8"))
    paths = spec.get("paths", {})
    for name, d in sorted(spec.get("definitions", {}).items()):
        # جداول وviews برك (ماشي rpc)، وأسماء نظيفة
        if not NAME.match(name) or f"/{name}" not in paths:
            continue
        props = d.get("properties", {})
        pk = [c for c, p in props.items() if "<pk/>" in (p.get("description") or "")]
        cols = pk or list(props)[:3]
        order = ",".join(f"{c}.asc" for c in cols if NAME.match(c))
        print(f"{name}\t{order}")


def pack(raw, out, date):
    dst = os.path.join(out, date)
    os.makedirs(dst, exist_ok=True)
    man = {"date": date, "tables": []}
    tables = sorted({f.rsplit("-", 1)[0] for f in os.listdir(raw) if f.endswith(".json")})
    for t in tables:
        parts = sorted((f for f in os.listdir(raw) if f.startswith(t + "-") and f.endswith(".json") and f[len(t) + 1:-5].isdigit()),
                       key=lambda f: int(f[len(t) + 1:-5]))
        rows = []
        for f in parts:
            rows.extend(json.load(open(os.path.join(raw, f), encoding="utf-8")))
        body = json.dumps(rows, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode()
        path = f"{t}.json.gz"
        with open(os.path.join(dst, path), "wb") as fh:
            fh.write(gzip.compress(body, compresslevel=9, mtime=0))  # mtime=0: نفس البيانات = نفس الملف
        man["tables"].append({"table": t, "rows": len(rows), "path": path,
                              "sha256": hashlib.sha256(open(os.path.join(dst, path), "rb").read()).hexdigest()})
    man["skipped"] = sorted(f[:-5] for f in os.listdir(raw) if f.endswith(".skip"))
    total = sum(x["rows"] for x in man["tables"])
    json.dump(man, open(os.path.join(dst, "manifest.json"), "w", encoding="utf-8"), indent=1)
    print(f"| tables | rows | skipped (locked even for the service key) |\n|---:|---:|---|\n| {len(man['tables'])} | {total} | {', '.join(man['skipped']) or '-'} |")


def verify(out, check, date):
    man = json.load(open(os.path.join(out, date, "manifest.json"), encoding="utf-8"))
    bad = [e["path"] for e in man["tables"]
           if hashlib.sha256(open(os.path.join(check, e["path"]), "rb").read()).hexdigest() != e["sha256"]]
    print(f"verified {len(man['tables']) - len(bad)}/{len(man['tables'])}")
    if bad:
        raise SystemExit("mismatch: " + ", ".join(bad))


if __name__ == "__main__":
    cmd, *a = sys.argv[1:]
    {"plan": plan, "pack": pack, "verify": verify}[cmd](*a)
