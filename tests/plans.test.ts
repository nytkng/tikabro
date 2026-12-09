// اختبارات الباقات: الدليل يبقى مجاني، والاشتراك يتحسب صح (فترة، إلغاء، مهلة).
import {test} from "node:test";
import assert from "node:assert/strict";
import {can,planOf,featuresOf,earnsGold,ALWAYS_FREE,PAYMENTS_LIVE,PLANS,FEATURES,GRACE_MS,type Sub} from "../lib/plans.ts";

const now=new Date("2026-12-09T12:00:00Z");
const day=24*3600*1000;
const at=(ms:number)=>new Date(now.getTime()+ms).toISOString();
const sub=(o:Partial<Sub>):Sub=>({plan:"gold",status:"active",provider:"chargily",current_period_end:at(10*day),...o});

test("plans: الدليل (التوقعات، السجل، الـ open data) مفتوح للفضية ديما", ()=>{
  for(const f of ALWAYS_FREE){assert.equal(FEATURES[f],"silver");for(const p of PLANS)assert.ok(can(p,f));}
});

test("plans: الدفع مسكّر حتى يوافق المالك", ()=>{assert.equal(PAYMENTS_LIVE,false);});

test("plans: الباقة الأعلى تفتح كل ميزات اللي تحتها", ()=>{
  assert.ok(can("diamond","csv"));assert.ok(can("gold","csv"));assert.ok(!can("silver","csv"));
  assert.ok(!can("gold","api"));assert.ok(can("diamond","api"));
  const all=PLANS.flatMap(featuresOf);assert.equal(all.length,Object.keys(FEATURES).length); // كل ميزة في باقة وحدة
});

test("planOf: بلا اشتراك = فضية، والذهبية المكسوبة تتحسب", ()=>{
  assert.equal(planOf(null,now),"silver");assert.equal(planOf([],now),"silver");
  assert.equal(planOf([],now,true),"gold");
});

test("planOf: اشتراك حي، منتهي، وأعلى واحد يربح", ()=>{
  assert.equal(planOf([sub({})],now),"gold");
  assert.equal(planOf([sub({current_period_end:at(-day)})],now),"silver");
  assert.equal(planOf([sub({}),sub({plan:"diamond"})],now),"diamond");
  assert.equal(planOf([sub({plan:"diamond",current_period_end:at(-day)})],now,true),"gold");
});

test("planOf: الإلغاء يخلي الباقة حتى آخر الفترة المخلصة", ()=>{
  assert.equal(planOf([sub({status:"canceled"})],now),"gold");
  assert.equal(planOf([sub({status:"canceled",current_period_end:at(-1)})],now),"silver");
  assert.equal(planOf([sub({status:"canceled",current_period_end:null,provider:"manual"})],now),"silver");
});

test("planOf: past_due عندو مهلة 3 أيام برك", ()=>{
  assert.equal(planOf([sub({status:"past_due",current_period_end:at(-GRACE_MS+day)})],now),"gold");
  assert.equal(planOf([sub({status:"past_due",current_period_end:at(-GRACE_MS-1)})],now),"silver");
});

test("planOf: بلا تاريخ نهاية يخدم غير للـ manual، وتاريخ خاطئ = لا", ()=>{
  assert.equal(planOf([sub({provider:"manual",current_period_end:null})],now),"gold");
  assert.equal(planOf([sub({provider:"chargily",current_period_end:null})],now),"silver");
  assert.equal(planOf([sub({current_period_end:"not-a-date"})],now),"silver");
  assert.equal(planOf([{...sub({}),plan:"platinum" as "gold"}],now),"silver"); // باقة مجهولة ما تتحسبش
});

test("earnsGold: قسم ذهبي ولا أكثر", ()=>{
  assert.equal(earnsGold(null),false);assert.equal(earnsGold("silver"),false);assert.equal(earnsGold("bronze"),false);
  assert.equal(earnsGold("gold"),true);assert.equal(earnsGold("platinum"),true);assert.equal(earnsGold("diamond"),true);
});

import {goldProgress,GOLD_MIN_N,GOLD_MIN_MEAN} from "../lib/plans.ts";
import {divisionOf} from "../lib/badges.ts";
test("goldProgress: بلا توقعات، ناقص كلش", ()=>{
  const g=goldProgress([]);assert.equal(g.needN,10);assert.equal(g.mean,null);assert.equal(g.needMean,1);assert.equal(g.earned,false);
});
test("goldProgress: 6 توقعات متوسط 0.4 → باقي 4 و 0.6", ()=>{
  const g=goldProgress([0.4,0.4,0.4,0.4,0.4,0.4]);assert.equal(g.needN,4);assert.ok(Math.abs(g.needMean-0.6)<1e-9);assert.equal(g.earned,false);
});
test("goldProgress: يوافق divisionOf (ذهبي ولا أكثر ⇔ earned)", ()=>{
  for(const vals of [[1,1,1,1,1,1,1,1,1,1],[0.99,1,1,1,1,1,1,1,1,1],[9,9,9,9,9,9,9,9,9],[9,9,9,9,9,9,9,9,9,9],[-5,3,3,3,3,3,3,3,3,3],Array(12).fill(-1)]){
    const d=divisionOf(vals),e=goldProgress(vals).earned;
    assert.equal(e,d==="gold"||d==="platinum"||d==="diamond",JSON.stringify(vals));
  }
  assert.equal(GOLD_MIN_N,10);assert.equal(GOLD_MIN_MEAN,1);
});

import {duelOf} from "../lib/duel.ts";
test("duelOf: نفس الماتشات برك، آخر 7 أيام، وأحسن توقيع فات الـ AI", ()=>{
  const since=new Date("2026-12-02T00:00:00Z");
  const calls=[
    {match_id:"1",kickoff:"2026-12-03T18:00:00Z",hit:true,settled:true},
    {match_id:"2",kickoff:"2026-12-04T18:00:00Z",hit:true,settled:true},
    {match_id:"3",kickoff:"2026-12-05T18:00:00Z",hit:false,settled:true},
    {match_id:"4",kickoff:"2026-11-20T18:00:00Z",hit:true,settled:true}, // قديم
    {match_id:"5",kickoff:"2026-12-06T18:00:00Z",hit:null,settled:false}, // مازال
    {match_id:"6",kickoff:"2026-12-06T18:00:00Z",hit:true,settled:true}]; // الـ AI ما ختمش
  const ai=[{match_id:"1",hit:true},{match_id:"2",hit:false,home:"MCA",away:"CRB"},{match_id:"3",hit:true},{match_id:"4",hit:false},{match_id:"5",hit:null}];
  const d=duelOf(calls,ai,since);
  assert.equal(d.n,3);assert.equal(d.you,2);assert.equal(d.ai,2);assert.equal(d.verdict,"tie");
  assert.deepEqual(d.best,{home:"MCA",away:"CRB"});
  assert.equal(duelOf([],ai,since).verdict,"tie");assert.equal(duelOf([],ai,since).best,null);
});

import {formOf,weakestOf} from "../lib/brief.ts";
test("brief: الفورمة = آخر 10، وأضعف دوري فيه 5 على الأقل", ()=>{
  const mk=(d:number,hit:boolean,league:string)=>({kickoff:`2026-12-${String(d).padStart(2,"0")}T18:00:00Z`,hit,league});
  const all=[...Array(12)].map((_,i)=>mk(i+1,i>=6,"A")).concat([mk(1,false,"B"),mk(2,false,"B"),mk(3,true,"B"),mk(4,false,"B"),mk(5,false,"B"),mk(6,false,"C")]);
  const f=formOf(all);assert.equal(f.n,10);
  assert.equal(weakestOf(all)!.league,"B");assert.equal(weakestOf(all)!.hits,1);
  assert.equal(weakestOf([mk(1,false,"C")]),null);assert.equal(formOf([]).overall,null);
});
