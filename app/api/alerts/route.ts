// متابعة فريق أو إلغاؤها لجهاز معيّن. المفتاح endpoint من push_subs.
// الرابط لازم يكون من خدمة إشعارات حقيقية (lib/pushEndpoint)، اسم الفريق نص قصير نظيف. 30 في الدقيقة لكل شبكة.
import {dbRaw} from "@/lib/db";
import {limit,ipKey} from "@/lib/ratelimit";
import {pushEndpointOk} from "@/lib/pushEndpoint";

export async function POST(req:Request){
  if(!await limit(ipKey("alerts",req),60,30))return Response.json({error:"rate"},{status:429});
  const j=await req.json().catch(()=>null);
  const ep=j?.endpoint;
  const team=String(j?.team||"").replace(/\s+/g," ").trim().slice(0,80);
  const on=j?.on!==false;
  const pct=Math.min(95,Math.max(50,Number(j?.min_pct)||70));
  if(!pushEndpointOk(ep)||team.length<2||/[<>\u0000-\u001f]/.test(team))return Response.json({error:"bad"},{status:400});
  const H={Prefer:"resolution=merge-duplicates,return=minimal"};
  if(on){
    const r=await dbRaw("push_team_follows",{method:"POST",headers:H,body:JSON.stringify({endpoint:ep,team,min_pct:pct})});
    return Response.json({ok:r.ok},{status:r.ok?200:502});
  }
  const r=await dbRaw(`push_team_follows?endpoint=eq.${encodeURIComponent(ep)}&team=eq.${encodeURIComponent(team)}`,{method:"DELETE",headers:{Prefer:"return=minimal"}});
  return Response.json({ok:r.ok},{status:r.ok?200:502});
}
