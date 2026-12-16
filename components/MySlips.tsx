"use client";
// قوائمي: كل اختيار يتقيّم من النتيجة الحقيقية، ونقارنو صحتك بصحة الذكاء الاصطناعي في نفس السوق ونفس الماتشات.
import {useEffect,useMemo,useState} from "react";
import type {Lang} from "@/lib/i18n";
import {aiPick,legResult,loadSlips,market,saveSlips,type SavedSlip} from "@/lib/slips";
import {goalProb} from "@/lib/markets";
import SlipBell from "@/components/SlipBell";

type St={state:string;sh:number|null;sa:number|null};
const L={
 ar:{empty:"ما عندك حتى قائمة محفوظة. اختار توقعاتك وأحفظهم.",build:"اختار توقعاتي",you:"إنت",ai:"الذكاء الاصطناعي",by:"الصحة حسب السوق",legs:"اختيارات تقيّمت",pending:"مازال",won:"صحّو الكل",lost:"وحدة على الأقل غلطت",open:"مفتوحة",del:"امسح",m:{"1X2":"1X2","DC":"فرصة مزدوجة","GG":"الجوج يسجلو","OU":"فوق/تحت","TS":"الفريق يسجل"},note:"القوائم محفوظة في هذا الجهاز برك. المقارنة على نفس الماتشات ونفس السوق.",chance:"تقدير الـ AI كان"},
 fr:{empty:"Aucune liste enregistrée. Choisis tes pronos et enregistre-les.",build:"Choisir mes pronos",you:"Toi",ai:"IA",by:"Réussite par marché",legs:"choix évalués",pending:"en cours",won:"tout juste",lost:"au moins un faux",open:"ouvert",del:"Supprimer",m:{"1X2":"1X2","DC":"Double chance","GG":"Les deux marquent","OU":"Plus/moins","TS":"Équipe marque"},note:"Listes enregistrées sur cet appareil uniquement. Comparaison sur les mêmes matchs et le même marché.",chance:"Estimation de l'IA"},
 en:{empty:"No saved list yet. Choose your picks and save them.",build:"Choose my picks",you:"You",ai:"AI",by:"Hit rate by market",legs:"legs graded",pending:"pending",won:"all right",lost:"at least one wrong",open:"open",del:"Delete",m:{"1X2":"1X2","DC":"Double chance","GG":"Both teams score","OU":"Over/under","TS":"Team to score"},note:"Lists are stored on this device only. Comparison uses the same matches and the same market.",chance:"AI estimate was"},
};
const pct=(a:number,n:number)=>n?Math.round(100*a/n)+"%":"—";
const eidOf=(id:string)=>id.split(":")[1]||"";

export default function MySlips({lang}:{lang:Lang}){
  const tx=L[lang as keyof typeof L]||L.ar;
  const [slips,setSlips]=useState<SavedSlip[]>([]),[st,setSt]=useState<Record<string,St>>({});
  useEffect(()=>{const s=loadSlips();setSlips(s);
    const e=[...new Set(s.flatMap(x=>x.legs.map(l=>eidOf(l.id))).filter(Boolean))].slice(0,150);
    if(e.length)fetch("/api/slips?e="+e.join(",")).then(r=>r.json()).then((rows:{eid:string;state:string;score_h:number|null;score_a:number|null}[])=>{
      const m:Record<string,St>={};for(const r of rows)m[r.eid]={state:r.state,sh:r.score_h,sa:r.score_a};setSt(m)}).catch(()=>{});
  },[]);
  const graded=useMemo(()=>slips.map(s=>({s,legs:s.legs.map(l=>{const x=st[eidOf(l.id)];const done=x&&x.state==="post"&&x.sh!=null&&x.sa!=null;
    return {l,done,me:done?legResult(l.pick,x.sh!,x.sa!):null,ai:done?legResult(aiPick(l),x.sh!,x.sa!):null,score:done?`${x.sh}-${x.sa}`:null}})})).reverse(),[slips,st]);
  const agg=useMemo(()=>{const a:Record<string,{n:number;me:number;ai:number}>={};
    for(const g of graded)for(const x of g.legs){if(!x.done)continue;const k=market(x.l.pick);a[k]=a[k]||{n:0,me:0,ai:0};a[k].n++;if(x.me)a[k].me++;if(x.ai)a[k].ai++}
    return a},[graded]);
  const tot=Object.values(agg).reduce((t,v)=>({n:t.n+v.n,me:t.me+v.me,ai:t.ai+v.ai}),{n:0,me:0,ai:0});
  const del=(id:string)=>{const v=slips.filter(x=>x.id!==id);setSlips(v);saveSlips(v)};

  if(!slips.length)return <div className="panel p-6 flex flex-col items-start gap-4"><p className="text-mute">{tx.empty}</p><a href="/slip" className="cta h-11 px-5 rounded-full font-bold inline-flex items-center">{tx.build}</a></div>;
  return <div className="flex flex-col gap-5">
    <p className="text-xs text-mute leading-6">{tx.note}</p>
    {tot.n>0&&<section className="stage p-5">
      <div className="grid grid-cols-3 gap-3 items-end">
        <div><span className="text-xs text-mute">{tx.you}</span><b className="block font-display text-[40px] leading-none text-[#C6F432] tabular-nums"><bdi dir="ltr">{pct(tot.me,tot.n)}</bdi></b></div>
        <div><span className="text-xs text-mute">{tx.ai}</span><b className="block font-display text-[40px] leading-none text-white tabular-nums"><bdi dir="ltr">{pct(tot.ai,tot.n)}</bdi></b></div>
        <div className="text-xs text-mute"><b className="block font-display text-2xl text-white tabular-nums"><bdi dir="ltr">{tot.n}</bdi></b>{tx.legs}</div>
      </div>
      <h2 className="text-sm text-mute mt-5 mb-2">{tx.by}</h2>
      <ul className="flex flex-col gap-2">{Object.entries(agg).map(([k,v])=><li key={k} className="grid grid-cols-[1fr_auto_auto] gap-4 items-center text-sm">
        <span className="text-white">{tx.m[k as keyof typeof tx.m]} <span className="text-mute text-xs" dir="ltr">({v.n})</span></span>
        <span className={"tabular-nums "+(v.me>=v.ai?"text-[#C6F432]":"text-white")}>{tx.you} <b><bdi dir="ltr">{pct(v.me,v.n)}</bdi></b></span>
        <span className={"tabular-nums "+(v.ai>v.me?"text-[#C6F432]":"text-mute")}>AI <b><bdi dir="ltr">{pct(v.ai,v.n)}</bdi></b></span></li>)}</ul>
    </section>}
    {graded.map(({s,legs})=>{const done=legs.every(x=>x.done),lost=legs.some(x=>x.me===false),won=done&&!lost;
      const chance=s.legs.reduce((a,l)=>{const[h,d,aw]=l.p;const v:Record<string,number>={"1":h/100,"X":d/100,"2":aw/100,"1X":(h+d)/100,"X2":(aw+d)/100,"12":(h+aw)/100};return a*(v[l.pick]??goalProb(l.mk,l.pick)??1)},1);
      return <article key={s.id} className="panel p-4 flex flex-col gap-2">
        <header className="flex items-center gap-2"><b className="text-white text-sm">{new Date(s.at).toLocaleString(lang==="ar"?"ar-DZ":lang,{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Algiers"})}</b>
          <span className={"text-xs font-bold rounded-full px-2.5 py-0.5 "+(lost?"bg-loss/20 text-loss":won?"bg-[#C6F432] text-[#0B0C09]":"bg-s3 text-mute")}>{lost?tx.lost:won?tx.won:tx.open}</span>
          <span className="text-[11px] text-mute ms-auto">{tx.chance} <bdi dir="ltr">{(chance*100).toFixed(chance<0.01?3:1)}%</bdi></span>
          {!lost&&!won&&<SlipBell slipId={s.id} eids={legs.filter(x=>!x.done).map(x=>eidOf(x.l.id)).filter(Boolean)} lang={lang}/>}
          <button type="button" onClick={()=>del(s.id)} className="text-xs text-mute hover:text-loss min-h-11 px-2">{tx.del}</button></header>
        <ul className="flex flex-col divide-y divide-line">{legs.map(x=><li key={x.l.id} className="py-2 flex items-center gap-3 text-sm">
          <span aria-hidden className={"size-6 rounded-full grid place-items-center text-xs font-black shrink-0 "+(x.me===true?"bg-[#C6F432] text-[#0B0C09]":x.me===false?"bg-loss text-white":"bg-s3 text-mute")}>{x.me===true?"✓":x.me===false?"✕":"·"}</span>
          <span className="flex-1 min-w-0 truncate text-white"><bdi>{x.l.h}</bdi> – <bdi>{x.l.a}</bdi></span>
          <b className="tabular-nums text-white" dir="ltr">{x.l.pick}</b>
          <span className="text-xs text-mute tabular-nums w-12 text-end" dir="ltr">{x.score||tx.pending}</span>
          {x.ai!=null&&<span className={"text-[10px] rounded-full px-2 py-0.5 "+(x.ai?"bg-[#C6F432]/15 text-[#C6F432]":"bg-s3 text-mute")}>AI {x.ai?"✓":"✕"}</span>}
        </li>)}</ul>
      </article>})}
  </div>;
}
