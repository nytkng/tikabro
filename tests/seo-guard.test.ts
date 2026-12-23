// حارس البحث: يلقى الأعطاب المعروفة، وما يعيّطش على صفحة مليحة.
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {audit,sample,summarize,locs,md,BUDGET}=await import("../scripts/seo_guard.mjs");
const {build}=await import("../scripts/seo_pages.mjs");
const NOW=Date.parse("2026-12-20T12:00:00Z");
const row=(e:string,o:any={})=>({e,s:"soccer",sl:"eng.1",l:"Premier League",k:"2026-12-19T20:00:00Z",st:"post",h:"Home"+e,a:"Away"+e,sh:1,sa:0,p:[.5,.2,.3],at:"2026-12-19T19:30:00Z",o:"home",...o});

test("the pages we really build pass the guard, in every language", ()=>{
  const out=mkdtempSync(join(tmpdir(),"guard-"));build([row("1"),row("2")],{out,now:NOW});
  const l=locs(readFileSync(join(out,"sitemap-m.xml"),"utf8"));assert.equal(l.length,21);
  const res=l.map((u:string)=>{const p=new URL(u).pathname;return audit(u,200,readFileSync(join(out,p.endsWith("/")?p+"index.html":p+".html"),"utf8"))});
  assert.deepEqual(res.filter((r:any)=>r.e.length),[]);assert.equal(summarize(res,l.length).ok,true);
});
test("finds a 404, a noindex in the sitemap, a wrong canonical and repeated titles", ()=>{
  const g=(c:string,x="")=>`${x}<title>T</title><meta name="description" content="d"><link rel="canonical" href="${c}"><h1>a</h1>`;
  assert.deepEqual(audit("https://x/a",404,"").e,["HTTP 404"]);
  assert.ok(audit("https://x/a",200,g("https://x/a",'<meta name="robots" content="noindex,follow">'),{stat:false}).e.some((e:string)=>/noindex/.test(e)));
  assert.ok(audit("https://x/a",200,g("https://x/b"),{stat:false}).e.some((e:string)=>/canonical points/.test(e)));
  const two=["https://x/a","https://x/b"].map(u=>audit(u,200,g(u),{stat:false}));
  const s=summarize(two,10);assert.equal(s.dup.length,1);assert.equal(s.ok,false);assert.match(md(s,two,10,"d"),/same title/);
});
test("budget and empty build are alarms; the sample covers the whole list", ()=>{
  assert.equal(summarize([],BUDGET+1).ok,false);assert.equal(summarize([],0).ok,false);assert.equal(summarize([],100).ok,true);
  const l=Array.from({length:1000},(_,i)=>i),s=sample(l,20,7);assert.equal(s.length,20);assert.ok(Math.max(...s)>900&&Math.min(...s)<60);
});
test("every public page we list in sitemap.xml declares its canonical (found by the guard on its first run)", ()=>{
  const rd=(f:string)=>readFileSync(new URL("../"+f,import.meta.url),"utf8");
  for(const p of ["rankings","ai","leaders","groups","value"])assert.match(rd(`app/${p}/page.tsx`),new RegExp(`basicMeta\\("/${p}"`),p);
  const i=rd("app/individual/[sport]/page.tsx");assert.match(i,/basicMeta\(`\/individual\/\$\{sport\}`,indLabel\(sport,lang\)\)/);assert.match(i,/isIndSport\(sport\)\?/);
  assert.match(rd("lib/seo.ts"),/basicMeta=[^\n]*alternates:\{canonical:path\}/);
});
