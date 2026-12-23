# أسماء اللاعبين بالعربية وصورهم بلا ما نخالفو الحقوق (V19 «الوجوه والأسماء»).
# الجسر: Reep v0 (CC0) + Wikidata P3681 = رقم ESPN تاع اللاعب ← QID تاع Wikidata.
# Wikidata (CC0): الاسم بالعربية/الفرنسية/الإنجليزية + الصورة P18 (ملف Commons).
# Commons: كل صورة نقراو الرخصة تاعها وحدها: نخليو غير CC0 / Public domain / CC BY / CC BY-SA،
# وكل ملف عليه "Restrictions" (حقوق الشخصية، علامة تجارية…) يتنحّى. الصاحب + الرخصة + الرابط يتحفظو للكريدي.
# النتيجة: players.jsonl → جدول players_wd في Supabase (sql/063، upsert، ما يمسح والو) + نسخة عمومية في Hugging Face.
# ما نحفظوش صور عندنا: نعرضو thumbnail تاع upload.wikimedia.org مع الكريدي.
#   python3 scripts/players_wd.py build people.csv out      (الشبكة: Wikidata + Commons، في GitHub Actions)
#   python3 scripts/players_wd.py upsert out   (KEY=SUPABASE_SERVICE_KEY, URL)
#   python3 scripts/players_wd.py upload out   (HF_TOKEN، اختياري)
import csv, html, json, os, re, sys, time, urllib.parse

UA = "HADAF-players/1.0 (https://github.com/nytkng/tikabro; open data, weekly)"
SPARQL = "https://query.wikidata.org/sparql"
COMMONS = "https://commons.wikimedia.org/w/api.php"
REPO = "tikabro/hadaf-players"
LANGS = ("ar", "fr", "en")
# الرخص المقبولة (الاسم القصير تاع Commons). NC / ND / GFDL-برك / Fair use = لا
LIC_OK = re.compile(r"^(cc0( 1\.0)?|public domain|pd|cc[ -]by( |-)(\d\.\d|\d)( \w+)?|cc[ -]by-sa( |-)(\d\.\d|\d)( \w+)?)$", re.I)


def xref_from_reep(rows):
    """Reep people.csv → {espn_id: qid}. أرقام برك؛ السطور المكسورة تتنحّى."""
    out = {}
    for r in rows:
        e, q = (r.get("key_espn") or "").strip(), (r.get("key_wikidata") or "").strip()
        if re.fullmatch(r"\d{1,9}", e) and re.fullmatch(r"Q\d{1,12}", q):
            out[e] = q
    return out


def merge_xref(reep, wd):
    """Wikidata P3681 يربح كي يختلفو (المصدر الأصلي). يرجّع (xref, عدد الخلافات)."""
    out, clash = dict(reep), 0
    for e, q in wd.items():
        if e in out and out[e] != q:
            clash += 1
        out[e] = q
    return out, clash


def parse_p3681(j):
    out = {}
    for b in j.get("results", {}).get("bindings", []):
        q = b.get("p", {}).get("value", "").rsplit("/", 1)[-1]
        e = b.get("id", {}).get("value", "")
        if re.fullmatch(r"\d{1,9}", e) and re.fullmatch(r"Q\d+", q):
            out[e] = q
    return out


def parse_labels(j):
    """نتيجة SPARQL → {qid: {"ar":…, "fr":…, "en":…, "file":"X.jpg"}}. أول صورة برك."""
    out = {}
    for b in j.get("results", {}).get("bindings", []):
        q = b.get("p", {}).get("value", "").rsplit("/", 1)[-1]
        if not re.fullmatch(r"Q\d+", q):
            continue
        d = out.setdefault(q, {})
        lab = b.get("l")
        if lab and lab.get("xml:lang") in LANGS and lab["xml:lang"] not in d:
            d[lab["xml:lang"]] = clean(lab.get("value", ""), 60)
        img = b.get("img", {}).get("value", "")
        if img and "file" not in d:
            f = urllib.parse.unquote(img.rsplit("/", 1)[-1]).replace("_", " ")
            if re.search(r"\.(jpe?g|png|webp)$", f, re.I):
                d["file"] = f
    return out


def clean(s, n):
    s = re.sub(r"<[^>]+>", " ", html.unescape(str(s or "")))
    s = re.sub(r"[\u0000-\u001f\u200e\u200f\u202a-\u202e]", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s[:n]


WHY = {}  # علاش الصور ما دخلوش (يتطبع في meta.json باش نكونو صادقين على العدد)


def reason(meta):
    """'' = الصورة مقبولة، ولا السبب: restricted / licence / author."""
    g = lambda k: (meta.get(k) or {}).get("value", "")
    lic = clean(g("LicenseShortName"), 40)
    if clean(g("Restrictions"), 80):
        return "restricted"
    if not LIC_OK.match(lic):
        return "licence"
    if not (clean(g("Artist"), 60) or re.match(r"(cc0|public domain|pd)", lic, re.I)):
        return "author"
    return ""


def licence_ok(meta):
    """extmetadata تاع Commons → (ok, الرخصة، الصاحب). أي Restrictions = لا (حقوق الشخصية…)."""
    g = lambda k: (meta.get(k) or {}).get("value", "")
    lic = clean(g("LicenseShortName"), 40)
    if reason(meta):
        return False, lic, ""
    by = clean(g("Artist"), 60) or "Public domain"
    return True, lic, by


def thumb(ii):
    """رابط صورة صغيرة 160px من الرابط الأصلي (Commons ما يرجّعش thumburl لكل الملفات في طلب واحد،
    ويزيد ?utm_… للروابط). الشكل المعروف: /commons/a/ab/X.jpg → /commons/thumb/a/ab/X.jpg/160px-X.jpg"""
    u = str(ii.get("url", "")).split("?", 1)[0]
    m = re.fullmatch(r"https://upload\.wikimedia\.org/wikipedia/commons/([0-9a-f])/([0-9a-f]{2})/([^/]+\.(?:jpe?g|png|webp))", u, re.I)
    if m:
        w = int(ii.get("width") or 0)
        return u if 0 < w <= 160 else f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[1]}/{m[2]}/{m[3]}/160px-{m[3]}"
    return str(ii.get("thumburl", "")).split("?", 1)[0]


def parse_commons(j):
    """imageinfo → {"X.jpg": {"img": thumb, "lic":…, "by":…, "src": صفحة الملف}} للمقبولين برك.
    الروابط فوق 300 حرف (أسماء ملفات بحروف غير لاتينية مرمّزة) تتنحّى: الجدول (sql/063) يرفضها."""
    out = {}
    pages = (j.get("query") or {}).get("pages") or []
    for p in pages.values() if isinstance(pages, dict) else pages:
        t = str(p.get("title", ""))
        ii = (p.get("imageinfo") or [{}])[0]
        if not t.startswith("File:") or not ii:
            continue
        meta = ii.get("extmetadata") or {}
        ok, lic, by = licence_ok(meta)
        th, src = thumb(ii), str(ii.get("descriptionurl", "")).split("?", 1)[0]
        why = reason(meta) or ("" if th.startswith("https://upload.wikimedia.org/") and src.startswith("https://commons.wikimedia.org/") else "url") \
            or ("long_url" if len(th) > 300 or len(src) > 300 else "")
        WHY[why or "ok"] = WHY.get(why or "ok", 0) + 1
        if ok and not why:
            out[t[5:]] = {"img": th, "lic": lic, "by": by, "src": src}
    return out


def build_rows(xref, labels, images):
    """سطر لكل لاعب: {espn_id, qid, ar, fr, en, img, img_by, img_lic, img_src}. لاعب بلا اسم ولا صورة ما يدخلش."""
    rows, n = [], {"players": 0, "ar": 0, "img": 0}
    for e, q in sorted(xref.items(), key=lambda x: int(x[0])):
        d = labels.get(q) or {}
        im = images.get(d.get("file", "")) or {}
        if not (d.get("ar") or d.get("fr") or d.get("en") or im):
            continue
        rows.append({"espn_id": int(e), "qid": q, "ar": d.get("ar") or None, "fr": d.get("fr") or None, "en": d.get("en") or None,
                     "img": im.get("img"), "img_by": im.get("by"), "img_lic": im.get("lic"), "img_src": im.get("src")})
        n["players"] += 1
        n["ar"] += bool(d.get("ar"))
        n["img"] += bool(im)
    return rows, n


HOSTS = {"query.wikidata.org", "commons.wikimedia.org", "tyhlxkcyyysyabkyyxtb.supabase.co"}


def https(url, data=None, method=None, headers=None, timeout=90):
    """https برك ولهوستات معروفين برك (بلا file:// وبلا هوست يجي من البيانات). يرجّع (status, body)."""
    u = urllib.parse.urlsplit(url)
    if u.scheme != "https" or u.hostname not in HOSTS:
        raise ValueError(f"refused url host: {u.hostname}")
    import requests  # pip install requests في الـ workflow؛ التحقق من الشهادة مفعّل (الافتراضي)
    r = requests.request(method or ("POST" if data is not None else "GET"), url, data=data, headers={"User-Agent": UA, **(headers or {})},
                         timeout=timeout, allow_redirects=False)
    return r.status_code, r.content


def get(url, data=None, tries=4):
    for i in range(tries):
        try:
            h = {"Accept": "application/json"}
            if data is not None:
                h["Content-Type"] = "application/x-www-form-urlencoded"
            st, body = https(url, data, headers=h)
            if st >= 300:
                raise IOError(f"HTTP {st}")
            return json.loads(body.decode("utf-8"))
        except ValueError:
            raise
        except Exception as ex:  # 429 / 5xx / timeout: نستناو ونعاودو
            if i == tries - 1:
                raise
            print(f"retry {i + 1}: {type(ex).__name__} {ex}")
            time.sleep(10 * (i + 1))


def sparql(q):
    return get(SPARQL, urllib.parse.urlencode({"query": q, "format": "json"}).encode())


def build(reep_csv, out):
    xr = xref_from_reep(csv.DictReader(open(reep_csv, encoding="utf-8")))
    wd = parse_p3681(sparql("SELECT ?p ?id WHERE { ?p wdt:P3681 ?id }"))
    xref, clash = merge_xref(xr, wd)
    print(f"xref: reep {len(xr)}, wikidata P3681 {len(wd)}, merged {len(xref)}, clashes {clash} (wikidata wins)")
    qids = sorted(set(xref.values()))
    labels = {}
    for i in range(0, len(qids), 300):
        vals = " ".join("wd:" + q for q in qids[i:i + 300])
        labels.update(parse_labels(sparql(
            "SELECT ?p ?l ?img WHERE { VALUES ?p { %s } "
            "OPTIONAL { ?p rdfs:label ?l FILTER(LANG(?l) IN (\"ar\",\"fr\",\"en\")) } OPTIONAL { ?p wdt:P18 ?img } }" % vals)))
        time.sleep(1)
    files = sorted({d["file"] for d in labels.values() if d.get("file")})
    print(f"labels: {len(labels)} items, {sum('ar' in d for d in labels.values())} with Arabic, {len(files)} images to check")
    images = {}
    for i in range(0, len(files), 50):
        q = urllib.parse.urlencode({"action": "query", "format": "json", "formatversion": "2", "prop": "imageinfo", "iiprop": "url|size|extmetadata",
                                    "iiextmetadatafilter": "LicenseShortName|Artist|Restrictions", "iiurlwidth": "160",
                                    "titles": "|".join("File:" + f for f in files[i:i + 50]), "maxlag": "5"})
        images.update(parse_commons(get(COMMONS, q.encode())))
        time.sleep(0.5)
    rows, n = build_rows(xref, labels, images)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "players.jsonl"), "w", encoding="utf-8") as fh:
        for r in rows:
            fh.write(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n")
    meta = {**n, "images_checked": len(files), "images_ok": len(images), "clashes": clash, "image_reasons": WHY, "built": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    json.dump(meta, open(os.path.join(out, "meta.json"), "w"), indent=1)
    open(os.path.join(out, "README.md"), "w", encoding="utf-8").write(README.format(**meta))
    print(json.dumps(meta))
    if n["players"] < 5000:  # Wikidata رجّع نص فارغ؟ ما نكتبوش فوق الصحاح
        raise SystemExit(f"::error::only {n['players']} players built, not writing")


README = """---
license: cc0-1.0
pretty_name: HADAF players (ESPN id to Wikidata names and free photos)
tags: [football, soccer, wikidata, arabic]
---
# HADAF players

Maps ESPN soccer athlete ids to their Wikidata labels in Arabic, French and English, plus one freely licensed photo per player when Wikimedia Commons has one.
Built weekly by [HADAF](https://github.com/nytkng/tikabro) (`scripts/players_wd.py`).

- `players.jsonl`: one line per player `{{"espn_id", "qid", "ar", "fr", "en", "img", "img_by", "img_lic", "img_src"}}` (null when missing).
- Names and the id bridge: **CC0** (Wikidata; Reep register v0 by withqwerty, CC0).
- Photos: **each file keeps its own licence** (`lic`), author (`by`) and page (`src`); only CC0, public domain, CC BY and CC BY-SA files with no extra restriction (such as personality rights) are listed. Credit the author when you reuse one.

Last build {built}: {players} players, {ar} with an Arabic name, {img} with a photo ({images_ok} of {images_checked} files passed the licence check).
"""


def upsert(out):
    """players.jsonl → Supabase players_wd (sql/063) بالـ upsert، 1000 سطر في الطلب. ما يمسح والو."""
    key, url = os.environ.get("KEY", ""), os.environ.get("URL", "")
    if not key or not url:
        raise SystemExit("::error::secret SUPABASE_SERVICE_KEY or URL missing")
    rows = [json.loads(x) for x in open(os.path.join(out, "players.jsonl"), encoding="utf-8")]
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    for i in range(0, len(rows), 1000):
        body = json.dumps([{**r, "updated_at": now} for r in rows[i:i + 1000]], ensure_ascii=False).encode()
        st, resp = https(url + "/rest/v1/players_wd?on_conflict=espn_id", body, "POST", {
            "apikey": key, "Authorization": "Bearer " + key, "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates,return=minimal"}, timeout=120)
        if st >= 300:  # الرسالة تاع PostgREST (الكود برك، ماشي المفتاح)
            raise SystemExit(f"::error::upsert HTTP {st}: {resp[:200].decode('utf-8', 'replace')}")
        time.sleep(0.3)
    print(f"supabase: {len(rows)} players upserted")


def upload(out):
    """نسخة عمومية في Hugging Face (open data). اختيارية: بلا HF_TOKEN نكملو."""
    tok = re.sub(r"[^A-Za-z0-9_]", "", os.environ.get("HF_TOKEN", ""))
    if not tok:
        print("::warning::HF_TOKEN missing: no Hugging Face copy this week")
        return
    from huggingface_hub import HfApi
    api = HfApi(token=tok)
    api.create_repo(REPO, repo_type="dataset", private=False, exist_ok=True)
    meta = json.load(open(os.path.join(out, "meta.json")))
    oid = api.upload_folder(repo_id=REPO, repo_type="dataset", folder_path=out, allow_patterns=["players.jsonl", "meta.json", "README.md"],
                            commit_message=f"players {meta['built']}: {meta['players']} players, {meta['img']} photos").oid
    print(f"uploaded {REPO}@{oid}")


if __name__ == "__main__":
    if sys.argv[1] == "build":
        build(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == "upsert":
        upsert(sys.argv[2])
    elif sys.argv[1] == "upload":
        upload(sys.argv[2])
