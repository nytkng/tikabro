# جامع البيانات المفتوحة (hadaf-data-harvest): ينزّل مصادر رخصتها تسمح بالاستعمال التجاري، يحسب البصمة،
# ويكتب manifest.json. الرفع لـ GitHub Release يصير في الـ workflow (gh). الشبكة هنا ممنوعة (Semgrep) -> curl في الـ workflow.
# python3 scripts/harvest.py plan   -> يطبع "name url" لكل مصدر (الـ workflow ينزّلهم بـ curl في harvest/)
# python3 scripts/harvest.py manifest -> يكتب harvest/manifest.json (حجم، sha256، رخصة، مصدر)
import hashlib, json, os, sys, datetime as dt
Y = dt.date.today().year
SOURCES = [
  # name, url, sport, licence, attribution, commercial_ok
  ("openfootball-worldcup.json.zip", "https://github.com/openfootball/worldcup.json/archive/refs/heads/master.zip", "football", "Public domain (CC0)", "openfootball", True),
  ("openfootball-football.json.zip", "https://github.com/openfootball/football.json/archive/refs/heads/master.zip", "football", "Public domain (CC0)", "openfootball", True),
  ("cricsheet-all-json.zip", "https://cricsheet.org/downloads/all_json.zip", "cricket", "ODC-BY 1.0", "Cricsheet (cricsheet.org)", True),
  (f"retrosheet-gamelogs-{Y-1}.zip", f"https://www.retrosheet.org/gamelogs/gl{Y-1}.zip", "baseball", "Retrosheet notice (any use incl. commercial, with the notice)", "Retrosheet (www.retrosheet.org)", True),
  ("lahman-batting.csv", "https://huggingface.co/datasets/NeuML/baseballdata/resolve/main/Batting.csv", "baseball", "CC BY-SA 3.0 (share-alike for derived databases)", "Sean Lahman / SABR (copy: NeuML/baseballdata)", True),
  ("lahman-pitching.csv", "https://huggingface.co/datasets/NeuML/baseballdata/resolve/main/Pitching.csv", "baseball", "CC BY-SA 3.0 (share-alike for derived databases)", "Sean Lahman / SABR (copy: NeuML/baseballdata)", True),
  ("lahman-fielding.csv", "https://huggingface.co/datasets/NeuML/baseballdata/resolve/main/Fielding.csv", "baseball", "CC BY-SA 3.0 (share-alike for derived databases)", "Sean Lahman / SABR (copy: NeuML/baseballdata)", True),
  ("lahman-people.csv", "https://huggingface.co/datasets/NeuML/baseballdata/resolve/main/People.csv", "baseball", "CC BY-SA 3.0 (share-alike for derived databases)", "Sean Lahman / SABR (copy: NeuML/baseballdata)", True),
]
# مستبعدين بسبب الرخصة (ما نستعملوهمش في موقع يربح): JeffSackmann tennis (CC BY-NC-SA 4.0).
cmd = sys.argv[1] if len(sys.argv) > 1 else "plan"
if cmd == "plan":
    for s in SOURCES: print(s[0], s[1])
else:
    out = []
    for name, url, sport, lic, attr, ok in SOURCES:
        p = os.path.join("harvest", name)
        if not os.path.exists(p) or os.path.getsize(p) == 0:
            out.append({"name": name, "url": url, "sport": sport, "licence": lic, "attribution": attr, "ok": False}); continue
        h = hashlib.sha256()
        with open(p, "rb") as f:
            for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
        out.append({"name": name, "url": url, "sport": sport, "licence": lic, "attribution": attr, "commercial_ok": ok,
                    "bytes": os.path.getsize(p), "sha256": h.hexdigest(), "ok": True})
    m = {"harvested_at": dt.datetime.utcnow().isoformat(timespec="seconds") + "Z", "files": out,
         "note": "Raw copies of open sports datasets for HADAF research. Each file keeps its own licence; see docs/DATA_SOURCES.md."}
    json.dump(m, open("harvest/manifest.json", "w"), indent=1)
    lines = ["## Data harvest", "| file | sport | size | licence | ok |", "|---|---|---:|---|---|"]
    lines += [f"| {f['name']} | {f['sport']} | {f.get('bytes', 0)/1048576:.1f} MB | {f['licence']} | {'yes' if f['ok'] else '**no**'} |" for f in out]
    print("\n".join(lines))
    s = os.environ.get("GITHUB_STEP_SUMMARY")
    if s: open(s, "a").write("\n".join(lines) + "\n")
