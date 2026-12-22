// فكرة 030: رابط الواتساب يورّي البطاقة. الصفحة /c ما تحط حتى حاجة من الرابط في HTML غير اللي فات على parsePicks.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const HD = require("../public/s/duel.js");
const HB = require("../public/s/back.js");
const { previewHtml } = await import("../lib/linkPreview.ts");

test("og:image = بطاقة نفس الماتشات، noindex، ويحوّل للرئيسية بـ r=duel", () => {
  const h = previewHtml("?l=ar&p=soccer:12:h,nba:7:a");
  assert.match(h, /og:image" content="https:\/\/tikabro\.thenytkng\.workers\.dev\/api\/card\/me\?l=ar&amp;p=soccer%3A12%3Ah%2Cnba%3A7%3Aa"/);
  assert.match(h, /name="robots" content="noindex"/);
  assert.match(h, /url=\/\?r=duel/); assert.match(h, /dir="rtl"/);
});

test("رابط مخدوم ولا فارغ = معاينة الموقع العادية، وحتى حرف خطير ما يدخل", () => {
  const h = previewHtml('?l="><script>&p=soccer:1:h"><script>alert(1)</script>');
  assert.doesNotMatch(h, /<script/i); assert.match(h, /opengraph-image/); assert.match(h, /lang="en"/);
  assert.match(previewHtml(""), /opengraph-image/);
});

test("زر الواتساب يبعث /c كي تكون بطاقة، وإلا الرابط القديم", () => {
  const s = { both: 2, meB: 1, ai: 1 };
  const u = "/api/card/me?l=fr&p=soccer%3A1%3Ah";
  assert.match(decodeURIComponent(HD.wa(s, "fr", u)), /https:\/\/hadafbro\.pages\.dev\/c\?l=fr&p=soccer%3A1%3Ah$/);
  assert.match(decodeURIComponent(HD.wa(s, "fr", "")), /\?r=duel$/);
  assert.match(decodeURIComponent(HB.wa(s, "ar", u)), /pages\.dev\/c\?l=fr/);
  assert.match(decodeURIComponent(HB.wa(s, "ar")), /\?r=duel$/);
});
