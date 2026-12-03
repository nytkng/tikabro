"use client";
// 🔔 لكل فريق: ينبّهك لما يكون توقع الذكاء الاصطناعي ≥70% لهذا الفريق في المباريات القريبة. مجاني، بلا حساب.
import {useEffect,useState} from "react";
import {VAPID_PUBLIC} from "@/lib/push";
import type {Lang} from "@/lib/i18n";

const KEY="hadaf_team_alerts";
const MIN=70;
const u8=(s:string)=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const get=():string[]=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}};
const L={
  ar:{on:"تنبيه",off:"تنبيه",denied:"الإشعارات مرفوضة",err:"ما نجحش، عاود المحاولة",label:(x:number)=>`توقع الذكاء ≥${x}%`},
  fr:{on:"Alerte",off:"Alerte",denied:"Notifications refusées",err:"Échec, réessaie",label:(x:number)=>`Prono IA ≥${x}%`},
  en:{on:"Alert",off:"Alert",denied:"Notifications blocked",err:"Failed, try again",label:(x:number)=>`AI forecast ≥${x}%`},
};

export default function TeamAlerts({home,away,lang}:{home:string;away:string;lang:Lang}){
  const [ok,setOk]=useState(false),[list,setList]=useState<string[]>([]),[busy,setBusy]=useState<string|null>(null),[msg,setMsg]=useState("");
  const tx=L[lang as keyof typeof L]||L.ar;
  useEffect(()=>{setOk("serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window);setList(get())},[]);
  if(!ok)return null;

  async function toggle(team:string){
    const on=!list.includes(team);
    setBusy(team);setMsg("");
    try{
      if(Notification.permission!=="granted"&&(await Notification.requestPermission())!=="granted"){setMsg(tx.denied);return}
      const reg=await navigator.serviceWorker.register("/sw.js");await navigator.serviceWorker.ready;
      const sub=(await reg.pushManager.getSubscription())||(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID_PUBLIC)}));
      const j=sub.toJSON();
      const r=await fetch("/api/alerts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:j.endpoint,team,min_pct:MIN,on})});
      if(!r.ok){setMsg(tx.err);return}
      const next=on?[...list.filter(x=>x!==team),team]:list.filter(x=>x!==team);
      try{localStorage.setItem(KEY,JSON.stringify(next.slice(-30)))}catch{}
      setList(next);
    }catch{setMsg(tx.err)}finally{setBusy(null)}
  }

  return <span className="inline-flex flex-wrap items-center gap-2">
    {[home,away].filter(Boolean).map(team=>{const on=list.includes(team);return(
      <button key={team} type="button" onClick={()=>toggle(team)} disabled={busy!==null} aria-pressed={on} className={"chip "+(on?"on":"hover:text-white hover:bg-hover")}>
        {on?"🔔":"🔕"} <bdi>{team}</bdi> · {tx.label(MIN)}
      </button>);})}
    {msg&&<span className="text-xs text-loss">{msg}</span>}
  </span>;
}
