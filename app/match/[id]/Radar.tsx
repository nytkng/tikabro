// V13-5 «الرادار المباشر»: البطاقة الذهبية المختومة (اللحظة الجريئة الوحيدة في الصفحة) + بطاقة الاحتمالات الثلاثة.
// خادم برك، CSS/SVG بلا مكتبة. كل رقم يجي من lib/matchView (الختم أولا)، وكل رقم معزول بـ <bdi dir="ltr">.
import type {ReactNode} from "react";
import type {Lang} from "@/lib/i18n";
import {radarCopy,type Probs,type PickK,type sealedCardText} from "@/lib/matchView";

type Card=ReturnType<typeof sealedCardText>;
const TONE={lime:"bg-[#C6F432]/15 text-[#C6F432] border-[#C6F432]/40",amber:"bg-[#FFB020]/12 text-[#FFCF6B] border-[#FFB020]/40",grey:"bg-white/5 text-[#C9CCE0] border-white/15"};

/** عشر نقاط: «7 من 10» بالعين قبل الرقم (التكرار الطبيعي، forecast-canon §4.1). */
function TenDots({n,label}:{n:number;label:string}){
  return <span role="img" aria-label={label} className="flex items-center gap-[5px]" dir="ltr">
    {Array.from({length:10},(_,i)=><i key={i} aria-hidden className={"size-2.5 rounded-full "+(i<n?"bg-[#FFB020] shadow-[0_0_8px_-1px_#FFB020]":"bg-white/12")}/>)}
  </span>;
}

export function SealedCard({lang,c,sealed,sealedAt,verifyHref,ticketHref,live,stamp,proof}:{
  lang:Lang;c:Card;sealed:boolean;sealedAt:string|null;verifyHref:string|null;ticketHref:string|null;
  live:"with"|"against"|"level"|null;stamp:"right"|"wrong"|"pending"|"void"|null;
  proof:{label:string;intro:ReactNode;text:string;hash:string}|null}){
  const x=radarCopy(lang);
  const of10=`${c.n10} ${x.of10}`;
  return <section aria-label={c.ribbon} className={"relative rounded-[24px] px-5 pb-5 pt-9 sm:px-7 "+(sealed?"radar-gold":"radar-draft")}>
    <div className="absolute inset-x-0 top-0 -translate-y-1/2 flex justify-center px-4"><div className={"max-w-full truncate rounded-full px-4 h-8 inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide "+(sealed?"radar-ribbon":"bg-[#232421] text-[#C9CCE0] border border-white/15")}>
      <span aria-hidden>{sealed?"🔒":"⏳"}</span>{c.ribbon}</div></div>
    {stamp==="right"||stamp==="wrong"?<div className={"radar-stamp absolute top-4 end-4 rounded-xl border-2 px-2.5 py-1 font-display text-lg leading-none "+(stamp==="right"?"border-[#C6F432] text-[#C6F432]":"border-[#FF4D4D] text-[#FF6B6B]")}>{stamp==="right"?x.right:x.wrong}</div>:null}
    <span className={"inline-flex items-center rounded-full border px-3 h-7 text-xs font-semibold "+TONE[c.tone]}><bdi>{c.head}</bdi></span>
    {/* متقارب: الاختيار المختوم يبان (هو اللي يتحاسب) بصوت أهدى، باش ما يبانش مرشح واضح (V9) */}
    <div className={"font-display leading-tight mt-3 "+(c.tier==="tossup"?"text-[22px] text-[#C9CCE0]":"text-[30px] sm:text-[36px] "+(sealed?"gold-text":"text-white"))}><bdi>{c.pick}</bdi></div>
    <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2">
      <b className="font-display text-[56px] leading-[.9] text-white tabular-nums"><bdi dir="ltr">{c.pct}%</bdi></b>
      <span className="flex flex-col gap-1.5 pb-1">
        <TenDots n={c.n10} label={of10}/>
        <span className="text-[12px] text-[#E8D9B0] font-semibold"><bdi dir="ltr">{c.n10}/10</bdi></span>
      </span>
    </div>
    <p className="mt-3 text-[13px] leading-6 text-[#C9CCE0]">{c.line}</p>
    {c.tier!=="strong"&&<p className="mt-1 text-[12px] leading-5 text-mute"><bdi>{c.sub}</bdi></p>}
    <div className="mt-4 border-t border-dashed border-white/12 pt-3 flex flex-col gap-2 text-[13px]">
      {sealed?<span className="text-[#E8D9B0]">🔒 {x.sealedAt}{sealedAt?<> · <bdi dir="ltr">{sealedAt}</bdi></>:null}</span>:<span className="text-mute">{x.pre}</span>}
      {live&&<span className={"self-start inline-flex items-center gap-2 rounded-full px-3 h-8 text-[12px] font-semibold border "+(live==="with"?"border-[#C6F432]/40 text-[#C6F432] bg-[#C6F432]/10":live==="against"?"border-[#FF4D4D]/40 text-[#FF8A8A] bg-[#FF4D4D]/10":"border-white/15 text-[#C9CCE0] bg-white/5")}>
        <i aria-hidden className="live-dot !mb-0"/>{x[live]}</span>}
      {stamp&&<span className="text-[12px] text-mute">{stamp==="pending"?x.pending:stamp==="void"?x.void:<>{stamp==="right"?x.right:x.wrong} · {x.official}</>}</span>}
    </div>
    {(verifyHref||ticketHref)&&<div className="mt-4 flex flex-wrap gap-2.5">
      {verifyHref&&<a href={verifyHref} className="inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-bold text-[#0B0C09] bg-[linear-gradient(180deg,#FFE3A3,#FFB020)] shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_10px_24px_-12px_rgba(255,176,32,.7)]">🔐 {x.verify}</a>}
      {ticketHref&&<a href={ticketHref} target="_blank" rel="noopener" className="inline-flex items-center gap-2 h-11 px-4 rounded-full text-sm font-semibold text-[#E8D9B0] border border-[#FFB020]/35 hover:bg-[#FFB020]/10">🎟 {x.ticket}</a>}
    </div>}
    {proof&&<details className="mt-3 text-xs text-mute"><summary className="cursor-pointer min-h-[44px] flex items-center">{proof.label}</summary>
      <p className="mt-1 leading-6">{proof.intro}</p>
      <code dir="ltr" className="block mt-2 break-all rounded-lg bg-bg border border-line p-2 text-[#C9CCE0]">{proof.text}</code>
      <code dir="ltr" className="block mt-2 break-all rounded-lg bg-bg border border-line p-2 text-[#C9CCE0]">{proof.hash}</code></details>}
  </section>;
}

/** الاحتمالات: شريط واحد، المرشح ليموني والباقي رمادي (الضيف عمرو ما يكون أحمر). يتبع اتجاه الصفحة: الدار على اليمين في العربية. */
export function ThreeWay({lang,p,pick,labels,three,sealed,children}:{lang:Lang;p:Probs;pick:PickK;labels:{h:string;d:string;a:string};three:boolean;sealed:boolean;children?:ReactNode}){
  const x=radarCopy(lang);
  const ks=(["h","d","a"] as const).filter(k=>k!=="d"||three);
  const grey=["#4A4C48","#2F312D"];let gi=0;
  const col=Object.fromEntries(ks.map(k=>[k,k===pick?"#C6F432":grey[Math.min(1,gi++)]])) as Record<PickK,string>;
  return <section className="panel p-5 sm:p-6" aria-label={three?x.three:x.two}>
    <div className="flex flex-col gap-0.5 mb-3">
      <h2 className="font-display text-lg text-white flex items-center gap-2 whitespace-nowrap"><i aria-hidden className="w-1.5 h-5 rounded-full bg-[#C6F432]"/>{three?x.three:x.two}</h2>
      <span className="text-[11px] text-mute">{sealed?"🔒 "+x.fromSeal:x.fromNow}</span>
    </div>
    <div className="flex h-3.5 rounded-full overflow-hidden gap-[3px] bg-white/5" aria-hidden>
      {ks.map(k=><i key={k} className="block h-full rounded-full radar-fill" style={{width:Math.max(2,p[k])+"%",background:col[k]}}/>)}
    </div>
    <div className={"grid gap-2 mt-3 "+(ks.length===3?"grid-cols-3":"grid-cols-2")}>
      {ks.map(k=>{const on=k===pick;return <div key={k} className={"rounded-2xl px-2 py-2.5 text-center min-w-0 border "+(on?"border-[#C6F432]/40 bg-[#C6F432]/[.07]":"border-white/8 bg-white/[.02]")}>
        <div className="text-[11px] font-semibold truncate text-mute"><bdi>{labels[k]}</bdi></div>
        <b className={"block font-display text-[26px] leading-8 tabular-nums mt-0.5 "+(on?"text-[#C6F432]":"text-white")}><bdi dir="ltr">{p[k]}%</bdi></b>
      </div>})}
    </div>
    {children}
  </section>;
}
