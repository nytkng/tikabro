// شارة «سجل هدف»: رقم صحيح، SVG آمن، تتعرض حتى كي القاعدة طايحة.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { badgeSvg, badgeDays, badgeSnippet } = await import("../lib/badge.ts");
test("الرقم والنسبة بالعربية والفرنسية والإنجليزية", () => {
  const ar = badgeSvg("ar", 312, 480, 30);
  assert.match(ar, /سجل هدف · 65%/); assert.match(ar, /صاب 312 من 480 توقع مختوم · آخر 30 يوم/); assert.match(ar, /direction="rtl"/); assert.match(ar, /x="346" y="22"[^>]*text-anchor="start"/);
  assert.match(badgeSvg("en", 312, 480, 7), /Right on 312 of 480 sealed picks · last 7 days/);
  assert.match(badgeSvg("fr", 1, 2, 90), /1 justes sur 2/);
});
test("القاعدة طايحة ولا رقم غالط = 'يتحسب' بلا نسبة", () => {
  for (const [h, n] of [[null, null], [5, 0], [9, 3], [-1, 3]] as const) { const s = badgeSvg("en", h as any, n as any, 30); assert.match(s, /Record loading/); assert.doesNotMatch(s, /%</); }
});
test("الأيام المسموحة برك، والسطر يرجع لـ /ai", () => {
  assert.equal(badgeDays("7"), 7); assert.equal(badgeDays("90"), 90); assert.equal(badgeDays("365"), 30); assert.equal(badgeDays(null), 30);
  const s = badgeSnippet("https://x.dev", "ar", 30);
  assert.equal(s, '<a href="https://x.dev/ai?r=badge" target="_blank" rel="noopener"><img src="https://x.dev/api/badge?l=ar&d=30" width="360" height="72" alt="سجل هدف" loading="lazy"></a>');
});
test("الـ route: SVG مخبّي ساعة، nosniff، و CSP بلا سكريبت", () => {
  const r = readFileSync(new URL("../app/api/badge/route.ts", import.meta.url), "utf8");
  assert.match(r, /image\/svg\+xml/); assert.match(r, /s-maxage=3600/); assert.match(r, /nosniff/); assert.match(r, /default-src 'none'/);
  assert.match(r, /\.catch\(\(\)=>\[null,null\] as const\)/);
  assert.doesNotMatch(badgeSvg("en", 1, 2, 30), /<script|on\w+=/i);
});
