// تسجيل الهاتف ومتابعة مباراة (ولا إلغاؤها).
// الرابط لازم يكون من خدمة إشعارات حقيقية (lib/pushEndpoint)، والماتش رقم + مفتاح صفحتو. 30 في الدقيقة لكل شبكة.
import {dbRaw} from "@/lib/db";
import {langOf} from "@/lib/apiLang";
import {limit,ipKey} from "@/lib/ratelimit";
import {pushEndpointOk,subKey,EID,matchKeyOk} from "@/lib/pushEndpoint";
export async function POST(req:Request){
  if(!await limit(ipKey("push-sub",req),60,30))return Response.json({error:"rate"},{status:429});
  const j=await req.json().catch(()=>null);const s=j?.sub,m=String(j?.match??""),ep=s?.endpoint;
  if(!pushEndpointOk(ep)||!EID.test(m))return Response.json({error:"bad"},{status:400});
  const H={Prefer:"resolution=merge-duplicates,return=minimal"};
  if(j?.off){
    const d=await dbRaw(`push_follows?endpoint=eq.${encodeURIComponent(ep)}&match_id=eq.${m}`,{method:"DELETE"});
    return Response.json({ok:d.ok,on:false},{status:d.ok?200:502});
  }
  if(!matchKeyOk(j?.key,m))return Response.json({error:"bad"},{status:400});
  const a=await dbRaw("push_subs",{method:"POST",headers:H,body:JSON.stringify({endpoint:ep,p256dh:subKey(s?.keys?.p256dh,200),auth:subKey(s?.keys?.auth,100),lang:langOf(req)})});
  if(!a.ok)return Response.json({error:"db"},{status:502});
  const b=await dbRaw("push_follows",{method:"POST",headers:H,body:JSON.stringify({endpoint:ep,match_id:m,url:"/match/"+encodeURIComponent(j.key)})});
  return Response.json({ok:b.ok,on:true},{status:b.ok?200:502});
}
