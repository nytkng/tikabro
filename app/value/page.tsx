// قيم اليوم: الماتشات اللي الـ AI يخالف فيها البوكماكر بـ 8 نقاط ولا أكثر (الاثنين مختومين قبل البداية)،
// وسجل صريح: كم صابت هذي "القيم" من قبل، وواش كان الربح لو راهنت بسعر السوق.
export const dynamic="force-dynamic";
import {getLang} from "@/lib/lang";
import {db,dbAll} from "@/lib/db";
import {memo} from "@/lib/memo";
import {leagueName} from "@/lib/leagueName";
import {calTable,calibrate} from "@/lib/arena";
type R={match_id:string;league:string|null;kickoff:string;home:string;away:string;m_home:number|null;m_draw:number|null;m_away:number|null;mkt_home:number;mkt_draw:number|null;mkt_away:number;outcome?:string|null};
const GAP=0.08;
const TX={
 ar:{t:"قيم اليوم",s:"ماتشات يشوف فيها الـ AI احتمال أكبر من البوكماكر بـ 8 نقاط ولا أكثر. الاثنين مختومين قبل البداية، والسجل تحت يبيّن بصح واش صرى من قبل.",
  up:"جايين",none:"حتى ماتش فيه قيمة دركا. الماتشات تتختم قبل البداية بـ 10 حتى 45 دقيقة: ارجع من بعد.",rec:"السجل (30 يوم)",n:"قيمة",hit:"صابت",roi:"الربح بسعر السوق",
  ai:"الـ AI",mk:"البوكماكر",warn:"ماشي نصيحة مراهنة. الربح محسوب بسعر السوق بلا هامش (البوكماكر يعطي أقل). مازال قليل الماتشات: الرقم يتبدل بزاف.",
  o:{home:"فوز المضيف",draw:"تعادل",away:"فوز الضيف"},few:"مازال ما كاينش سجل كافي (يلزم 30 قيمة على الأقل).",won:"صابت",lost:"خسرت"},
 fr:{t:"Values du jour",s:"Matchs où l'IA voit au moins 8 points de plus que les bookmakers. Les deux sont scellés avant le coup d'envoi, et l'historique montre ce qui s'est vraiment passé.",
  up:"À venir",none:"Aucune value pour l'instant. Les pronos sont scellés 10 à 45 min avant le match : reviens plus tard.",rec:"Historique (30 jours)",n:"values",hit:"réussies",roi:"Gain au prix du marché",
  ai:"IA",mk:"Bookmakers",warn:"Pas un conseil de pari. Gain calculé au prix du marché sans marge (le bookmaker paie moins). Encore peu de matchs : le chiffre bouge beaucoup.",
  o:{home:"Victoire domicile",draw:"Nul",away:"Victoire extérieur"},few:"Pas encore assez d'historique (30 values minimum).",won:"gagnée",lost:"perdue"},
 en:{t:"Today's value",s:"Matches where the AI sees at least 8 points more than the bookmakers. Both are sealed before kick-off, and the record below shows what really happened.",
  up:"Upcoming",none:"No value right now. Forecasts are sealed 10 to 45 minutes before kick-off: come back later.",rec:"Record (30 days)",n:"values",hit:"won",roi:"Profit at market price",
  ai:"AI",mk:"Bookmakers",warn:"Not betting advice. Profit uses the market price without margin (bookmakers pay less). Few matches so far: the number moves a lot.",
  o:{home:"Home win",draw:"Draw",away:"Away win"},few:"Not enough record yet (30 values needed).",won:"won",lost:"lost"}};
function cal(t:Map<string,number>,r:R):R{
  if(r.m_home==null||r.m_away==null)return r;
  const [h,d,a]=calibrate(t,r.league,[r.m_home,r.m_draw??0,r.m_away]);return {...r,m_home:h,m_draw:r.m_draw==null?null:d,m_away:a};
}
function best(r:R){const ks=["home","draw","away"] as const;let k:typeof ks[number]|null=null,g=0;
  for(const x of ks){const m=x==="home"?r.m_home:x==="draw"?r.m_draw:r.m_away,mk=x==="home"?r.mkt_home:x==="draw"?r.mkt_draw:r.mkt_away;
    if(m==null||mk==null||mk<=0)continue;const d=m-mk;if(d>g){g=d;k=x}}
  return g>=GAP&&k?{k,g,m:(k==="home"?r.m_home:k==="draw"?r.m_draw:r.m_away)!,mk:(k==="home"?r.mkt_home:k==="draw"?r.mkt_draw:r.mkt_away)!}:null}
const SEL="match_id,league,kickoff,home,away,m_home,m_draw,m_away,mkt_home,mkt_draw,mkt_away";
export async function generateMetadata(){const l=await getLang();return {title:(TX[l as "ar"]||TX.ar).t}}
export default async function Value(){
  const lang=(await getLang()) as "ar"|"fr"|"en";const tx=TX[lang]||TX.ar;const now=new Date().toISOString();
  const since=new Date(Date.now()-30*864e5).toISOString();
  const [up,hist]=await Promise.all([
    memo("value-up",60e3,()=>db<R[]>(`predictions?kickoff=gte.${encodeURIComponent(now)}&mkt_home=not.is.null&select=${SEL}&order=kickoff.asc&limit=300`).catch(()=>null)),
    memo("value-hist",10*60e3,()=>dbAll<R>(`predictions?kickoff=gte.${encodeURIComponent(since)}&kickoff=lt.${encodeURIComponent(now)}&mkt_home=not.is.null&settled_at=not.is.null&void=eq.false&select=${SEL},outcome&order=match_id.asc`,5000).catch(()=>null)),
  ]);
  const ct=await calTable();
  const ups=(up||[]).map(r=>cal(ct,r)).map(r=>({r,v:best(r)})).filter(x=>x.v).sort((a,b)=>b.v!.g-a.v!.g);
  const keys=ups.length?await db<{eid:string;id:string}[]>(`matches?eid=in.(${ups.map(x=>x.r.match_id).filter(x=>/^\d+$/.test(x)).join(",")||"0"})&select=eid,id`).catch(()=>null):null;
  const kmap=new Map((keys||[]).map(k=>[k.eid,k.id]));
  const done=(hist||[]).map(r=>cal(ct,r)).map(r=>({r,v:best(r)})).filter(x=>x.v&&x.r.outcome);
  const won=done.filter(x=>x.r.outcome===x.v!.k);
  const profit=done.reduce((s,x)=>s+(x.r.outcome===x.v!.k?1/x.v!.mk-1:-1),0);
  const roi=done.length?Math.round(profit/done.length*1000)/10:0;
  const recent=[...done].sort((a,b)=>b.r.kickoff.localeCompare(a.r.kickoff)).slice(0,12);
  const P=(x:number)=><bdi dir="ltr">{Math.round(x*100)}%</bdi>;
  return <div className="max-w-[900px] mx-auto flex flex-col gap-5">
    <div><h1 className="font-display text-[34px] sm:text-[44px] leading-none text-white mb-2">{tx.t}</h1><p className="text-sm text-mute leading-7">{tx.s}</p></div>
    <section className="stage p-5">
      <h2 className="text-sm text-mute mb-3">{tx.rec}</h2>
      {done.length<30?<p className="text-sm text-mute">{tx.few} <bdi dir="ltr">({done.length}/30)</bdi></p>:
      <div className="grid grid-cols-3 gap-3 items-end">
        <div><b className="block font-display text-[40px] leading-none text-white tabular-nums"><bdi dir="ltr">{done.length}</bdi></b><span className="text-xs text-mute">{tx.n}</span></div>
        <div><b className="block font-display text-[40px] leading-none text-[#C6F432] tabular-nums"><bdi dir="ltr">{Math.round(won.length/done.length*100)}%</bdi></b><span className="text-xs text-mute">{tx.hit}</span></div>
        <div><b className={"block font-display text-[40px] leading-none tabular-nums "+(roi>=0?"text-[#C6F432]":"text-[#FF4D4D]")}><bdi dir="ltr">{roi>0?"+":""}{roi}%</bdi></b><span className="text-xs text-mute">{tx.roi}</span></div>
      </div>}
    </section>
    <section className="flex flex-col gap-3"><h2 className="font-display text-xl text-white">{tx.up}</h2>
      {ups.length===0?<p className="panel p-5 text-sm text-mute">{tx.none}</p>:ups.map(({r,v})=>{const k=kmap.get(r.match_id);
        return <a key={r.match_id} href={k?"/match/"+encodeURIComponent(k):"#"} className="panel p-4 flex flex-col gap-2 hover:bg-hover">
          <div className="flex items-center gap-2 text-xs text-mute"><span className="truncate"><bdi>{leagueName(r.league||"")}</bdi></span>
            <span className="ms-auto tabular-nums"><bdi dir="ltr">{new Date(r.kickoff).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"})}</bdi></span></div>
          <b className="text-white"><bdi>{r.home}</bdi> – <bdi>{r.away}</bdi></b>
          <div className="flex items-center gap-3 text-sm"><span className="chip on text-xs">{tx.o[v!.k]}</span>
            <span className="text-[#C6F432]">{tx.ai} {P(v!.m)}</span><span className="text-mute">{tx.mk} {P(v!.mk)}</span>
            <span className="ms-auto text-[#FFB020] font-semibold tabular-nums"><bdi dir="ltr">+{Math.round(v!.g*100)}</bdi></span></div>
        </a>})}
    </section>
    {recent.length>0&&<section className="panel p-5"><ul className="flex flex-col divide-y divide-line">{recent.map(({r,v})=>{const ok=r.outcome===v!.k;
      return <li key={r.match_id} className="py-2 flex items-center gap-3 text-sm"><span className="flex-1 min-w-0 truncate"><bdi>{r.home}</bdi> – <bdi>{r.away}</bdi></span>
        <span className="text-xs text-mute">{tx.o[v!.k]}</span><span className={"text-xs font-bold "+(ok?"text-[#C6F432]":"text-[#FF4D4D]")}>{ok?"✓ "+tx.won:"✗ "+tx.lost}</span></li>})}</ul></section>}
    <p className="text-[11px] text-mute leading-5">{tx.warn}</p>
  </div>;
}
