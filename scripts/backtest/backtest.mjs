// DATA=dir with openfootball EPL season files (en.1.json per season). Example: DATA=./data node scripts/backtest/backtest.mjs
// Walk-forward backtest: Elo vs Pi-rating (Constantinou & Fenton 2013) on EPL seasons. Metric: RPS (lower = better).
import {readFileSync} from "node:fs";
const seasons=["2015-16","2016-17","2017-18","2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25","2025-26"];
const games=[];
for(const s of seasons){
  const j=JSON.parse(readFileSync(`${process.env.DATA}/${s}.json`,"utf8"));
  for(const m of j.matches){
    if(!m.score?.ft)continue;
    games.push({s,date:m.date,h:m.team1,a:m.team2,hg:m.score.ft[0],ag:m.score.ft[1]});
  }
}
games.sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0);
const sig=x=>1/(1+Math.exp(-x));
// احتمالات 3 اتجاهات من فرق مُقاس (ordered logit): d = الفرق المتوقع، c = عتبة التعادل
const probs=(d,c)=>{const ph=sig(d-c),pa=sig(-d-c);return [ph,1-ph-pa,pa]};
const rps=(p,o)=>{const cp=[p[0],p[0]+p[1]],oc=[o===0?1:0,o<=1?1:0];return ((cp[0]-oc[0])**2+(cp[1]-oc[1])**2)/2};
const outcome=g=>g.hg>g.ag?0:g.hg===g.ag?1:2;
const psi=x=>Math.sign(x)*Math.log10(1+Math.abs(x));

function runElo(K,HA,k,c,from,to="9999"){
  const R=new Map();const get=t=>R.get(t)??1500;let tot=0,n=0;
  for(const g of games){
    const rh=get(g.h)+HA,ra=get(g.a);
    const d=(rh-ra)/400*k; const p=probs(d,c);
    if(g.date>=from&&g.date<to){tot+=rps(p,outcome(g));n++}
    const e=sig((rh-ra)/400*Math.log(10)); // logistic elo expectation
    const act=g.hg>g.ag?1:g.hg===g.ag?0.5:0;
    R.set(g.h,get(g.h)+K*(act-e)); R.set(g.a,get(g.a)-K*(act-e));
  }
  return n?tot/n:NaN;
}
function runPi(lam,gam,k,c,from,to="9999"){
  const H=new Map(),A=new Map();const gh=t=>H.get(t)??0,ga=t=>A.get(t)??0;let tot=0,n=0;
  for(const g of games){
    const pd=gh(g.h)-ga(g.a);
    const p=probs(k*pd,c);
    if(g.date>=from&&g.date<to){tot+=rps(p,outcome(g));n++}
    const e=psi(g.hg-g.ag)-psi(pd);
    H.set(g.h,gh(g.h)+lam*e);
    A.set(g.a,ga(g.a)-lam*e);
    // cross-learning: الدرجة العكسية تتحرك بجزء (gam) من الخطأ
    A.set(g.h,ga(g.h)+gam*lam*e);
    H.set(g.a,gh(g.a)-gam*lam*e);
  }
  return n?tot/n:NaN;
}
const TEST="2023-07-01"; // نختار الضبط على ما قبل 2023 ونقيس على 2023–2026 (لا تسريب)
const grid=(f,vals)=>{let best=null;for(const v of vals){const sc=f(v);if(best===null||sc<best.sc)best={v,sc}}return best};
// ضبط على التدريب فقط: نضبط الـ warm-up بالاختبار الكامل لكن نحسب الـ RPS فقط بعد TEST
let bestE=null;
for(const K of [10,20,30,45])for(const HA of [40,70,100])for(const k of [0.5,1,1.5,2,3])for(const c of [0.3,0.6,0.9]){
  const sc=runElo(K,HA,k,c,"2018-07-01",TEST);if(!bestE||sc<bestE.sc)bestE={K,HA,k,c,sc};
}
let bestP=null;
for(const lam of [0.01,0.035,0.07,0.12,0.2])for(const gam of [0.3,0.7,1])for(const k of [0.5,1,1.5,2,3])for(const c of [0.3,0.6,0.9]){
  const sc=runPi(lam,gam,k,c,"2018-07-01",TEST);if(!bestP||sc<bestP.sc)bestP={lam,gam,k,c,sc};
}
// baseline: تخمين ثابت حسب توزيع التاريخ (أفضل ثابت) = الترددات التاريخية قبل الاختبار
const cnt=[0,0,0];let bn=0;for(const g of games)if(g.date<TEST){cnt[outcome(g)]++;bn++}
const fq=cnt.map(x=>x/bn);
let base=0,nb=0;for(const g of games)if(g.date>=TEST){base+=rps(fq,outcome(g));nb++}
const eloTest=runElo(bestE.K,bestE.HA,bestE.k,bestE.c,TEST,"9999");
const piTest=runPi(bestP.lam,bestP.gam,bestP.k,bestP.c,TEST,"9999");
console.log(JSON.stringify({testMatches:nb,baselineRPS:(base/nb).toFixed(4),tunedElo:bestE,eloTestRPS:eloTest.toFixed(4),tunedPi:bestP,piTestRPS:piTest.toFixed(4)}));
