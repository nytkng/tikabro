// الوجوه والأسماء (V19): أسماء عربية من Wikidata (CC0) وصور Commons حرّة برك، بالكريدي، وبلا ما يطيح الماتش.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const { cleanRows, loadPlayers, localName, LIC } = await import("../lib/players.ts");
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const IMG = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Riyad_Mahrez.jpg/160px-Riyad_Mahrez.jpg";
const SRC = "https://commons.wikimedia.org/wiki/File:Riyad_Mahrez.jpg";

test("cleanRows: الصورة غير من Wikimedia، برخصة حرّة وصاحب معروف؛ الاسم العربي لازم يكون بالعربية", () => {
  const m = cleanRows([
    { espn_id: 1, ar: "رياض محرز", en: "Riyad Mahrez", img: IMG, img_by: "Some Author", img_lic: "CC BY-SA 4.0", img_src: SRC },
    { espn_id: 2, ar: "Riyad", en: "X", img: "https://evil.example/x.jpg", img_by: "a", img_lic: "CC BY 2.0", img_src: SRC },
    { espn_id: 3, en: "Y", img: IMG, img_by: "", img_lic: "CC BY 2.0", img_src: SRC },
    { espn_id: 4, en: "Z", img: IMG, img_by: "b", img_lic: "CC BY-NC 2.0", img_src: SRC },
    { espn_id: "x5", en: "bad id" }, { espn_id: 6 }]);
  assert.deepEqual(m.get("1"), { ar: "رياض محرز", en: "Riyad Mahrez", img: IMG, by: "Some Author", lic: "CC BY-SA 4.0", src: SRC });
  assert.deepEqual(m.get("2"), { en: "X" }); assert.deepEqual(m.get("3"), { en: "Y" }); assert.deepEqual(m.get("4"), { en: "Z" });
  assert.ok(!m.has("x5") && !m.has("6")); assert.equal(cleanRows(null).size, 0);
  for (const ok of ["CC0", "CC0 1.0", "Public domain", "CC BY 2.0", "CC BY-SA 3.0 de", "CC BY-SA 4.0"]) assert.ok(LIC.test(ok), ok);
  for (const no of ["CC BY-NC-SA 4.0", "CC BY-ND 4.0", "GFDL", "Fair use", "All rights reserved"]) assert.ok(!LIC.test(no), no);
});

test("loadPlayers: طلب واحد، 80 رقم أقصى، وإذا طاحت القاعدة = خريطة فارغة", async () => {
  const calls: any[] = [];
  const ids = Array.from({ length: 100 }, (_, i) => String(1000 + i)).concat(["1000", "abc", ""]);
  await loadPlayers(ids, async (p, i) => { calls.push([p, JSON.parse(String(i.body))]); return [{ espn_id: 1000, ar: "لاعب" }]; });
  assert.equal(calls.length, 1); assert.equal(calls[0][0], "rpc/hadaf_players"); assert.equal(calls[0][1].p_ids.length, 80);
  assert.equal((await loadPlayers(["1"], async () => { throw new Error("down"); })).size, 0);
  assert.equal((await loadPlayers([], async () => { throw new Error("never"); })).size, 0);
});

test("localName: العربية غير كي Wikidata عندها، ولا الاسم اللاتيني كيما هو (بلا ترجمة من عندنا)", () => {
  assert.deepEqual(localName({ ar: "رياض محرز" }, "ar", "Riyad Mahrez", "R. Mahrez"), { n: "رياض محرز", sn: "محرز" });
  assert.deepEqual(localName({ en: "Riyad Mahrez" }, "ar", "Riyad Mahrez", "R. Mahrez"), { n: "Riyad Mahrez", sn: "R. Mahrez" });
  assert.deepEqual(localName({ ar: "رياض محرز" }, "fr", "Riyad Mahrez", "R. Mahrez"), { n: "Riyad Mahrez", sn: "R. Mahrez" });
});

test("sql/063: الكتابة للخادم برك، القراءة عبر الدالة (80 أقصى)، وبلا مسح", () => {
  const sql = rd("sql/063_players_wd.sql"), code = sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");
  assert.doesNotMatch(code, /\b(delete|truncate|drop)\b/i);
  assert.match(code, /revoke all on table public\.players_wd from public, anon, authenticated;/);
  assert.match(code, /grant select, insert, update on table public\.players_wd to service_role;/);
  assert.match(code, /\[1:80\]/); assert.match(code, /img \~ '\^https:\/\/upload\\.wikimedia\\.org\/'/);
  assert.match(code, /check \(img is null or \(img_by is not null and img_lic is not null and img_src is not null\)\)/);
});

test("الملعب: الصورة غير كي كاين img، وكل صورة معروضة عندها الكريدي تحت التشكيلة", () => {
  const p = rd("components/viz/Pitch.tsx");
  assert.match(p, /\{p\.img\?<>/); assert.match(p, /clipPath="url\(#face\)"/);
  assert.match(p, /ps\.filter\(p=>p\.img&&p\.by&&p\.lic&&p\.src\)/); assert.match(p, /<Credits ps=\{\[\.\.\.home\.p,\.\.\.away\.p\]\}/);
  assert.match(rd("components/MatchCentre.tsx"), /if\(d\.soccer&&on\("lineups"\)\)/);
  assert.match(rd("lib/assetHosts.ts"), /personality rights/);
});

// السكريبت تاع البناء (بايثون، بلا شبكة)
const py = (code: string) => execFileSync("python3", ["-c", `import sys,json\nsys.path.insert(0,"scripts")\nimport players_wd as W\n${code}`], { encoding: "utf8", cwd: new URL("..", import.meta.url).pathname });
test("players_wd.py: Reep + P3681 (Wikidata تربح)، الأسماء، والرخص سطر بسطر", () => {
  const o = JSON.parse(py(`
x = W.xref_from_reep([{"key_espn":"10","key_wikidata":"Q1"},{"key_espn":"","key_wikidata":"Q2"},{"key_espn":"11","key_wikidata":"bad"},{"key_espn":"12","key_wikidata":"Q3"}])
m, clash = W.merge_xref(x, W.parse_p3681({"results":{"bindings":[{"p":{"value":"http://www.wikidata.org/entity/Q9"},"id":{"value":"12"}},{"p":{"value":"http://www.wikidata.org/entity/Q7"},"id":{"value":"13"}}]}}))
L = W.parse_labels({"results":{"bindings":[
 {"p":{"value":"http://www.wikidata.org/entity/Q1"},"l":{"xml:lang":"ar","value":"رياض\\u200f محرز"},"img":{"value":"http://commons.wikimedia.org/wiki/Special:FilePath/Riyad%20Mahrez.jpg"}},
 {"p":{"value":"http://www.wikidata.org/entity/Q1"},"l":{"xml:lang":"en","value":"Riyad Mahrez"},"img":{"value":"http://commons.wikimedia.org/wiki/Special:FilePath/Other.jpg"}},
 {"p":{"value":"http://www.wikidata.org/entity/Q9"},"l":{"xml:lang":"de","value":"X"},"img":{"value":"http://commons.wikimedia.org/wiki/Special:FilePath/Logo.svg"}}]}})
th = "https://upload.wikimedia.org/a/160px-R.jpg"
def page(t, lic, by="<a href='x'>Jane</a> Doe", r=""):
  return {"title":"File:"+t,"imageinfo":[{"thumburl":th,"descriptionurl":"https://commons.wikimedia.org/wiki/File:"+t,"extmetadata":{"LicenseShortName":{"value":lic},"Artist":{"value":by},"Restrictions":{"value":r}}}]}
I = W.parse_commons({"query":{"pages":[page("Riyad Mahrez.jpg","CC BY-SA 4.0"),page("A.jpg","CC BY-NC 2.0"),page("B.jpg","CC BY 2.0",r="personality"),page("C.jpg","CC BY 2.0",by=""),page("D.jpg","CC0",by=""),dict(page("E.jpg","CC BY 2.0"), imageinfo=[dict(page("E.jpg","CC BY 2.0")["imageinfo"][0], thumburl=th+"%D0%9E"*60)])]}})
rows, n = W.build_rows(m, L, I)
T = [W.thumb({"url":"https://upload.wikimedia.org/wikipedia/commons/8/84/ATL-Lodi.jpg?utm_source=x","width":2000}),
     W.thumb({"url":"https://upload.wikimedia.org/wikipedia/commons/7/7b/Small.jpg?utm_source=x","width":120}),
     W.thumb({"thumburl":"https://upload.wikimedia.org/a/b.jpg?utm=1"})]
print(json.dumps({"T":T,"why":W.WHY,"m":m,"clash":clash,"L":L,"I":sorted(I),"by":I["Riyad Mahrez.jpg"]["by"],"rows":rows,"n":n}, ensure_ascii=False))`));
  assert.deepEqual(o.m, { "10": "Q1", "12": "Q9", "13": "Q7" }); assert.equal(o.clash, 1);
  assert.deepEqual(o.L.Q1, { ar: "رياض محرز", file: "Riyad Mahrez.jpg", en: "Riyad Mahrez" }); assert.deepEqual(o.L.Q9, {});
  assert.deepEqual(o.I, ["D.jpg", "Riyad Mahrez.jpg"]); assert.deepEqual(o.why, { ok: 2, licence: 1, restricted: 1, author: 1, long_url: 1 }); assert.equal(o.by, "Jane Doe");
  assert.equal(o.rows.length, 1); assert.equal(o.rows[0].espn_id, 10); assert.equal(o.rows[0].img_lic, "CC BY-SA 4.0");
  assert.deepEqual(o.n, { players: 1, ar: 1, img: 1 });
});

test("players.yml: المفتاح من secrets، كل سيمانة، وما يكتبش فوق الصحاح كي Wikidata يرجّع نص فارغ", () => {
  const y = rd(".github/workflows/players.yml"), s = rd("scripts/players_wd.py");
  assert.match(y, /KEY: "\$\{\{ secrets\.SUPABASE_SERVICE_KEY \}\}"/); assert.doesNotMatch(y, /echo[^\n]*\$KEY/);
  assert.match(s, /if n\["players"\] < 5000/); assert.match(s, /resolution=merge-duplicates/); assert.doesNotMatch(s, /\bDELETE\b|method="DELETE"/);
  assert.match(s, /User-Agent/); assert.match(s, /get\(COMMONS, q\.encode\(\)\)/); // 50 أسماء ملفات في GET = HTTP 414
 assert.doesNotMatch(s, /urllib\.request|urlopen/);
  const r = py(`
out = []
for u in ["file:///etc/passwd", "http://query.wikidata.org/x", "https://evil.example/x"]:
  try: W.https(u); out.append("open")
  except ValueError: out.append("refused")
print(json.dumps(out))`);
  assert.deepEqual(JSON.parse(r), ["refused", "refused", "refused"]);
});
