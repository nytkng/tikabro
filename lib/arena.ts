// معايرة الساحة (model_arena) في جهة الموقع: نطبّقوها على احتمالات النموذج الخام (m_*) قبل ما نقارنو بالسوق.
import {db} from "@/lib/db";
import {memo} from "@/lib/memo";
type A={grp:string;cal_a:number;cal_active:boolean};
export const arenaGroup=(league:string|null|undefined,threeWay:boolean)=>threeWay?"soccer":(league||"").replace(/^(mens|womens)-/,"");
export async function calTable():Promise<Map<string,number>>{
  const r=await memo("arena-cal",10*60e3,()=>db<A[]>("rpc/ai_arena").catch(()=>null));
  return new Map((r||[]).filter(x=>x.cal_active).map(x=>[x.grp,x.cal_a]));
}
export function calibrate(t:Map<string,number>,league:string|null|undefined,p:[number,number,number]):[number,number,number]{
  const three=p[1]>0;const a=t.get(arenaGroup(league,three));if(!a)return p;
  const q=p.map(x=>x>0?Math.pow(Math.max(x,1e-4),a):0);const s=q[0]+q[1]+q[2];
  return [q[0]/s,q[1]/s,q[2]/s];
}
