// «احفظ سجلّي» (V14-5): الصفحة الرئيسية تبعث اختيارات التيليفون (public/s/duel.js → HD.saveList) بعد الدخول.
// غير الماتشات اللي مازال ما بداتش تولّي توقعات مختومة (make_pick، نفس /api/pick). الباقي يبقى في التيليفون.
// الحماية: لازم حساب (كوكي موقّع)، نفس الموقع برك، 10 مرات في الساعة لكل لاعب، 20 ماتش بالكثير، والوقت من القاعدة.
export const dynamic="force-dynamic";
import {cookies} from "next/headers";
import {dbRaw} from "@/lib/db";
import {limit,TOO_MANY} from "@/lib/ratelimit";
import {COOKIE,verifyCookie} from "@/lib/auth";
import {parsePicks} from "@/lib/duelCard";
import {planSave,SAVE_MAX,type SRow} from "@/lib/duelSave";
const no=(error:string,status:number,msg?:string)=>Response.json({error,msg},{status});
export async function POST(req:Request){
  const site=req.headers.get("sec-fetch-site");
  if(site&&site!=="same-origin")return no("origin",403);
  const pid=await verifyCookie((await cookies()).get(COOKIE)?.value);
  if(!pid)return no("login",401);
  if(!await limit(`save:player:${pid}`,3600,10))return no("rate",429,TOO_MANY);
  const b:any=await req.json().catch(()=>null);
  const q=String(b?.p||"").slice(0,1200),ids=parsePicks(q,SAVE_MAX).map(p=>p.e);
  if(!ids.length)return no("bad",400);
  const r=await dbRaw(`matches?eid=in.(${ids.join(",")})&select=eid,sport,slug,league_id,kickoff,state&limit=${ids.length*3}`);
  if(!r.ok||!Array.isArray(r.json))return no("db",503);
  const plan=planSave(q,r.json as SRow[],Date.now()),sealed:string[]=[];
  for(const s of plan.seal){
    const w=await dbRaw("rpc/make_pick",{method:"POST",body:JSON.stringify({p_player:pid,p_match:s.e,p_league:s.league,p_kickoff:s.kickoff,p_pick:s.pick})});
    if(w.ok)sealed.push(`${s.s}:${s.e}`);
  }
  return Response.json({ok:true,sealed,late:plan.late,failed:plan.seal.length-sealed.length});
}
