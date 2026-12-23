// GET /api/badge?l=ar|fr|en&d=7|30|90 → SVG «سجل هدف» (عدّين، مخبيين 1 ساعة في الـ isolate و 1 ساعة في الـ CDN).
// إذا القاعدة طاحت: الشارة تقول "السجل يتحسب…" بلاصة 500، باش ما تتكسرش في مواقع الناس.
import {dbCount} from "@/lib/db";
import {memo} from "@/lib/memo";
import {isLang} from "@/lib/i18n";
import {badgeSvg,badgeDays} from "@/lib/badge";
export async function GET(req:Request){
  const u=new URL(req.url),l=u.searchParams.get("l"),lang=isLang(l)&&["ar","fr","en"].includes(l!)?(l as "ar"|"fr"|"en"):"en",days=badgeDays(u.searchParams.get("d"));
  const [hit,n]=await memo(`badge:${days}`,60*60e3,async()=>{
    const since=new Date(Date.now()-days*864e5).toISOString().slice(0,10);
    const base=`predictions?void=eq.false&outcome=not.is.null&kickoff=gte.${since}&select=match_id`;
    return Promise.all([dbCount(base+"&hit=is.true"),dbCount(base)]);
  }).catch(()=>[null,null] as const);
  return new Response(badgeSvg(lang,hit,n,days),{headers:{"content-type":"image/svg+xml; charset=utf-8","cache-control":"public, max-age=3600, s-maxage=3600","x-content-type-options":"nosniff","content-security-policy":"default-src 'none'; style-src 'unsafe-inline'"}});
}
