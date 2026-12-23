// «كون متنبّئ» (idea 041): المشجع يعطي أرقامو (دار / تعادل / برّا = 100) ويتنقّط بنفس Brier تاع الذكاء.
// خالص (بلا React) باش يتختبر. الأرقام نسب مئوية صحيحة.
export type P3={h:number;d:number;a:number};
export type Side="h"|"d"|"a";
const clamp=(x:number)=>Math.max(0,Math.min(100,Math.round(x)));
/** يبدّل رقم واحد ويوزّع الباقي على الآخرين على قد نسبتهم، والمجموع يبقى 100 (التعادل 0 في الرياضات بلا تعادل). */
export function setSide(p:P3,k:Side,v:number,hasDraw:boolean):P3{
  const keys:Side[]=hasDraw?["h","d","a"]:["h","a"];
  if(!keys.includes(k))return norm(p,hasDraw);
  const val=clamp(v),rest=keys.filter(x=>x!==k),left=100-val;
  const tot=rest.reduce((s,x)=>s+p[x],0);
  const out:P3={h:0,d:0,a:0};out[k]=val;
  rest.forEach((x,i)=>{out[x]=i===rest.length-1?left-rest.slice(0,-1).reduce((s,y)=>s+out[y],0):clamp(tot>0?p[x]*left/tot:left/rest.length)});
  return out}
export function norm(p:P3,hasDraw:boolean):P3{
  const d=hasDraw?Math.max(0,p.d):0,s=Math.max(0,p.h)+d+Math.max(0,p.a);
  if(s<=0)return hasDraw?{h:34,d:33,a:33}:{h:50,d:0,a:50};
  const h=Math.round(Math.max(0,p.h)*100/s),dd=Math.round(d*100/s);return{h,d:dd,a:100-h-dd}}
/** Brier على 3 نتايج (0 = كامل، 2 = أسوأ حاجة). نفس الحساب تاع الذكاء في التقرير. */
export function brier(p:P3,o:"home"|"draw"|"away"):number{
  const y={h:o==="home"?1:0,d:o==="draw"?1:0,a:o==="away"?1:0};
  return +(((p.h/100-y.h)**2+(p.d/100-y.d)**2+(p.a/100-y.a)**2)).toFixed(4)}
export const START:P3={h:40,d:25,a:35};
