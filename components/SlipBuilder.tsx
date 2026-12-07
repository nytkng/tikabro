"use client";
// القسيمة الذكية: اختار ماتشات، اكتب الأودز، وشوف الفرصة الحقيقية والقيمة. الحساب كامل في المتصفح.
import {useEffect,useMemo,useState} from "react";
import type {Lang} from "@/lib/i18n";
import {loadSlips,saveSlips} from "@/lib/slips";
import {goalProb,goalPicks} from "@/lib/markets";
import SlipBell from "@/components/SlipBell";

export type SlipMatch={id:string;sp:string;h:string;a:string;lg:string;ko:string;p:[number,number,number];mk?:number[]};
type Pick="1"|"X"|"2"|"1X"|"X2"|"12"|"GG"|"NG"|"O1.5"|"U1.5"|"O2.5"|"U2.5"|"O3.5"|"U3.5"|"H+"|"A+";
type Leg={id:string;pick:Pick;odds:string};
const KEY="hadaf_slip_v1";

const L={
 ar:{search:"ابحث على فريق ولا دوري…",add:"زيد للقسيمة",legs:"القسيمة",empty:"ما زلت ما زدت حتى ماتش. ابحث وزيد.",odds:"الأودز",prob:"فرصة HADAF",ev:"القيمة",total:"الفرصة الحقيقية للقسيمة",book:"فرصة حسب الأودز",value:"القيمة المتوقعة",perStake:"لكل 1 تراهن بيه",weak:"أضعف الماتشات (نحّيهم)",long:(n:number)=>`القسيمة فيها ${n} ماتش. كل ماتش تزيدو ينقّص الفرصة. فوق 6 ماتشات، الخسارة تقريبا مضمونة حتى كي يكونو الاختيارات مليحة.`,save:"احفظ في قسائمي",img:"صورة القسيمة",saved:"تحفظت ✓",mine:"قسائمي",clear:"فرّغ القسيمة",copy:"انسخ الملخص",copied:"تنسخ",good:"أودز فيها قيمة",bad:"أودز ناقصة",note:"GG = الجوج يسجلو، NG = واحد ما يسجلش، O1.5/O2.5/O3.5 = فوق 1.5/2.5/3.5 أهداف (U = تحت)، H+ = المضيف يسجل، A+ = الضيف يسجل. الاحتمالات من نموذج HADAF المختوم. الأودز تكتبها إنت من الموقع اللي تراهن فيه. هذا حساب، ماشي نصيحة رهان.",x:"تعادل",rm:"نحّي"},
 fr:{search:"Chercher une équipe ou une ligue…",add:"Ajouter",legs:"Ticket",empty:"Aucun match. Cherche et ajoute.",odds:"Cote",prob:"Chance HADAF",ev:"Valeur",total:"Vraie chance du ticket",book:"Chance selon les cotes",value:"Valeur attendue",perStake:"par 1 misé",weak:"Matchs les plus faibles (à retirer)",long:(n:number)=>`${n} matchs : chaque match ajouté réduit la chance. Au-delà de 6, la perte est quasi certaine même avec de bons choix.`,save:"Enregistrer",img:"Image du ticket",saved:"Enregistré ✓",mine:"Mes tickets",clear:"Vider",copy:"Copier le résumé",copied:"Copié",good:"cote avec valeur",bad:"cote trop basse",note:"GG = les deux marquent, NG = non, O1.5/O2.5/O3.5 = plus de 1,5/2,5/3,5 buts (U = moins), H+ = l'équipe à domicile marque, A+ = l'extérieur marque. Probabilités du modèle HADAF scellé. Tu saisis les cotes de ton bookmaker. C'est un calcul, pas un conseil de pari.",x:"Nul",rm:"Retirer"},
 en:{search:"Search a team or league…",add:"Add",legs:"Slip",empty:"No match yet. Search and add.",odds:"Odds",prob:"HADAF chance",ev:"Value",total:"True slip chance",book:"Chance implied by odds",value:"Expected value",perStake:"per 1 staked",weak:"Weakest legs (drop them)",long:(n:number)=>`${n} legs: every leg cuts the chance. Past 6 legs a loss is almost certain even with good picks.`,save:"Save to my slips",img:"Slip image",saved:"Saved ✓",mine:"My slips",clear:"Clear",copy:"Copy summary",copied:"Copied",good:"value odds",bad:"odds too short",note:"GG = both teams score, NG = not, O1.5/O2.5/O3.5 = over 1.5/2.5/3.5 goals (U = under), H+ = home team scores, A+ = away team scores. Probabilities from HADAF's sealed model. You enter your bookmaker's odds. This is maths, not betting advice.",x:"Draw",rm:"Remove"},
};
// p بالمية (0-100)؛ mk احتمالات 0-1 (الجوج يسجلو، فوق 2.5)
const pr=(m:SlipMatch,k:Pick)=>{const[h,d,a]=m.p;
  const v=({"1":h/100,"X":d/100,"2":a/100,"1X":(h+d)/100,"X2":(a+d)/100,"12":(h+a)/100} as Record<string,number>)[k];
  return v??goalProb(m.mk,k)??0};
const fmtPct=(x:number)=>x>=0.1?(x*100).toFixed(0)+"%":x>=0.001?(x*100).toFixed(2)+"%":(x*100).toFixed(4)+"%";

export default function SlipBuilder({matches,lang}:{matches:SlipMatch[];lang:Lang}){
  const tx=L[lang as keyof typeof L]||L.ar;
  const [q,setQ]=useState(""),[legs,setLegs]=useState<Leg[]>([]),[ok,setOk]=useState(""),[last,setLast]=useState<{id:string;eids:string[]}|null>(null);
  const byId=useMemo(()=>new Map(matches.map(m=>[m.id,m])),[matches]);
  useEffect(()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"[]") as Leg[];setLegs(v.filter(l=>byId.has(l.id)))}catch{}},[byId]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(legs))}catch{}},[legs]);
  const found=useMemo(()=>{const s=q.trim().toLowerCase();if(s.length<2)return [];return matches.filter(m=>!legs.some(l=>l.id===m.id)&&(m.h+" "+m.a+" "+m.lg).toLowerCase().includes(s)).slice(0,12)},[q,matches,legs]);
  const rows=legs.map(l=>{const m=byId.get(l.id)!;const p=pr(m,l.pick);const o=parseFloat(l.odds.replace(",","."));const has=o>1;return {l,m,p,o:has?o:null,ev:has?p*o-1:null}}).filter(r=>r.m);
  const tp=rows.reduce((a,r)=>a*r.p,1);
  const allOdds=rows.length>0&&rows.every(r=>r.o);const to=allOdds?rows.reduce((a,r)=>a*(r.o as number),1):null;
  const ev=to?tp*to-1:null;
  const weak=[...rows].sort((a,b)=>a.p-b.p).slice(0,3).filter(()=>rows.length>3);
  const set=(id:string,f:Partial<Leg>)=>setLegs(v=>v.map(x=>x.id===id?{...x,...f}:x));
  const add=(m:SlipMatch)=>{const[h,,a]=m.p;setLegs(v=>[...v,{id:m.id,pick:m.p[1]>0?(h>=a?"1X":"X2"):(h>=a?"1":"2"),odds:""}]);setQ("")};
  const time=(iso:string)=>new Date(iso).toLocaleString(lang==="ar"?"ar-DZ":lang,{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"});
  function save(){const legsFull=rows.map(r=>({id:r.m.id,pick:r.l.pick,odds:r.l.odds,h:r.m.h,a:r.m.a,lg:r.m.lg,ko:r.m.ko,p:r.m.p,mk:r.m.mk}));
    const sid=Date.now().toString(36);saveSlips([...loadSlips(),{id:sid,at:new Date().toISOString(),legs:legsFull}]);setLast({id:sid,eids:legsFull.map(l=>l.id.split(":")[1]||"").filter(Boolean)});setLegs([]);setOk(tx.saved);setTimeout(()=>setOk(""),1800)}
  async function copy(){const t=rows.map(r=>`${r.m.h} - ${r.m.a}: ${r.l.pick} (${fmtPct(r.p)}${r.o?` @${r.o}`:""})`).join("\n")+`\n${tx.total}: ${fmtPct(tp)}${to?`\n${tx.odds}: ${to.toFixed(2)} · ${tx.value}: ${(ev!*100).toFixed(0)}%`:""}\nhttps://tikabro.thenytkng.workers.dev/slip`;
    try{await navigator.clipboard.writeText(t);setOk(tx.copied);setTimeout(()=>setOk(""),1500)}catch{}}

  return <div className="flex flex-col gap-5">
    <p className="text-xs text-mute leading-6">{tx.note}</p>
    <div className="flex items-center gap-3">{ok&&<span role="status" className="text-sm text-[#C6F432]">{ok}</span>}{last&&<SlipBell slipId={last.id} eids={last.eids} lang={lang}/>}<a href="/slips" className="chip ms-auto">{tx.mine} →</a></div>
    <div className="relative">
      <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={tx.search} aria-label={tx.search}
        className="w-full h-12 rounded-full bg-card border border-line px-5 text-[16px] text-white placeholder:text-mute focus:border-[#C6F432] outline-none"/>
      {found.length>0&&<ul className="mt-2 panel divide-y divide-line overflow-hidden">{found.map(m=><li key={m.id}>
        <button type="button" onClick={()=>add(m)} className="w-full text-start px-4 py-3 hover:bg-hover flex items-center gap-3">
          <span className="flex-1 min-w-0"><b className="block text-sm text-white truncate"><bdi>{m.h}</bdi> – <bdi>{m.a}</bdi></b><span className="block text-[11px] text-mute truncate"><bdi>{m.lg}</bdi> · {time(m.ko)}</span></span>
          <span className="chip text-xs">+ {tx.add}</span></button></li>)}</ul>}
    </div>

    <section aria-label={tx.legs} className="flex flex-col gap-2.5">
      {rows.length===0&&<p className="panel p-5 text-sm text-mute">{tx.empty}</p>}
      {rows.map(({l,m,p,o,ev})=>{const opts:Pick[]=[...(m.p[1]>0?["1","X","2","1X","X2","12"] as Pick[]:["1","2"] as Pick[]),...(goalPicks(m.mk) as Pick[])];const isWeak=weak.some(w=>w.l.id===l.id);return(
        <div key={l.id} className={"panel p-4 flex flex-col gap-3 "+(isWeak?"border-[#FFB020]/50":"")}>
          <div className="flex items-start gap-3"><span className="flex-1 min-w-0"><b className="block text-[15px] text-white"><bdi>{m.h}</bdi> – <bdi>{m.a}</bdi></b><span className="block text-[11px] text-mute"><bdi>{m.lg}</bdi> · {time(m.ko)}</span></span>
            <button type="button" onClick={()=>setLegs(v=>v.filter(x=>x.id!==l.id))} className="text-xs text-mute hover:text-loss min-h-11 px-2">{tx.rm}</button></div>
          <div className="flex flex-wrap gap-1.5" role="group">{opts.map(k=><button key={k} type="button" aria-pressed={l.pick===k} onClick={()=>set(l.id,{pick:k})}
            className={"h-11 min-w-12 px-3 rounded-full text-sm font-semibold tabular-nums "+(l.pick===k?"bg-[#C6F432] text-[#0B0C09]":"bg-s3 text-white")}>{k} <span className="opacity-70 text-xs" dir="ltr">{Math.round(pr(m,k)*100)}%</span></button>)}</div>
          <div className="grid grid-cols-3 gap-2 items-end">
            <label className="flex flex-col gap-1 text-[11px] text-mute">{tx.odds}<input inputMode="decimal" value={l.odds} onChange={e=>set(l.id,{odds:e.target.value})} placeholder="1.50" dir="ltr"
              className="h-11 rounded-xl bg-s3 border border-line px-3 text-[16px] text-white tabular-nums outline-none focus:border-[#C6F432]"/></label>
            <div className="text-[11px] text-mute">{tx.prob}<b className="block font-display text-2xl text-white tabular-nums"><bdi dir="ltr">{fmtPct(p)}</bdi></b></div>
            <div className="text-[11px] text-mute">{tx.ev}<b className={"block font-display text-2xl tabular-nums "+(ev==null?"text-mute":ev>=0?"text-[#C6F432]":"text-loss")}><bdi dir="ltr">{ev==null?"—":(ev>=0?"+":"")+(ev*100).toFixed(0)+"%"}</bdi></b></div>
          </div>
        </div>)})}
    </section>

    {rows.length>0&&<section className="stage p-5 flex flex-col gap-4" aria-live="polite">
      <div className="grid grid-cols-2 gap-3">
        <div><span className="text-xs text-mute">{tx.total}</span><b className={"block font-display text-[44px] leading-none tabular-nums "+(tp>=0.25?"text-[#C6F432]":tp>=0.05?"text-amber":"text-loss")}><bdi dir="ltr">{fmtPct(tp)}</bdi></b></div>
        <div><span className="text-xs text-mute">{tx.book}</span><b className="block font-display text-[44px] leading-none tabular-nums text-white"><bdi dir="ltr">{to?fmtPct(1/to):"—"}</bdi></b>{to&&<span dir="ltr" className="text-xs text-mute">@{to.toFixed(2)}</span>}</div>
      </div>
      {ev!=null&&<p className="text-sm"><b className={ev>=0?"text-[#C6F432]":"text-loss"} dir="ltr">{(ev>=0?"+":"")+(ev*100).toFixed(0)}%</b> <span className="text-mute">{tx.value} {tx.perStake} · {ev>=0?tx.good:tx.bad}</span></p>}
      {rows.length>6&&<p className="text-sm text-amber leading-7">{tx.long(rows.length)}</p>}
      {weak.length>0&&<div><span className="text-xs text-mute">{tx.weak}</span><ul className="mt-1.5 flex flex-col gap-1">{weak.map(w=><li key={w.l.id} className="text-sm text-white flex gap-2"><span className="text-amber tabular-nums" dir="ltr">{fmtPct(w.p)}</span><bdi className="truncate">{w.m.h} – {w.m.a} ({w.l.pick})</bdi></li>)}</ul></div>}
      <div className="flex gap-2 flex-wrap"><button type="button" onClick={save} className="cta h-11 px-5 rounded-full font-bold">{tx.save}</button>
        <button type="button" onClick={copy} className="chip">{tx.copy}</button>
        <a className="chip" target="_blank" rel="noopener" href={"/api/card/slip?l="+encodeURIComponent(rows.map(r=>[r.m.h,r.m.a,r.l.pick,(r.p*100).toFixed(1)].map(x=>String(x).replace(/[~|]/g," ")).join("~")).join("|"))+(to?"&o="+to.toFixed(2):"")}>{tx.img} ↗</a>
        <button type="button" onClick={()=>setLegs([])} className="chip">{tx.clear}</button></div>
    </section>}
  </div>;
}
