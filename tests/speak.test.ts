// «اسمع التحليل» (idea 039): نفس الأرقام، تكرارات طبيعية، بلا وعود.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { matchSpeech, VOICE_LANG } = await import("../lib/speak.ts");
const base = { home: "الجزائر", away: "مصر", h: 58, d: 24, a: 18, hasDraw: true, sealed: true, post: false };
test("بالدارجة: المرشح، 6 من 10، التعادل، ومختوم", () => {
  const s = matchSpeech("ar", base);
  assert.equal(s, "الجزائر ضد مصر. الذكاء الاصطناعي يميل لـ الجزائر، تقريباً 6 مرات من 10. التعادل، تقريباً 2 مرات من 10. هاد التوقع تختم قبل الماتش، وما يتبدلش.");
});
test("ماتش متقارب، بلا تعادل، كمل، وبالفرنسية والإنجليزية", () => {
  assert.match(matchSpeech("ar", { ...base, h: 41, d: 30, a: 29 }), /ماتش متقارب/);
  const two = matchSpeech("en", { ...base, home: "Lakers", away: "Celtics", h: 35, d: 0, a: 65, hasDraw: false, post: true });
  assert.equal(two, "Lakers versus Celtics. The AI leans to Celtics: about 7 times in 10. The match is over: the result is on the page.");
  assert.match(matchSpeech("fr", base), /environ 6 fois sur 10/);
  assert.equal(VOICE_LANG.ar, "ar");
});
test("ما نقولوش 10 من 10 ولا 0، والأسماء تتنظف، وبلا كلمات رهان", () => {
  const s = matchSpeech("ar", { ...base, home: "<b>X</b>", h: 99, d: 1, a: 0 });
  assert.match(s, /9 مرات من 10/); assert.doesNotMatch(s, /[<>]/);
  for (const l of ["ar", "fr", "en"] as const) assert.doesNotMatch(matchSpeech(l, base), /مضمون|guarant|garanti|bet|pari|رهان/i);
});
test("الزر في صفحة الماتش، ويختفي بلا صوت", () => {
  const c = readFileSync(new URL("../components/ListenButton.tsx", import.meta.url), "utf8");
  assert.match(c, /if\(!ok\)return null;/); assert.match(c, /s\.cancel\(\)/);
  assert.match(readFileSync(new URL("../app/match/[id]/page.tsx", import.meta.url), "utf8"), /<ListenButton text=\{matchSpeech\(lang,/);
});
