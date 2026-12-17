// الباقات (V13-7، «نادي VIP» تاع المالك): ثلاث كارطات زجاج، فضية معدنية، ذهبية بأشعة ضو، ماسية جليدية. CSS/SVG برك.
// الميزات تجي من lib/plans.ts (FEATURES) عبر lib/tiers.ts. الدليل مجاني ديما، والدفع مازال مسكّر (PAYMENTS_LIVE=false).
import Link from "next/link";
import {getLang} from "@/lib/lang";
import {dirOf} from "@/lib/i18n";
import {PLANS,PAYMENTS_LIVE,PRICE_DZD,type Plan} from "@/lib/plans";
import {TIER_TX,tierLines} from "@/lib/tiers";
import {cookies} from "next/headers";
import {COOKIE,verifyCookie} from "@/lib/playerSig";
import {testersOf} from "@/lib/chargily";
import BuyButton from "@/components/BuyButton";

const COLOR:Record<Plan,string>={silver:"#D8DCE2",gold:"#FFB020",diamond:"#B9F0FF"};
const INK:Record<Plan,string>={silver:"#E6E9ED",gold:"#FFD27A",diamond:"#CFF3FF"};

export async function generateMetadata(){const l=await getLang();return {title:TIER_TX[l].t,description:TIER_TX[l].s};}

/** شارة الباقة: ميدالية مرسومة بـ SVG (نجمة للفضية، تاج للذهبية، ماسة للماسية) */
function Medal({p}:{p:Plan}){
  return <span aria-hidden className="tier-medal"><svg viewBox="0 0 24 24" className="size-7" fill="currentColor">
    {p==="silver"&&<path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>}
    {p==="gold"&&<path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 10H5L3 8zm2.6 11.5h12.8v1.8H5.6z"/>}
    {p==="diamond"&&<path d="M7 3.5h10l4 5.2L12 21 3 8.7 7 3.5zm1 1.6L5.6 8.3h3.6L8 5.1zm8 0l-1.2 3.2h3.6L16 5.1zM9.7 5.1l1.3 3.2h2l1.3-3.2H9.7zM5.9 9.9l5 6.8-1.8-6.8H5.9zm4.9 0L12 15l1.2-5.1h-2.4zm4.1 0l-1.8 6.8 5-6.8h-3.2z"/>}
  </svg></span>;
}

/** بلورات الماسية: أشكال SVG شفافة في الركن */
function Crystals(){
  return <svg aria-hidden viewBox="0 0 160 120" className="pointer-events-none absolute -top-2 end-0 w-40 opacity-60">
    <defs><linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EAFBFF" stopOpacity=".55"/><stop offset=".6" stopColor="#9AD8FF" stopOpacity=".15"/><stop offset="1" stopColor="#D9C8FF" stopOpacity=".35"/></linearGradient></defs>
    <path d="M110 8l22 18-10 34-20-14z" fill="url(#ice)" stroke="#CFF3FF" strokeOpacity=".35"/>
    <path d="M132 26l20 10-12 30-18-6z" fill="url(#ice)" stroke="#CFF3FF" strokeOpacity=".25"/>
    <path d="M84 30l18 16-8 26-16-12z" fill="url(#ice)" stroke="#E7D8FF" strokeOpacity=".3"/>
    <path d="M122 60l18 6-6 22-14-8z" fill="url(#ice)" stroke="#CFF3FF" strokeOpacity=".2"/>
  </svg>;
}

export default async function Pricing({searchParams}:{searchParams:Promise<{pay?:string}>}){
  const l=await getLang(),T=TIER_TX[l],pay=(await searchParams).pay;
  // الكوكي الموقّع يكفي (بلا طلب للقاعدة): الصفحة تبقى خفيفة
  const who=await verifyCookie((await cookies()).get(COOKIE)?.value).catch(()=>null);
  // في وضع التجربة: غير اللاعبين في PAY_TESTERS يشوفو زر التجربة. الباقي يشوفو «قريبا» كيما قبل.
  const me=PAYMENTS_LIVE?null:who;
  const tester=!!me&&testersOf(process.env.PAY_TESTERS).has(me);
  const canPay=(p:"gold"|"diamond")=>!!process.env.CHARGILY_SECRET_KEY&&(PAYMENTS_LIVE?PRICE_DZD[p]!=null:tester);
  const okMsg=PAYMENTS_LIVE?T.ok:T.okTest;
  return(<div dir={dirOf(l)}>
   {pay==="ok"&&<p role="status" className="mb-5 rounded-xl border border-[#2E5A2A] bg-[#13210F] px-4 py-3 text-[15px] leading-6 text-[#D8F5C8]">{okMsg}</p>}
   {pay==="fail"&&<p role="status" className="mb-5 rounded-xl border border-[#5A3A2A] bg-[#22150F] px-4 py-3 text-[15px] leading-6 text-[#F5DCC8]">{T.fail}</p>}
   <header className="text-center max-w-2xl mx-auto">
    <p className="inline-flex items-center gap-2 rounded-full border border-[#FFB020]/30 bg-[#FFB020]/10 px-3 py-1 text-xs font-semibold text-[#FFD27A]">♛ VIP</p>
    <h1 className="font-display text-[34px] sm:text-5xl leading-tight text-white mt-3">{T.t}</h1>
    <p className="text-mute mt-3 leading-7">{T.s}</p>
   </header>
   <p className="mt-6 mx-auto max-w-2xl rounded-2xl border border-[#C6F432]/25 bg-[#C6F432]/[0.06] px-4 py-3 text-[14px] leading-6 text-[#E5F99A] text-center">{T.rule}</p>
   <div className="mt-8 grid gap-5 lg:grid-cols-3 lg:items-stretch">{PLANS.map(p=>{const c=COLOR[p],paid=p!=="silver",gp=p as "gold"|"diamond";
    return(<section key={p} className={`tier tier-${p}${p==="gold"?" lg:-translate-y-3":""}`} aria-labelledby={`tier-${p}`}>
     <div className="tier-in flex flex-col">
      {p==="gold"&&<div aria-hidden className="tier-rays"/>}
      {p==="silver"&&<div aria-hidden className="tier-sheen"/>}
      {p==="diamond"&&<Crystals/>}
      <div className="relative flex items-start justify-between gap-3">
       <Medal p={p}/>
       {p==="silver"&&<span className="rounded-full bg-[#D8DCE2] px-3 py-1 text-[11px] font-bold text-[#0B0C09]">{who?T.always:T.now}</span>}
       {p==="gold"&&<span className="rounded-full bg-[#FFB020] px-3 py-1 text-[11px] font-bold text-[#0B0C09]">★ {T.popular}</span>}
      </div>
      <h2 id={`tier-${p}`} className="relative font-display text-[28px] leading-tight mt-4" style={{color:INK[p]}}>{T.name[p]}</h2>
      <p className="relative text-xs text-mute mt-0.5">{T.tag[p]}</p>
      <div className="relative text-white my-4">{paid
       ?<span className="text-lg font-semibold">{PAYMENTS_LIVE&&PRICE_DZD[gp]!=null?<><bdi dir="ltr">{PRICE_DZD[gp]}</bdi> {T.dzd}</>:T.price[p]}</span>
       :<><span className="font-display text-5xl font-bold"><bdi dir="ltr">0</bdi></span> <span className="text-sm font-semibold" style={{color:INK.silver}}>{T.free}</span></>}</div>
      <ul className="relative flex-1 space-y-2.5 text-[15px] leading-6 text-[#D5D7DE]">
       {paid&&<li className="flex gap-2.5 text-mute"><span aria-hidden className="mt-0.5 shrink-0">＋</span>{T.all[gp]}</li>}
       {tierLines(p).map(({f,proof})=><li key={f} data-feature={f} className="flex gap-2.5">
        <svg aria-hidden viewBox="0 0 16 16" className="mt-1 size-4 shrink-0" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5 6.5 12 13 4.5"/></svg>
        <span>{T.f[f]}{proof&&<span className="ms-2 inline-block rounded-full border border-[#C6F432]/40 px-2 text-[10px] font-bold leading-5 text-[#C6F432] align-middle">🔒 {T.proofTag}</span>}</span>
       </li>)}
      </ul>
      {p==="gold"&&<div className="relative mt-5 rounded-xl border border-[#FFB020]/30 bg-[#FFB020]/[0.07] p-3.5 text-sm leading-6 text-[#F3E2B8]">
       <p>{T.earn}</p>
       <Link href="/me#gold" className="mt-2 inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4" style={{color:c}}>{T.earnLink} <span aria-hidden className="rtl:rotate-180">→</span></Link>
       <p className="text-xs text-mute mt-1">{T.paidLater}</p>
      </div>}
      <div className="relative flex flex-col">{paid&&canPay(gp)
       ?<BuyButton plan={gp} lang={l} label={PAYMENTS_LIVE?T.buy:T.test} color={c}/>
       :paid
       ?<button disabled={!PAYMENTS_LIVE} className="tier-cta disabled:opacity-50" style={{background:c,color:"#0B0D14"}}>{T.soon}</button>
       :<Link href="/home" className="tier-cta" style={{background:"linear-gradient(135deg,#F3F5F7,#AEB4BD)",color:"#0B0D14"}}>{T.start}</Link>}</div>
     </div>
    </section>)})}</div>
   <p className="text-mute text-sm mt-10 leading-6 max-w-2xl mx-auto text-center">{T.proof} {T.legal}</p>
   <p className="mt-4 text-center text-[12px] font-bold uppercase tracking-[.14em] text-[#C6F432]">{T.foot}</p>
  </div>);
}
