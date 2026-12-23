// «كون متنبّئ» (idea 041): المجموع ديما 100، Brier نفس تاع الذكاء، والختم قبل الكيك-أوف برك.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { setSide, norm, brier } = await import("../lib/forecast.ts");
const sum = (p: any) => p.h + p.d + p.a;
test("تحريك مؤشر يوزّع الباقي على قد النسبة، والمجموع 100", () => {
  const p = setSide({ h: 40, d: 25, a: 35 }, "h", 70, true);
  assert.equal(p.h, 70); assert.equal(sum(p), 100); assert.ok(p.a > p.d);
  const q = setSide({ h: 100, d: 0, a: 0 }, "h", 20, true); assert.equal(sum(q), 100); assert.equal(q.d + q.a, 80);
  const two = setSide({ h: 50, d: 0, a: 50 }, "a", 80, false); assert.deepEqual(two, { h: 20, d: 0, a: 80 });
  assert.equal(setSide({ h: 50, d: 0, a: 50 }, "d", 30, false).d, 0);
  for (let i = 0; i < 200; i++) { const r = setSide({ h: 33, d: 33, a: 34 }, (["h", "d", "a"] as const)[i % 3], (i * 37) % 101, true); assert.equal(sum(r), 100); assert.ok(r.h >= 0 && r.d >= 0 && r.a >= 0); }
});
test("norm و Brier", () => {
  assert.deepEqual(norm({ h: 0, d: 0, a: 0 }, true), { h: 34, d: 33, a: 33 });
  assert.equal(sum(norm({ h: 3, d: 1, a: 1 }, true)), 100);
  assert.equal(brier({ h: 100, d: 0, a: 0 }, "home"), 0); assert.equal(brier({ h: 0, d: 0, a: 100 }, "home"), 2);
  assert.equal(brier({ h: 60, d: 20, a: 20 }, "home"), 0.24);
});
test("المكوّن: ما يختمش بعد الكيك-أوف، يحفظ في التيليفون برك، وبلا كلمات رهان", () => {
  const c = readFileSync(new URL("../components/ForecastSliders.tsx", import.meta.url), "utf8");
  assert.match(c, /const locked=Date\.now\(\)>=Date\.parse\(kickoff\)\|\|!!outcome;/); assert.match(c, /if\(locked\)return;/);
  assert.match(c, /localStorage\.setItem\(KEY/); assert.doesNotMatch(c, /fetch\(/);
  const i = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
  const fc = i.split("\n").filter(l => l.includes('"fc.')).join("\n"); assert.doesNotMatch(fc, /رهان|pari|bet\b|مضمون|guarant/i);
});
