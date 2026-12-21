// أعداد مجمّعة لكل نهار (V14-2): «+1 زاير»، «+1 لعب اليوم». ما نخزنو لا IP لا رقم جهاز مع العدد.
// الحد 300 في الساعة لكل شبكة: واسع بالقصد، بزاف تيليفونات في الجزائر يخرجو من نفس الـ IP (CGNAT).
import {dbRaw} from "@/lib/db";
import {limit,ipKey} from "@/lib/ratelimit";
import {cleanCounts,isBot} from "@/lib/counts";
export async function POST(req:Request){
  const site=req.headers.get("sec-fetch-site");
  if(site&&site!=="same-origin")return Response.json({error:"origin"},{status:403});
  if(isBot(req.headers.get("user-agent")))return new Response(null,{status:204});
  const raw=await req.text().catch(()=>"");let j:unknown=null;
  if(raw.length<=600)try{j=JSON.parse(raw)}catch{j=null}
  const k=cleanCounts(j);if(!k)return Response.json({error:"bad"},{status:400});
  if(!await limit(ipKey("count",req),3600,300))return Response.json({error:"rate"},{status:429});
  const r=await dbRaw("rpc/hadaf_count",{method:"POST",body:JSON.stringify({p:k})});
  return Response.json({ok:r.ok},{status:r.ok?200:502});
}
