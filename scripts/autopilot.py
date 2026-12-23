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
# القمع (V14 §2): زيارة ← أول توقع ← رجع ← بارتاجا. أعداد مجمّعة من hadaf_funnel (sql/059)
def funnel_lines(raw, today):
    try: rows = json.loads(raw)
    except Exception: rows = None
    head = ["## Funnel (V14, home page, anonymous daily totals)"]
    if not isinstance(rows, list):  # {"code":"PGRST202",…} = sql/059 مازال ما تطبقش
        return head + ["- not live yet: apply sql/059", ""]
    D = {}
    for r in rows: D.setdefault(r["day"], {})[r["kind"]] = int(r["n"])
    if not D: return head + ["- no visit counted yet", ""]
    monday = today - dt.timedelta(days=today.weekday())
    def week(a): return sum(D.get(str(a + dt.timedelta(days=i)), {}).get("duel_week", 0) for i in range(7))
    head += [f"- **weekly players (north star)**: {week(monday)} this week so far, {week(monday - dt.timedelta(days=7))} last week", "",
             "| day | visits | came back | from duel link | from TikTok | played | picks | shares | reminders set | from reminder | save taps | saved to account |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    ks = ("visit", "visit_back", "visit_ref_duel", "visit_ref_tiktok", "duel_player", "duel_pick", "duel_share", "duel_remind", "visit_ref_cal", "duel_save", "duel_saved")
    for i in range(7, 0, -1):
        d = str(today - dt.timedelta(days=i)); v = D.get(d, {})
        head.append(f"| {d} | " + " | ".join(str(v.get(k, 0)) for k in ks) + " |")
    v, p, b = (sum(D.get(str(today - dt.timedelta(days=i)), {}).get(k, 0) for i in range(1, 8)) for k in ("visit", "duel_player", "visit_back"))
    if v: head += ["", f"- played / visits, last 7 days: {p}/{v} = {p / v:.1%}", f"- came back / visits, last 7 days: {b}/{v} = {b / v:.1%}"]
    return head + [""]
# حارس الـ cron (V15 P0-2): خدمات pg_cron اللي طاحت ولا فاتت 5 ثواني في 24 ساعة (sql/062، مفتاح الخادم برك)
def cron_lines(raw, size_raw=""):
    try: rows = json.loads(raw)
    except Exception: rows = None
    head = ["## Background jobs (pg_cron, last 24 h)"]
    if isinstance(rows, dict) and rows.get("skip"):
        return head + [f"- not checked: {rows['skip']}", ""]
    if isinstance(rows, dict) and rows.get("code") == "PGRST202":  # sql/062 مازال ما تطبقش
        return head + ["- not live yet: apply sql/062", ""]
    if not isinstance(rows, list):  # 401، 500، JSON مكسور… نقولو الكود برك، ماشي الرسالة كاملة
        code = rows.get("code") or str(rows.get("message", ""))[:60] if isinstance(rows, dict) else "unreadable reply"
        return head + [f"- check failed: {code}", ""]
    n = lambda r, k: int(r.get(k) or 0)
    act = [r for r in rows if r.get("active")]
    runs, bad, slow = (sum(n(r, k) for r in act) for k in ("runs", "failed", "slow"))
    busy = sum(n(r, "total_s") for r in act)
    head.append(f"- {len(act)} active jobs, {runs} runs, **{bad} failed, {slow} slower than 5 s** (V15 goal: 0 and 0)" + (f", {busy} s of database time" if busy else ""))
    idle = [r["jobname"] for r in act if n(r, "runs") == 0 and r.get("schedule", "").count("*") >= 3]
    if idle: head.append("- daily or more frequent jobs that did not run at all: " + ", ".join(idle))
    try:
        z = json.loads(size_raw) if size_raw else None
        if isinstance(z, dict) and z.get("bytes"):
            mb = lambda b: f"{int(b) / 1048576:.0f} MB"
            head.append(f"- run history: about {int(z.get('rows') or 0):,} rows, {mb(z['bytes'])}" + (f" of a {mb(z['db_bytes'])} database" if z.get("db_bytes") else ""))
    except Exception:
        pass
    show = [r for r in act if n(r, "failed") or n(r, "slow")]
    top = [r for r in act if r not in show][:max(0, 5 - len(show))]
    if show or top:
        head += ["", "| job | schedule | runs | failed | > 5 s | avg ms | max ms | total s | last error |", "|---|---|---:|---:|---:|---:|---:|---:|---|"]
        for r in show + top:
            err = (r.get("last_error") or "").replace("|", "/").replace("\n", " ").strip()
            head.append(f"| {'⚠️ ' if r in show else ''}{r['jobname']} | `{r.get('schedule', '')}` | {n(r, 'runs')} | {n(r, 'failed')} | {n(r, 'slow')} | {n(r, 'avg_ms')} | {n(r, 'max_ms')} | {n(r, 'total_s')} | {err} |")
    return head + [""]
# نماذج الخفا (V19 Loop A، sql/065): pi-ratings يتختم قبل الماتش ويتقاس قدّام المنشور على نفس الماتشات
def shadow_lines(raw):
    try: rows = json.loads(raw) if raw else None
    except Exception: rows = None
    head = ["## Shadow models (sealed before kick-off, not published, last 30 days)"]
    if not isinstance(rows, list):
        return head + ["- not live yet: apply sql/065", ""]
    if not rows: return head + ["- no settled shadow prediction yet", ""]
    head += ["| model | n | Brier shadow | Brier published | hit shadow | hit published | gate (n ≥ 500 and Brier lower) |", "|---|---:|---:|---:|---:|---:|---|"]
    for r in rows:
        n, bs, bl = int(r.get("n") or 0), float(r.get("brier_shadow") or 0), float(r.get("brier_live") or 0)
        gate = "PASS → open a promotion PR" if n >= 500 and bs < bl - 0.003 else ("waiting for data" if n < 500 else "not better")
        head.append(f"| {r.get('model')} | {n} | {bs:.4f} | {bl:.4f} | {float(r.get('hit_shadow') or 0):.1%} | {float(r.get('hit_live') or 0):.1%} | {gate} |")
    return head + [""]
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
out += funnel_lines(read("funnel.json"), today)
out += cron_lines(read("cron.json"), read("cron_size.json"))
out += shadow_lines(read("shadow.json"))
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
