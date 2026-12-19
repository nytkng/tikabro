// متابعة كل ماتشات قسيمة دفعة وحدة: إشعار البداية، الأهداف، والنهاية. الرابط يرجّع لصفحة "قسائمي".
import {dbRaw} from "@/lib/db";
import {langOf} from "@/lib/apiLang";
import {limit,ipKey} from "@/lib/ratelimit";
import {pushEndpointOk,subKey} from "@/lib/pushEndpoint";
export async function POST(req:Request){
  if(!await limit(ipKey("push-slip",req),60,20))return Response.json({error:"rate"},{status:429});
  const j=await req.json().catch(()=>null);const s=j?.sub;const ep=String(s?.endpoint||"");
  const eids=[...new Set((Array.isArray(j?.eids)?j.eids:[]).map((x:unknown)=>String(x)).filter((x:string)=>/^\d{3,12}$/.test(x)))].slice(0,30) as string[];
  if(!pushEndpointOk(ep)||!eids.length)return Response.json({error:"bad"},{status:400});
  const H={Prefer:"resolution=merge-duplicates,return=minimal"};
  const a=await dbRaw("push_subs",{method:"POST",headers:H,body:JSON.stringify({endpoint:ep,p256dh:subKey(s?.keys?.p256dh,200),auth:subKey(s?.keys?.auth,100),lang:langOf(req)})});
  if(!a.ok)return Response.json({error:"db"},{status:502});
  if(j?.off){
    const d=await dbRaw(`push_follows?endpoint=eq.${encodeURIComponent(ep)}&match_id=in.(${eids.join(",")})&url=eq.%2Fslips`,{method:"DELETE"});
    return Response.json({ok:d.ok,on:false},{status:d.ok?200:502});
  }
  const b=await dbRaw("push_follows",{method:"POST",headers:H,body:JSON.stringify(eids.map(m=>({endpoint:ep,match_id:m,url:"/slips"})))});
  return Response.json({ok:b.ok,on:true,n:eids.length},{status:b.ok?200:502});
}
