// الصفحة الثابتة "/" (public/index.html): بلا Worker، بلا سكريبت مدمج (CSP)، بلا سر، والبوابة تبعث المسجّلين لـ /home.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
const gate=readFileSync(new URL("../public/s/gate.js",import.meta.url),"utf8");
const today=readFileSync(new URL("../public/s/today.js",import.meta.url),"utf8");

test("static home: CSP بلا unsafe-inline للسكريبتات، وكل سكريبت ملف", ()=>{
  assert.match(html,/http-equiv="Content-Security-Policy"[^>]*script-src 'self';/);
  for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){assert.match(m[1],/src="\/s\//);assert.equal(m[2].trim(),"");}
  assert.ok(html.indexOf('src="/s/gate.js"')<html.indexOf("<body"),"البوابة لازم تكون في head قبل ما تتبان الصفحة");
});

test("static home: المفتاح العمومي برك، حتى سر", ()=>{
  for(const s of [html,gate,today]){assert.doesNotMatch(s,/service_role|sb_secret_|eyJhbGciOi/);}
  assert.match(today,/sb_publishable_/);assert.match(today,/rpc\/hadaf_today/);
});

function runGate(cookie:string,search:string){
  let to:string|null=null;
  vm.runInNewContext(gate,{document:{cookie},location:{search,replace:(u:string)=>{to=u}}});
  return to;
}
test("gate: زائر جديد يبقى في الصفحة الثابتة", ()=>{
  assert.equal(runGate("",""),null);assert.equal(runGate("hadaf_lang=fr",""),null);
  assert.equal(runGate("",`?s=basketball`),null); // فلتر الرياضة يتعامل معاه في الصفحة الثابتة
  assert.equal(runGate("hadaf_in=0",""),null);assert.equal(runGate("xhadaf_in=1",""),null);
});
test("gate: ما بقاش يحوّل (الأيام والدوريات في الصفحة الثابتة نيشان)", ()=>{
  for(const [c,q] of [["hadaf_in=1",""],["","?d=2026-12-10"],["","?s=football&l=alg.1"],["","?live=1"]])assert.equal(runGate(c,q),null);
});

test("static home: نظرة سريعة على الماتش بلا طلب جديد", ()=>{
  assert.match(html,/<dialog class="peek" id="peek"/);
  assert.match(today,/showModal\(\)/);assert.match(today,/e\.ctrlKey\|\|e\.metaKey/); // ctrl/cmd يفتح الصفحة الكاملة عادي
  assert.equal((today.match(/fetch\(SUPA/g)||[]).length,1,"طلب بيانات واحد برك (hadaf_today ولا hadaf_day)");
});

test("static home: الخلاف يحتاج رأي الجمهور المختوم (sql/038)، وبلاه ما يبان والو", ()=>{
  assert.match(today,/m\.p&&m\.cr&&m\.cn>=3/);
  const sql=readFileSync(new URL("../sql/038_today_crowd.sql",import.meta.url),"utf8");
  assert.match(sql,/'cr', case when coalesce\(p\.crowd_n, 0\) >= 3/);assert.doesNotMatch(sql,/\b(delete|drop|truncate|insert|update)\b/i);
});

test("/go القديمة تحوّل لـ / بلا سكريبت مدمج", ()=>{
  const go=readFileSync(new URL("../public/go/index.html",import.meta.url),"utf8");
  assert.match(go,/http-equiv="refresh" content="0; url=\/"/);assert.match(go,/<script src="\/s\/go\.js"><\/script>/);
  for(const m of go.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))assert.equal(m[2].trim(),"");
});

test("static home: match link slug equals the static page slug (scripts/seo_pages.mjs)", async ()=>{
  const {slugify}=await import("../scripts/seo_pages.mjs");
  const src=today.match(/function slug\(x\)\{[^\n]+\}/)![0];
  const slug=new Function(src+";return slug")();
  for(const n of ["Atlético Madrid","Bodø/Glimt","Borussia Mönchengladbach","Paris Saint-Germain","Ümraniyespor","Ølstykke","  "])assert.equal(slug(n),slugify(n),n);
});
test("static home: days and leagues handled in the page, other days from hadaf_day", ()=>{
  assert.match(today,/hadaf_day/);assert.match(html,/id="days"/);assert.match(html,/id="lgs"/);
});
