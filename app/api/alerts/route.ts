// متابعة فريق أو إلغاؤها لجهاز معيّن. المفتاح endpoint من push_subs.
import {NextResponse} from "next/server";
import {dbRaw} from "@/lib/db";

export async function POST(req:Request){
  const j=await req.json().catch(()=>null);
  const ep=String(j?.endpoint||"");
  const team=String(j?.team||"").trim().slice(0,80);
  const on=j?.on!==false;
  const pct=Math.min(95,Math.max(50,Number(j?.min_pct)||70));
  if(!/^https:\/\//.test(ep)||ep.length>900||!team)return NextResponse.json({error:"bad"},{status:400});
  const H={Prefer:"resolution=merge-duplicates,return=minimal"};
  if(on){
    const r=await dbRaw("push_team_follows",{method:"POST",headers:H,body:JSON.stringify({endpoint:ep,team,min_pct:pct})});
    return NextResponse.json({ok:r.ok},{status:r.ok?200:502});
  }
  const r=await dbRaw(`push_team_follows?endpoint=eq.${encodeURIComponent(ep)}&team=eq.${encodeURIComponent(team)}`,{method:"DELETE",headers:{Prefer:"return=minimal"}});
  return NextResponse.json({ok:r.ok},{status:r.ok?200:502});
}
