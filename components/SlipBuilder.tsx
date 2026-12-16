"use client";
// توقعاتي: اختار ماتشات، وشوف تقدير الـ AI المختوم لكل اختيار والفرصة باش يصحّو الكل (ضرب الاحتمالات). بلا أسعار، بلا مراهنة. الحساب كامل في المتصفح.
import {useEffect,useMemo,useState} from "react";
import type {Lang} from "@/lib/i18n";
import {loadSlips,saveSlips} from "@/lib/slips";
import {goalProb,goalPicks} from "@/lib/markets";
import SlipBell from "@/components/SlipBell";

export type SlipMatch={id:string;sp:string;h:string;a:string;lg:string;ko:string;p:[number,number,number];mk?:number[]};
type Pick="1"|"X"|"2"|"1X"|"X2"|"12"|"GG"|"NG"|"O1.5"|"U1.5"|"O2.5"|"U2.5"|"O3.5"|"U3.5"|"H+"|"A+";
type Leg={id:string;pick:Pick};
const KEY="hadaf_slip_v1";

const L={
 ar:{search:"ابحث على فريق ولا دوري…",add:"زيد لتوقعاتي",legs:"توقعاتي",empty:"ما زلت ما زدت حتى ماتش. ابحث وزيد.",prob:"تقدير الـ AI",total:"الفرصة باش يصحّو الكل",oneIn:(n:string)=>`تقريبا 1 من ${n}`,outOf10:(k:number)=>`تقريبا ${k} من 10`,other:(k:string,n:string)=>`يعني فـ ${k} من ${n} وحدة على الأقل تغلط`,weak:"أضعف الاختيارات",long:(n:number)=>`عندك ${n} اختيارات. كل اختيار تزيدو ينقّص الفرصة باش يصحّو الكل. فوق 6، وحدة على الأقل تغلط في أغلب المرات حتى كي يكونو الاختيارات مليحة.`,save:"احفظ في قوائمي",img:"صورة القائمة",saved:"تحفظت ✓",mine:"قوائمي",clear:"فرّغ القائمة",copy:"انسخ الملخص",copied:"تنسخ",note:"GG = الجوج يسجلو، NG = واحد ما يسجلش، O1.5/O2.5/O3.5 = فوق 1.5/2.5/3.5 أهداف (U = تحت)، H+ = المضيف يسجل، A+ = الضيف يسجل. الأرقام تقديرات من نموذج HADAF، تتختم قبل البداية، ماشي وعد. للتوقع فقط، بلا مراهنة.",x:"تعادل",rm:"نحّي"},
 fr:{search:"Chercher une équipe ou une ligue…",add:"Ajouter à mes pronos",legs:"Mes pronos",empty:"Aucun match. Cherche et ajoute.",prob:"Estimation de l'IA",total:"Chance que tout soit juste",oneIn:(n:string)=>`environ 1 sur ${n}`,outOf10:(k:number)=>`environ ${k} sur 10`,other:(k:string,n:string)=>`donc ${k} fois sur ${n} au moins un choix est faux`,weak:"Choix les plus fragiles",long:(n:number)=>`${n} choix : chaque choix ajouté réduit la chance que tout soit juste. Au-delà de 6, au moins un choix est faux la plupart du temps, même avec de bons choix.`,save:"Enregistrer dans mes listes",img:"Image de la liste",saved:"Enregistré ✓",mine:"Mes listes",clear:"Vider",copy:"Copier le résumé",copied:"Copié",note:"GG = les deux marquent, NG = non, O1.5/O2.5/O3.5 = plus de 1,5/2,5/3,5 buts (U = moins), H+ = l'équipe à domicile marque, A+ = l'extérieur marque. Les chiffres sont des estimations du modèle HADAF, scellées avant le match, pas une promesse. Pronostics uniquement, sans paris.",x:"Nul",rm:"Retirer"},
 en:{search:"Search a team or league…",add:"Add to my picks",legs:"My picks",empty:"No match yet. Search and add.",prob:"AI estimate",total:"Chance all picks come true",oneIn:(n:string)=>`about 1 in ${n}`,outOf10:(k:number)=>`about ${k} in 10`,other:(k:string,n:string)=>`so ${k} times in ${n} at least one pick is wrong`,weak:"Shakiest picks",long:(n:number)=>`${n} picks: every pick you add lowers the chance that all come true. Past 6, at least one is wrong most of the time, even with good picks.`,save:"Save to my lists",img:"List image",saved:"Saved ✓",mine:"My lists",clear:"Clear",copy:"Copy summary",copied:"Copied",note:"GG = both teams score, NG = not, O1.5/O2.5/O3.5 = over 1.5/2.5/3.5 goals (U = under), H+ = home team scores, A+ = away team scores. Numbers are estimates from HADAF's model, sealed before kick-off, not a promise. Forecasting only, no betting.",x:"Draw",rm:"Remove"},
};
// p بالمية (0-100)؛ mk احتمالات 0-1 (الجوج يسجلو، فوق 2.5)
const pr=(m:SlipMatch,k:Pick)=>{const[h,d,a]=m.p;
  const v=({"1":h/100,"X":d/100,"2":a/100,"1X":(h+d)/100,"X2":(a+d)/100,"12":(h+a)/100} as Record<string,number>)[k];
  return v??goalProb(m.mk,k)??0};
const fmtPct=(x:number)=>x>=0.1?(x*100).toFixed(0)+"%":x>=0.001?(x*100).toFixed(2)+"%":(x*100).toFixed(4)+"%";
// "تقريبا 7 من 10" كي تكون الفرصة ≥ 10%، وإلا "تقريبا 1 من N" (القواعد: العدد قبل النسبة)
const inN=(x:number)=>{const n=Math.round(1/Math.max(x,1e-9));return n>=1e6?Math.round(n/1e6)+"M":n>=1e4?Math.round(n/1e3)+"k":String(n)};
type Tx=typeof L.ar;
const k10=(x:number)=>Math.max(1,Math.min(9,Math.round(x*10)));
const plain=(tx:Tx,x:number)=>x>=0.095?tx.outOf10(k10(x)):tx.oneIn(inN(x));
// الجهة الأخرى (القاعدة 2): "فـ 3 من 10 وحدة تغلط" ولا "فـ 39 من 40"
const otherSide=(tx:Tx,x:number)=>{if(x>=0.095)return tx.other(String(10-k10(x)),"10");const n=Math.round(1/Math.max(x,1e-9));return n<1e4?tx.other(String(n-1),String(n)):""};

export default function SlipBuilder({matches,lang}:{matches:SlipMatch[];lang:Lang}){
  const tx=L[lang as keyof typeof L]||L.ar;
  const [q,setQ]=useState(""),[legs,setLegs]=useState<Leg[]>([]),[ok,setOk]=useState(""),[last,setLast]=useState<{id:string;eids:string[]}|null>(null);
  const byId=useMemo(()=>new Map(matches.map(m=>[m.id,m])),[matches]);
  useEffect(()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"[]") as Leg[];setLegs(v.filter(l=>byId.has(l.id)).map(l=>({id:l.id,pick:l.pick})))}catch{}},[byId]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(legs))}catch{}},[legs]);
  const found=useMemo(()=>{const s=q.trim().toLowerCase();if(s.length<2)return [];return matches.filter(m=>!legs.some(l=>l.id===m.id)&&(m.h+" "+m.a+" "+m.lg).toLowerCase().includes(s)).slice(0,12)},[q,matches,legs]);
  const rows=legs.map(l=>{const m=byId.get(l.id)!;return {l,m,p:m?pr(m,l.pick):0}}).filter(r=>r.m);
  const tp=rows.reduce((a,r)=>a*r.p,1);
  const weak=[...rows].sort((a,b)=>a.p-b.p).slice(0,3).filter(()=>rows.length>3);
  const set=(id:string,f:Partial<Leg>)=>setLegs(v=>v.map(x=>x.id===id?{...x,...f}:x));
  const add=(m:SlipMatch)=>{const[h,,a]=m.p;setLegs(v=>[...v,{id:m.id,pick:m.p[1]>0?(h>=a?"1X":"X2"):(h>=a?"1":"2")}]);setQ("")};
  const time=(iso:string)=>new Date(iso).toLocaleString(lang==="ar"?"ar-DZ":lang,{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"});
  function save(){const legsFull=rows.map(r=>({id:r.m.id,pick:r.l.pick,h:r.m.h,a:r.m.a,lg:r.m.lg,ko:r.m.ko,p:r.m.p,mk:r.m.mk}));
    const sid=Date.now().toString(36);saveSlips([...loadSlips(),{id:sid,at:new Date().toISOString(),legs:legsFull}]);setLast({id:sid,eids:legsFull.map(l=>l.id.split(":")[1]||"").filter(Boolean)});setLegs([]);setOk(tx.saved);setTimeout(()=>setOk(""),1800)}
  async function copy(){const t=rows.map(r=>`${r.m.h} - ${r.m.a}: ${r.l.pick} (${fmtPct(r.p)})`).join("\n")+`\n${tx.total}: ${plain(tx,tp)} (${fmtPct(tp)})\nhttps://tikabro.thenytkng.workers.dev/slip`;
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
      {rows.map(({l,m,p})=>{const opts:Pick[]=[...(m.p[1]>0?["1","X","2","1X","X2","12"] as Pick[]:["1","2"] as Pick[]),...(goalPicks(m.mk) as Pick[])];const isWeak=weak.some(w=>w.l.id===l.id);return(
        <div key={l.id} className={"panel p-4 flex flex-col gap-3 "+(isWeak?"border-[#FFB020]/50":"")}>
          <div className="flex items-start gap-3"><span className="flex-1 min-w-0"><b className="block text-[15px] text-white"><bdi>{m.h}</bdi> – <bdi>{m.a}</bdi></b><span className="block text-[11px] text-mute"><bdi>{m.lg}</bdi> · {time(m.ko)}</span></span>
            <button type="button" onClick={()=>setLegs(v=>v.filter(x=>x.id!==l.id))} className="text-xs text-mute hover:text-loss min-h-11 px-2">{tx.rm}</button></div>
          <div className="flex flex-wrap gap-1.5" role="group">{opts.map(k=><button key={k} type="button" aria-pressed={l.pick===k} onClick={()=>set(l.id,{pick:k})}
            className={"h-11 min-w-12 px-3 rounded-full text-sm font-semibold tabular-nums "+(l.pick===k?"bg-[#C6F432] text-[#0B0C09]":"bg-s3 text-white")}>{k} <span className="opacity-70 text-xs" dir="ltr">{Math.round(pr(m,k)*100)}%</span></button>)}</div>
          <div className="text-[11px] text-mute">{tx.prob}<b className="block font-display text-2xl text-white tabular-nums"><bdi dir="ltr">{fmtPct(p)}</bdi></b><span className="text-xs">{plain(tx,p)}</span></div>
        </div>)})}
    </section>

    {rows.length>0&&<section className="stage p-5 flex flex-col gap-4" aria-live="polite">
      <div><span className="text-xs text-mute">{tx.total}</span>
        <b className="block font-display text-[34px] leading-tight text-white">{plain(tx,tp)}</b>
        <span className="text-sm text-mute tabular-nums"><bdi dir="ltr">{fmtPct(tp)}</bdi>{otherSide(tx,tp)&&<> · {otherSide(tx,tp)}</>}</span></div>
      {rows.length>6&&<p className="text-sm text-amber leading-7">{tx.long(rows.length)}</p>}
      {weak.length>0&&<div><span className="text-xs text-mute">{tx.weak}</span><ul className="mt-1.5 flex flex-col gap-1">{weak.map(w=><li key={w.l.id} className="text-sm text-white flex gap-2"><span className="text-amber tabular-nums" dir="ltr">{fmtPct(w.p)}</span><bdi className="truncate">{w.m.h} – {w.m.a} ({w.l.pick})</bdi></li>)}</ul></div>}
      <div className="flex gap-2 flex-wrap"><button type="button" onClick={save} className="cta h-11 px-5 rounded-full font-bold">{tx.save}</button>
        <button type="button" onClick={copy} className="chip">{tx.copy}</button>
        <a className="chip" target="_blank" rel="noopener" href={"/api/card/slip?l="+encodeURIComponent(rows.map(r=>[r.m.h,r.m.a,r.l.pick,(r.p*100).toFixed(1)].map(x=>String(x).replace(/[~|]/g," ")).join("~")).join("|"))}>{tx.img} ↗</a>
        <button type="button" onClick={()=>setLegs([])} className="chip">{tx.clear}</button></div>
    </section>}
  </div>;
}
