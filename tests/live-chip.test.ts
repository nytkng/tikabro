// «مباشر» + رياضة بلا ماتش مباشر كانت تعطي شاشة فارغة والزوج مضويين (سكرين المالك 24/12).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const js = readFileSync(new URL("../public/s/today.js", import.meta.url), "utf8");
test("render يطفي «مباشر» كي الرياضة المختارة ما فيها حتى ماتش مباشر", () => {
  assert.match(js, /function render\(\)\{if\(!loaded\)return;if\(only==="live"&&sport&&!liveIn\(sport\)\)only="";/);
  assert.match(js, /function liveIn\(sp\)\{return data\.some\(function\(m\)\{return m\.st==="in"&&\(!sp\|\|m\.s===sp\)\}\)\}/);
  assert.match(js, /\(lvAll\?'<button class="chip'\+\(only==="live"\?" on":""\)/); // الزر يبان غير كي كاين مباشر
  assert.match(readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"), /const V="hadaf-v1[7-9]"/);
});
