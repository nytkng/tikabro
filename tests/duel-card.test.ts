// بطاقة «أنا ضد الـ AI» (V14-4): الرابط من التيليفون + الحساب في السيرفر. الصدق: غير المختوم قبل البداية، والنتيجة من القاعدة.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const HD = require("../public/s/duel.js");
const C = await import("../lib/duelCard.ts");
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

const K = "2026-12-21T19:00:00Z", SEAL = "2026-12-21T18:58:00Z";
const row = (o: any = {}) => ({ eid: "1", sport: "soccer", home: "Arsenal", away: "Chelsea", kickoff: K, state: "post", score_h: 2, score_a: 1, ...o });
const pred = (o: any = {}) => ({ match_id: "1", p_home: 0.5, p_draw: 0.3, p_away: 0.2, outcome: null, created_at: SEAL, ...o });

test("parsePicks: غير الشكل الصحيح، بلا تكرار، بلا تعادل في السلة، 5 بالكثير", () => {
  assert.deepEqual(C.parsePicks("soccer:1:h"), [{ s: "soccer", e: "1", k: "home" }]);
  assert.deepEqual(C.parsePicks("soccer:1:h,soccer:1:a"), [{ s: "soccer", e: "1", k: "home" }], "نفس الماتش مرتين = الأول برك");
  assert.deepEqual(C.parsePicks("basketball:9:d"), [], "ما كاش تعادل في السلة");
  assert.deepEqual(C.parsePicks("soccer:1:x,soccer:2);drop:h,soccer:a b:h,,::"), [], "حتى حرف غريب ما يوصل للـ URL تاع PostgREST");
  assert.equal(C.parsePicks(Array.from({ length: 9 }, (_, i) => `soccer:${i + 1}:a`).join(",")).length, 5);
  assert.deepEqual(C.parsePicks(null), []);
});

test("judge: توقع الـ AI يتحسب غير إذا تختم قبل البداية، والماتش بلا نتيجة ما يبانش", () => {
  const pk = C.parsePicks("soccer:1:h,soccer:2:a,soccer:3:d,soccer:4:h");
  const rows = [row(), row({ eid: "2", score_h: 0, score_a: 0 }), row({ eid: "3", state: "in", score_h: 1, score_a: 1 }), row({ eid: "4" })];
  const preds = [pred(), pred({ match_id: "2", p_home: 0.2, p_away: 0.6 }), pred({ match_id: "3" }), pred({ match_id: "4", created_at: "2026-12-21T19:05:00Z" })];
  const r = C.judge(pk, rows, preds);
  assert.deepEqual(r.lines.map(l => l.e), ["1", "2"], "3 مازال ما كملش، 4 تختم من بعد البداية");
  assert.equal(r.n, 2); assert.equal(r.me, 1); assert.equal(r.ai, 1);
  assert.equal(r.lines[1].o, "draw"); assert.equal(r.lines[1].ai, "away");
});

test("judge: التسوية الرسمية قبل السكور، والرياضة لازم تكون نفسها", () => {
  const r = C.judge(C.parsePicks("soccer:1:a"), [row()], [pred({ outcome: "away" })]);
  assert.equal(r.lines[0].o, "away"); assert.equal(r.me, 1);
  assert.equal(C.judge(C.parsePicks("hockey:1:a"), [row()], [pred()]).n, 0, "rival sport = ماتش آخر");
});

test("aiPick: التعادل غير في الرياضات بثلاث نتائج (نفس duel.js)", () => {
  assert.equal(C.aiPick(pred({ p_home: 0.3, p_draw: 0.4, p_away: 0.3 }), "soccer"), "draw");
  assert.equal(C.aiPick(pred({ p_home: 0.3, p_draw: 0.4, p_away: 0.31 }), "basketball"), "away");
  assert.equal(C.aiPick(pred({ p_home: null }), "soccer"), null);
});

test("الكلام: بلا «كنت قريب» ولا «عاود»، والصدق على اختيارات التيليفون مكتوب في كل لغة", () => {
  for (const l of ["ar", "fr", "en"] as const) {
    const X = C.TX[l];
    assert.ok(X.honest.length > 20);
    assert.equal(C.verdict({ n: 0, me: 0, ai: 0 }, l), X.none);
    assert.equal(C.verdict({ n: 3, me: 2, ai: 1 }, l), X.won);
    assert.equal(C.verdict({ n: 3, me: 1, ai: 1 }, l), X.tie);
    assert.equal(C.verdict({ n: 3, me: 0, ai: 2 }, l), X.lost);
    assert.doesNotMatch(Object.values(X).filter(v => typeof v === "string").join(" "), /قريب|عاود|presque|again|so close|\bbets?\b|\bparis?\b|رهان/i);
  }
  assert.match(C.TX.ar.honest, /تيليفوني/); assert.match(C.TX.en.honest, /phone/);
  assert.equal(C.lang("xx"), "en"); assert.equal(C.lang("ar"), "ar");
});

test("HD.card: غير ماتشات النهار اللي فيها توقع مختوم ونتيجة، مرتبين، 5 بالكثير، بلا اسم", () => {
  const st: any = { v: 1, p: {} };
  for (let i = 0; i < 7; i++) st.p["soccer:" + (10 + i)] = { k: i % 2 ? "away" : "home", kt: `2026-12-21T${String(12 + i).padStart(2, "0")}:00:00Z`, h: "Team A", a: "Team B", s: "soccer", ai: "home", o: "home" };
  st.p["soccer:99"] = { k: "draw", kt: "2026-12-21T10:00:00Z", s: "soccer", ai: null, o: "draw" }; // بلا توقع مختوم
  st.p["soccer:98"] = { k: "home", kt: "2026-12-21T11:00:00Z", s: "soccer", ai: "home" };            // بلا نتيجة
  st.p["soccer:97"] = { k: "home", kt: "2026-12-20T11:00:00Z", s: "soccer", ai: "home", o: "home" }; // نهار آخر
  const u = HD.card(st, "2026-12-21", "ar");
  assert.ok(u.startsWith("/api/card/me?l=ar&p="));
  const p = decodeURIComponent(u.split("&p=")[1]);
  assert.equal(p, "soccer:10:h,soccer:11:a,soccer:12:h,soccer:13:a,soccer:14:h");
  assert.doesNotMatch(u, /Team/);
  assert.equal(C.parsePicks(p).length, 5, "السيرفر يقرا نفس الشكل");
  assert.equal(HD.card(st, "2026-12-22", "ar"), "");
  assert.match(HD.card(st, "2026-12-21", "zz"), /l=en/);
});

test("الصفحة: الزر يبان في شريط اليوم وفي نتيجة البارح، والـ SW تبدّل نسختو وما يحفظش /api", () => {
  const t = rd("public/s/today.js");
  assert.match(t, /cardLink\(dz\(0\)\)/); assert.match(t, /cardLink\(s\.day\)/);
  assert.match(t, /navigator|nav\.share/); assert.match(t, /a\.dimg/);
  assert.match(rd("public/index.html"), /\.dsh\.dimg\{/);
  const sw = rd("public/sw.js"); assert.match(sw, /const V="hadaf-v1[3-9]"/); assert.match(sw, /startsWith\("\/api\/"\)/);
  for (const l of ["ar", "fr", "en"]) assert.ok(HD.TX[l].card);
  const r = rd("app/api/card/me/route.tsx");
  assert.match(r, /parsePicks/); assert.match(r, /void=not\.is\.true/);
  assert.match(rd("lib/duelCardImage.tsx"), /width:1080,height:1350/);
});
