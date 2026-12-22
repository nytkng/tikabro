// فكرة 030: معاينة رابط الواتساب = بطاقة «أنا ضد الـ AI». الرابط hadafbro.pages.dev/c?l=ar&p=soccer:123:h,... (نفس شكل /api/card/me).
// واتساب/فايسبوك/تيليغرام يقراو og:image ويوريو البطاقة في الشات؛ الإنسان يتحوّل للصفحة الرئيسية (?r=duel، يتحسب في العدّاد).
// صفر طلب للقاعدة هنا: الصفحة تبني غير الروابط. حتى حاجة من الرابط ما تدخل للـ HTML غير من parsePicks (حروف وأرقام برك). noindex.
import {previewHtml} from "@/lib/linkPreview";

export async function GET(req:Request){
  return new Response(previewHtml(new URL(req.url).search),{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=3600","X-Robots-Tag":"noindex"}});
}
