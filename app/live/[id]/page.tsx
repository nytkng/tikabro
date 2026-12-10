// وضع اللايف: شاشة نظيفة للبث في TikTok/OBS. نسبة الجمهور ضد الـ AI تتحدث كل 20 ثانية.
export const dynamic="force-dynamic";
import {showCount} from "@/lib/social";
import {matchFromDB} from "@/lib/feed";
import {db} from "@/lib/db";
import {pickOf} from "@/lib/model";
import Crest from "@/components/Crest";
import LiveRefresh from "@/components/LiveRefresh";
import {pollByCode,openPollForMatch,pollCounts,isOpen} from "@/components/poll/lib";
import {getLang} from "@/lib/lang";
import {t} from "@/lib/i18n";
import {qrSvg} from "@/lib/qr";
export async function generateMetadata(){return {title:t(await getLang(),"lv.title")}}
type K="home"|"draw"|"away";
export default async function Live({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{poll?:string}>}){
  const key=decodeURIComponent((await params).id);const lang=await getLang();const eid=key.split(":")[1]||"";
  const m=/^\d{3,12}$/.test(eid)?await matchFromDB(eid).catch(()=>null):null;
  if(!m)return <p className="text-mute p-10 text-center">{t(lang,"lv.nf")}</p>;
  const rows=await db<{pick:K}[]>(`picks?match_id=eq.${eid}&void=not.is.true&select=pick&limit=20000`);
  const c={home:0,draw:0,away:0};for(const r of rows||[])c[r.pick]++;const n=c.home+c.draw+c.away;
  const qp=String((await searchParams).poll||"");
  let poll=qp?await pollByCode(qp).catch(()=>null):null;if(poll&&(poll.match_id!==eid||!isOpen(poll)))poll=null;
  if(!poll)poll=await openPollForMatch(eid).catch(()=>null);
  const pv=poll?await pollCounts(poll.id):null;const pn=pv?pv.home+pv.draw+pv.away:0;const pp=(k:K)=>pv&&pn?Math.round(pv[k]*100/pn):0;
  const pc=(k:K)=>n?Math.round(c[k]*100/n):0;
  const p=m.probs;const ai=p?pickOf(p):null;const draw=m.sport==="football";
  // المبارزة: الجمهور (تصويت اللايف ولا اختيارات الموقع) ضد الذكاء الاصطناعي
  const cv=pv&&pn?pv:n?c:null;const crowd=cv?(["home","draw","away"] as K[]).reduce((a,k)=>cv[k]>cv[a]?k:a,"home" as K):null;
  const out=m.state==="post"&&m.score?(m.score[0]>m.score[1]?"home":m.score[0]<m.score[1]?"away":"draw") as K:null;
  const aiK=(ai==="h"?"home":ai==="a"?"away":ai==="d"?"draw":null) as K|null;
  const V={ar:["الجمهور","الذكاء الاصطناعي","صح","غلط","","ربح","بطاقة النتيجة","سكاني وصوّت","الجوج صح","الجوج غلطو"],fr:["Public","IA","juste","faux","","gagne","Carte du résultat","Scanne et vote","Les deux ont raison","Les deux se trompent"],en:["Crowd","AI","right","wrong","","wins","Result card","Scan to vote","Both right","Both wrong"]}[lang as "ar"|"fr"|"en"]||[];
  const cOk=out&&crowd?crowd===out:null,aOk=out&&aiK?aiK===out:null;
  const voteUrl=poll?`https://tikabro.thenytkng.workers.dev/poll/${poll.code}`:`https://tikabro.thenytkng.workers.dev/match/${encodeURIComponent(key)}`;
  const qr=qrSvg(voteUrl,7);
  const ap=(k:"h"|"d"|"a")=>p&&typeof p[k]==="number"?Math.round(p[k]*(p[k]<=1?100:1)):null;
  const col=(title:string,v:number,cls:string,sub:string|undefined,a:number|null)=><div className="flex-1 min-w-0 text-center">{n>0&&<div className={"font-display text-4xl sm:text-6xl tabular-nums "+cls}>{v}%</div>}<div className="text-white text-lg mt-1">{title}</div>{a!==null&&<div className="text-mute text-sm mt-1 tabular-nums">{t(lang,"lv.ai",{a})}</div>}{sub&&<div className="text-amber text-sm mt-1">{sub}</div>}</div>;
  return(<div className="fixed inset-0 z-50 bg-[#0B0C09] flex flex-col items-center justify-center gap-8 p-6 overflow-y-auto">
   <LiveRefresh on every={20}/>
   <div className="flex items-baseline gap-1"><span className="font-display text-4xl text-white">{t(lang,"lv.brand")}</span><i className="w-3 h-3 rounded-full bg-amber inline-block"/></div>
   <div className="flex items-center gap-6 sm:gap-12">
    <div className="flex flex-col items-center gap-3 w-36 text-center"><Crest name={m.home} size={88} logo={m.homeLogo}/><b className="text-white text-xl">{m.home}</b></div>
    <div dir="ltr" className="font-display text-5xl sm:text-6xl text-white tabular-nums whitespace-nowrap">{m.score?`${m.score[0]}-${m.score[1]}`:"VS"}</div>
    <div className="flex flex-col items-center gap-3 w-36 text-center"><Crest name={m.away} size={88} logo={m.awayLogo}/><b className="text-white text-xl">{m.away}</b></div>
   </div>
   <div className="w-full max-w-3xl rounded-3xl bg-card border border-line p-6">
    <div className="text-center text-mute mb-4">{showCount(n)?<>{t(lang,"lv.crowd",{n})}</>:n>0?<>{t(lang,"c.crowd")}</>:<b className="text-amber text-xl">{t(lang,"lv.first")}</b>}</div>
    <div className="flex gap-2 sm:gap-4">{col(t(lang,"lv.win",{t:m.home}),pc("home"),"text-violet",ai==="h"?t(lang,"ai_pick"):undefined,ap("h"))}{draw&&col(t(lang,"draw"),pc("draw"),"text-[#9AA1B5]",ai==="d"?t(lang,"ai_pick"):undefined,ap("d"))}{col(t(lang,"lv.win",{t:m.away}),pc("away"),"text-pink",ai==="a"?t(lang,"ai_pick"):undefined,ap("a"))}</div>
   </div>
   {poll&&pv&&<div className="w-full max-w-3xl rounded-3xl border-2 border-amber bg-amber/10 p-5 text-center">
    <div className="text-white text-2xl sm:text-3xl font-bold">{t(lang,"lv.vote_now")} <b dir="ltr" className="text-amber break-all">tikabro.thenytkng.workers.dev/poll/{poll.code}</b></div>
    <div className="flex gap-4 mt-4">{([["home",m.home],...(draw?[["draw",t(lang,"draw")]]:[]),["away",m.away]] as [K,string][]).map(([k,lb])=><div key={k} className="flex-1 min-w-0"><div className="font-display text-4xl sm:text-5xl text-white tabular-nums">{pp(k)}%</div><div className="text-mute">{lb}</div></div>)}</div>
    <div className="text-mute mt-2 tabular-nums">{t(lang,"lv.votes",{n:pn})}</div>
   </div>}
   {out&&(cOk!==null||aOk!==null)&&<div className="w-full max-w-3xl rounded-3xl bg-[#C6F432] text-[#0B0C09] p-5 flex flex-col gap-3">
    <div className="grid grid-cols-2 gap-3 text-center">{[[V[0],cOk],[V[1],aOk]].map(([k,ok])=><div key={String(k)} className="rounded-2xl bg-[#0B0C09] text-white p-3"><div className="text-sm opacity-70">{String(k)}</div><b className={"block font-display text-4xl "+(ok?"text-[#C6F432]":"text-loss")}>{ok===null?"—":ok?"✓ "+V[2]:"✕ "+V[3]}</b></div>)}</div>
    <b className="text-center text-2xl">{cOk===aOk?(cOk?V[8]:V[9]):(cOk?V[0]:V[1])+" "+V[5]}</b>
    <a href={`/api/card/duel/${encodeURIComponent(key)}`} target="_blank" rel="noopener" style={{color:"#C6F432"}} className="self-center rounded-full bg-[#0B0C09] font-bold px-5 h-11 inline-flex items-center">{V[6]} ↗</a>
   </div>}
   {m.state!=="post"&&<div className="flex items-center gap-4"><div className="rounded-2xl overflow-hidden w-40 h-40 [&>svg]:w-full [&>svg]:h-full" aria-label={V[7]} dangerouslySetInnerHTML={{__html:qr}}/><b className="text-white text-2xl max-w-[12ch] leading-tight">{V[7]}</b></div>}
   <div className="text-[#C9CCE0] text-xl">{t(lang,"lv.cta")} <b className="text-white" dir="ltr">tikabro.thenytkng.workers.dev</b></div>
  </div>);
}
