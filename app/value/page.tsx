// وين الـ AI ما يتفقش مع السوق: ماتشات يعطي فيها الـ AI احتمال أكبر من تقدير السوق بفرق يحددو فلتر متعلّم (lib/valueRule.ts)،
// الاثنين مختومين قبل البداية. والسجل: فـ قداش من خلاف صاب الـ AI (✓/✗). بلا ربح، بلا أسعار، بلا مراهنة: السوق للمقارنة برك.
export const dynamic="force-dynamic";
import {getLang} from "@/lib/lang";
import {db} from "@/lib/db";
import {leagueName} from "@/lib/leagueName";
import {type Rule} from "@/lib/valueRule";
import {valueBoard,best} from "@/lib/valueBoard";
const TX={
 ar:{t:"وين الـ AI ما يتفقش مع السوق",s:"ماتشات يعطي فيها الـ AI احتمال أكبر من تقدير السوق بفرق واضح (القاعدة تحت، متعلّمة من النتايج). الاثنين مختومين قبل البداية، والسجل يبيّن فـ قداش من مرة صاب الـ AI.",
  up:"ماتشات جاية",none:"حتى خلاف واضح في الماتشات الجاية دركا. التوقعات تتختم قبل البداية بـ 2 دقايق تقريبا: ارجع من بعد.",rec:"السجل (30 يوم)",n:"خلاف",hit:"صاب فيهم الـ AI",of10:(k:number)=>`تقريبا ${k} من 10`,
  ai:"الـ AI",mk:"السوق",pts:"نقاط",warn:"تحليل برك، ماشي نصيحة ولا مراهنة. تقدير السوق للمقارنة برك. مازال قليل الماتشات: الرقم يتبدل بزاف.",
  o:{home:"فوز المضيف",draw:"تعادل",away:"فوز الضيف"},few:"مازال ما كاينش سجل كافي (يلزم 30 خلاف على الأقل).",won:"صاب الـ AI",lost:"غلط الـ AI",last:"آخر النتائج",
  rule:"القاعدة",gap:"الفرق",ptsMore:"نقاط ولا أكثر",learned:"متعلّمة ومجرّبة",fixed:"ثابتة (المتعلّمة مازال ما غلبتش خارج العيّنة)",
  bt:"تجربة walk-forward: كل نهار تحكم بالقاعدة المتعلّمة من الأيام اللي قبلو برك.",lrn:"المتعلّمة",fx:"الثابتة 8 نقاط",days:"يوم",fit:"آخر قاعدة متعلّمة"},
 fr:{t:"Là où l'IA n'est pas d'accord avec le marché",s:"Matchs où l'IA donne une probabilité nettement plus haute que l'estimation du marché (règle ci-dessous, apprise des résultats). Les deux sont scellés avant le coup d'envoi, et l'historique montre combien de fois l'IA a eu raison.",
  up:"Matchs à venir",none:"Aucun désaccord net sur les matchs à venir pour l'instant. Les pronos sont scellés environ 2 min avant le match : reviens plus tard.",rec:"Historique (30 jours)",n:"désaccords",hit:"où l'IA avait raison",of10:(k:number)=>`environ ${k} sur 10`,
  ai:"IA",mk:"Marché",pts:"points",warn:"Analyse uniquement, ni conseil ni pari. L'estimation du marché sert seulement à comparer. Encore peu de matchs : le chiffre bouge beaucoup.",
  o:{home:"Victoire domicile",draw:"Nul",away:"Victoire extérieur"},few:"Pas encore assez d'historique (30 désaccords minimum).",won:"l'IA avait raison",lost:"l'IA avait tort",last:"Derniers résultats",
  rule:"La règle",gap:"écart",ptsMore:"points ou plus",learned:"apprise et validée",fixed:"fixe (la règle apprise ne bat pas encore la fixe hors échantillon)",
  bt:"Test walk-forward : chaque jour est jugé avec la règle apprise sur les jours précédents uniquement.",lrn:"Apprise",fx:"Fixe 8 points",days:"jours",fit:"Dernière règle apprise"},
 en:{t:"Where the AI disagrees with the market",s:"Matches where the AI gives a clearly higher chance than the market estimate (rule below, learned from results). Both are sealed before kick-off, and the record shows how often the AI was right.",
  up:"Upcoming matches",none:"No clear disagreement on upcoming matches right now. Forecasts are sealed about 2 minutes before kick-off: come back later.",rec:"Record (30 days)",n:"disagreements",hit:"the AI got right",of10:(k:number)=>`about ${k} in 10`,
  ai:"AI",mk:"Market",pts:"points",warn:"Analysis only, not advice and not betting. The market estimate is for comparison only. Few matches so far: the number moves a lot.",
  o:{home:"Home win",draw:"Draw",away:"Away win"},few:"Not enough record yet (30 disagreements needed).",won:"AI right",lost:"AI wrong",last:"Latest results",
  rule:"The rule",gap:"gap",ptsMore:"points or more",learned:"learned and proven",fixed:"fixed (the learned rule has not beaten it out-of-sample yet)",
  bt:"Walk-forward test: each day is judged with the rule learned from earlier days only.",lrn:"Learned",fx:"Fixed 8 points",days:"days",fit:"Latest learned rule"}};
import {basicMeta} from "@/lib/seo";
export async function generateMetadata(){const l=await getLang();return basicMeta("/value",(TX[l as "ar"]||TX.ar).t)}
export default async function Value(){
  const lang=(await getLang()) as "ar"|"fr"|"en";const tx=TX[lang]||TX.ar;const since30=new Date(Date.now()-30*864e5).toISOString();
  const {H,L,rule,ups}=await valueBoard();
  const keys=ups.length?await db<{eid:string;id:string}[]>(`matches?eid=in.(${ups.map(x=>x.r.match_id).filter(x=>/^\d+$/.test(x)).join(",")||"0"})&select=eid,id`).catch(()=>null):null;
  const kmap=new Map((keys||[]).map(k=>[k.eid,k.id]));
  const done=H.filter(r=>r.kickoff>=since30).map(r=>({r,v:best(r,rule)})).filter(x=>x.v&&x.r.outcome);
  const won=done.filter(x=>x.r.outcome===x.v!.k);
  const k10=(a:number,n:number)=>Math.max(0,Math.min(10,Math.round(a/n*10)));
  const recent=[...done].sort((a,b)=>b.r.kickoff.localeCompare(a.r.kickoff)).slice(0,12);
  const P=(x:number)=><bdi dir="ltr">{Math.round(x*100)}%</bdi>;
  const rtx=(u:Rule)=><><bdi dir="ltr">{Math.round(u.gap*100)}</bdi> {tx.ptsMore}</>;
  return <div className="max-w-[900px] mx-auto flex flex-col gap-5">
    <div><h1 className="font-display text-[34px] sm:text-[44px] leading-none text-white mb-2">{tx.t}</h1><p className="text-sm text-mute leading-7">{tx.s}</p></div>
    <section className="stage p-5">
      <h2 className="text-sm text-mute mb-3">{tx.rec}</h2>
      {done.length<30?<p className="text-sm text-mute">{tx.few} <bdi dir="ltr">({done.length}/30)</bdi></p>:
      <div className="grid grid-cols-3 gap-3 items-end">
        <div><b className="block font-display text-[40px] leading-none text-white tabular-nums"><bdi dir="ltr">{done.length}</bdi></b><span className="text-xs text-mute">{tx.n}</span></div>
        <div><b className="block font-display text-[40px] leading-none text-white tabular-nums"><bdi dir="ltr">{won.length}</bdi></b><span className="text-xs text-mute">{tx.hit}</span></div>
        <div><b className="block font-display text-2xl leading-none text-[#C6F432]">{tx.of10(k10(won.length,done.length))}</b><span className="text-xs text-mute tabular-nums"><bdi dir="ltr">{Math.round(won.length/done.length*100)}%</bdi></span></div>
      </div>}
    </section>
    <section className="panel p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2"><h2 className="text-sm text-mute">{tx.rule}</h2>
        <span className={"ms-auto chip text-xs "+(L.active?"on":"")}>{L.active?tx.learned:tx.fixed}</span></div>
      <b className="text-white text-lg">{tx.gap} {rtx(rule)}</b>
      {L.days>0&&<><p className="text-xs text-mute leading-5">{tx.bt} <bdi dir="ltr">({L.days} {tx.days})</bdi></p>
      <div className="grid grid-cols-2 gap-3 text-sm">
        {([[tx.lrn,L.oos],[tx.fx,L.base]] as const).map(([k,s])=><div key={k} className="flex flex-col">
          <span className="text-xs text-mute">{k}</span>
          <b className="tabular-nums text-white">{s.n?tx.of10(k10(s.won,s.n)):"—"}</b>
          <span className="text-xs text-mute tabular-nums"><bdi dir="ltr">{s.won}/{s.n}</bdi> {tx.hit}</span></div>)}
      </div>
      {!L.active&&<p className="text-xs text-mute">{tx.fit}: {tx.gap} {rtx(L.fitted)}{L.oos.n<30?<> · <bdi dir="ltr">{L.oos.n}/30</bdi></>:null}</p>}</>}
    </section>
    <section className="flex flex-col gap-3"><h2 className="font-display text-xl text-white">{tx.up}</h2>
      {ups.length===0?<p className="panel p-5 text-sm text-mute">{tx.none}</p>:ups.map(({r,v})=>{const k=kmap.get(r.match_id);
        return <a key={r.match_id} href={k?"/match/"+encodeURIComponent(k):"#"} className="panel p-4 flex flex-col gap-2 hover:bg-hover">
          <div className="flex items-center gap-2 text-xs text-mute"><span className="truncate"><bdi>{leagueName(r.league||"")}</bdi></span>
            <span className="ms-auto tabular-nums"><bdi dir="ltr">{new Date(r.kickoff).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"})}</bdi></span></div>
          <b className="text-white"><bdi>{r.home}</bdi> – <bdi>{r.away}</bdi></b>
          <div className="flex items-center gap-3 text-sm"><span className="chip on text-xs">{tx.o[v!.k]}</span>
            <span className="text-[#C6F432]">{tx.ai} {P(v!.m)}</span><span className="text-mute">{tx.mk} {P(v!.mk)}</span>
            <span className="ms-auto text-[#FFB020] font-semibold tabular-nums"><bdi dir="ltr">+{Math.round(v!.g*100)}</bdi> {tx.pts}</span></div>
        </a>})}
    </section>
    {recent.length>0&&<section className="flex flex-col gap-3"><h2 className="font-display text-xl text-white">{tx.last}</h2><div className="panel p-5"><ul className="flex flex-col divide-y divide-line">{recent.map(({r,v})=>{const ok=r.outcome===v!.k;
      return <li key={r.match_id} className="py-2 flex items-center gap-3 text-sm"><span className="flex-1 min-w-0 truncate"><bdi>{r.home}</bdi> – <bdi>{r.away}</bdi></span>
        <span className="text-xs text-mute">{tx.o[v!.k]} · {tx.ai} {P(v!.m)} / {tx.mk} {P(v!.mk)}</span><span className={"text-xs font-bold "+(ok?"text-[#C6F432]":"text-[#FF4D4D]")}>{ok?"✓ "+tx.won:"✗ "+tx.lost}</span></li>})}</ul></div></section>}
    <p className="text-[11px] text-mute leading-5">{tx.warn}</p>
  </div>;
}
