"use client";
// 🔔 لكل فريق: ينبّهك لما يكون توقع الذكاء الاصطناعي ≥70% لهذا الفريق في المباريات القريبة. مجاني، بلا حساب.
import {useEffect,useState} from "react";
import {taList,taSupported,taToggle,TA_MIN} from "@/lib/teamAlerts";
import type {Lang} from "@/lib/i18n";

const MIN=TA_MIN;
const L={
  ar:{on:"تنبيه",off:"تنبيه",denied:"الإشعارات مرفوضة",err:"ما نجحش، عاود المحاولة",label:(x:number)=>`توقع الذكاء ≥${x}%`},
  fr:{on:"Alerte",off:"Alerte",denied:"Notifications refusées",err:"Échec, réessaie",label:(x:number)=>`Prono IA ≥${x}%`},
  en:{on:"Alert",off:"Alert",denied:"Notifications blocked",err:"Failed, try again",label:(x:number)=>`AI forecast ≥${x}%`},
};

export default function TeamAlerts({home,away,lang}:{home:string;away:string;lang:Lang}){
  const [ok,setOk]=useState(false),[list,setList]=useState<string[]>([]),[busy,setBusy]=useState<string|null>(null),[msg,setMsg]=useState("");
  const tx=L[lang as keyof typeof L]||L.ar;
  useEffect(()=>{setOk(taSupported());setList(taList())},[]);
  if(!ok)return null;

  async function toggle(team:string){setBusy(team);setMsg("");const r=await taToggle(team,list);setBusy(null);if(r==="denied")setMsg(tx.denied);else if(r==="error")setMsg(tx.err);else setList(r)}

  return <span className="inline-flex flex-wrap items-center gap-2">
    {[home,away].filter(Boolean).map(team=>{const on=list.includes(team);return(
      <button key={team} type="button" onClick={()=>toggle(team)} disabled={busy!==null} aria-pressed={on} className={"chip "+(on?"on":"hover:text-white hover:bg-hover")}>
        {on?"🔔":"🔕"} <bdi>{team}</bdi> · {tx.label(MIN)}
      </button>);})}
    {msg&&<span className="text-xs text-loss">{msg}</span>}
  </span>;
}
