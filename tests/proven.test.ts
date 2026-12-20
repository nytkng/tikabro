// الحصيلة المثبوتة (sql/056 + public/s/trust.js + lib/proven.ts): «كي قال الـ AI 80%+، صاب 451 من 481».
// الجوج نسخ (الصفحة الثابتة وصفحات Next) لازم يعطيو نفس الرقم ونفس الجملة، وما نخترعو حتى رقم.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const HT = require("../public/s/trust.js");
const P = await import("../lib/proven.ts");
const TR = JSON.parse(readFileSync(new URL("./fixtures/ui/hadaf_trust.json", import.meta.url), "utf8"));
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("الدرجات: نفس الحدود في JS و TS و SQL", () => {
  for (const t of [0.95, 0.8, 0.7999, 0.7, 0.65, 0.6, 0.55, 0.5, 0.4999, 0.3]) assert.equal(HT.band(t), P.band(t), String(t));
  assert.equal(P.band(0.8), "80"); assert.equal(P.band(0.7999), "70"); assert.equal(P.band(0.4999), "0");
  // التعادل يحسب غير في الرياضات اللي فيها تعادل
  assert.equal(P.top([0.3, 0.45, 0.25], "soccer"), 0.45); assert.equal(P.top([0.3, 0.45, 0.25], "basketball"), 0.3);
  const sql = rd("sql/056_trust_bands.sql");
  for (const x of ["top >= 0.80", "top >= 0.70", "top >= 0.60", "top >= 0.50", "n >= 30", "pr.created_at <= m.kickoff", "pr.hit is not null", "'rugby-league'"]) assert.ok(sql.includes(x), x);
  assert.doesNotMatch(sql, /\b(drop|delete|truncate|insert|update)\b/i);
});

test("JS = TS على شبكة كاملة (رياضات، بطولات، احتمالات، لغات)", () => {
  const sports = ["soccer", "basketball", "hockey", "football", "volleyball", "tennis"];
  const slugs = [null, "mens-college-basketball", "nba", "eng.1", "nhl", "nba-development"];
  let n = 0;
  for (const s of sports) for (const sl of slugs) for (let h = 0.05; h <= 0.95; h += 0.07) for (const d of [0, 0.12, 0.3]) {
    const p = [h, d, Math.max(0, 1 - h - d)];
    const a = HT.proof(TR, { s, sl }, p), b = P.proof(TR, { s, sl }, p);
    assert.deepEqual(b, a, `${s}/${sl}/${p}`);
    for (const L of ["ar", "fr", "en"]) assert.equal(P.line(b, { s }, L), HT.line(a, { s }, L));
    assert.equal(P.clear(b), HT.clear(a)); n++;
  }
  assert.ok(n > 300);
});

test("الأرقام الحقيقية: البطولة أولا، من بعد الرياضة، وإلا «عينة صغيرة» (ماشي رقم من رياضة أخرى)", () => {
  const ncaa = P.proof(TR, { s: "basketball", sl: "mens-college-basketball" }, [0.86, 0, 0.14])!;
  assert.deepEqual([ncaa.sc, ncaa.n, ncaa.w], ["l", 221, 210]);
  assert.equal(P.clear(ncaa), true);
  const nbaHi = P.proof(TR, { s: "basketball", sl: "nba" }, [0.84, 0, 0.16])!; // NBA ما عندهاش 30 ماتش في 80+ → السلة كاملة
  assert.deepEqual([nbaHi.sc, nbaHi.n, nbaHi.w], ["s", 430, 404]);
  const nbaClose = P.proof(TR, { s: "basketball", sl: "nba" }, [0.55, 0, 0.45])!; // 12 من 33 في 50-60 = ضعيف
  assert.deepEqual([nbaClose.sc, nbaClose.n, nbaClose.weak, P.clear(nbaClose)], ["l", 33, true, false]);
  const hockeyHi = P.proof(TR, { s: "hockey", sl: "nhl" }, [0.82, 0, 0.18])!; // الهوكي ما عندوش 80+ → عينة صغيرة
  assert.deepEqual([hockeyHi.n, hockeyHi.sc, hockeyHi.r], [0, "", null]);
  assert.match(P.line(hockeyHi, { s: "hockey" }, "ar"), /مازال ما عندناش 30 ماتش/);
  assert.equal(P.proof(null, { s: "soccer" }, [0.7, 0.2, 0.1]), null);
  assert.equal(P.proof(TR, { s: "soccer" }, null), null);
});

test("الجملة: بلا كلام مراهنة، الأرقام معزولة، و«حوالي k من 10» صحيح", () => {
  const pf = P.proof(TR, { s: "soccer", sl: "esp.1" }, [0.72, 0.18, 0.10])!; // كرة القدم 70-80: 73 من 94
  assert.equal(P.line(pf, { s: "soccer" }, "ar"), "📊 كي قال الـ AI بين 70 و 80% في كرة القدم: صاب \u206673\u2069 من \u206694\u2069 (يعني حوالي \u20668\u2069 من \u206610\u2069)");
  assert.equal(P.line(pf, { s: "soccer" }, "en"), "📊 When the AI said 70–80% in football: right \u206673\u2069 of \u206694\u2069 (about \u20668\u2069 in \u206610\u2069)");
  const all = JSON.stringify(P.TX, (_k, v) => typeof v === "function" ? v("80", "x") + v(3, 9) : v) + JSON.stringify(HT.TX, (_k, v) => typeof v === "function" ? v("80", "x") + v(3, 9) : v);
  assert.doesNotMatch(all, /\b(bet|tip|odds|sure|banker|fixed|guarantee)\b|مراهن|رهان|كوط|مضمون/i);
  assert.equal(P.frac({ h: 71, d: 16, a: 13 })[0], 0.71); assert.equal(P.frac({ h: 0.71, d: 0.16, a: 0.13 })[0], 0.71);
  assert.equal(P.dbSport("football"), "soccer"); assert.equal(P.dbSport("american"), "football"); assert.equal(P.dbSport("hockey"), "hockey");
});

test("الصفحة الثابتة: trust.js قبل today.js، الطلب لـ hadaf_trust، محفوظ في عامل الخدمة، وقسم «أوضح الماتشات» للماتشات اللي ما بداوش برك", () => {
  const html = rd("public/index.html"), js = rd("public/s/today.js"), sw = rd("public/sw.js");
  assert.ok(html.indexOf('src="/s/trust.js"') > 0 && html.indexOf('src="/s/trust.js"') < html.indexOf('src="/s/today.js"'));
  assert.ok(js.includes("rpc/hadaf_trust")); assert.ok(js.includes("function clearest("));
  assert.match(js, /function clearest\(l\)\{[^\n]*m\.st!=="pre"\|\|Date\.parse\(m\.k\)<=Date\.now\(\)/);
  assert.ok(sw.includes('"/s/trust.js"'));
  // «حتى واحد ما هو مضمون» يبان مع القائمة ديما
  for (const L of ["ar", "fr", "en"]) assert.ok(js.includes(L === "ar" ? "حتى واحد ما هو مضمون" : L === "fr" ? "Rien n'est garanti" : "Nothing is guaranteed"));
});

test("sql/057: الخبية تعطي نفس الحساب تاع 056 حرف بحرف، والجمهور ما يقدرش يحسب ولا يكتب", () => {
  const a = rd("sql/056_trust_bands.sql"), b = rd("sql/057_trust_cache.sql");
  const body = (s: string, fn: string) => { const i = s.indexOf("function public." + fn + "()"); const j = s.indexOf("as $$", i) + 5; return s.slice(j, s.indexOf("$$", j)).trim(); };
  assert.equal(body(b, "hadaf_trust_compute"), body(a, "hadaf_trust"));
  // العمومية تقرا الخبية أولا، والحساب المباشر غير كي الخبية قديمة (> 26 ساعة) ولا فارغة
  const pub = body(b, "hadaf_trust");
  assert.ok(pub.indexOf("trust_cache") < pub.indexOf("hadaf_trust_compute()"));
  assert.match(pub, /interval '26 hours'/);
  // الحساب والتجديد خاصين؛ الجدول RLS بلا policy؛ ما نمسحو والو
  assert.match(b, /revoke all on function public\.hadaf_trust_compute\(\) from public, anon, authenticated/);
  assert.match(b, /revoke all on function public\.hadaf_trust_refresh\(\) from public, anon, authenticated/);
  assert.match(b, /alter table public\.trust_cache enable row level security/);
  assert.doesNotMatch(b, /create policy/i);
  assert.doesNotMatch(b, /\b(drop|delete|truncate)\b/i);
  assert.match(b, /cron\.schedule\('hadaf-trust-cache', '29 \*\/3 \* \* \*'/);
});

test("sql/057 يزيد \"t\" (وقت الحساب): trust.js و lib/proven.ts يعطيو نفس الجملة", () => {
  const withT = { ...TR, t: "2026-12-20T03:29:00Z" };
  const m = { s: "soccer", sl: "eng.1" }, p = [0.72, 0.18, 0.10];
  assert.deepEqual(HT.proof(withT, m, p), HT.proof(TR, m, p));
  assert.equal(HT.line(HT.proof(withT, m, p), m, "ar"), HT.line(HT.proof(TR, m, p), m, "ar"));
  assert.equal(P.line(P.proof(withT, m, p), m, "ar"), HT.line(HT.proof(TR, m, p), m, "ar"));
});
