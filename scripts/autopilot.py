# تقرير الليل (autopilot): يقرا حالة الموقع والنتايج تاع 7 أيام، يحسب أرقام صحيحة بنفسو،
# ومن بعد يطلب من GitHub Models (مجاني بـ GITHUB_TOKEN) يلقى الشواذ ويقترح 3 أفكار. يكتب report.md برك.
# الأرقام تتحسب هنا (ماشي من الموديل) باش ما يخترعش. ما يبدّل والو في الموقع.
import csv, io, json, os, statistics, datetime as dt
# الشبكة كاملة في الـ workflow بـ curl (health.json و p.csv و ai.json). هذا السكريبت يقرا ملفات محلية برك.
# python3 scripts/autopilot.py facts  -> facts.md + prompt.json
# python3 scripts/autopilot.py final  -> report.md (facts + ai.json)
import sys
MODE = sys.argv[1] if len(sys.argv) > 1 else "facts"
def read(name):
    try: return open(name, encoding="utf-8", errors="replace").read()
    except OSError: return ""
today = dt.datetime.now(dt.timezone(dt.timedelta(hours=1))).date()
frm, to = today - dt.timedelta(days=7), today - dt.timedelta(days=1)
out = [f"# Autopilot report {today}", ""]
try:
    health = json.loads(read("health.json"))
except Exception as e:
    health = {"error": f"health.json unreadable ({e})"}
issues = health.get("issues") if isinstance(health, dict) else None
herr = health.get("error") if isinstance(health, dict) else None
out += ["## Health", f"- health endpoint failed: {herr}" if herr else f"- issues: {issues if issues else 'none'}", ""]
rows = []
# الـ CSV يبدا بسطر "# license: …" (وممكن "# error: …"): قبل كان DictReader ياخذو header والتقرير يقول "matches: 0" كل ليلة
rows = list(csv.DictReader(io.StringIO("".join(l for l in io.StringIO(read("p.csv")) if not l.startswith("#")))))
if not rows:
    out.append("- open-data CSV empty or not fetched")
def f(x):
    try: return float(x)
    except: return None
done = [r for r in rows if r.get("outcome") and r.get("hit") in ("true", "false", "1", "0")]
def stats(rs):
    n = len(rs); h = sum(r["hit"] in ("true", "1") for r in rs)
    b = [f(r.get("brier")) for r in rs if f(r.get("brier")) is not None]
    return n, (h / n if n else 0), (statistics.mean(b) if b else None)
n, hr, br = stats(done)
out += ["## Last 7 days (sealed, settled)", f"- matches: {n}, hit rate: {hr:.1%}" + (f", Brier: {br:.4f}" if br is not None else ""), ""]
by = {}
for r in done:
    by.setdefault(r.get("league") or "?", []).append(r)
lg = sorted(((k, *stats(v)) for k, v in by.items() if len(v) >= 15), key=lambda x: x[2])
if lg:
    out += ["| league | n | hit | Brier |", "|---|---:|---:|---:|"]
    out += [f"| {k} | {a} | {b:.0%} | {c:.3f} |" if c is not None else f"| {k} | {a} | {b:.0%} | – |" for k, a, b, c in (lg if len(lg) <= 10 else lg[:6] + lg[-4:])]
    out.append("")
vs = [r for r in done if f(r.get("mkt_home")) is not None]
if vs:
    def mb(r):
        o = r["outcome"]; ps = [f(r.get(k)) or 0 for k in ("mkt_home", "mkt_draw", "mkt_away")]
        return sum((p - (o == s)) ** 2 for p, s in zip(ps, ("home", "draw", "away")))
    mbr = statistics.mean(mb(r) for r in vs); ab = [f(r.get("brier")) for r in vs if f(r.get("brier")) is not None]
    out += [f"- vs bookmakers on {len(vs)} matches: AI Brier {statistics.mean(ab):.4f} vs market {mbr:.4f} (lower is better)" if ab else "", ""]
try:
    W = json.loads(read("wishes.json"))
    if isinstance(W, list) and W:
        out += ["## Visitor wishes (30 days)"] + [f"- {w['topic']}: {w['n']}" for w in W[:8]] + [""]
except Exception:
    pass
facts = "\n".join(out)
# الموديل المجاني: شواذ + أفكار، بالقواعد تاع hadaf-core
rules = open(".claude/skills/hadaf-core/SKILL.md").read()[:3500]
ideas = open("docs/MASTER_PROMPT_V6.md").read()[-3500:]
prompt = f"""You are HADAF's nightly analyst. Rules you must respect:\n{rules}\n\nCurrent idea bank and queue (tail):\n{ideas}\n\nFacts computed tonight (trust these numbers, do not invent others):\n{facts}\n
Write in English, markdown, max 250 words:
1. "Anomalies": up to 3 concrete things in the facts that look wrong or worth checking (name the league/number).
2. "Ideas": exactly 3 NEW feature ideas not already in the idea bank, each zero-cost, legal (no betting), provable with a number, one line each with a score /15 (impact, free, provable, legal, effort).
3. "Tonight's pick": which single queued item or idea Claude should build next and why (one sentence)."""
if MODE == "facts":
    open("facts.md", "w").write(facts)
    json.dump({"model": os.environ.get("MODEL", "openai/gpt-4o-mini"), "temperature": 0.4, "max_tokens": 900,
               "messages": [{"role": "user", "content": prompt}]}, open("prompt.json", "w"))
    print(facts)
else:
    try:
        ai = json.loads(read("ai.json"))["choices"][0]["message"]["content"]
    except Exception:
        ai = "_GitHub Models call failed or was rate-limited; the numbers above are still valid._"
    open("report.md", "w").write(read("facts.md") + "\n## AI analyst (GitHub Models, free tier)\n" + ai + "\n\n_Numbers above are computed from the public open data; the analyst section is suggestions only. Next build: see `hadaf-autopilot`._\n")
    print(read("report.md"))
