"use client";
// كارتة الترحيب الذهبية (V13-7): 3 خطوات، كل خطوة رابط. كي تنقر عليها تتعلّم «تمّت» في هذا الجهاز (localStorage).
// بلا نقاط ولا رصيد ولا جوائز: الهدف يفهم الزائر كيفاش يخدم الختم، ماشي يجري ورا مكافأة.
import {useEffect,useState} from "react";
import {WELCOME_KEY,WELCOME_STEPS,WELCOME_TX,parseDone,type StepId} from "@/lib/welcome";
import type {Lang} from "@/lib/i18n";

export default function WelcomeSteps({lang,nick}:{lang:Lang;nick?:string|null}){
  const T=WELCOME_TX[lang];
  const [done,setDone]=useState<StepId[]>([]);
  useEffect(()=>{let raw:string|null=null;try{raw=localStorage.getItem(WELCOME_KEY)}catch{}setDone(parseDone(raw))},[]);
  const mark=(id:StepId)=>{const next=done.includes(id)?done:[...done,id];setDone(next);try{localStorage.setItem(WELCOME_KEY,JSON.stringify(next))}catch{}};
  const n=done.length;
  return(<section className="welcome-gold relative overflow-hidden rounded-[22px] p-5 sm:p-7" aria-labelledby="welcome-h">
    <div aria-hidden className="welcome-rays"/>
    <div className="relative">
      <h2 id="welcome-h" className="font-display text-[24px] sm:text-3xl leading-tight text-[#1A1204]">{nick?<>{T.hiNick.split("{n}")[0]}<bdi>{nick}</bdi>{T.hiNick.split("{n}")[1]}</>:T.hi}</h2>
      <p className="text-[14px] leading-6 text-[#2B1E06] mt-2 max-w-xl">{T.sub}</p>
    </div>
    <div className="relative mt-5 rounded-[18px] bg-[#0B0C09]/90 p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.06)]">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-[#FFD27A]">{T.h}</h3>
        <span className="text-xs text-mute tabular-nums">{T.of(n)}</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-white/[0.07] overflow-hidden" aria-hidden><i className="block h-full rounded-full bg-[#FFB020] transition-[width] duration-500" style={{width:`${Math.round(n/3*100)}%`}}/></div>
      <ol className="mt-3 flex flex-col gap-2">{WELCOME_STEPS.map((s,i)=>{const ok=done.includes(s.id);
        return <li key={s.id}>
          <a href={s.href} onClick={()=>mark(s.id)} className={"flex items-center gap-3 min-h-[56px] rounded-xl px-3 py-2.5 border transition-colors "+(ok?"border-[#C6F432]/30 bg-[#C6F432]/[0.06]":"border-white/10 bg-white/[0.03] hover:bg-white/[0.06]")}>
            <span aria-hidden className={"grid place-items-center size-9 shrink-0 rounded-full text-sm font-bold "+(ok?"bg-[#C6F432] text-[#0B0C09]":"bg-[#FFB020]/15 text-[#FFD27A]")}>
              {ok?<svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5 6.5 12 13 4.5"/></svg>:<bdi dir="ltr">{i+1}</bdi>}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-white">{T.steps[s.id].t} <span aria-hidden>{s.icon}</span></span>
              <span className="block text-xs text-mute leading-5 mt-0.5">{T.steps[s.id].s}</span>
            </span>
            {ok?<span className="text-xs font-semibold text-[#C6F432] shrink-0">{T.done}</span>:<span aria-hidden className="text-mute shrink-0 rtl:rotate-180">›</span>}
          </a>
        </li>})}</ol>
      {n===3&&<p role="status" className="text-xs text-[#E9D9B0] leading-6 mt-3">{T.allDone}</p>}
    </div>
  </section>);
}
