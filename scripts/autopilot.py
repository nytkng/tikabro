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
# أخطاء الموقع (cpu-watch، فكرة 045): cpu.txt = سطر «RUN <conclusion>» لكل run في 24 ساعة + سطور «HADAF-5XX {json}» من اللوقز
def cpu_lines(raw):
    head = ["## Site errors (cpu-watch, last 24 h)"]
    runs = [l.split()[1] if len(l.split()) > 1 else "?" for l in raw.splitlines() if l.startswith("RUN ")]
    if not runs: return head + ["- no cpu-watch run read (actions: read missing, or no run in 24 h)", ""]
    ev = []
    for l in raw.splitlines():
        i = l.find("HADAF-5XX ")
        if i < 0: continue
        try: ev.append(json.loads(l[i + 10:]))
        except Exception: pass
    blip = [e for e in ev if e.get("verdict") == "BLIP"]; down = [e for e in ev if e.get("verdict") == "DOWN"]
    red = sum(r == "failure" for r in runs)  # run أحمر بلا سطر DOWN = الحارس القديم (قبل 045) ولا طاح هو بروحو
    head.append(f"- {len(runs)} runs · **{len(blip)} blips** (back within 90 s) · **{len(down)} outages** (still failing after 90 s)")
    for e in down + blip:
        head.append(f"- {'⚠️ DOWN' if e in down else 'BLIP'} `{e.get('path', '?')}`: {e.get('codes')} then {e.get('retry')}, slowest bad {e.get('s', 0)} s" + (f", server {e['server']}" if e.get("server") else "") + (f", says «{e['why']}»" if e.get("why") else ""))
    if red > len(down): head.append(f"- {red - len(down)} red run(s) without a DOWN line (older watcher, or the watcher itself failed): read the run log")
    return head + [""]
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
# المحلّل الاحتياطي (V15 P0-4): كي GitHub Models ما يجاوبش، نكتبو القسم من نفس الأرقام بقالب ثابت، بلا LLM
def ai_reply(raw):
    """(نص الجواب، السبب). السبب = شكل الجواب برك (كود، finish_reason)، ماشي محتواه."""
    try: j = json.loads(raw) if raw.strip() else None
    except Exception: return None, "reply is not JSON"
    if j is None: return None, "no reply"
    if not isinstance(j, dict): return None, "unexpected reply"
    if j.get("error"):
        e = j["error"]; c = (e.get("code") or e.get("type") or "error") if isinstance(e, dict) else "error"
        return None, f"error {str(c)[:40]}"
    ch = j.get("choices")
    if not isinstance(ch, list) or not ch: return None, "no choices in reply"
    m = ch[0].get("message") if isinstance(ch[0], dict) else None
    txt = m.get("content") if isinstance(m, dict) else None
    if not isinstance(txt, str) or not txt.strip():
        return None, f"empty answer (finish_reason {str(ch[0].get('finish_reason'))[:30]})" if isinstance(ch[0], dict) else "empty answer"
    return txt.strip(), "ok"
def next_v15(text):
    """أوّل بند مازال مفتوح في §2 تاع V15 (بلا ✅)، مع مستواه P0/P1…"""
    import re
    sec = text.split("## 2.", 1)[-1].split("\n## 3.", 1)[0] if "## 2." in text else ""
    lvl = ""
    for line in sec.splitlines():
        h = re.match(r"^###\s+(P\d)", line)
        if h: lvl = h.group(1); continue
        it = re.match(r"^(\d+)\.\s+(.*)", line)
        if not it or "✅" in it.group(2): continue
        b = re.search(r"\*\*(.+?)\*\*", it.group(2))
        name = (b.group(1) if b else it.group(2)[:90]).strip().rstrip(".:")
        return f"{lvl} item {it.group(1)}: {name}" + (" (in progress)" if "🟡" in it.group(2) else "")
    return None
def analyst_template(F, v15_text, reason):
    """نفس الأقسام تاع الموديل (Anomalies / Ideas / Tonight's pick) من أرقام F برك."""
    an = []
    if F.get("health_error"): an.append(f"health endpoint failed: {F['health_error']}")
    elif F.get("health_issues"): an.append(f"health issues: {F['health_issues']}")
    c = F.get("cron")
    if c and (c["failed"] or c["slow"]):
        an.append(f"background jobs: {c['failed']} failed and {c['slow']} slower than 5 s in 24 h" + (f" ({', '.join(c['names'][:3])})" if c["names"] else "") + "; V15 goal is 0 and 0")
    fu = F.get("funnel")
    if fu and fu["visits"] and not fu["players"]:
        an.append(f"funnel: {fu['visits']} visits in 7 days and nobody played (weekly players {fu['weekly']})")
    bad = [l for l in F.get("leagues", []) if l[3] is not None and l[3] > 0.55]
    if bad:
        an.append("weak leagues (Brier > 0.55): " + ", ".join(f"{k} {c_:.3f} on {a}" for k, a, _, c_ in sorted(bad, key=lambda x: -x[3])[:3]))
    m = F.get("market")
    if m and m["ai"] > m["mkt"]:
        an.append(f"the market is still better: AI Brier {m['ai']:.4f} vs market {m['mkt']:.4f} on {m['n']} matches (gap {m['ai'] - m['mkt']:.4f})")
    if not F.get("n"): an.append("no settled match in the last 7 days: check the open-data CSV")
    pick = next_v15(v15_text)
    out = [f"_Template, no LLM tonight ({reason}). Same numbers as above; nothing here is invented._", "", "**Anomalies**"]
    out += [f"{i}. {a}" for i, a in enumerate(an[:4], 1)] or ["- nothing above the thresholds tonight"]
    out += ["", "**Ideas**", "- skipped: the template does not invent ideas (see `docs/ideas/`)", "",
            "**Tonight's pick**", f"- {pick}: next open item of `docs/MASTER_PROMPT_V15_HONEST.md` §2 (it is the only queue)." if pick else "- V15 §2 has no open item: take the top of `docs/MASTER_PROMPT_V14_TRACTION.md` §3."]
    return "\n".join(out)
def cron_sum(raw):
    try: rows = json.loads(raw)
    except Exception: return None
    if not isinstance(rows, list): return None
    act = [r for r in rows if isinstance(r, dict) and r.get("active")]
    n = lambda r, k: int(r.get(k) or 0)
    return {"failed": sum(n(r, "failed") for r in act), "slow": sum(n(r, "slow") for r in act),
            "names": [r.get("jobname", "?") for r in act if n(r, "failed") or n(r, "slow")]}
def funnel_sum(raw, today):
    try:
        D = {}
        for r in json.loads(raw): D.setdefault(r["day"], {})[r["kind"]] = int(r["n"])
    except Exception: return None
    tot = lambda k: sum(D.get(str(today - dt.timedelta(days=i)), {}).get(k, 0) for i in range(1, 8))
    monday = today - dt.timedelta(days=today.weekday())
    wk = sum(D.get(str(monday + dt.timedelta(days=i)), {}).get("duel_week", 0) for i in range(7))
    return {"visits": tot("visit"), "players": tot("duel_player"), "weekly": wk}
today = dt.datetime.now(dt.timezone(dt.timedelta(hours=1))).date()
if MODE == "check":  # الـ workflow يسقسي: ai.json صالح؟ يطبع شكل الجواب برك (ماشي المحتوى)
    t, why = ai_reply(read("ai.json")); print(f"models reply: {why}"); sys.exit(0 if t else 1)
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
out += cpu_lines(read("cpu.txt"))
out += shadow_lines(read("shadow.json"))
facts = "\n".join(out)
F = {"health_issues": issues or [], "health_error": herr, "n": n, "hit": hr, "brier": br,
     "leagues": [list(x) for x in lg], "cron": cron_sum(read("cron.json")), "funnel": funnel_sum(read("funnel.json"), today),
     "market": None}
if vs and ab: F["market"] = {"n": len(vs), "ai": statistics.mean(ab), "mkt": mbr}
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
    json.dump(F, open("facts.json", "w"))
    json.dump({"model": os.environ.get("MODEL", "openai/gpt-4o-mini"), "temperature": 0.4, "max_tokens": 900,
               "messages": [{"role": "user", "content": prompt}]}, open("prompt.json", "w"))
    print(facts)
else:
    ai, why = ai_reply(read("ai.json"))
    title = "AI analyst (GitHub Models, free tier)"
    if not ai:  # 7 ليالي على 7 فيها قسم تحليل: القالب من نفس الأرقام (facts.json تاع الليلة)
        try: FF = json.loads(read("facts.json"))
        except Exception: FF = F
        ai, title = analyst_template(FF, read("docs/MASTER_PROMPT_V15_HONEST.md"), why), "Analyst (template fallback)"
    open("report.md", "w").write(read("facts.md") + f"\n## {title}\n" + ai + "\n\n_Numbers above are computed from the public open data; the analyst section is suggestions only. Next build: see `hadaf-autopilot`._\n")
    print(read("report.md"))
