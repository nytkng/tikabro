// بطاقة الدعوة للتحدّي (فكرة 029، 1080×1350): الماتشات والوقت برك. اختيارات المرسل ما يبانوش أبدا هنا.
import {db} from "@/lib/db";
import {unpackCode,lang,type MRow} from "@/lib/duelCard";
import {inviteCard} from "@/lib/duelCardImage";

export async function GET(req:Request){
  const u=new URL(req.url),L=lang(u.searchParams.get("l")),picks=unpackCode(u.searchParams.get("c"));
  const rows=picks.length?await db<MRow[]>(`matches?eid=in.(${picks.map(p=>p.e).join(",")})&select=eid,sport,home,away,kickoff,state,score_h,score_a&limit=${picks.length*2}`).catch(()=>null):null;
  const ok=(rows||[]).filter(r=>picks.some(p=>p.e===String(r.eid)&&p.s===r.sport)).sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff)).slice(0,5);
  return inviteCard(ok.map(r=>({h:r.home,a:r.away,k:r.kickoff})),L);
}
