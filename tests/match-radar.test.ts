// V13-5 الرادار المباشر + ثغرة التدقيق #1: كي يتختم التوقع، كل نسبة في صفحة الماتش تجي من سطر الختم.
// نعطيو سطر ختم (67/20/13) وسطر matches مختلف (19/16/65 + أسواق غير مختومة) ونتأكدو بلي البطاقة، علاش؟ ووصف البحث يقولو 67%.
import "./_load.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
const V=await import("../lib/matchView.ts");
const {matchMeta}=await import("../lib/seo.ts");
const VTs=await import("../lib/verdict.ts");
const VJs=await import("../scripts/verdict.mjs");
const strip=(s:string)=>s.replace(/[⁦-⁩]/g,"");

const seal={p_home:0.67,p_draw:0.2,p_away:0.13,model_version:"v2",created_at:"2026-12-16T18:58:00Z",outcome:null,hit:null,settled_at:null,void:false};
const live={id:"soccer-esp.1:401",sport:"football" as const,league:"LaLiga",home:"Real Madrid",away:"Man City",kickoff:"2026-12-16T19:00:00Z",state:"live" as const,source:"espn",
  score:[2,1] as [number,number],probs:{h:19,d:16,a:65},homeRec:"10-2-3",awayRec:"9-3-3",
  ext:{xg:{h:1,a:2},dc:{x1:35,x12:84,x2:81},btts:{yes:56,no:44},ou:[{line:2.5,over:58,under:42}],tg:{h:{o05:60,o15:30},a:{o05:80,o15:50}},scores:[{s:"0-1",p:12}]}};

test("sealed probabilities are integers that sum to 100, from 0..1 or 0..100", ()=>{
  assert.deepEqual(V.sealedProbs(seal),{h:67,d:20,a:13});
  assert.deepEqual(V.sealedProbs({p_home:55,p_draw:null,p_away:45}),{h:55,d:0,a:45});
  const p=V.sealedProbs({p_home:0.333,p_draw:0.334,p_away:0.333});assert.equal(p.h+p.d+p.a,100);
});

test("once sealed, every % on the page is the sealed one (gap #1)", ()=>{
  const m=V.applySeal(live,seal);
  assert.equal(m.sealed,true);
  assert.deepEqual(m.probs,{h:67,d:20,a:13});
  assert.equal(m.ext,undefined,"unsealed markets must not show next to sealed ones");
  // البطاقة الذهبية
  const c=V.sealedCardText(m.probs!,{home:m.home,away:m.away,lang:"ar",sealed:true,three:true});
  assert.equal(c.pct,67);assert.equal(c.n10,7);assert.equal(c.pickKey,"h");
  assert.match(c.pick,/Real Madrid/);assert.match(c.line,/7/);assert.match(c.line,/3 من 10/);
  assert.match(strip(c.head),/مرشح قوي: Real Madrid/);
  // علاش؟
  const why=V.whyLines(m,null,"ar").join("\n");
  assert.match(why,/67%/);assert.doesNotMatch(why,/65%|19%/);
  // وصف البحث
  const d=String(matchMeta(m).description);
  assert.match(d,/Real Madrid 67%/);assert.match(d,/تعادل 20%/);assert.match(d,/Man City 13%/);assert.doesNotMatch(d,/65%|19%|16%/);
  // نفس الرقم في الإنجليزية والفرنسية
  for(const lang of ["en","fr"] as const){const x=V.sealedCardText(m.probs!,{home:m.home,away:m.away,lang,sealed:true,three:true});
    assert.equal(x.pct,67);assert.match(V.whyLines(m,null,lang).join(" "),/67%/)}
});

test("before the seal, the live estimate is shown and labelled as not sealed", ()=>{
  const m=V.applySeal(live,null);
  assert.equal(m.sealed,false);assert.deepEqual(m.probs,live.probs);assert.ok(m.ext);
  const c=V.sealedCardText(m.probs!,{home:m.home,away:m.away,lang:"en",sealed:false,three:true});
  assert.match(c.ribbon,/not sealed/);assert.equal(c.pickKey,"a");assert.equal(c.pct,65);
});

test("live call is provisional and silent on a level score; full time uses the official settlement only", ()=>{
  assert.equal(V.liveCall("live",[2,1],"h"),"with");
  assert.equal(V.liveCall("live",[0,1],"h"),"against");
  assert.equal(V.liveCall("live",[1,1],"h"),"level");
  assert.equal(V.liveCall("live",[1,1],"d"),"level");
  assert.equal(V.liveCall("live",[2,0],"d"),"against");
  assert.equal(V.liveCall("pre",undefined,"h"),null);
  assert.equal(V.liveCall("post",[2,1],"h"),null);
  assert.equal(V.stampOf(seal,"live"),null);
  assert.equal(V.stampOf(seal,"post"),"pending","no stamp from our own score reading");
  assert.equal(V.stampOf({...seal,settled_at:"x",hit:true},"post"),"right");
  assert.equal(V.stampOf({...seal,settled_at:"x",hit:false},"post"),"wrong");
  assert.equal(V.stampOf({...seal,void:true},"post"),"void");
  assert.equal(V.stampOf(null,"post"),null);
});

test("TS verdict copy is the same as scripts/verdict.mjs (V9 words)", ()=>{
  const cases:[number,number,number][]=[[0.72,0.18,0.10],[0.50,0.23,0.27],[0.354,0.295,0.35],[0.285,0.281,0.434],[0.2,0.5,0.3],[0.1,0.2,0.7]];
  for(const lang of ["ar","fr","en"] as const)for(const p of cases)for(const three of [true,false]){
    const a=VTs.verdict(p,three,"H","A",lang),b=VJs.verdict(p,three,"H","A",lang);
    assert.equal(a.tier,b.tier);assert.equal(a.head,b.head);assert.equal(a.sub,b.sub);assert.equal(a.tone,b.tone);
  }
  assert.equal(VTs.STRONG_TOP,VJs.STRONG_TOP);assert.equal(VTs.LEAN_GAP,VJs.LEAN_GAP);
});

test("radar copy: no betting or certainty words, all three languages", ()=>{
  const all=JSON.stringify(["ar","fr","en"].map(l=>V.radarCopy(l as "ar")),(k,v)=>typeof v==="function"?v(3):v);
  assert.doesNotMatch(all,/\b(bet|tip|odds|sure|lock|edge|roi|bonus|claim)\b|مراهن|رهان|كوط|مضمون|أكيد|garanti/i);
  for(const l of ["ar","fr","en"])assert.ok(V.radarCopy(l as "ar").verify.length>3);
});
