// محفظة التذاكر (V7 #2): كل توقع ختمتو في شكل تذكرة. المفتوحة قبل، المحسومة من بعد (صابت = هولوغرافية، خسرت = باهتة).
// كل تذكرة فيها اختيارك واختيار الـ AI على نفس الماتش، والنتيجة، ورابط ستوري تذكرة الختم.
export const dynamic="force-dynamic";
import {currentPlayer} from "@/lib/auth";
import {db,dbAll} from "@/lib/db";
import {getLang} from "@/lib/lang";
type K="home"|"draw"|"away";
type C={match_id:string;league:string;kickoff:string;pick:K;hit:boolean|null;points:number|null;settled:boolean};
type M={eid:string;sport:string;slug:string|null;home:string;away:string;home_logo:string|null;away_logo:string|null;score_h:number|null;score_a:number|null;state:string;clock:string|null};
type P={match_id:string;p_home:number;p_draw:number|null;p_away:number};
const TX={
 ar:{t:"محفظة التذاكر",d:"كل توقع ختمتو قبل البداية، في تذكرة. المفتوحة فوق، والمحسومة تحت.",login:"دخل باش تشوف التذاكر تاعك.",open:"مفتوحة",done:"محسومة",you:"اختيارك",ai:"الـ AI",won:"صابت",lost:"خسرت",live:"مباشر",sealed:"مختومة",draw:"تعادل",story:"ستوري",none:"مازال ما ختمت حتى توقع. اختار ماتش وختم توقعك.",go:"شوف ماتشات اليوم",back:"← الكوكپيت"},
 fr:{t:"Mes tickets",d:"Chaque pronostic scellé avant le coup d'envoi, en ticket. Ouverts en haut, réglés en bas.",login:"Connecte-toi pour voir tes tickets.",open:"Ouverts",done:"Réglés",you:"Ton choix",ai:"L'IA",won:"Gagné",lost:"Perdu",live:"En direct",sealed:"Scellé",draw:"Nul",story:"Story",none:"Aucun pronostic scellé pour l'instant. Choisis un match et scelle ton choix.",go:"Matchs du jour",back:"← Mon cockpit"},
 en:{t:"Ticket wallet",d:"Every pick you sealed before kick-off, as a ticket. Open ones on top, settled ones below.",login:"Log in to see your tickets.",open:"Open",done:"Settled",you:"Your pick",ai:"The AI",won:"Won",lost:"Lost",live:"Live",sealed:"Sealed",draw:"Draw",story:"Story",none:"No sealed picks yet. Pick a match and seal your call.",go:"Today's matches",back:"← My cockpit"}};
const HOLO="linear-gradient(120deg,#E9FFB0,#B9F0FF 55%,#FFE3A3)";
export async function generateMetadata(){const l=await getLang();return {title:(TX[l as keyof typeof TX]||TX.ar).t}}
export default async function Tickets(){
  const [me,lang]=await Promise.all([currentPlayer(),getLang()]);const L=(lang in TX?lang:"ar") as keyof typeof TX;const tx=TX[L];
  const dir=L==="ar"?"rtl":"ltr";
  if(!me)return <section className="panel p-6" dir={dir}><h1 className="font-display text-2xl text-white mb-3">{tx.t}</h1><p className="text-mute mb-4">{tx.login}</p><a href="/login" className="cta inline-flex h-11 px-5 rounded-full items-center font-semibold">Login</a></section>;
  const calls=((await db<C[]>("rpc/profile_calls",{method:"POST",body:JSON.stringify({p_player:me.id,p_limit:60})}).catch(()=>null))??[]).filter(c=>/^\d{3,12}$/.test(c.match_id));
  const ids=[...new Set(calls.map(c=>c.match_id))];
  const [ms,ps]=ids.length?await Promise.all([
    dbAll<M>(`matches?eid=in.(${ids.join(",")})&select=eid,sport,slug,home,away,home_logo,away_logo,score_h,score_a,state,clock&order=eid.asc`,200).catch(()=>null),
    dbAll<P>(`predictions?match_id=in.(${ids.join(",")})&void=eq.false&select=match_id,p_home,p_draw,p_away&order=match_id.asc`,200).catch(()=>null)]):[null,null];
  const MM=new Map((ms||[]).map(m=>[m.eid,m])),PM=new Map((ps||[]).map(p=>[p.match_id,p]));
  const aiOf=(p?:P):K|null=>p?(p.p_home>=(p.p_draw??0)&&p.p_home>=p.p_away?"home":p.p_away>=(p.p_draw??0)?"away":"draw"):null;
  const name=(m:M|undefined,k:K|null)=>k==="draw"?tx.draw:k==="home"?(m?.home||"—"):k==="away"?(m?.away||"—"):"—";
  const open=calls.filter(c=>!c.settled),done=calls.filter(c=>c.settled);
  const fmt=(iso:string)=>new Date(iso).toLocaleString(L==="ar"?"ar-DZ":L==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"});
  const Logo=({u}:{u:string|null|undefined})=>u&&/^https:\/\//.test(u)?<img src={u} alt="" width={28} height={28} loading="lazy" className="w-7 h-7 object-contain"/>:<span className="w-7 h-7 rounded-full bg-black/10 inline-block"/>;
  const Ticket=({c}:{c:C})=>{const m=MM.get(c.match_id),p=PM.get(c.match_id),ai=aiOf(p);const live=m?.state==="live"||m?.state==="in";
    const won=c.settled&&c.hit===true,lost=c.settled&&c.hit===false;
    const key=m?`${m.sport}-${m.slug||"all"}:${m.eid}`:c.match_id;
    const bg=won?HOLO:lost?"linear-gradient(120deg,#2A2C30,#1C1D20)":"linear-gradient(120deg,#1C1D20,#151618)";
    const ink=won?"text-[#0B0C09]":"text-white",sub=won?"text-[#0B0C09]/65":"text-mute";
    return <li className="relative">
      <a href={`/match/${encodeURIComponent(key)}`} className={"tick-card relative block rounded-[22px] overflow-hidden p-4 pe-24 "+ink} style={{color:won?"#0B0C09":"#F5F6F2",background:bg,boxShadow:won?"0 18px 36px -20px rgba(198,244,50,.6), inset 0 1px 0 rgba(255,255,255,.6)":"inset 0 1px 0 rgba(255,255,255,.06), 0 18px 36px -24px rgba(0,0,0,.9)",border:won?"none":live?"1px solid #FF4D4D66":!c.settled?"1px solid #C6F43255":"1px solid #ffffff14"}}>
        <div className={"flex items-center gap-2 text-[11px] "+sub}><span className="truncate">{c.league}</span><span className="ms-auto whitespace-nowrap">{fmt(c.kickoff)}</span></div>
        <div className="flex items-center gap-2 mt-2 font-semibold text-[15px] min-w-0"><Logo u={m?.home_logo}/><bdi className="truncate">{m?.home||"—"}</bdi>
          <b dir="ltr" className="font-display text-lg tabular-nums mx-1 whitespace-nowrap">{m&&(c.settled||live)&&m.score_h!=null?`${m.score_a} : ${m.score_h}`:"vs"}</b>
          <bdi className="truncate">{m?.away||"—"}</bdi><Logo u={m?.away_logo}/></div>
        <div className="grid grid-cols-2 gap-3 mt-3 text-xs min-w-0"><div className="truncate"><span className={sub}>{tx.you}: </span><b><bdi>{name(m,c.pick)}</bdi></b></div>{ai&&<div className="truncate"><span className={sub}>{tx.ai}: </span><b><bdi>{name(m,ai)}</bdi></b></div>}</div>
        {/* الكعب: الحالة */}
        <div className={"absolute top-0 bottom-0 end-0 w-20 flex flex-col items-center justify-center gap-1 pb-5 border-s-2 border-dashed "+(won?"border-[#0B0C09]/30":"border-white/15")}>
          <span className={"text-[11px] font-bold uppercase tracking-wider "+(won?"":lost?"text-[#FF4D4D]":live?"text-[#FF4D4D]":"text-[#FFB020]")}>{won?tx.won:lost?tx.lost:live?tx.live:tx.sealed}</span>
          {c.points!=null&&c.settled&&<b className="font-display text-xl tabular-nums" dir="ltr">{c.points>0?"+":""}{c.points}</b>}
        </div>
        <span aria-hidden="true" className="absolute -top-3 end-[72px] w-6 h-6 rounded-full bg-bg"/><span aria-hidden="true" className="absolute -bottom-3 end-[72px] w-6 h-6 rounded-full bg-bg"/>
      </a>
      {p&&<a href={`/api/card/ticket/${encodeURIComponent(key)}`} target="_blank" rel="noopener" className="absolute bottom-3 end-0 w-20 text-center text-[11px] underline" style={{color:won?"#0B0C09":"#A3A6A0"}}>🎟 {tx.story}</a>}
    </li>};
  return <div className="flex flex-col gap-5" dir={dir}>
    <a href="/me" className="text-xs text-mute">{tx.back}</a>
    <header><h1 className="font-display text-3xl text-white">{tx.t}</h1><p className="text-mute text-sm mt-1">{tx.d}</p></header>
    {!calls.length&&<div className="panel p-6 text-mute">{tx.none} <a href="/home" className="text-[#C6F432] underline">{tx.go}</a></div>}
    {open.length>0&&<section><h2 className="text-sm text-white mb-3">{tx.open} · <bdi dir="ltr">{open.length}</bdi></h2><ul className="flex flex-col gap-3">{open.map(c=><Ticket key={c.match_id} c={c}/>)}</ul></section>}
    {done.length>0&&<section><h2 className="text-sm text-white mb-3">{tx.done} · <bdi dir="ltr">{done.length}</bdi></h2><ul className="flex flex-col gap-3">{done.map(c=><Ticket key={c.match_id} c={c}/>)}</ul></section>}
  </div>;
}
