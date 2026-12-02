// Same walk-forward protocol as scripts/backtest, over several leagues. Tune on 2018-07..2023-07, test on 2023-07..end.
import {readFileSync} from "node:fs";
const D=process.env.DATA, leagues=(process.env.LEAGUES||"en.1,es.1,de.1,it.1,fr.1").split(",");
const seasons=["2015-16","2016-17","2017-18","2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25","2025-26"];
const sig=x=>1/(1+Math.exp(-x));
const probs=(d,c)=>{const ph=sig(d-c),pa=sig(-d-c);return [ph,1-ph-pa,pa]};
const rps=(p,o)=>{const a=p[0],b=p[0]+p[1];return ((a-(o===0?1:0))**2+(b-(o<=1?1:0))**2)/2};
const psi=x=>Math.sign(x)*Math.log10(1+Math.abs(x));
const TEST="2023-07-01";
const out={};
for(const L of leagues){
  const games=[];
  for(const s of seasons){let j;try{j=JSON.parse(readFileSync(`${D}/${L}.${s}.json`,"utf8"))}catch{continue}
    for(const m of j.matches){if(m.score?.ft)games.push({date:m.date,h:m.team1,a:m.team2,hg:m.score.ft[0],ag:m.score.ft[1]})}}
  games.sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0);
  const oc=g=>g.hg>g.ag?0:g.hg===g.ag?1:2;
  const runElo=(K,HA,k,c,from,to)=>{const R=new Map();const get=t=>R.get(t)??1500;let tot=0,n=0;
    for(const g of games){const rh=get(g.h)+HA,ra=get(g.a);if(g.date>=from&&g.date<to){tot+=rps(probs((rh-ra)/400*k,c),oc(g));n++}
      const e=sig((rh-ra)/400*Math.log(10));const act=g.hg>g.ag?1:g.hg===g.ag?0.5:0;R.set(g.h,get(g.h)+K*(act-e));R.set(g.a,get(g.a)-K*(act-e))}
    return n?tot/n:NaN};
  const runPi=(lam,gam,k,c,from,to)=>{const H=new Map(),A=new Map();const gh=t=>H.get(t)??0,ga=t=>A.get(t)??0;let tot=0,n=0;
    for(const g of games){const pd=gh(g.h)-ga(g.a);if(g.date>=from&&g.date<to){tot+=rps(probs(k*pd,c),oc(g));n++}
      const e=psi(g.hg-g.ag)-psi(pd);H.set(g.h,gh(g.h)+lam*e);A.set(g.a,ga(g.a)-lam*e);A.set(g.h,ga(g.h)+gam*lam*e);H.set(g.a,gh(g.a)-gam*lam*e)}
    return n?tot/n:NaN};
  let be=null;for(const K of [10,20,30,45])for(const HA of [40,70,100])for(const k of [0.5,1,1.5,2,3])for(const c of [0.3,0.6,0.9]){const sc=runElo(K,HA,k,c,"2018-07-01",TEST);if(!be||sc<be.sc)be={K,HA,k,c,sc}}
  let bp=null;for(const lam of [0.01,0.035,0.07,0.12,0.2])for(const gam of [0.3,0.7,1])for(const k of [0.5,1,1.5,2,3])for(const c of [0.3,0.6,0.9]){const sc=runPi(lam,gam,k,c,"2018-07-01",TEST);if(!bp||sc<bp.sc)bp={lam,gam,k,c,sc}}
  const elo=runElo(be.K,be.HA,be.k,be.c,TEST,"9999"),pi=runPi(bp.lam,bp.gam,bp.k,bp.c,TEST,"9999");
  // blend 50/50 need probs; approximate by re-running with stored probs
  const cnt=[0,0,0];let bn=0;for(const g of games)if(g.date<TEST){cnt[oc(g)]++;bn++}
  const fq=cnt.map(x=>x/bn);let base=0,nb=0;for(const g of games)if(g.date>=TEST){base+=rps(fq,oc(g));nb++}
  out[L]={n:nb,baseline:+(base/nb).toFixed(4),elo:+elo.toFixed(4),pi:+pi.toFixed(4),eloParams:be,piParams:bp};
}
console.log(JSON.stringify(out,null,1));
