// /insights و /learn: القاعدة تصفّي بدل ما الـ Worker يفكّ آلاف السطور (smoke أحمر: 503 على الجوج، 25/12).
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { window3, insightFilters, missPaths, settledCountPath, topMisses } = await import("../lib/lean.ts");
const learn = readFileSync(new URL("../app/learn/page.tsx", import.meta.url), "utf8");
const insights = readFileSync(new URL("../app/insights/page.tsx", import.meta.url), "utf8");

test("حدود الأيام بتوقيت الجزائر (UTC+1)", () => {
  const w = window3("2026-12-25");
  assert.equal(w.yStart, "2026-12-23T23:00:00.000Z");
  assert.equal(w.tStart, "2026-12-24T23:00:00.000Z");
  assert.equal(w.tEnd, "2026-12-25T23:00:00.000Z");
  assert.equal(w.end, "2026-12-26T23:00:00.000Z");
});

test("الرادار: الجاية من الآن حتى آخر غدوة وعندها سجل، البارح خلص بالنتيجة، المباشر عدّ برك", () => {
  const f = insightFilters("2026-12-25", "2026-12-25T12:00:00.000Z");
  assert.match(f.upcoming, /kickoff=gt\.2026-12-25T12%3A00%3A00\.000Z/);
  assert.match(f.upcoming, /kickoff=lt\.2026-12-26T23%3A00%3A00\.000Z/);
  assert.match(f.upcoming, /state=eq\.pre&home_rec=not\.is\.null&away_rec=not\.is\.null/);
  assert.match(f.yesterday, /state=eq\.post/); assert.match(f.yesterday, /score_h=not\.is\.null&score_a=not\.is\.null/);
  assert.match(f.live, /^matches\?.*state=eq\.in&select=sport&/);
});

test("الأخطاء: 3 أسئلة صغيرة (وحدة لكل جهة) مرتّبة بالثقة في القاعدة، والعدّ بلا سطور", () => {
  const p = missPaths("2026-12-11T12:00:00.000Z", "match_id", 12);
  assert.equal(p.length, 3);
  for (const k of ["home", "draw", "away"]) {
    const q = p.find(x => x.includes(`pick=eq.${k}`))!;
    assert.ok(q, k);
    assert.match(q, new RegExp(`p_${k}=gte\\.0\\.55&outcome=neq\\.${k}`));
    assert.match(q, new RegExp(`order=p_${k}\\.desc`)); assert.match(q, /limit=12$/);
    assert.match(q, /void=eq\.false/);
  }
  assert.match(settledCountPath("x"), /select=match_id$/);
});

test("topMisses: الأعلى ثقة أولا، بلا تكرار، و12 برك (حتى الاحتمالات بالمئة)", () => {
  const r = (id: string, pick: "home" | "draw" | "away", ph: number, pd: number | null, pa: number, d = "2026-12-20") => ({ match_id: id, pick, p_home: ph, p_draw: pd, p_away: pa, kickoff: d });
  const home = [r("a", "home", 0.9, 0.05, 0.05), r("b", "home", 0.6, 0.2, 0.2)];
  const away = [r("c", "away", 0.1, 0.1, 0.8), r("a", "home", 0.9, 0.05, 0.05)];
  const draw = [r("d", "draw", 20, 58, 22)];
  const out = topMisses([home, draw, away, null]);
  assert.deepEqual(out.map(x => x.r.match_id), ["a", "c", "b", "d"]);
  assert.equal(out[3].pm, 0.58); assert.equal(out[0].k, "home");
  const many = Array.from({ length: 30 }, (_, i) => r("m" + i, "home", 0.56 + i / 100, 0.2, 0.2));
  assert.equal(topMisses([many]).length, 12);
  assert.equal(topMisses([[r("low", "home", 0.5, 0.3, 0.2)]]).length, 0);
});

test("الصفحات ما بقاوش يقراو أيام كاملة ولا 1000 توقع", () => {
  assert.doesNotMatch(insights, /getDay\(/);
  assert.match(insights, /leanMatches\(f\.upcoming/);
  assert.doesNotMatch(learn, /limit=5000/); assert.doesNotMatch(learn, /limit=20000/);
  assert.match(learn, /missPaths\(since,sel\)/); assert.match(learn, /dbCount\(settledCountPath\(since\)\)/);
});
