// أسواق الأهداف من البيانات المختومة: mk=[btts, over2.5, lamHome?, lamAway?] (0-1، ومعدّلات الأهداف).
export type MK=number[];
export const GOAL_PICKS=["GG","NG","O1.5","U1.5","O2.5","U2.5","O3.5","U3.5","H+","A+"] as const;
const pois=(l:number,k:number)=>{let p=Math.exp(-l);for(let i=1;i<=k;i++)p*=l/i;return p};
const cdf=(l:number,n:number)=>{let s=0;for(let k=0;k<=n;k++)s+=pois(l,k);return s};
export const hasLam=(mk?:MK|null)=>!!mk&&mk.length>=4&&mk[2]>0&&mk[3]>0;
/** احتمال اختيار من أسواق الأهداف، ولا null كي ما يكونش متوفر */
export function goalProb(mk:MK|undefined|null,pick:string):number|null{
  if(!mk)return null;const[b,o,lh,la]=mk;const L=hasLam(mk);const t=L?lh+la:0;
  switch(pick){
    case "GG":return b; case "NG":return 1-b;
    case "O2.5":return o; case "U2.5":return 1-o;
    case "O1.5":return L?1-cdf(t,1):null; case "U1.5":return L?cdf(t,1):null;
    case "O3.5":return L?1-cdf(t,3):null; case "U3.5":return L?cdf(t,3):null;
    case "H+":return L?1-Math.exp(-lh):null; case "A+":return L?1-Math.exp(-la):null;
  }
  return null;
}
export const goalPicks=(mk?:MK|null)=>mk?GOAL_PICKS.filter(p=>goalProb(mk,p)!==null):[];
/** أكثر النتائج احتمالا (بواسون مستقل، تقدير) */
export function topScores(mk:MK,n=3):{h:number;a:number;p:number}[]{
  if(!hasLam(mk))return [];const[, ,lh,la]=mk;const out=[];
  for(let h=0;h<=6;h++)for(let a=0;a<=6;a++)out.push({h,a,p:pois(lh,h)*pois(la,a)});
  return out.sort((x,y)=>y.p-x.p).slice(0,n);
}
