// عطب 2026-12-10 (لقطة المالك): زر ليموني بكتيبة بيضا ما تتقراش في صفحة الماتش.
// السبب: قاعدة a{color:inherit} برّا الطبقات تغلب أي text-* تاع Tailwind (هوما في @layer utilities) على كل رابط.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const css=readFileSync(new URL("../app/globals.css",import.meta.url),"utf8");

test("link colour reset lives in @layer base, so text-* utilities win on links", ()=>{
  assert.match(css,/@layer base\{a\{color:inherit;text-decoration:none\}\}/);
  // ما كانش قاعدة عنصر (a, p, span, h1…) تحط اللون برّا الطبقات
  for(const line of css.split("\n")){
    if(line.startsWith("@layer"))continue;
    assert.doesNotMatch(line,/^(a|p|span|h[1-6]|li|label)\s*(,[^{]*)?\{[^}]*\bcolor:/,line.slice(0,80));
  }
});
