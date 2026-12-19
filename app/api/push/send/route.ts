// كل دقيقة (pg_cron): نبعثو دقة لكل هاتف عندو رسائل جديدة. محمي بـ CRON_SECRET.
import {db,dbRaw} from "@/lib/db";
import {cronGuard} from "@/lib/cronAuth";
import {ping} from "@/lib/push";
import {pushEndpointOk} from "@/lib/pushEndpoint";
export async function GET(req:Request){
  const denied=cronGuard(req);if(denied)return denied;
  if(!process.env.VAPID_PRIVATE)return Response.json({error:"VAPID_PRIVATE not set"},{status:503});
  const rows=(await db<{id:number;endpoint:string}[]>("push_queue?sent_at=is.null&delivered_at=is.null&select=id,endpoint&order=id.asc&limit=300"))||[];
  // روابط ماشي خدمة إشعارات (تسجلو قبل الباب): ما نضربوهمش وما ياكلوش حصة الـ 40، رسايلهم تتعلّم «مبعوثة» باش ما يسدّوش الطابور
  const skip=rows.filter(r=>!pushEndpointOk(r.endpoint)).map(r=>r.id);
  const eps=[...new Set(rows.filter(r=>pushEndpointOk(r.endpoint)).map(r=>r.endpoint))].slice(0,40);let ok=0,gone=0;
  for(const ep of eps){const st=await ping(ep);if(st>=200&&st<300)ok++;else if(st===404||st===410){gone++;await dbRaw(`push_subs?endpoint=eq.${encodeURIComponent(ep)}`,{method:"DELETE"})}}
  const ids=[...rows.filter(r=>eps.includes(r.endpoint)).map(r=>r.id),...skip];
  if(ids.length)await dbRaw(`push_queue?id=in.(${ids.join(",")})`,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({sent_at:new Date().toISOString()})});
  return Response.json({sent:ok,gone,endpoints:eps.length,skipped:skip.length});
}
