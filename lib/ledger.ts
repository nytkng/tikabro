// سجل الـ AI v2 (V13-6): دوال صافية (بلا شبكة وبلا React) للحلقة، مخطط المعايرة، خط الأساس، والفلاتر.
// كلشي هنا يتجرّب في tests/ledger.test.ts. الأرقام تجي من السجل العلني برك: هنا غير الحساب والترتيب.

/** نفس عتبات "مرشح قوي" تاع scripts/verdict.mjs (V9): الأعلى ≥ 60% والفرق مع الثاني ≥ 20 نقطة. */
export const STRONG_TOP=0.60,STRONG_GAP=0.20;
/** Brier تاع التخمين العشوائي: 3 نتائج (1/3 لكل وحدة) = 0.667؛ نتيجتين (1/2) = 0.5. */
export const RANDOM_BRIER_3=2/3,RANDOM_BRIER_2=0.5;

const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
/** يقبل 0.64 ولا 64 ويرجّع 0.64. القيم الفاسدة تولي 0. */
export const frac=(v:unknown)=>{let x=Number(v);if(!Number.isFinite(x))x=0;if(x>1)x/=100;return clamp01(x)};

/** حلقة SVG: طول المحيط وstroke-dasharray للجزء المعبّى (يبدا من الفوق مع rotate(-90)). */
export function ringDash(value:number,r:number){
  const c=2*Math.PI*r,v=clamp01(value),on=c*v;
  return {c,on,dash:`${on.toFixed(2)} ${(c-on).toFixed(2)}`};
}

/** نسبة مئوية مدوّرة، 0 إذا ماكانش n. */
export const pct=(a:number,n:number)=>n>0?Math.round(100*a/n):0;

/** "من 10": 61% → 6 (تدوير عادي). */
export const outOf10=(a:number,n:number)=>n>0?Math.round(10*a/n):0;

/** خط الأساس العشوائي لنفس خليط الماتشات: n3 بثلاث نتائج، n2 بنتيجتين. */
export function randomBrier(n3:number,n2:number):number|null{
  const a=Math.max(0,n3||0),b=Math.max(0,n2||0);
  return a+b>0?(a*RANDOM_BRIER_3+b*RANDOM_BRIER_2)/(a+b):null;
}

export type ArenaRow={grp:string;mkt_n:number|null;brier_model:number|null;brier_market:number|null};
/** الـ AI ضد تقدير السوق على نفس الماتشات (اللي تختم معاهم تقدير السوق)، موزون بعدد الماتشات. */
export function marketCompare(rows:ArenaRow[]|null|undefined):{n:number;ai:number;mkt:number}|null{
  let n=0,a=0,m=0;
  for(const r of rows||[]){const k=Number(r.mkt_n)||0;if(k<=0||r.brier_model==null||r.brier_market==null)continue;n+=k;a+=k*r.brier_model;m+=k*r.brier_market}
  return n>0?{n,ai:a/n,mkt:m/n}:null;
}

export type RawBin={bin?:number|string;said:unknown;happened:unknown;n:unknown};
export type RelPoint={i:number;said:number;happened:number;n:number;r:number};
/** نقاط مخطط الموثوقية: x = واش قال الـ AI، y = واش صرا. نصف القطر يكبر مع جذر n (المساحة ∝ n). الخانات الفارغة تتنحّى. */
export function reliabilityPoints(bins:RawBin[]|null|undefined,rMin=3,rMax=11):RelPoint[]{
  const raw=bins||[];
  const list=Array.from({length:10},(_,i)=>{const b=raw.find(x=>x.bin!=null&&Number(x.bin)===i)??(raw.every(x=>x.bin==null)?raw[i]:undefined);
    return b?{i,said:frac(b.said),happened:frac(b.happened),n:Math.max(0,Math.round(Number(b.n)||0))}:{i,said:0,happened:0,n:0}}).filter(p=>p.n>0);
  const mx=Math.max(1,...list.map(p=>p.n));
  return list.map(p=>({...p,r:rMin+(rMax-rMin)*Math.sqrt(p.n/mx)}));
}

/** متوسط البعد عن القطر، موزون بـ n (بالنقاط المئوية). أصغر = معايرة أحسن. */
export function calibrationGap(points:RelPoint[]):number|null{
  const n=points.reduce((a,p)=>a+p.n,0);
  return n?100*points.reduce((a,p)=>a+p.n*Math.abs(p.said-p.happened),0)/n:null;
}

export type Side="home"|"draw"|"away";
/** اختيار الـ AI = الاحتمال الأعلى (نفس قاعدة ai_worst في SQL: الدار تغلب عند التساوي، ثم الضيف). */
export function topPick(ph:number,pd:number|null,pa:number):Side{
  const h=frac(ph),d=pd==null?0:frac(pd),a=frac(pa);
  return h>=d&&h>=a?"home":a>=d?"away":"draw";
}
export function topProb(ph:number,pd:number|null,pa:number){return Math.max(frac(ph),pd==null?0:frac(pd),frac(pa))}
export function isStrong(ph:number,pd:number|null,pa:number){
  const v=[frac(ph),pd==null?0:frac(pd),frac(pa)].sort((x,y)=>y-x);
  return v[0]>=STRONG_TOP&&v[0]-v[1]>=STRONG_GAP;
}

/** الرياضة من matches.sport، وإلا نخمّنوها من الـ slug تاع الدوري. */
export function sportOf(sport:string|null|undefined,league:string|null|undefined):string{
  const s=(sport||"").toLowerCase().trim();if(s)return s==="american-football"?"football":s;
  const l=(league||"").toLowerCase();
  if(/^(nba|wnba|nbl|nba-development)$|basketball/.test(l))return "basketball";
  if(/^(nhl|pwhl)$|hockey/.test(l))return "hockey";
  if(/^(nfl)$|college-football/.test(l))return "football";
  if(/^mlb$|baseball/.test(l))return "baseball";
  if(/volleyball/.test(l))return "volleyball";
  return "soccer";
}

export type Status="right"|"wrong"|"pending";
export function statusOf(outcome:string|null|undefined,hit:boolean|null|undefined):Status{
  if(!outcome)return "pending";
  return hit===true?"right":hit===false?"wrong":"pending";
}

/** هاش قصير للعرض: 9f3a1c2b…c21e */
export const shortHash=(h:string|null|undefined)=>h&&/^[0-9a-f]{16,}$/i.test(h)?`${h.slice(0,8)}…${h.slice(-4)}`:null;

export type FeedItem={id:string;sport:string;status:Status;strong:boolean;hay:string};
export type Filter="all"|"strong"|"right"|"wrong"|`sport:${string}`;

/** تطبيع للبحث: حروف صغيرة، بلا تشكيل ولا علامات، الألف/الياء/التاء المربوطة موحّدة. */
export function norm(s:string):string{
  return (s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g,"")
    .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\p{L}\p{N}]+/gu," ").trim();
}

/** الفلتر + البحث (كل كلمة لازم تكون في الاسم، الدوري ولا رقم الماتش). */
export function filterFeed<T extends FeedItem>(rows:T[],f:Filter,q:string):T[]{
  const words=norm(q).split(" ").filter(Boolean);
  return rows.filter(r=>{
    if(f==="strong"&&!r.strong)return false;
    if((f==="right"||f==="wrong")&&r.status!==f)return false;
    if(f.startsWith("sport:")&&r.sport!==f.slice(6))return false;
    if(!words.length)return true;
    const h=r.hay;return words.every(w=>h.includes(w));
  });
}

/** الرياضات الموجودة في السطور، الأكثر أولا (للشيبس). */
export function sportsIn(rows:{sport:string}[]):{sport:string;n:number}[]{
  const m=new Map<string,number>();for(const r of rows)m.set(r.sport,(m.get(r.sport)||0)+1);
  return [...m.entries()].map(([sport,n])=>({sport,n})).sort((a,b)=>b.n-a.n||a.sport.localeCompare(b.sport));
}
