// فكرة 030 (الحساب): معاينة رابط الواتساب = بطاقة «أنا ضد الـ AI». الرابط hadafbro.pages.dev/c?l=ar&p=soccer:123:h,... (نفس شكل /api/card/me).
// واتساب/فايسبوك/تيليغرام يقراو og:image ويوريو البطاقة في الشات؛ الإنسان يتحوّل للصفحة الرئيسية (?r=duel، يتحسب في العدّاد).
// صفر طلب للقاعدة هنا: الصفحة تبني غير الروابط. حتى حاجة من الرابط ما تدخل للـ HTML غير من parsePicks (حروف وأرقام برك). noindex.
import {parsePicks,unpackCode,INV,lang,TX} from "@/lib/duelCard";

const BASE="https://tikabro.thenytkng.workers.dev";
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function previewHtml(search:string){
  const q=new URLSearchParams(search),L=lang(q.get("l")),picks=parsePicks(q.get("p")),X=TX[L];
  const p=picks.map(x=>`${x.s}:${x.e}:${x.k[0]}`).join(",");
  const inv=unpackCode(q.get("c")).length?`${BASE}/api/card/invite?l=${L}&c=${q.get("c")}`:"";
  const img=inv?inv:p?`${BASE}/api/card/me?l=${L}&p=${encodeURIComponent(p)}`:`${BASE}/opengraph-image`;
  // تحدّي (?c=): الصورة تورّي الماتشات بلا الاختيارات، والإنسان يدخل للصفحة وفيها التحدّي
  const c=q.get("c")||"",ch=unpackCode(c).length>0;
  const home=ch?`/?r=duel&c=${c}`:"/?r=duel",title=`${ch?INV[L].title:X.title} · HADAF`,desc=ch?INV[L].sub:X.cta;
  return `<!doctype html><html lang="${L}" dir="${L==="ar"?"rtl":"ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="HADAF"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1080"><meta property="og:image:height" content="1350">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${esc(home)}"></head><body style="background:#0B0C09;color:#F5F6F2;font-family:sans-serif;text-align:center;padding:40px">
<p><a href="${esc(home)}" style="color:#C6F432">${esc(desc)}</a></p></body></html>`;
}
