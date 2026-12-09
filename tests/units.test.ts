// اختبارات وحدات بلا مكتبات: node --experimental-strip-types --test tests/
import {test} from "node:test";
import assert from "node:assert/strict";
import {flag,score,learn,BASE,type Row} from "../lib/valueRule.ts";
import {goalProb,topScores,goalPicks} from "../lib/markets.ts";
import {predict,predictTwoWay,predictDC,pickOf} from "../lib/model.ts";

const row=(m:[number,number|null,number],mk:[number,number|null,number],outcome?:string,day=1):Row=>
  ({kickoff:new Date(Date.UTC(2026,10,day,18)).toISOString(),m,mk,outcome});

test("valueRule.flag: يختار أكبر فرق فوق الحد ويحترم حد الكوطة", ()=>{
  assert.equal(flag(row([0.5,0.3,0.2],[0.45,0.3,0.25]),BASE),null); // فرق 5 نقاط برك
  const f=flag(row([0.3,0.3,0.4],[0.15,0.3,0.55]),BASE)!;
  assert.equal(f.k,"home");
  assert.equal(flag(row([0.3,0.3,0.4],[0.15,0.3,0.55]),{gap:0.08,maxOdds:4}),null); // كوطة 6.7 > 4
});

test("valueRule.score: الربح بسعر السوق", ()=>{
  const s=score([row([0.6,null,0.4],[0.5,null,0.5],"home"),row([0.6,null,0.4],[0.5,null,0.5],"away")],BASE);
  assert.equal(s.n,2);assert.equal(s.won,1);assert.ok(Math.abs(s.profit-0)<1e-9); // +1 و -1
});

test("valueRule.learn: بلا بيانات تبقى القاعدة الثابتة", ()=>{
  const L=learn([]);assert.equal(L.active,false);assert.deepEqual(L.rule,BASE);
});

test("valueRule.learn: نموذج بلا معلومة ما يشعلش القاعدة المتعلّمة", ()=>{
  let s=3;const r=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};const rows:Row[]=[];
  for(let d=1;d<=20;d++)for(let j=0;j<40;j++){const ph=0.12+r()*0.76,o=r()<ph?"home":"away";
    const mh=Math.min(.97,Math.max(.03,ph+(r()-0.5)*0.2));rows.push(row([mh,null,1-mh],[ph,null,1-ph],o,d));}
  assert.equal(learn(rows).active,false);
});

test("markets: احتمالات الأهداف متكاملة", ()=>{
  const mk=[0.55,0.5,1.4,1.1];
  assert.ok(Math.abs(goalProb(mk,"O1.5")!+goalProb(mk,"U1.5")!-1)<1e-9);
  assert.ok(goalProb(mk,"O1.5")!>goalProb(mk,"O3.5")!);
  assert.equal(goalProb([0.5,0.5],"O1.5"),null);
  assert.deepEqual(goalPicks([0.5,0.5]),["GG","NG","O2.5","U2.5"]);
  const t=topScores(mk,3);assert.equal(t.length,3);assert.ok(t[0].p>=t[1].p);
});

test("model: المجموع 100 والفريق الأقوى مفضّل", ()=>{
  for(const p of [predict({w:10,d:2,l:1},{w:2,d:3,l:8}),predictTwoWay({w:12,d:0,l:3},{w:4,d:0,l:11})]){
    assert.equal(p.h+p.d+p.a,100);assert.ok(p.h>p.a);
  }
  const dc=predictDC({gp:15,gf:30,ga:10},{gp:15,gf:12,ga:25});
  assert.ok(Math.abs(dc.h+dc.d+dc.a-100)<=1);assert.equal(pickOf(dc),"h");
});

import {allowedImg} from "../lib/assetHosts.ts";
test("assetHosts.allowedImg: HTTPS من مصادر مسموحة برك", ()=>{
  assert.ok(allowedImg("https://a.espncdn.com/i/teamlogos/soccer/500/359.png"));
  assert.ok(allowedImg("https://r2.thesportsdb.com/images/media/team/badge/x.png"));
  assert.equal(allowedImg("http://a.espncdn.com/x.png"),null);
  assert.equal(allowedImg("https://espncdn.com.evil.io/x.png"),null);
  assert.equal(allowedImg("javascript:alert(1)"),null);
  assert.equal(allowedImg(null),null);
});
