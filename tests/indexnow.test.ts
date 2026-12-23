// IndexNow: غير الروابط اللي تبدلت، الأجدد أولا، ≤ 10,000، وما يطيحش كي يفوتو الروابط الحد (عطب 2026-12-10).
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {pick,parse,LIMIT}=await import("../scripts/indexnow_pick.mjs");
const {build}=await import("../scripts/seo_pages.mjs");

const H="tikabro.thenytkng.workers.dev",B=`https://${H}`;
const NOW=Date.parse("2026-12-10T12:00:00Z");
const url=(p:string,lm?:string)=>`<url><loc>${B}${p}</loc>${lm?`<lastmod>${lm}</lastmod>`:""}<xhtml:link rel="alternate" hreflang="en" href="${B}${p}"/></url>`;
const xml=(u:string[])=>`<?xml version="1.0"?>\n<urlset>\n${u.join("\n")}\n</urlset>`;

test("parse: loc + lastmod, missing lastmod = null", ()=>{
  const r=parse(xml([url("/en/m/a","2026-12-10T10:00:00.000Z"),url("/en/m/b")]));
  assert.equal(r.length,2);
  assert.equal(r[0].loc,B+"/en/m/a");
  assert.equal(r[0].lm,Date.parse("2026-12-10T10:00:00Z"));
  assert.equal(r[1].lm,null);
});

test("pick: only changed in the last 24 h, freshest first, /go/ last, no duplicates, no other hosts", ()=>{
  const m=xml([url("/en/m/old","2026-12-01T10:00:00Z"),url("/en/m/mid","2026-12-10T01:00:00Z"),url("/en/m/new","2026-12-10T11:00:00Z")]);
  const s=xml([url("/"),url("/team/soccer/1"),url("/en/m/new"),`<url><loc>https://evil.example/x</loc></url>`,url("/go/")]);
  const u=pick(m,s,H,{now:NOW});
  assert.deepEqual(u,[B+"/en/m/new",B+"/en/m/mid",B+"/",B+"/team/soccer/1",B+"/go/"]);
});

test("pick: never over the IndexNow limit, even with 25,000 changed URLs", ()=>{
  const many=xml(Array.from({length:25000},(_,i)=>url(`/en/m/x${i}`,"2026-12-10T11:00:00Z")));
  const u=pick(many,"",H,{now:NOW});
  assert.equal(u.length,LIMIT);
  assert.equal(u.at(-1),B+"/go/");
  assert.equal(new Set(u).size,u.length);
});

test("pick: empty or broken sitemaps still give /go/ (never crash)", ()=>{
  assert.deepEqual(pick("","",H,{now:NOW}),[B+"/go/"]);
  assert.deepEqual(pick("<html>500</html>",undefined as unknown as string,H,{now:NOW}),[B+"/go/"]);
});

test("sitemap-m: every URL has an honest lastmod, freshest first, old results not re-sent", ()=>{
  const rows=[
    {e:"1",s:"soccer",sl:"x",l:"X",k:"2026-12-01T20:00:00+00:00",st:"post",h:"Old",a:"Game",sh:1,sa:0,p:[0.5,0.2,0.3],o:"home"},
    {e:"2",s:"soccer",sl:"x",l:"X",k:"2026-12-10T20:00:00+00:00",st:"pre",h:"Next",a:"Game",p:[0.5,0.2,0.3]},
    {e:"3",s:"soccer",sl:"x",l:"X",k:"2026-12-10T08:00:00+00:00",st:"post",h:"Just",a:"Done",sh:0,sa:0,p:[0.4,0.3,0.3],o:"draw"},
  ];
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(rows,{out,now:NOW,gate:false});
  const sm=readFileSync(join(out,"sitemap-m.xml"),"utf8"),e=parse(sm);
  assert.ok(e.length>0&&e.every((x:{lm:number|null})=>x.lm!=null),"lastmod on every URL");
  const lm=(s:string)=>e.find((x:{loc:string})=>x.loc.includes(s))!.lm;
  assert.equal(lm("next-vs-game"),NOW);                                  // قبل الماتش: وقت الـ build
  assert.equal(lm("just-vs-done"),Date.parse("2026-12-10T11:00:00Z"));   // كمل: الانطلاق + 3 سوايع
  assert.equal(lm("old-vs-game"),Date.parse("2026-12-01T23:00:00Z"));
  assert.ok(sm.indexOf("just-vs-done")<sm.indexOf("old-vs-game"),"freshest first");
  const u=pick(sm,"",H,{now:NOW});
  assert.ok(u.some(x=>x.includes("just-vs-done"))&&u.some(x=>x.includes("next-vs-game")));
  assert.ok(!u.some(x=>x.includes("old-vs-game")),"a result from 9 days ago is not re-sent");
});
