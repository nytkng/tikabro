"use client";
// 🔔 لقسيمة كاملة: إشعار كي يبدا كل ماتش، الأهداف، والنهاية. مجاني، بلا حساب.
import {useEffect,useState} from "react";
import {pushSub,pushSupported} from "@/lib/pushClient";
const KEY="hadaf_slip_bells";
const T={ar:{on:"الإشعارات شاعلة",off:"نبّهني",den:"الإشعارات مرفوضة في المتصفح",err:"ما خدمش، عاود"},
 fr:{on:"Alertes actives",off:"M'alerter",den:"Notifications refusées",err:"Échec, réessaie"},
 en:{on:"Alerts on",off:"Alert me",den:"Notifications blocked",err:"Failed, retry"}};
const get=():string[]=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}};
export default function SlipBell({slipId,eids,lang}:{slipId:string;eids:string[];lang:string}){
  const tx=T[lang as keyof typeof T]||T.ar;
  const [ok,setOk]=useState(false),[on,setOn]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState("");
  useEffect(()=>{setOk(pushSupported()&&eids.length>0);setOn(get().includes(slipId))},[slipId,eids.length]);
  if(!ok)return null;
  async function go(){
    setBusy(true);setMsg("");
    try{
      const sub=await pushSub();if(sub==="denied"){setMsg(tx.den);return}if(!sub){setMsg(tx.err);return}
      const r=await fetch("/api/push/slip",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sub,eids,off:on})});
      if(!r.ok){setMsg(tx.err);return}
      const L=get().filter(x=>x!==slipId);if(!on)L.push(slipId);try{localStorage.setItem(KEY,JSON.stringify(L.slice(-60)))}catch{}
      setOn(!on);
    }catch{setMsg(tx.err)}finally{setBusy(false)}
  }
  return <span className="inline-flex items-center gap-1">
    <button type="button" onClick={go} disabled={busy} aria-pressed={on} className={"chip text-xs min-h-9 "+(on?"on":"")}>{on?"🔔 "+tx.on:"🔕 "+tx.off}</button>
    {msg&&<span className="text-[11px] text-loss">{msg}</span>}</span>;
}
