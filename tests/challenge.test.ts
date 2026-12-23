// رابط التحدّي (فكرة 029): الاختيارات داخل الرابط، والصفحة ما تتيقش في حتى حاجة غريبة، واختيار الصاحب ما يبان غير من بعد.
import "./_load.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
const HD=createRequire(import.meta.url)("../public/s/duel.js");
const C=await import("../lib/duelCard.ts");const {previewHtml}=await import("../lib/linkPreview.ts");
const rd=(f:string)=>readFileSync(new URL("../"+f,import.meta.url),"utf8");
const NOW=Date.parse("2026-12-23T12:00:00Z"),H=36e5;
const st=(o:any)=>({v:1,p:o}),p=(k:string,h:number,x:any={})=>({k,kt:new Date(NOW+h*H).toISOString(),s:"soccer",h:"A",a:"B",...x});

test("pack → unpack: only matches that have not started, soonest first, 5 at most; the server reads the same code", ()=>{
  const s=st({"soccer:9":p("away",5),"soccer:1":p("home",2),"nba:7":p("home",3,{s:"basketball"}),"soccer:2":p("draw",-1),"soccer:3":p("home",0.01),"soccer:4":p("home",4,{o:"home"})});
  const c=HD.pack(s,NOW);assert.match(c,/^[A-Za-z0-9_-]+$/);
  assert.deepEqual(HD.unpack(c),{"soccer:1":"home","nba:7":"home","soccer:9":"away"});
  assert.deepEqual(C.unpackCode(c).map((x:any)=>x.s+":"+x.e+":"+x.k),["soccer:1:home","nba:7:home","soccer:9:away"]);
  const many=st(Object.fromEntries(Array.from({length:9},(_,i)=>["soccer:"+(i+10),p("home",i+1)])));
  assert.equal(Object.keys(HD.unpack(HD.pack(many,NOW))).length,5);assert.ok(HD.pack(many,NOW).length<=320);
  assert.equal(HD.pack(st({}),NOW),"");
});
test("a tampered or strange code gives nothing", ()=>{
  const b=(s:string)=>Buffer.from(s).toString("base64url");
  for(const x of ["","abc","%%%%%%%%%","<script>alert","A".repeat(400),b("garbage text here"),b("__proto__:h,constructor:h")])assert.equal(HD.unpack(x),null,x.slice(0,20));
  assert.deepEqual(HD.unpack(b('soccer:1:h,soccer:"><b>:h,soccer:2:z')),{"soccer:1":"home"});
  assert.equal(HD.unpack(b("basketball:1:d")),null,"no draw in basketball");
});
test("friend score counts only matches both picked and finished", ()=>{
  const ch={p:{"soccer:1":"home","soccer:2":"away","soccer:3":"draw"}};
  const s=HD.chScore(st({"soccer:1":p("home",-3,{o:"home"}),"soccer:2":p("home",-3,{o:"home"}),"soccer:8":p("home",-3,{o:"home"})}),ch);
  assert.deepEqual(s,{n:3,mine:2,done:2,me:2,fr:1});
});
test("saved for 3 days, broken storage never breaks the page", ()=>{
  const d:any={},ls={getItem:(k:string)=>d[k]??null,setItem:(k:string,v:string)=>{d[k]=v}};
  const c=HD.pack(st({"soccer:1":p("home",2)}),NOW);HD.chSave(ls,c,NOW);
  assert.deepEqual(HD.chLoad(ls,NOW+2*24*H).p,{"soccer:1":"home"});assert.equal(HD.chLoad(ls,NOW+4*24*H),null);
  assert.equal(HD.chLoad({getItem(){throw 1}},NOW),null);
});
test("the preview shows the matches, never the picks, and keeps the code for the home page", ()=>{
  const c=HD.pack(st({"soccer:12":p("home",2)}),NOW),h=previewHtml("?l=en&c="+c);
  assert.match(h,new RegExp("/api/card/invite\\?l=en&amp;c="+c));assert.match(h,new RegExp('url=/\\?r=duel&amp;c='+c));assert.match(h,/Can you beat me\?/);
  assert.match(previewHtml("?c=zzz"),/opengraph-image/);
  const r=rd("app/api/card/invite/route.tsx");assert.match(r,/map\(r=>\(\{h:r\.home,a:r\.away,k:r\.kickoff\}\)\)/,"only names and time reach the image");
});
test("page: friend's pick is only rendered after mine, and says it is not sealed", ()=>{
  const t=rd("public/s/today.js"),html=t.slice(t.indexOf("function stage(m)"),t.indexOf("function chFill(")),fill=t.slice(t.indexOf("function chFill("),t.indexOf("function more3()"));
  assert.doesNotMatch(html,/\bCH\b/,"nothing from the link is concatenated into HTML");
  assert.match(fill,/if\(r\)set\("\.stq"/,"the friend's pick needs my pick first");assert.doesNotMatch(fill,/innerHTML/);
  const card=t.slice(t.indexOf("function chCard()"),t.indexOf("function chNums()"));assert.doesNotMatch(card,/chScore/,"scores are written as text by chNums");
  for(const L of ["ar","fr","en"]){const X=HD.CX[L];assert.ok(X.note.length>20);assert.doesNotMatch(Object.values(X).filter(v=>typeof v==="string").join(" "),/\bbets?\b|\bparis?\b|رهان|قريب|presque|almost/i)}
});
