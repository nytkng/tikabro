// V21-1 (فكرة 046): صفحة طاحت بـ 5xx ولا بلا شبكة → آخر نسخة شافها التليفون مع شريط هادي، ولا شاشة هدف بدل الغلطة الخام.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const src = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
function load(language = "ar") {
  const ctx: any = { self: { addEventListener() {}, navigator: { language }, registration: {} }, caches: {}, location: { origin: "http://x" }, Headers, Response, URL, String, Number, Date, isFinite, Promise };
  vm.createContext(ctx); vm.runInContext(src, ctx); return ctx;
}

test("sw: الشريط يتحط بعد <body> بلغة الصفحة، بالوقت، ويقول بلي المختوم ما يتبدلش", () => {
  const { banner } = load();
  const at = new Date(2026, 11, 24, 2, 14).getTime();
  const ar = banner('<html lang="ar" dir="rtl"><head></head><body class="x"><main>M</main></body></html>', String(at));
  assert.match(ar, /<body class="x"><div id="hadaf-saved" role="status" dir="rtl"/);
  assert.ok(ar.includes("نسخة محفوظة من 02:14") && ar.includes("التوقعات المختومة ما تتبدّلش"));
  assert.ok(ar.indexOf("hadaf-saved") < ar.indexOf("<main>"));
  const fr = banner('<html lang="fr"><body><p>x</p></body></html>', String(at));
  assert.ok(fr.includes("Copie enregistrée de 02:14") && fr.includes('dir="ltr"'));
  // نسخة قديمة بلا وقت (من v17): «نسخة محفوظة» بلا ساعة، وما تطيحش
  assert.ok(banner('<html lang="en"><body></body></html>', null).includes("Saved copy · sealed picks"));
  assert.doesNotMatch(banner('<html lang="en"><body></body></html>', null), /NaN|undefined/);
});

test("sw: شاشة هدف كي ما كاين حتى نسخة: لغة التليفون، بلا كلمات رهان، noindex", () => {
  const { down } = load();
  const a = down("ar-DZ", false), f = down("fr-FR", true), z = down("xx", false);
  assert.ok(a.includes("الموقع ياخذ نفس") && a.includes('dir="rtl"') && a.includes('href="/"'));
  assert.ok(f.includes("Pas de connexion") && f.includes('lang="fr"'));
  assert.ok(z.includes('lang="ar"')); // لغة ما نعرفوهاش → العربية
  for (const h of [a, f, z]) { assert.match(h, /noindex/); assert.doesNotMatch(h, /pari|bet\b|رهان|مراهنة/i); }
});

test("sw: 5xx ولا شبكة طاحت → saved(); الصفحة الصالحة تتحفظ بوقتها؛ الإصدار v18", () => {
  assert.match(src, /const V="hadaf-v18"/);
  assert.match(src, /fetch\(req\)\.then\(r=>\{if\(r\.ok\)\{keep\(req,r\);return r\}return r\.status>=500\?saved\(req,u,false\):r\}\)\.catch\(\(\)=>saved\(req,u,true\)\)/);
  assert.match(src, /h\.set\(AT,String\(Date\.now\(\)\)\)/);
  // /api/ ما يتحفظش أبدا (التوقعات والعدّاد دايما من الشبكة)
  assert.match(src, /u\.pathname\.startsWith\("\/api\/"\)\)return/);
});
