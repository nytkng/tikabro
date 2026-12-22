// «احفظ سجلّي» (V14-5): غير الماتشات اللي مازال ما بداتش تتختم في الحساب، والوقت من القاعدة؛ الباقي يبقى في التيليفون.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const HD = require("../public/s/duel.js");
const HC = require("../public/s/count.js");
const S = await import("../lib/duelSave.ts");
const { COUNT_KINDS } = await import("../lib/counts.ts");
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

const NOW = Date.parse("2026-12-22T12:00:00Z");
const row = (o: any = {}) => ({ eid: "1", sport: "soccer", slug: "eng.1", league_id: "700", kickoff: "2026-12-22T20:00:00Z", state: "pre", ...o });

test("planSave: غير pre وبعد دقيقة على الأقل؛ البطولة والوقت من القاعدة", () => {
  const rows = [row(), row({ eid: "2", state: "in" }), row({ eid: "3", kickoff: "2026-12-22T12:00:30Z" }), row({ eid: "4", kickoff: "2026-12-22T11:00:00Z" }),
    row({ eid: "5", sport: "basketball", slug: null, league_id: "nba" }), row({ eid: "6", slug: null, league_id: null })];
  const r = S.planSave("soccer:1:h,soccer:2:a,soccer:3:h,soccer:4:d,basketball:5:a,soccer:6:h,soccer:7:h", rows, NOW);
  assert.deepEqual(r.seal.map(s => s.e), ["1", "5"]);
  assert.equal(r.late, 5, "بدا، قريب بزاف، فات، بلا بطولة، ماشي في القاعدة");
  assert.deepEqual(r.seal[0], { s: "soccer", e: "1", league: "eng.1", kickoff: "2026-12-22T20:00:00Z", pick: "home" });
  assert.equal(r.seal[1].league, "nba", "بلا slug نستعملو league_id");
});

test("planSave: الرياضة لازم تطابق (نفس eid في رياضة أخرى ما يتختمش)، بلا تعادل في السلة، 20 بالكثير", () => {
  assert.equal(S.planSave("hockey:1:h", [row()], NOW).seal.length, 0);
  assert.equal(S.planSave("basketball:5:d", [row({ eid: "5", sport: "basketball" })], NOW).n, 0);
  const many = Array.from({ length: 30 }, (_, i) => `soccer:${i + 1}:a`).join(","), rows = Array.from({ length: 30 }, (_, i) => row({ eid: String(i + 1) }));
  assert.equal(S.planSave(many, rows, NOW).seal.length, S.SAVE_MAX);
  assert.equal(S.planSave("soccer:1);drop:h", [row()], NOW).n, 0, "حتى حرف غريب ما يوصل لـ PostgREST");
});

test("HD.saveList: غير اللي مازال ما بداش وما تحفظش، الأقرب أولا؛ markSaved + تبديل الاختيار يرجّعو", () => {
  const m = (e: string, k: string, st = "pre") => ({ s: "soccer", e, k, st, h: "A", a: "B" });
  let st = HD.empty();
  st = HD.set(st, m("2", "2026-12-22T21:00:00Z"), "away", NOW);
  st = HD.set(st, m("1", "2026-12-22T19:00:00Z"), "draw", NOW);
  st = HD.set(st, m("3", "2026-12-22T12:00:30Z"), "home", NOW);
  st.p["soccer:9"] = { k: "home", at: "", kt: "2026-12-21T19:00:00Z", h: "", a: "", s: "soccer", o: "home", ai: "home" };
  assert.deepEqual(HD.saveList(st, NOW), ["soccer:1:d", "soccer:2:a"], "3 يبدا بعد 30 ثانية، 9 كمل");
  assert.equal(HD.markSaved(st, ["soccer:1", "soccer:404"]), true);
  assert.deepEqual(HD.saveList(st, NOW), ["soccer:2:a"]);
  assert.equal(HD.savedN(st, NOW), 1);
  assert.equal(HD.markSaved(st, ["soccer:1"]), false, "مرة وحدة برك");
  st = HD.set(st, m("1", "2026-12-22T19:00:00Z"), "home", NOW);
  assert.deepEqual(HD.saveList(st, NOW), ["soccer:1:h", "soccer:2:a"], "بدّل رايو قبل البداية = يتبعث من جديد");
  for (const l of ["ar", "fr", "en"]) { const X = HD.SX[l]; assert.ok(X.btn && X.hint && X.late && X.err && X.ok(2).includes("2"), l); }
});

test("عدّاد: duel_save و duel_saved في المتصفح والسيرفر", () => {
  const s = HC.empty(); HC.saveTap(s); HC.saved(s); assert.deepEqual(s.q, { duel_save: 1, duel_saved: 1 });
  assert.ok(COUNT_KINDS.includes("duel_save") && COUNT_KINDS.includes("duel_saved"));
  assert.match(rd("scripts/autopilot.py"), /"duel_save", "duel_saved"/);
});

test("الراوت: حساب لازم، نفس الموقع، حد في الساعة، make_pick، والوقت من matches", () => {
  const r = rd("app/api/pick/save/route.ts");
  for (const x of ["verifyCookie", "limit(`save:player:", "sec-fetch-site", "rpc/make_pick", "matches?eid=in.", "planSave("]) assert.ok(r.includes(x), x);
  const t = rd("public/s/today.js");
  for (const x of ["/api/pick/save", "hadaf_save_go", "resumeSave()", 'id="dsave"', "CT.saved()"]) assert.ok(t.includes(x), x);
  assert.ok(!/Date\.parse\(b\?|b\.kickoff|b\?\.kickoff/.test(r), "ما ناخذوش وقت البداية من التيليفون");
});
