// متابعة كل ماتشات قسيمة دفعة وحدة: إشعار البداية، الأهداف، والنهاية. الرابط يرجّع لصفحة "قسائمي".
import {NextResponse} from "next/server";
import {dbRaw} from "@/lib/db";
import {langOf} from "@/lib/apiLang";
import {limit,ipKey} from "@/lib/ratelimit";
export async function POST(req:Request){
  if(!await limit(ipKey("push-slip",req),60,20))return NextResponse.json({error:"rate"},{status:429});
  const j=await req.json().catch(()=>null);const s=j?.sub;const ep=String(s?.endpoint||"");
  const eids=[...new Set((Array.isArray(j?.eids)?j.eids:[]).map((x:unknown)=>String(x)).filter((x:string)=>/^\d{3,12}$/.test(x)))].slice(0,30) as string[];
  if(!/^https:\/\//.test(ep)||ep.length>900||!eids.length)return NextResponse.json({error:"bad"},{status:400});
  const H={Prefer:"resolution=merge-duplicates,return=minimal"};
  const a=await dbRaw("push_subs",{method:"POST",headers:H,body:JSON.stringify({endpoint:ep,p256dh:String(s?.keys?.p256dh||"").slice(0,200),auth:String(s?.keys?.auth||"").slice(0,100),lang:langOf(req)})});
  if(!a.ok)return NextResponse.json({error:"db"},{status:502});
  if(j?.off){
    const d=await dbRaw(`push_follows?endpoint=eq.${encodeURIComponent(ep)}&match_id=in.(${eids.join(",")})&url=eq.%2Fslips`,{method:"DELETE"});
    return NextResponse.json({ok:d.ok,on:false},{status:d.ok?200:502});
  }
  const b=await dbRaw("push_follows",{method:"POST",headers:H,body:JSON.stringify(eids.map(m=>({endpoint:ep,match_id:m,url:"/slips"})))});
  return NextResponse.json({ok:b.ok,on:true,n:eids.length},{status:b.ok?200:502});
}
