// بطاقة «أنا ضد الـ AI اليوم» (V14-4، 1080×1350) للواتساب وستوري تيك توك/إنستغرام. next/og = مجاني.
// الرابط يبنيه تيليفون الزائر (public/s/duel.js → HD.card): ?l=ar&p=soccer:123:h,...  (5 ماتشات بالكثير)
// السيرفر يجيب النتيجة الرسمية وتوقع الـ AI المختوم من القاعدة (طلبين صغار، eid=in.(...))؛ اختيارات الزائر برك تجي من الرابط، والبطاقة تقولها بصراحة.
import {db} from "@/lib/db";
import {parsePicks,judge,lang,type MRow,type PRow} from "@/lib/duelCard";
import {duelCard} from "@/lib/duelCardImage";

export async function GET(req:Request){
  const u=new URL(req.url),L=lang(u.searchParams.get("l")),picks=parsePicks(u.searchParams.get("p"));
  const ids=picks.map(p=>p.e).join(",");
  const [rows,preds]=picks.length?await Promise.all([
    db<MRow[]>(`matches?eid=in.(${ids})&select=eid,sport,home,away,kickoff,state,score_h,score_a&limit=${picks.length}`),
    db<PRow[]>(`predictions?match_id=in.(${ids})&void=not.is.true&select=match_id,p_home,p_draw,p_away,outcome,created_at&limit=${picks.length*2}`)]).catch(()=>[null,null]):[null,null];
  return duelCard(judge(picks,rows||[],preds||[]),L);
}
