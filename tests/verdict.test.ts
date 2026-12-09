// الحكم (V9): نفس العتبات في كل بلاصة، المتقارب ما يسمّيش رابح واحد، بلا كلمات مراهنة في أي لغة.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {verdict,tierOf,VT,STRONG_TOP,STRONG_GAP,LEAN_TOP,LEAN_GAP}=await import("../scripts/verdict.mjs");
const strip=(s:string)=>s.replace(/[⁦-⁩]/g,"");
test("tiers on fixtures", ()=>{
  assert.equal(tierOf([0.72,0.18,0.10],true),"strong");
  assert.equal(tierOf([0.50,0.23,0.27],true),"lean");
  assert.equal(tierOf([0.354,0.295,0.35],true),"tossup"); // Derby × Bristol
  assert.equal(tierOf([0.285,0.281,0.434],true),"tossup"); // Lincoln × Stoke: 43% ما يكفيش
  assert.equal(tierOf([0.85,0,0.15],false),"strong");
  assert.equal(tierOf([0.598,0,0.402],false),"lean");
  assert.equal(tierOf([0.51,0,0.49],false),"tossup");
});
test("toss-up never names a single winner; gives team-or-draw in football", ()=>{
  const v=verdict([0.354,0.295,0.35],true,"Derby","Bristol","ar");
  assert.equal(v.tier,"tossup");assert.doesNotMatch(v.head,/Derby|Bristol/);
  assert.match(strip(v.sub),/Derby ولا تعادل 65%/);
});
test("strong names the team; record shown only with n >= 50", ()=>{
  const t={"three:strong":{n:192,hit:68,dc:85},"three:lean":{n:40,hit:55,dc:74}};
  const s=verdict([0.72,0.18,0.10],true,"Arsenal","Real","en",t);
  assert.match(s.head,/Strong favourite: Arsenal/);assert.match(strip(s.rec!),/68% .*192/);
  assert.equal(verdict([0.50,0.23,0.27],true,"A","B","en",t).rec,null);
});
test("no betting words in any language", ()=>{
  const all=JSON.stringify(VT,(k,v)=>typeof v==="function"?v("X",1,2):v);
  assert.doesNotMatch(all,/\b(bet|tip|odds|sure|banker|fixed)\b|مراهن|رهان|كوط/i);
});
test("home page copy uses the same thresholds", ()=>{
  const js=readFileSync(new URL("../public/s/today.js",import.meta.url),"utf8");
  for(const x of [STRONG_TOP,STRONG_GAP,LEAN_TOP,LEAN_GAP])assert.ok(js.includes(String(x).replace(/^0/,"0")),String(x));
  assert.match(js,/top>=0\.6\b|top>=0\.60/);
});
test("sql/046 uses the same thresholds", ()=>{
  const sql=readFileSync(new URL("../sql/046_tiers.sql",import.meta.url),"utf8");
  assert.match(sql,/top >= 0\.60 and gap >= 0\.20/);assert.match(sql,/top >= 0\.45 and gap >= 0\.08/);
});
