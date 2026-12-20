// «تحدّى الـ AI» (public/s/duel.js): اختيار بلا تسجيل، يتقفل كي يبدا الماتش، والمقارنة مع الـ AI غير على نفس الماتشات المختومة.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const HD = require("../public/s/duel.js");
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

const K = "2026-12-20T19:00:00Z", T0 = Date.parse(K);
const m = (o: any = {}) => ({ s: "soccer", e: "1", sl: "eng.1", h: "Arsenal", a: "Chelsea", k: K, st: "pre", ...o });
function mem() { const d: Record<string, string> = {}; return { getItem: (k: string) => d[k] ?? null, setItem: (k: string, v: string) => { d[k] = v; } }; }

test("يختار قبل البداية برك، ويقدر يبدّل حتى البداية، ومن بعد مقفول", () => {
  let st = HD.empty();
  st = HD.set(st, m(), "home", T0 - 3600e3); assert.equal(HD.get(st, m()).k, "home");
  st = HD.set(st, m(), "draw", T0 - 60e3); assert.equal(HD.get(st, m()).k, "draw");
  assert.equal(HD.set(st, m(), "away", T0), null, "عند البداية: مقفول");
  assert.equal(HD.set(st, m(), "away", T0 + 1), null);
  assert.equal(HD.set(st, m({ st: "in" }), "away", T0 - 60e3), null, "ماتش بدا (حتى لو الساعة تقول لا)");
  assert.equal(HD.set(st, m(), "x", T0 - 60e3), null);
  assert.equal(HD.set(st, m({ s: "basketball" }), "draw", T0 - 60e3), null, "ما كاش تعادل في السلة");
});

test("set ما يبدّلش الحالة القديمة (نسخة جديدة)", () => {
  const a = HD.empty(), b = HD.set(a, m(), "home", T0 - 1e3);
  assert.deepEqual(a.p, {}); assert.ok(b.p["soccer:1"]);
});

test("النتيجة: التسوية الرسمية أولا، وإلا السكور النهائي، وما كاش نتيجة قبل النهاية", () => {
  assert.equal(HD.outcome(m({ o: "away", st: "post", sh: 3, sa: 0 })), "away");
  assert.equal(HD.outcome(m({ st: "post", sh: 2, sa: 1 })), "home");
  assert.equal(HD.outcome(m({ st: "post", sh: 1, sa: 1 })), "draw");
  assert.equal(HD.outcome(m({ st: "in", sh: 2, sa: 0 })), null);
  assert.equal(HD.outcome(m({ st: "post", sh: null, sa: 1 })), null);
});

test("الحصيلة: المقارنة وجه لوجه غير على الماتشات اللي فيها توقع مختوم", () => {
  let st = HD.empty();
  const a = m({ e: "1" }), b = m({ e: "2" }), c = m({ e: "3" }), d = m({ e: "4" });
  for (const [x, k] of [[a, "home"], [b, "away"], [c, "home"], [d, "draw"]] as const) st = HD.set(st, x, k, T0 - 1e3);
  HD.sync(st, [
    { ...a, st: "post", p: [0.6, 0.2, 0.2], o: "home" },   // أنا ✓، AI ✓
    { ...b, st: "post", p: [0.5, 0.3, 0.2], o: "away" },   // أنا ✓، AI ✗
    { ...c, st: "post", sh: 0, sa: 1 },                      // بلا توقع مختوم: يتحسب لي، ماشي في المقارنة
    { ...d, st: "pre" },                                     // مازال
  ]);
  const s = HD.score(st, HD.dayOf(K));
  assert.deepEqual(s, { n: 4, done: 3, me: 2, meB: 2, ai: 1, both: 2, open: 1 });
  assert.equal(HD.verdict(s, "en"), "You beat the AI today");
  const w = decodeURIComponent(HD.wa(s, "ar"));
  assert.match(w, /^https:\/\/wa\.me\/\?text=/); assert.match(w, /hadafbro\.pages\.dev\/\?r=duel/);
  assert.equal(HD.wa({ ...s, both: 0 }, "ar"), "", "ما نبارتاجيو والو قبل ما تكون مقارنة");
  assert.equal(HD.verdict({ ...s, both: 0 }, "ar"), HD.TX.ar.wait);
  // اختيار مفتوح تاع غدوة يبان «مازال» في حصيلة اليوم؛ المحسوم تاع البارح لا
  const tm = m({ e: "9", k: "2026-12-21T19:00:00Z" });
  st = HD.set(st, tm, "home", T0 - 1e3);
  assert.equal(HD.score(st, HD.dayOf(K)).open, 2);
  assert.equal(HD.score(st, "2026-12-22").n, 0);
});

test("التخزين: مفتاح واحد، يرجع فارغ كي يكون خامج، وينظّف بعد 14 يوم", () => {
  const ls = mem(); let st = HD.set(HD.empty(), m(), "home", T0 - 1e3); HD.save(ls, st);
  assert.equal(HD.get(HD.load(ls), m()).k, "home");
  ls.setItem(HD.KEY, "{bad"); assert.deepEqual(HD.load(ls), HD.empty());
  assert.equal(HD.prune(st, T0 + 15 * 864e5), true); assert.deepEqual(st.p, {});
});

test("الكلام: بلا مراهنة ولا «كنت قريب» ولا تعويض", () => {
  const src = rd("public/s/duel.js").split("\n").filter(l => !l.trim().startsWith("//")).join("\n");
  assert.doesNotMatch(src, /قريب|عوّض|تعويض|almost|so close|win back|presque|stake|mise|رهان/i);
  assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|sendBeacon/, "صفر طلب للسيرفر");
});

test("الصفحة الثابتة تحمّل duel.js قبل today.js، والـ SW يحفظو", () => {
  const html = rd("public/index.html"), sw = rd("public/sw.js"), today = rd("public/s/today.js");
  assert.ok(html.indexOf('src="/s/duel.js"') > 0 && html.indexOf('src="/s/duel.js"') < html.indexOf('src="/s/today.js"'));
  assert.match(sw, /"\/s\/duel\.js"/);
  assert.match(today, /duelBox\(m\)\+'<ul class="facts">/); assert.match(today, /if\(dlg\.open\)return;/);
});
