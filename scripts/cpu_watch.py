# حارس الصفحات الثقيلة (cpu-watch، فكرة 045 / V21-2): يفرّق بين «طيحة قصيرة» (BLIP) و«طيحة صح» (DOWN).
# دورة 1: كل صفحة 5 مرات. صفحة فيها غلطة (ماشي 200، ولا Error 1102) → نستناو 90 ث مرة وحدة، ونعاودو 3 مرات.
# رجعت صالحة = BLIP (الـ run يبقى أخضر)، مازالها طايحة = DOWN (أحمر). كل صفحة ماشي OK تخرج في سطر
# «HADAF-5XX {json}» يقراه تقرير الليل (scripts/autopilot.py cpu_lines). ~40 طلب كل ساعتين من 100,000 المجانية.
import json, re, sys, time, urllib.parse
# https برك ولسيرفرات ثابتة: الـ path وحدو يتبدّل، وما نتبعوش redirect
SITE, SB = "tikabro.thenytkng.workers.dev", "tyhlxkcyyysyabkyyxtb.supabase.co"
def get(host, path, method="GET", body=None, headers=None):
    import requests  # pip install requests في الـ workflow (كيما players_wd.py)؛ التحقق من الشهادة مفعّل (الافتراضي). هنا باش الاختبارات ما تحتاجهاش
    r = requests.request(method, "https://" + host + path, data=body, headers={"User-Agent": "hadaf-cpu-watch", **(headers or {})},
                         timeout=30, allow_redirects=False)
    return r.status_code, r.content[:300000].decode("utf-8", "replace"), r.headers.get("server", "")
BAD_TEXT = ("Error 1102", "exceeded resource limits")
def bad(code, body):
    return code != 200 or any(t in body for t in BAD_TEXT)
def hit(path):
    t = time.time(); srv = ""
    try:
        code, body, srv = get(SITE, path)
    except Exception as e:
        code, body = 0, type(e).__name__
    return {"code": code, "s": round(time.time() - t, 2), "bad": bad(code, body), "server": srv[:20], "why": why(body) if bad(code, body) else ""}
def why(body):
    """باش نعرفو شكون جاوب بالغلطة: رقم غلطة Cloudflare (1101، 1102…) ولا عنوان الصفحة، مقصوص."""
    m = re.search(r"Error (1\d{3})", body)
    if m: return "cf " + m.group(1)
    m = re.search(r"<title[^>]*>([^<]{0,80})", body, re.I)
    return (m.group(1).strip() if m else body.strip()[:60]).replace("\n", " ")[:60]
def verdict(first, retry):
    """first = أول 5، retry = الـ 3 بعد 90 ث (فارغة إذا ما عاودناش)."""
    if not any(x["bad"] for x in first): return "OK"
    if retry and not any(x["bad"] for x in retry): return "BLIP"
    return "DOWN"
def line(path, first, retry):
    v = verdict(first, retry)
    return v, "HADAF-5XX " + json.dumps({"path": path, "verdict": v, "codes": [x["code"] for x in first], "retry": [x["code"] for x in retry],
        "s": max((x["s"] for x in first + retry if x["bad"]), default=0), "server": next((x["server"] for x in first + retry if x["bad"]), ""),
        "why": next((x["why"] for x in first + retry if x["bad"] and x.get("why")), "")}, ensure_ascii=False)
def today_match():
    try:
        code, body, _ = get(SB, "/rest/v1/rpc/hadaf_today", "POST", b"{}", {"apikey": "sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0", "Content-Type": "application/json"})
        d = json.loads(body) if code == 200 else None; m = d[0] if isinstance(d, list) and d else None
        return "/match/" + urllib.parse.quote(m["s"] + "-" + (m.get("sl") or "all") + ":" + m["e"], safe="") if m else None
    except Exception:
        return None
if __name__ == "__main__":
    paths = ["/ai", "/value", "/leaders", "/insights", "/rankings"] + [p for p in [today_match()] if p]
    first = {}
    for p in paths:
        first[p] = [hit(p) for _ in range(5)]
        for i, x in enumerate(first[p], 1): print(("FAIL" if x["bad"] else "ok"), p, f"#{i}", x["code"], x["s"], x["why"])
    failing = [p for p in paths if any(x["bad"] for x in first[p])]
    retry = {}
    if failing:
        print(f"{len(failing)} page(s) failed, second look in 90 s"); sys.stdout.flush(); time.sleep(90)
        for p in failing: retry[p] = [hit(p) for _ in range(3)]
    down = 0
    for p in failing:
        v, l = line(p, first[p], retry.get(p, [])); print(l); down += v == "DOWN"
    print(f"summary: {len(paths)} pages, {len(failing) - down} blip, {down} down")
    sys.exit(1 if down else 0)
