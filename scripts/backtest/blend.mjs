import {readFileSync} from "node:fs";
const seasons=["2015-16","2016-17","2017-18","2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25","2025-26"];
const games=[];for(const s of seasons){const j=JSON.parse(readFileSync(`${process.env.DATA}/${s}.json`,"utf8"));for(const m of j.matches){if(m.score?.ft)games.push({date:m.date,h:m.team1,a:m.team2,hg:m.score.ft[0],ag:m.score.ft[1]})}}
games.sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0);
const sig=x=>1/(1+Math.exp(-x));const probs=(d,c)=>{const ph=sig(d-c),pa=sig(-d-c);return [ph,1-ph-pa,pa]};
const outc=g=>g.hg>g.ag?0:g.hg===g.ag?1:2;
const rps=(p,o)=>{const a=p[0],b=p[0]+p[1];return ((a-(o===0?1:0))**2+(b-(o<=1?1:0))**2)/2};
const psi=x=>Math.sign(x)*Math.log10(1+Math.abs(x));
const E={K:30,HA:40,k:2,c:0.6},P={lam:0.12,gam:0.7,k:1.5,c:0.6};
const R=new Map(),H=new Map(),A=new Map();const g_=(m,t)=>m.get(t)??1500,z=(m,t)=>m.get(t)??0;
const out=[];
for(const g of games){
  const rh=g_(R,g.h)+E.HA,ra=g_(R,g.a);const pe=probs((rh-ra)/400*E.k,E.c);
  const pd=z(H,g.h)-z(A,g.a);const pp=probs(P.k*pd,P.c);
  out.push({d:g.date,o:outc(g),pe,pp});
  const act=g.hg>g.ag?1:g.hg===g.ag?0.5:0;const ex=sig((rh-ra)/400*Math.log(10));
  R.set(g.h,g_(R,g.h)+E.K*(act-ex));R.set(g.a,g_(R,g.a)-E.K*(act-ex));
  const e=psi(g.hg-g.ag)-psi(pd);
  H.set(g.h,z(H,g.h)+P.lam*e);A.set(g.a,z(A,g.a)-P.lam*e);A.set(g.h,z(A,g.h)+P.gam*P.lam*e);H.set(g.a,z(H,g.a)-P.gam*P.lam*e);
}
const T="2023-07-01";const test=out.filter(x=>x.d>=T);
const avgRps=f=>test.reduce((s,x)=>s+rps(f(x),x.o),0)/test.length;
for(const w of [0,0.3,0.5,0.7,1]){const r=avgRps(x=>[0,1,2].map(i=>w*x.pe[i]+(1-w)*x.pp[i]));console.log("wElo",w,r.toFixed(5))}
