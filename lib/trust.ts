// ثقة الذكاء الاصطناعي في كل دوري: من نتائجو المسجلة (ai_summary). نقولوها بصراحة فوق التوقع.
import {db} from "@/lib/db";
import {memo} from "@/lib/memo";
type S={grp:string;k:string;n:number;hits:number;brier:number|null};
export type Trust={kind:"low"|"new"|"ok";n:number;brier:number|null;hit:number|null};
export async function leagueTrust(slug:string|null|undefined,threeWay:boolean):Promise<Trust|null>{
  if(!slug)return null;
  const rows=await memo("ai_summary",10*60e3,()=>db<S[]>("rpc/ai_summary")).catch(()=>null);
  if(!rows)return null;
  const s=rows.find(r=>r.grp==="league"&&r.k===slug);
  const base=threeWay?0.667:0.5; // تخمين عشوائي: ثلث لكل نتيجة، ولا نص لكل فريق
  if(!s||s.n<20)return {kind:"new",n:s?.n||0,brier:s?.brier??null,hit:s&&s.n?s.hits/s.n:null};
  return {kind:s.brier!=null&&s.brier>=base-0.02?"low":"ok",n:s.n,brier:s.brier,hit:s.hits/s.n};
}
