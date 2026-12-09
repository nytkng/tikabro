// ملخص الصباح (V6 §4.5، ميزة الذهبية): فورمتك، أضعف دوري عندك، وأقوى قيمة مختومة اليوم. دوال نقية للاختبار.
export type Settled={kickoff:string;hit:boolean;league:string};
export type Form={n:number;hits:number;overall:number|null};
export type Weak={league:string;n:number;hits:number}|null;
/** آخر 10 توقعات محسومة مقابل نسبتك الكاملة */
export function formOf(all:Settled[],last=10):Form{
  const s=[...all].sort((a,b)=>b.kickoff.localeCompare(a.kickoff)),r=s.slice(0,last);
  return {n:r.length,hits:r.filter(x=>x.hit).length,overall:all.length?all.filter(x=>x.hit).length/all.length:null};
}
/** أضعف دوري: أقل نسبة إصابة بين الدوريات اللي فيها 5 توقعات ولا أكثر (التعادل: الأكثر توقعات) */
export function weakestOf(all:Settled[],min=5):Weak{
  const m=new Map<string,{n:number;hits:number}>();
  for(const x of all){if(!x.league)continue;const g=m.get(x.league)??{n:0,hits:0};g.n++;if(x.hit)g.hits++;m.set(x.league,g)}
  const c=[...m].filter(([,g])=>g.n>=min).sort((a,b)=>a[1].hits/a[1].n-b[1].hits/b[1].n||b[1].n-a[1].n);
  return c.length?{league:c[0][0],...c[0][1]}:null;
}
