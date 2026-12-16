// ساحة النماذج: لكل رياضة — المعايرة (مفعّلة ولا لا، وبقداش حسّنت) و: النموذج ضد السوق ضد المزيج.
// كلشي محسوب على توقعات مختومة قبل الماتش. ما يتفعّل والو حتى يغلب على الماضي.
import {db} from "@/lib/db";
import {memo} from "@/lib/memo";
type A={grp:string;cal_a:number;cal_active:boolean;cal_n:number|null;ll_raw:number|null;ll_cal:number|null;w_mkt:number;mkt_active:boolean;mkt_n:number|null;brier_model:number|null;brier_market:number|null;brier_blend:number|null};
const TX={
 ar:{t:"ساحة النماذج",d:"الذكاء الاصطناعي يجرّب تحسينات جديدة كل ليلة على الماتشات اللي فاتت. أي تحسين ما يتفعّلش حتى يغلب النسخة الحالية بالأرقام. وتقدير السوق (للمقارنة برك) يتختم مع كل توقع، باش نقارنو بصح: شكون أذكى، الـ AI ولا السوق؟",
   cal:"المعايرة",mk:"ضد السوق",on:"مفعّلة",off:"تحت التجربة",ai:"الـ AI",mkt:"السوق",bl:"المزيج",n:"ماتش",gain:"تحسّن",wait:"نجمعو تقديرات السوق المختومة… النتيجة تبان بعد 60 ماتش.",low:"الأقل = أحسن"},
 fr:{t:"Arène des modèles",d:"Chaque nuit, l'IA teste des améliorations sur les matchs passés. Aucune n'est activée tant qu'elle ne bat pas la version actuelle. L'estimation du marché (pour comparaison seulement) est scellée avec chaque prono pour une vraie comparaison : qui est le plus fort, l'IA ou le marché ?",
   cal:"Calibration",mk:"Contre le marché",on:"active",off:"en test",ai:"IA",mkt:"Marché",bl:"Mélange",n:"matchs",gain:"gain",wait:"Collecte des estimations du marché scellées… résultat après 60 matchs.",low:"plus bas = meilleur"},
 en:{t:"Model arena",d:"Every night the AI tests improvements on past matches. Nothing is switched on until it beats the current version. The market estimate (for comparison only) is sealed with every forecast, so the comparison is real: who is smarter, the AI or the market?",
   cal:"Calibration",mk:"Versus the market",on:"on",off:"testing",ai:"AI",mkt:"Market",bl:"Blend",n:"matches",gain:"gain",wait:"Collecting sealed market estimates… result after 60 matches.",low:"lower = better"}};
const GN:Record<string,{ar:string;fr:string;en:string}>={soccer:{ar:"كرة القدم",fr:"Football",en:"Football"},"college-basketball":{ar:"كرة السلة الجامعية",fr:"Basket universitaire",en:"College basketball"},
 "college-hockey":{ar:"الهوكي الجامعي",fr:"Hockey universitaire",en:"College hockey"},nba:{ar:"NBA",fr:"NBA",en:"NBA"},nhl:{ar:"NHL",fr:"NHL",en:"NHL"}};
export default async function ArenaRecord({lang}:{lang:string}){
  const L=(lang in TX?lang:"ar") as "ar"|"fr"|"en";const tx=TX[L];
  const rows=await memo("arena",10*60e3,()=>db<A[]>("rpc/ai_arena").catch(()=>null));
  if(!rows||!rows.length)return null;
  const nm=(g:string)=>GN[g]?.[L]||g;
  const cal=rows.filter(r=>(r.cal_n??0)>0&&r.ll_raw&&r.ll_cal);
  const mk=rows.filter(r=>(r.mkt_n??0)>0);
  const pill=(on:boolean)=><span className={"text-[11px] px-2 py-0.5 rounded-full "+(on?"bg-[#C6F432] text-[#0B0C09]":"bg-white/5 text-mute")}>{on?tx.on:tx.off}</span>;
  return <section className="rounded-2xl bg-card border border-line p-5">
    <h2 className="text-lg font-semibold text-white mb-1">{tx.t}</h2>
    <p className="text-sm text-mute mb-4 leading-7">{tx.d}</p>
    {cal.length>0&&<><h3 className="text-sm text-white mb-2">{tx.cal}</h3><ul className="flex flex-col gap-2 mb-5">{cal.map(r=>{const g=Math.round((1-r.ll_cal!/r.ll_raw!)*1000)/10;
      return <li key={r.grp} className="flex items-center gap-3 text-sm"><span className="flex-1 min-w-0 truncate"><bdi>{nm(r.grp)}</bdi></span>
        <span className={"tabular-nums text-xs "+(g>0?"text-[#C6F432]":"text-mute")}><bdi dir="ltr">{g>0?"+":""}{g}%</bdi> {tx.gain}</span>
        <span className="text-xs text-mute tabular-nums"><bdi dir="ltr">{r.cal_n}</bdi> {tx.n}</span>{pill(r.cal_active)}</li>})}</ul></>}
    <h3 className="text-sm text-white mb-2">{tx.mk} <span className="text-xs text-mute">(Brier, {tx.low})</span></h3>
    {mk.length===0?<p className="text-sm text-mute">{tx.wait}</p>:
    <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-xs text-mute text-start"><th className="text-start font-normal pb-2"> </th><th className="font-normal pb-2">{tx.ai}</th><th className="font-normal pb-2">{tx.mkt}</th><th className="font-normal pb-2">{tx.bl}</th><th className="font-normal pb-2">{tx.n}</th><th/></tr></thead>
      <tbody>{mk.map(r=>{const vals=[r.brier_model,r.brier_market,r.brier_blend];const best=Math.min(...vals.map(v=>v??9));
        return <tr key={r.grp} className="border-t border-line"><td className="py-2"><bdi>{nm(r.grp)}</bdi></td>
          {vals.map((v,i)=><td key={i} className={"py-2 text-center tabular-nums "+(v!=null&&v===best?"text-[#C6F432] font-semibold":"text-white")}><bdi dir="ltr">{v==null?"—":v.toFixed(3)}</bdi></td>)}
          <td className="py-2 text-center text-mute tabular-nums"><bdi dir="ltr">{r.mkt_n}</bdi></td><td className="py-2">{pill(r.mkt_active)}</td></tr>})}</tbody></table></div>}
  </section>;
}
