"use client";
// زر «اشترك»: يطلب من السيرفر checkout عند Chargily ويبعث اللاعب لصفحة الخلاص. المبلغ يتقرر في السيرفر برك.
import {useState} from "react";

type L="ar"|"fr"|"en";
const T:Record<L,{wait:string;err:string;out:string;rate:string}>={
 ar:{wait:"لحظة…",err:"ما قدرناش نفتحو صفحة الخلاص. عاود بعد شوية.",out:"لازم تدخل لحسابك قبل.",rate:"محاولات كثيرة، استنى شوية."},
 fr:{wait:"Un instant…",err:"Impossible d'ouvrir la page de paiement. Réessaie plus tard.",out:"Connecte-toi d'abord.",rate:"Trop d'essais, patiente un peu."},
 en:{wait:"One moment…",err:"Couldn't open the payment page. Try again shortly.",out:"Sign in first.",rate:"Too many tries, wait a little."}};

export default function BuyButton({plan,lang,label,color}:{plan:"gold"|"diamond";lang:L;label:string;color:string}){
  const [busy,setBusy]=useState(false),[msg,setMsg]=useState("");const t=T[lang];
  async function go(){
    if(busy)return;setBusy(true);setMsg("");
    try{
      const r=await fetch("/api/pay/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({plan,lang})});
      const j=await r.json().catch(()=>({}));
      if(r.ok&&typeof j.url==="string"){location.assign(j.url);return;}
      setMsg(r.status===401?t.out:r.status===429?t.rate:t.err);
    }catch{setMsg(t.err);}
    setBusy(false);
  }
  return(<>
   <button type="button" onClick={go} disabled={busy} aria-busy={busy} className="mt-5 h-12 rounded-xl font-semibold disabled:opacity-60" style={{background:color,color:"#0B0D14"}}>{busy?t.wait:label}</button>
   {msg&&<p role="alert" className="mt-2 text-sm text-[#FFB4A8]">{msg}</p>}
  </>);
}
