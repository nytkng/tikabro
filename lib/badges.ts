// النجوم v2 + الشارات + الدرجات الشهرية. كلها دوال نقية: ما تلمسش قاعدة البيانات ولا تشتري شي.
// المدخلات: قيم peer score لكل توقع مسوّى (بالنقاط المئوية، موجب = غلبت الجمهور).

const z=1.96;

/** حد Wilson-style على المتوسط: المتوسط ناقص هامش الخطأ. الصدفة = 0. */
export function peerLowerBound(vals:number[]):number|null{
  const n=vals.length;
  if(n===0)return null;
  const m=vals.reduce((a,b)=>a+b,0)/n;
  if(n===1)return m-z*50; // توقع واحد ما يكفيش يعطي حد ثقة
  const v=vals.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1);
  return m-z*Math.sqrt(v/n);
}

/** نجوم v2 (0..5): 0 = أقل من 10 توقعات مسوّاة. الحد الأدنى للـ peer score هو اللي يحدد النجوم. */
export function starsV2(vals:number[]):number{
  const n=vals.length;
  if(n<10)return 0;
  const lb=peerLowerBound(vals)??-Infinity;
  let s=lb>=8?5:lb>=4?4:lb>=1?3:lb>=-3?2:1;
  if(n<25)s=Math.min(s,3);else if(n<50)s=Math.min(s,4);
  return s;
}

/** الدرجة الشهرية: من برونز لدياموند حسب متوسط peer score. تحتاج 10 توقعات على الأقل. */
export const DIVISIONS=["bronze","silver","gold","platinum","diamond"] as const;
export type Division=typeof DIVISIONS[number];
export function divisionOf(vals:number[]):Division|null{
  if(vals.length<10)return null;
  const m=vals.reduce((a,b)=>a+b,0)/vals.length;
  return m>=8?"diamond":m>=4?"platinum":m>=1?"gold":m>=-2?"silver":"bronze";
}

export type BadgeInput={
  n:number;                 // توقعات مسوّاة
  brier:number|null;        // Brier تاع الثقة
  confN:number;             // عدد التوقعات اللي عندها نسبة ثقة
  upsetHits:number;         // إصابات في مباريات كان فيها أقل من 30% من الجمهور يختار نفس الشي
  leagues:{league:string;n:number;hits:number}[];
  overallRate:number;       // نسبة الإصابة الإجمالية (0..1)
};
export type BadgeId="calibrated"|"upset"|"seal100"|"specialist";
export function badgesOf(b:BadgeInput):BadgeId[]{
  const out:BadgeId[]=[];
  if(b.confN>=20&&b.brier!==null&&b.brier<=0.2)out.push("calibrated");
  if(b.upsetHits>=3)out.push("upset");
  if(b.n>=100)out.push("seal100");
  if(b.leagues.some(l=>l.n>=20&&l.hits/l.n>=b.overallRate+0.1))out.push("specialist");
  return out;
}
