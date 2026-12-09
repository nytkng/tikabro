// «واش تحب تشوف؟»: يسجّل رغبة زائر (موضوع من قائمة + نص قصير مفلتر). حد: 5 في الساعة لكل IP.
import {NextResponse} from "next/server";
import {dbRaw} from "@/lib/db";
import {limit,ipKey} from "@/lib/ratelimit";
import {checkComment} from "@/lib/moderation";
import {currentPlayer} from "@/lib/auth";
const TOPICS=["leagues","live_stats","lineups","women","basketball","tennis","arab_leagues","alerts","design","other"] as const;
export async function POST(req:Request){
  if(!await limit(ipKey("wish",req),3600,5))return NextResponse.json({error:"rate"},{status:429});
  const j=await req.json().catch(()=>null);
  const topic=String(j?.topic||"");if(!(TOPICS as readonly string[]).includes(topic))return NextResponse.json({error:"bad"},{status:400});
  const lang=["ar","fr","en"].includes(j?.lang)?j.lang:"ar";
  let note:string|null=typeof j?.note==="string"?j.note.trim().slice(0,280):null;if(note==="")note=null;
  if(note){const bad=checkComment(note,lang);if(bad)return NextResponse.json({error:"note",msg:bad},{status:400})}
  const me=await currentPlayer().catch(()=>null);
  const r=await dbRaw("wishes",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({topic,note,lang,player_id:me?.id??null})});
  return NextResponse.json({ok:r.ok},{status:r.ok?200:502});
}
