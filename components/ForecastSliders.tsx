"use client";
/* «كون متنبّئ» (idea 041): أرقامك قبل الماتش، تتختم في التيليفون، وبعد الماتش تتنقّط بنفس Brier تاع الذكاء. بلا حساب، بلا رهان. */
import {useEffect,useState} from "react";
import {setSide,norm,brier,START,type P3,type Side} from "@/lib/forecast";
type Saved={h:number;d:number;a:number;t:number};
const KEY="hadaf_fc_v1";
const load=():Record<string,Saved>=>{try{const j=JSON.parse(localStorage.getItem(KEY)||"{}");return j&&typeof j==="object"?j:{}}catch{return{}}};
export default function ForecastSliders({mkey,kickoff,hasDraw,outcome,ai,labels,txt}:{mkey:string;kickoff:string;hasDraw:boolean;outcome:"home"|"draw"|"away"|null;ai:P3|null;
  labels:{h:string;d:string;a:string};txt:Record<"title"|"intro"|"seal"|"sealed"|"closed"|"you"|"ai"|"lower"|"none",string>}){
  const [p,setP]=useState<P3>(norm(START,hasDraw));const [saved,setSaved]=useState<Saved|null>(null);const [ready,setReady]=useState(false);
  const locked=Date.now()>=Date.parse(kickoff)||!!outcome;
  useEffect(()=>{const s=load()[mkey];if(s){setSaved(s);setP(norm(s,hasDraw))}setReady(true)},[mkey,hasDraw]);
  if(!ready)return null;
  const seal=()=>{if(locked)return;const all=load();const v={...p,t:Date.now()};all[mkey]=v;
    const keys=Object.keys(all);if(keys.length>200)keys.sort((x,y)=>all[x].t-all[y].t).slice(0,keys.length-200).forEach(k=>delete all[k]);
    try{localStorage.setItem(KEY,JSON.stringify(all))}catch{}setSaved(v)};
  const sides:Side[]=hasDraw?["h","d","a"]:["h","a"];
  return <section className="panel p-5 sm:p-6" data-forecast>
    <h2 className="font-display text-xl text-white mb-1 flex items-center gap-2"><i aria-hidden className="w-1.5 h-5 rounded-full bg-[#C6F432]"/>{txt.title}</h2>
    {outcome?(saved?<div className="mt-3 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl bg-s2 p-3"><div className="text-xs text-mute">{txt.you}</div><b className="font-display text-2xl text-white tabular-nums">{brier(norm(saved,hasDraw),outcome).toFixed(2)}</b></div>
        {ai&&<div className="rounded-xl bg-s2 p-3"><div className="text-xs text-mute">{txt.ai}</div><b className="font-display text-2xl text-white tabular-nums">{brier(norm(ai,hasDraw),outcome).toFixed(2)}</b></div>}
        <p className="col-span-2 text-xs text-mute">{txt.lower}</p></div>
      :<p className="text-sm text-mute mt-2">{txt.none}</p>)
    :<>
      <p className="text-sm text-mute leading-7 mb-3">{txt.intro}</p>
      {sides.map(k=><label key={k} className="flex items-center gap-3 py-1.5 min-h-11">
        <span className="w-24 truncate text-sm text-white"><bdi>{labels[k]}</bdi></span>
        <input type="range" min={0} max={100} step={1} value={p[k]} disabled={locked||!!saved} aria-label={labels[k]}
          onChange={e=>setP(setSide(p,k,Number(e.target.value),hasDraw))} className="flex-1 accent-[#C6F432]"/>
        <b className="w-12 text-end tabular-nums text-white"><bdi dir="ltr">{p[k]}%</bdi></b></label>)}
      {saved?<p className="mt-3 text-sm text-[#C6F432]">{txt.sealed}</p>
      :locked?<p className="mt-3 text-sm text-mute">{txt.closed}</p>
      :<button type="button" onClick={seal} className="mt-3 inline-flex items-center min-h-11 px-5 rounded-xl bg-[#C6F432] text-[#0B0C09] font-bold text-sm">{txt.seal}</button>}
    </>}
  </section>}
