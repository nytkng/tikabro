// أسواق الأهداف المختومة (الجوج يسجلو، فوق 1.5/2.5/3.5، الفريق يسجل، النتائج الأقرب). بعد الماتش: ✓/✗.
import {goalProb,hasLam,topScores,type MK} from "@/lib/markets";
import {legResult} from "@/lib/slips";
type Lang="ar"|"fr"|"en";
const T={
 ar:{t:"أسواق الأهداف (مختومة)",gg:"الجوج يسجلو",o:(x:string)=>`فوق ${x} أهداف`,hs:(n:string)=>`${n} يسجل`,cs:"النتائج الأقرب (تقدير)",note:"محسوبة من معدّل الأهداف المتوقع لكل فريق، ومختومة قبل البداية."},
 fr:{t:"Marchés de buts (scellés)",gg:"Les deux marquent",o:(x:string)=>`Plus de ${x} buts`,hs:(n:string)=>`${n} marque`,cs:"Scores les plus probables (estimation)",note:"Calculés à partir des buts attendus de chaque équipe, scellés avant le coup d'envoi."},
 en:{t:"Goal markets (sealed)",gg:"Both teams score",o:(x:string)=>`Over ${x} goals`,hs:(n:string)=>`${n} to score`,cs:"Most likely scores (estimate)",note:"From each team's expected goals, sealed before kick-off."}};
export default function GoalMarkets({mk,home,away,lang,score}:{mk:MK;home:string;away:string;lang:string;score?:[number,number]|null}){
  const tx=T[(lang as Lang)]||T.ar;
  const rows:[string,string][]=[["GG",tx.gg],["O1.5",tx.o("1.5")],["O2.5",tx.o("2.5")],["O3.5",tx.o("3.5")],["H+",tx.hs(home)],["A+",tx.hs(away)]];
  const list=rows.map(([k,l])=>({k,l,p:goalProb(mk,k)})).filter(r=>r.p!=null) as {k:string;l:string;p:number}[];
  const cs=hasLam(mk)?topScores(mk,3):[];
  return <section className="panel p-5 sm:p-6" aria-label={tx.t}>
    <h2 className="font-display text-xl text-white mb-4">{tx.t}</h2>
    <ul className="flex flex-col gap-2.5">{list.map(r=>{const pc=Math.round(r.p*100);const res=score?legResult(r.k,score[0],score[1]):null;
      return <li key={r.k} className="flex items-center gap-3 text-sm">
        <span className="flex-1 min-w-0 truncate text-[#C9CCE0]"><bdi>{r.l}</bdi></span>
        <span className="w-28 sm:w-40 h-2 rounded-full bg-white/5 overflow-hidden"><span className="block h-full rounded-full" style={{width:pc+"%",background:pc>=50?"#C6F432":"#5A5D57"}}/></span>
        <bdi dir="ltr" className="w-11 text-end font-semibold text-white tabular-nums">{pc}%</bdi>
        {res!==null&&<span aria-hidden className={"w-4 text-center "+(res===(pc>=50)?"text-[#C6F432]":"text-[#FF4D4D]")}>{res===(pc>=50)?"✓":"✗"}</span>}
      </li>})}</ul>
    {cs.length>0&&<div className="mt-4"><div className="text-xs text-mute mb-2">{tx.cs}</div><div className="flex gap-2">{cs.map((c,i)=>{const hit=!!score&&score[0]===c.h&&score[1]===c.a;return(
      <span key={i} className={"chip text-sm "+(hit?"on":"")}><bdi dir="ltr">{c.h}-{c.a}</bdi> <span className={"text-xs "+(hit?"opacity-70":"text-mute")}><bdi dir="ltr">{Math.round(c.p*100)}%</bdi></span></span>)})}</div></div>}
    <p className="mt-4 text-[11px] text-mute leading-5">{tx.note}</p>
  </section>;
}
