// شارة «سجل هدف» (فكرة من دراسة 23/12 §3.3): صورة صغيرة يحطها أي موقع ولا مدونة بسطر HTML، فيها رقم يتحقق منو
// (صاب X من Y توقع مختوم، آخر N يوم) ورابط يرجع لـ /ai. هادي الطريقة المجانية الوحيدة باش نكسبو روابط حقيقية.
// خالص (بلا Next) باش يتختبر. SVG نص برك، كلشي escaped.
import type {Lang} from "./i18n";
export const BADGE_DAYS=[7,30,90] as const;
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
const L={
  ar:{t:"سجل هدف",line:(h:number,n:number,d:number)=>`صاب ${h} من ${n} توقع مختوم · آخر ${d} يوم`,sub:"مختوم قبل البداية، يتحقق منو أي واحد",none:"السجل يتحسب…",dir:"rtl"},
  fr:{t:"Bilan HADAF",line:(h:number,n:number,d:number)=>`${h} justes sur ${n} pronostics scellés · ${d} jours`,sub:"Scellés avant le match, vérifiables par tous",none:"Bilan en calcul…",dir:"ltr"},
  en:{t:"HADAF record",line:(h:number,n:number,d:number)=>`Right on ${h} of ${n} sealed picks · last ${d} days`,sub:"Sealed before kick-off, anyone can check",none:"Record loading…",dir:"ltr"},
};
export function badgeDays(v:string|null):number{const n=Number(v);return (BADGE_DAYS as readonly number[]).includes(n)?n:30}
export function badgeSvg(lang:Lang,hit:number|null,n:number|null,days:number):string{
  const T=L[lang]||L.en,rtl=T.dir==="rtl",ok=hit!=null&&n!=null&&n>0&&hit>=0&&hit<=n;
  const pct=ok?Math.round(100*hit!/n!):null,W=360,H=72,x=rtl?W-14:14,anchor="start"; // مع direction=rtl، start = اليمين
  const line=ok?T.line(hit!,n!,days):T.none;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T.t+": "+line)}">`+
    `<rect width="${W}" height="${H}" rx="14" fill="#0B0C09"/><rect x=".5" y=".5" width="${W-1}" height="${H-1}" rx="13.5" fill="none" stroke="#C6F432" stroke-opacity=".45"/>`+
    `<g font-family="system-ui,-apple-system,Segoe UI,Tahoma,Arial,sans-serif" direction="${T.dir}">`+
    `<text x="${x}" y="22" fill="#C6F432" font-size="12" font-weight="700" text-anchor="${anchor}">${esc(T.t)}${pct!=null?` · ${pct}%`:""}</text>`+
    `<text x="${x}" y="43" fill="#F5F6F2" font-size="13" font-weight="700" text-anchor="${anchor}">${esc(line)}</text>`+
    `<text x="${x}" y="61" fill="#9AA1B5" font-size="10.5" text-anchor="${anchor}">${esc(T.sub)}</text></g></svg>`}
export function badgeSnippet(site:string,lang:Lang,days:number):string{
  const img=`${site}/api/badge?l=${lang}&d=${days}`;
  return `<a href="${site}/ai?r=badge" target="_blank" rel="noopener"><img src="${img}" width="360" height="72" alt="${esc((L[lang]||L.en).t)}" loading="lazy"></a>`}
