// «ارجع غدوة» (public/s/back.js، V14-3): نتيجة البارح تبان كي يرجع، ماتشات غدوة، تذكير واحد، وسلسلة هادئة بلا ضغط.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const HB = require("../public/s/back.js"), HD = require("../public/s/duel.js"), CAL = require("../public/s/cal.js"), HC = require("../public/s/count.js");
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const at = (iso: string) => Date.parse(iso), H = 36e5, D = 864e5;
const NOW = at("2026-12-21T12:00:00Z"); // 13:00 في الجزائر
const m = (e: string, k: string, o: any = {}) => ({ s: "soccer", e, sl: "eng.1", l: "PL", h: "H" + e, a: "A" + e, k, st: "pre", ...o });
const picks = (...x: any[]) => ({ v: 1, p: Object.fromEntries(x.map(([e, kt, k, o, ai]) => ["soccer:" + e, { k, kt, o, ai, s: "soccer" }])) });

test("due: غير الاختيارات بلا نتيجة، من بعد 3 سوايع، 3 أيام بالكثير، نهارين، ومرة في الساعة", () => {
  const st = picks(["1", "2026-12-20T19:00:00Z", "home"], ["2", "2026-12-20T15:00:00Z", "home", "home"], ["3", "2026-12-21T10:00:00Z", "home"], ["4", "2026-12-16T10:00:00Z", "home"], ["5", "2026-12-22T18:00:00Z", "home"]);
  const s = HB.empty(); assert.deepEqual(HB.due(st, s, NOW), ["2026-12-20"]);
  s.c["2026-12-20"] = NOW; assert.deepEqual(HB.due(st, s, NOW + 59 * 6e4), []); assert.deepEqual(HB.due(st, s, NOW + H), ["2026-12-21", "2026-12-20"]);
  assert.deepEqual(HB.due(HD.empty(), HB.empty(), NOW), [], "اللي ما لعبش = صفر طلب زايد");
  const many = picks(["1", "2026-12-20T19:00:00Z", "home"], ["2", "2026-12-19T19:00:00Z", "home"], ["3", "2026-12-18T19:00:00Z", "home"]);
  assert.deepEqual(HB.due(many, HB.empty(), NOW), ["2026-12-20", "2026-12-19"]);
  const old = HB.empty(); old.c = { "2026-12-01": NOW - 20 * D }; HB.due(st, old, NOW); assert.deepEqual(old.c, {}, "الذاكرة ما تكبرش");
});

test("البارح كاملة: لعب، نسى، رجع غدوة من ذاك، والنتيجة تتحسب من hadaf_day", () => {
  const k1 = "2026-12-20T19:00:00Z", k2 = "2026-12-20T20:00:00Z"; let st = HD.empty();
  st = HD.set(st, m("1", k1), "home", at(k1) - H); st = HD.set(st, m("2", k2), "away", at(k2) - H);
  assert.equal(HB.last(st, NOW), null, "بلا نتيجة ما نقولو والو");
  assert.equal(HD.sync(st, [m("1", k1, { st: "post", sh: 2, sa: 0, o: "home", p: [.2, .3, .5] }), m("2", k2, { st: "post", sh: 1, sa: 0, o: "home", p: [.6, .2, .2] })]), true);
  const s = HB.last(st, NOW); assert.deepEqual(s, { day: "2026-12-20", done: 2, me: 1, meB: 1, ai: 1, both: 2, y: true });
  assert.equal(HB.verdict(s, "en"), "Level with the AI"); assert.match(decodeURIComponent(HB.wa(s, "ar")), /r=duel$/);
  assert.deepEqual(HB.due(st, HB.empty(), NOW), []);
});

test("last: آخر نهار برك، ماشي اليوم، وما يفوتش 3 أيام؛ بلا ختم = بلا مقارنة وبلا بارتاج", () => {
  assert.equal(HB.last(picks(["1", "2026-12-21T09:00:00Z", "home", "home", "home"]), NOW), null);
  assert.equal(HB.last(picks(["1", "2026-12-16T19:00:00Z", "home", "home", "home"]), NOW), null);
  const s = HB.last(picks(["1", "2026-12-18T19:00:00Z", "home", "away", "away"], ["2", "2026-12-19T19:00:00Z", "home", "home", null]), NOW);
  assert.equal(s.day, "2026-12-19"); assert.equal(s.y, false); assert.equal(s.both, 0); assert.equal(HB.wa(s, "ar"), ""); assert.equal(HB.verdict(s, "ar"), "");
  // 23:30 UTC = نهار جديد في الجزائر
  assert.equal(HB.last(picks(["1", "2026-12-19T23:30:00Z", "home", "home", "home"]), NOW).day, "2026-12-20");
});

test("السلسلة: +1 في النهار، يوم فايت = تبدا من جديد، وما تبان غير كي يلعب اليوم", () => {
  const s = HB.empty(); HB.played(s, NOW); HB.played(s, NOW + H); assert.equal(s.sn, 1); assert.equal(HB.streak(s, NOW), 0);
  HB.played(s, NOW + D); assert.equal(HB.streak(s, NOW + D), 2); assert.equal(HB.streak(s, NOW + 2 * D), 0, "ما لعبش اليوم: ما نقولو والو");
  HB.played(s, NOW + 3 * D); assert.equal(s.sn, 1);
  assert.match(HB.TX.ar.st(2), /يومين/); assert.match(HB.TX.ar.st(3), /أيام/); assert.match(HB.TX.ar.st(12), /يوم/);
});

test("ماتشات غدوة: 3 بالكثير، الكبار أولا، بترتيب الوقت، بلا ماتشات الليل وبلا اللي بداو", () => {
  const rank = (k: string) => k === "eng.1" ? 1 : 99, T = "2026-12-22T";
  const data = [m("a", T + "12:00:00Z", { sl: "x" }), m("b", T + "20:00:00Z"), m("c", T + "18:00:00Z"), m("d", T + "00:30:00Z"), m("e", "2026-12-21T20:00:00Z"), m("f", T + "15:00:00Z", { sl: "y" }), m("g", "2026-12-23T18:00:00Z"), m("h", T + "13:00:00Z", { st: "in" })];
  assert.deepEqual(HB.next(data, HD.can, NOW, rank).map((x: any) => x.e), ["a", "c", "b"]);
  assert.deepEqual(HB.next([], HD.can, NOW, rank), []); assert.equal(HB.event([], "ar"), null);
});

test("التذكير: حدث واحد عند أول ماتش، تنبيه ساعة قبل، ورابط r=cal", () => {
  const ev = HB.event([m("c", "2026-12-22T18:00:00Z"), m("b", "2026-12-22T20:00:00Z")], "ar"), t = CAL.ics({ ...ev, now: NOW }).replace(/\r\n /g, "");
  assert.equal((t.match(/BEGIN:VEVENT/g) || []).length, 1); assert.match(t, /DTSTART:20261222T180000Z/); assert.match(t, /TRIGGER:-PT60M/); assert.match(t, /UID:back-2026-12-22@/);
  assert.match(t, /Hc × Ac\\nHb × Ab/); assert.match(t, /URL:https:\/\/hadafbro\.pages\.dev\/\?r=cal/);
  assert.match(CAL.ics({ ...ev, alarm: "1\r\nX:evil" }), /TRIGGER:-PT15M/);
  const s = HC.empty(); HC.visit(s, NOW, "?r=cal"); HC.remind(s); assert.deepEqual(s.q, { visit: 1, visit_ref_cal: 1, duel_remind: 1 });
});

test("الكلام: بلا ضغط، بلا «كنت قريب»، بلا «عوّض»، وبلا «أكبر ماتشات»", () => {
  const all = JSON.stringify(HB.TX, (_k, v) => typeof v === "function" ? v(3, 2, 4) : v);
  assert.doesNotMatch(all, /ما تضيّع|تخسر|عوّض|كنت قريب|أكبر|perds pas|presque|revanche|don't lose|almost|so close|win back|biggest/i);
  for (const L of ["ar", "fr", "en"]) assert.deepEqual(Object.keys(HB.TX[L]).sort(), Object.keys(HB.TX.ar).sort());
});

test("الصفحة: back.js و cal.js قبل today.js، محفوظين بلا انترنت، وكلش يخدم بلا HB", () => {
  const html = rd("public/index.html"), t = html.indexOf('src="/s/today.js"');
  for (const f of ["back", "cal"]) { const i = html.indexOf(`src="/s/${f}.js"`); assert.ok(i > 0 && i < t, f); assert.match(rd("public/sw.js"), new RegExp(`"/s/${f}\\.js"`)); }
  const today = rd("public/s/today.js"); assert.match(today, /HBX=HDX&&LS&&window\.HB\|\|null/); assert.match(today, /if\(!HBX\|\|BS\.sd!==dz\(0\)\)return ""/);
});
