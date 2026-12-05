"use client";
// شبكة اختيار الفرق (Design System v1): مربعات، والمختار بإطار ليموني وعلامة ✓.
import {useEffect,useMemo,useState} from "react";
import Crest from "@/components/Crest";
import {taList,taSupported,taToggle,TA_MIN} from "@/lib/teamAlerts";
import type {Lang} from "@/lib/i18n";

export type PickTeam={name:string;logo:string|null;league:string;n:number};
const L={
  ar:{search:"ابحث على فريق…",mine:"الفرق اللي تتابعها",none:"مازال ما اخترت حتى فريق.",all:"فرق عندها ماتش في الأيام الجاية",more:"زيد",denied:"الإشعارات مرفوضة في المتصفح. فعّلها من إعدادات الموقع.",err:"ما نجحش، عاود المحاولة",unsup:"المتصفح هذا ما يدعمش الإشعارات. جرّب Chrome ولا أضف الموقع للشاشة الرئيسية في iPhone.",rule:(x:number)=>`يجيك تنبيه كي يكون توقع الذكاء الاصطناعي ${x}% ولا أكثر لفريقك، قبل الماتش بـ 6 ساعات على الأكثر.`,matches:(n:number)=>`${n} ماتش`},
  fr:{search:"Chercher une équipe…",mine:"Équipes suivies",none:"Aucune équipe choisie.",all:"Équipes qui jouent bientôt",more:"Plus",denied:"Notifications bloquées dans le navigateur.",err:"Échec, réessaie",unsup:"Ce navigateur ne gère pas les notifications. Essaie Chrome, ou ajoute le site à l'écran d'accueil sur iPhone.",rule:(x:number)=>`Alerte quand l'IA donne ${x}% ou plus à ton équipe, jusqu'à 6 h avant le match.`,matches:(n:number)=>`${n} match${n>1?"s":""}`},
  en:{search:"Search a team…",mine:"Teams you follow",none:"No team picked yet.",all:"Teams playing soon",more:"More",denied:"Notifications are blocked in this browser.",err:"Failed, try again",unsup:"This browser doesn't support notifications. Try Chrome, or add the site to your Home Screen on iPhone.",rule:(x:number)=>`You get an alert when the AI gives your team ${x}% or more, up to 6 hours before kick-off.`,matches:(n:number)=>`${n} match${n>1?"es":""}`},
};

export default function TeamPicker({teams,lang}:{teams:PickTeam[];lang:Lang}){
  const tx=L[lang as keyof typeof L]||L.ar;
  const [ok,setOk]=useState(true),[list,setList]=useState<string[]>([]),[q,setQ]=useState(""),[lim,setLim]=useState(24),[busy,setBusy]=useState<string|null>(null),[msg,setMsg]=useState("");
  useEffect(()=>{setOk(taSupported());setList(taList())},[]);
  const byName=useMemo(()=>new Map(teams.map(t=>[t.name,t])),[teams]);
  const shown=useMemo(()=>{const s=q.trim().toLowerCase();const f=s?teams.filter(t=>t.name.toLowerCase().includes(s)||t.league.toLowerCase().includes(s)):teams;return f.filter(t=>!list.includes(t.name))},[q,teams,list]);
  async function go(name:string){setBusy(name);setMsg("");const r=await taToggle(name,list);setBusy(null);if(r==="denied")setMsg(tx.denied);else if(r==="error")setMsg(tx.err);else setList(r)}
  const Tile=({name,on}:{name:string;on:boolean})=>{const t=byName.get(name);return(
    <button type="button" onClick={()=>go(name)} disabled={busy!==null||!ok} aria-pressed={on}
      className={"pick-tile relative aspect-square rounded-[24px] border-2 flex flex-col items-center justify-center gap-2 p-2 text-center min-w-0 transition-colors "+(on?"border-[#C6F432] bg-[#C6F432]/[.06]":"border-line bg-card hover:border-[#FFFFFF33]")+(busy===name?" opacity-60":"")}>
      {on&&<span aria-hidden className="absolute top-2 end-2 size-5 rounded-full bg-[#C6F432] text-[#0B0C09] grid place-items-center text-[11px] font-black">✓</span>}
      <Crest name={name} size={40} logo={t?.logo??null}/>
      <b className="text-[12px] sm:text-[13px] leading-4 text-white line-clamp-2"><bdi>{name}</bdi></b>
      {t&&<span className="text-[11px] text-mute truncate max-w-full"><bdi>{t.league}</bdi></span>}
    </button>)};
  return <div className="flex flex-col gap-5">
    <p className="text-sm text-mute leading-7">{tx.rule(TA_MIN)}</p>
    {!ok&&<p className="panel p-4 text-sm text-amber leading-7">{tx.unsup}</p>}
    {msg&&<p role="alert" className="text-sm text-loss">{msg}</p>}
    <section aria-labelledby="mine-h"><h2 id="mine-h" className="text-[15px] font-semibold text-white mb-3">{tx.mine} <span className="text-mute text-xs tabular-nums">{list.length}</span></h2>
      {list.length?<div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">{list.map(n=><Tile key={n} name={n} on/>)}</div>:<p className="text-sm text-mute">{tx.none}</p>}</section>
    <section aria-labelledby="all-h"><h2 id="all-h" className="text-[15px] font-semibold text-white mb-3">{tx.all}</h2>
      <input type="search" value={q} onChange={e=>{setQ(e.target.value);setLim(24)}} placeholder={tx.search} aria-label={tx.search}
        className="w-full h-12 rounded-full bg-card border border-line px-5 text-[16px] text-white placeholder:text-mute mb-3 focus:border-[#C6F432] outline-none"/>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">{shown.slice(0,lim).map(t=><Tile key={t.name} name={t.name} on={false}/>)}</div>
      {shown.length>lim&&<button type="button" onClick={()=>setLim(l=>l+24)} className="chip mx-auto mt-4">{tx.more} <span className="text-mute tabular-nums">{shown.length-lim}</span></button>}
    </section>
  </div>;
}
