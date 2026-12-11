# الأرشيف الدائم (سلّم التخزين، مرحلة 2): كل نهار ناخذو نسخة من بيانات النهار ونحطوها برّا Supabase، بلاش.
# - عمومي (CC BY 4.0، بياناتنا): predictions + prob_history  -> GitHub Release "archive-YYYY-MM" + Hugging Face tikabro/hadaf-predictions
# - خاص (حقائق من ESPN، ما نعاودوش ننشروها): matches -> Hugging Face dataset خاص tikabro/hadaf-archive-private
# هاد السكريبت ما يدخلش للشبكة (Semgrep): الـ workflow يجيب الصفحات بـ curl لـ raw/، وهنا نبنيو الملفات ونتحققو.
#   python3 scripts/archive.py days FROM TO        -> يطبع الأيام (أقصى 200)
#   python3 scripts/archive.py build DAY [RAW] [OUT] -> raw/{ph,m}-DAY-*.json + raw/pred-DAY.csv -> OUT/{pub,priv}/... + OUT/manifest.jsonl
#   python3 scripts/archive.py verify OUT DIR      -> كل ملف عمومي في DIR (مسطّح) لازم يطابق البصمة تاع manifest
#   python3 scripts/archive.py summary OUT         -> جدول markdown لملخص الـ run
# الملفات gzip بلا وقت (mtime=0): نفس البيانات = نفس البصمة، نقدرو نتحققو من أي نسخة.
import csv, datetime as dt, glob, gzip, hashlib, io, json, os, sys

PH_COLS = ["match_id", "at", "ph", "pd", "pa"]
M_COLS = ["id", "eid", "sport", "slug", "league_name", "kickoff", "state", "home", "away", "home_id", "away_id", "score_h", "score_a"]


def days(a, b):
    d0, d1 = dt.date.fromisoformat(a), dt.date.fromisoformat(b)
    if d1 < d0 or (d1 - d0).days > 200:
        raise SystemExit("range must be 0..200 days")
    return [(d0 + dt.timedelta(n)).isoformat() for n in range((d1 - d0).days + 1)]


def pages(raw, prefix):
    rows = []
    for f in sorted(glob.glob(os.path.join(raw, f"{prefix}-*.json")), key=lambda p: int(p.rsplit("-", 1)[1].split(".")[0])):
        data = json.load(open(f, encoding="utf-8"))
        if not isinstance(data, list):
            raise SystemExit(f"{f}: not a JSON list")
        rows += data
    return rows


def gz(text):
    buf = io.BytesIO()
    with gzip.GzipFile(fileobj=buf, mode="wb", mtime=0, compresslevel=9) as g:
        g.write(text.encode("utf-8"))
    return buf.getvalue()


def to_csv(rows, cols):
    s = io.StringIO()
    w = csv.writer(s, lineterminator="\n")
    w.writerow(cols)
    for r in rows:
        w.writerow(["" if r.get(c) is None else r.get(c) for c in cols])
    return s.getvalue()


def put(out, vis, kind, day, blob, rows, man):
    rel = f"{kind}/{day[:4]}/{day[5:7]}/{day}.csv.gz"
    p = os.path.join(out, vis, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "wb").write(blob)
    man.append({"path": rel, "asset": f"{kind}-{day}.csv.gz", "visibility": "public" if vis == "pub" else "private",
                "rows": rows, "bytes": len(blob), "sha256": hashlib.sha256(blob).hexdigest()})


def build(day, raw="raw", out="out"):
    dt.date.fromisoformat(day)
    man = []
    ph = sorted(pages(raw, f"ph-{day}"), key=lambda r: (str(r.get("match_id")), str(r.get("at"))))
    put(out, "pub", "prob_history", day, gz(to_csv(ph, PH_COLS)), len(ph), man)
    pf = os.path.join(raw, f"pred-{day}.csv")
    if os.path.exists(pf):
        text = open(pf, encoding="utf-8").read()
        if "# error:" in text:  # الـ API قال البيانات ما جاتش: ما نأرشفوش نص يوم
            raise SystemExit(f"{pf}: API reported an error")
        n = sum(1 for ln in text.splitlines() if ln and not ln.startswith("#")) - 1
        put(out, "pub", "predictions", day, gz(text), max(n, 0), man)
    m = sorted(pages(raw, f"m-{day}"), key=lambda r: str(r.get("id")))
    put(out, "priv", "matches", day, gz(to_csv(m, M_COLS)), len(m), man)
    with open(os.path.join(out, "manifest.jsonl"), "a", encoding="utf-8") as f:
        for e in man:
            f.write(json.dumps({"day": day, **e}) + "\n")
    return man


def verify(out, folder):
    bad, ok = [], 0
    for ln in open(os.path.join(out, "manifest.jsonl"), encoding="utf-8"):
        e = json.loads(ln)
        if e["visibility"] != "public":
            continue
        p = os.path.join(folder, e["asset"])
        if not os.path.exists(p) or hashlib.sha256(open(p, "rb").read()).hexdigest() != e["sha256"]:
            bad.append(e["asset"])
        else:
            ok += 1
    print(f"verified {ok}, mismatched {len(bad)}")
    if bad:
        raise SystemExit("mismatch: " + ", ".join(bad))
    return ok


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["days"]:
        print("\n".join(days(a[1], a[2])))
    elif a[:1] == ["build"]:
        for e in build(a[1], *(a[2:4])):
            print(f"{e['visibility']:7} {e['path']} rows={e['rows']} sha256={e['sha256'][:12]}")
    elif a[:1] == ["verify"]:
        verify(a[1], a[2])
    elif a[:1] == ["summary"]:
        print("## Archive\n| day | file | rows | sha256 |\n|---|---|---:|---|")
        for ln in open(os.path.join(a[1], "manifest.jsonl"), encoding="utf-8"):
            e = json.loads(ln)
            print(f"| {e['day']} | {e['visibility']}/{e['path']} | {e['rows']} | {e['sha256'][:12]} |")
    else:
        raise SystemExit(__doc__ or "usage: days|build|verify")
