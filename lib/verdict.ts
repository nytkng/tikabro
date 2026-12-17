// الحكم V9 (نسخة TS لصفحات Next): نفس العتبات ونفس الكلمات تاع scripts/verdict.mjs.
// tests/match-radar.test.ts يتأكد بلي الجوج يعطيو نفس الحكم ونفس الجملة (ar/fr/en)، باش ما يتفرقوش.
import type {Lang} from "./i18n";
export const STRONG_TOP=0.60,STRONG_GAP=0.20,LEAN_TOP=0.45,LEAN_GAP=0.08;
export type Tier="strong"|"lean"|"tossup";
const pc=(x:number)=>Math.round((+x||0)*100);
const N=(x:string|number)=>"\u2066"+x+"\u2069"; // عزل اتجاه الرقم

export function tierOf(p:[number,number,number],three:boolean):Tier{
  const v=[+p[0]||0,three?+p[1]||0:0,+p[2]||0],top=Math.max(...v),s=[...v].sort((a,b)=>b-a),gap=top-s[1];
  return top>=STRONG_TOP&&gap>=STRONG_GAP?"strong":top>=LEAN_TOP&&gap>=LEAN_GAP?"lean":"tossup";
}
type W={strong:(t:string)=>string;lean:(t:string)=>string;tossup:string;dc:(t:string,p:number)=>string;ai:(p:number)=>string;draw:string};
export const VT:Record<Lang,W>={
 ar:{strong:t=>`✅ مرشح قوي: ${t}`,lean:t=>`↗️ يميل لـ ${t}`,tossup:"⚖️ متقارب، ما كاش مرشح واضح",dc:(t,p)=>`الأقرب: ${t} ولا تعادل ${N(p+"%")}`,ai:p=>`الـ AI ${N(p+"%")}`,draw:"تعادل"},
 en:{strong:t=>`✅ Strong favourite: ${t}`,lean:t=>`↗️ Leans to ${t}`,tossup:"⚖️ Too close to call",dc:(t,p)=>`Most likely: ${t} or draw ${N(p+"%")}`,ai:p=>`AI ${N(p+"%")}`,draw:"Draw"},
 fr:{strong:t=>`✅ Grand favori : ${t}`,lean:t=>`↗️ Penche pour ${t}`,tossup:"⚖️ Match serré, pas de favori clair",dc:(t,p)=>`Le plus probable : ${t} ou nul ${N(p+"%")}`,ai:p=>`IA ${N(p+"%")}`,draw:"Nul"},
};
/** p بالكسور (0..1). يرجع الحكم، سطرو الأول (head) والثاني (sub)، واللون (lime/amber/grey). */
export function verdict(p:[number,number,number],three:boolean,h:string,a:string,L:Lang="ar"){
  const T=VT[L]||VT.ar,v=[+p[0]||0,three?+p[1]||0:0,+p[2]||0];
  const tier=tierOf(p,three),pick=v[0]>=v[2]?(three&&v[1]>Math.max(v[0],v[2])?1:0):(three&&v[1]>v[2]?1:2);
  const team=(i:number)=>i===0?h:i===2?a:T.draw;
  const fav=v[0]>=v[2]?0:2,dcP=three?pc(v[fav]+v[1]):null;
  let head:string,sub:string;
  if(tier==="tossup"||pick===1){head=T.tossup;sub=three?T.dc(team(fav),dcP!):T.ai(pc(Math.max(v[0],v[2])))+" · "+team(fav)}
  else if(tier==="lean"){head=T.lean(team(pick));sub=three?T.dc(team(pick),dcP!):T.ai(pc(v[pick]))}
  else{head=T.strong(team(pick));sub=T.ai(pc(v[pick]))}
  return {tier,pick,fav,dcP,head,sub,tone:(tier==="strong"?"lime":tier==="lean"?"amber":"grey") as "lime"|"amber"|"grey"};
}
