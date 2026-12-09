"use client";
// «واش تحب تشوف في هدف؟» (حلقة التطور): الزائر يختار موضوع (ولا يكتب سطر)، وكل أسبوع الـ autopilot يبني الأكثر طلبا.
import {useState} from "react";
const T={
 ar:{q:"واش تحب تشوف في هدف؟",sub:"اختار وحدة. كل أسبوع نبنيو الأكثر طلبا.",ph:"ولا اكتب فكرتك (اختياري)",send:"ابعث",thx:"وصلتنا! شكرا، نبنيوها إذا طلبوها بزاف.",err:"ما وصلتش، عاود من بعد.",
  t:{leagues:"دوريات أكثر",live_stats:"إحصائيات مباشرة",lineups:"تشكيلات ولاعبين",women:"كورة النساء",basketball:"كرة السلة أكثر",tennis:"التنس",arab_leagues:"الدوريات العربية",alerts:"تنبيهات أذكى",design:"تصميم أحسن",other:"حاجة أخرى"}},
 fr:{q:"Que veux-tu voir sur HADAF ?",sub:"Choisis-en un. Chaque semaine on construit le plus demandé.",ph:"Ou écris ton idée (facultatif)",send:"Envoyer",thx:"Bien reçu ! Merci, on le construit si beaucoup le demandent.",err:"Échec, réessaie plus tard.",
  t:{leagues:"Plus de ligues",live_stats:"Stats en direct",lineups:"Compos et joueurs",women:"Foot féminin",basketball:"Plus de basket",tennis:"Tennis",arab_leagues:"Ligues arabes",alerts:"Alertes plus malignes",design:"Meilleur design",other:"Autre chose"}},
 en:{q:"What do you want to see on HADAF?",sub:"Pick one. Every week we build the most requested.",ph:"Or write your idea (optional)",send:"Send",thx:"Got it! Thanks, we build it if many ask.",err:"Didn't go through, try later.",
  t:{leagues:"More leagues",live_stats:"Live stats",lineups:"Line-ups and players",women:"Women's football",basketball:"More basketball",tennis:"Tennis",arab_leagues:"Arab leagues",alerts:"Smarter alerts",design:"Better design",other:"Something else"}}};
export default function WishBox({lang="ar"}:{lang?:string}){
  const L=(lang in T?lang:"ar") as keyof typeof T;const x=T[L];
  const [topic,setTopic]=useState<string|null>(null);const [note,setNote]=useState("");const [st,setSt]=useState<"idle"|"busy"|"ok"|"err">("idle");const [msg,setMsg]=useState("");
  async function send(){if(!topic)return;setSt("busy");
    try{const r=await fetch("/api/wish",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic,note,lang:L})});
      const j=await r.json().catch(()=>({}));if(r.ok){setSt("ok")}else{setSt("err");setMsg(j?.msg||x.err)}}catch{setSt("err");setMsg(x.err)}}
  if(st==="ok")return <section className="panel p-5 text-center"><b className="text-white">🙌 {x.thx}</b></section>;
  return <section className="panel p-5" aria-label={x.q}>
    <h2 className="font-display text-xl text-white">💡 {x.q}</h2><p className="text-xs text-mute mt-1">{x.sub}</p>
    <div className="flex flex-wrap gap-2 mt-3">{Object.entries(x.t).map(([k,v])=><button key={k} type="button" onClick={()=>setTopic(k)} aria-pressed={topic===k} className={"chip"+(topic===k?" on":"")}>{v}</button>)}</div>
    {topic&&<div className="mt-3 flex gap-2"><input value={note} onChange={e=>setNote(e.target.value)} maxLength={280} placeholder={x.ph} className="flex-1 min-w-0 h-11 rounded-xl bg-black/30 border border-line px-3 text-sm text-white"/>
      <button type="button" onClick={send} disabled={st==="busy"} className="cta h-11 px-5 rounded-full font-semibold">{x.send}</button></div>}
    {st==="err"&&<p className="text-xs text-[#FF4D4D] mt-2">{msg}</p>}
  </section>;
}
