// سجل الأغلاط: وين الـ AI يغلط أكثر. لكل دوري: الثقة المتوسطة ضد نسبة الصح الحقيقية (آخر 30 يوم).
// كي الثقة > الصح = الـ AI مغرور في هذا الدوري. والعكس = خايف. هذا اللي يتصلح بالمعايرة كل ليلة.
import {dbAll} from "@/lib/db";
import {memo} from "@/lib/memo";
import {leagueLabel} from "@/lib/leagueName";
type R={league:string|null;p_home:number;p_draw:number|null;p_away:number;hit:boolean|null};
const TX={
 ar:{t:"وين يغلط الـ AI؟",d:"الدوريات اللي فيها أكبر فرق بين ثقة الـ AI ونسبة الصح الحقيقية (آخر 30 يوم، 15 ماتش على الأقل). الثقة أكبر من الصح = مغرور؛ أصغر = خايف. هذا بالضبط واش يصلّحو التعلّم الليلي.",
  lg:"الدوري",n:"ماتش",conf:"الثقة",hit:"الصح",over:"مغرور",under:"خايف",big:"أغلاط واثقة",bigd:"توقعات بثقة 70% ولا أكثر وطلعت غالطة"},
 fr:{t:"Où l'IA se trompe-t-elle ?",d:"Les ligues avec le plus grand écart entre la confiance de l'IA et sa réussite réelle (30 jours, 15 matchs minimum). Confiance > réussite = trop sûre ; < = trop prudente. C'est ce que corrige l'apprentissage nocturne.",
  lg:"Ligue",n:"matchs",conf:"Confiance",hit:"Réussite",over:"trop sûre",under:"trop prudente",big:"Erreurs confiantes",bigd:"pronos à 70 % ou plus qui ont échoué"},
 en:{t:"Where is the AI wrong?",d:"Leagues with the biggest gap between the AI's confidence and its real hit rate (30 days, 15+ matches). Confidence above hits = over-confident; below = too cautious. This is what the nightly learning fixes.",
  lg:"League",n:"matches",conf:"Confidence",hit:"Hit rate",over:"over-confident",under:"too cautious",big:"Confident misses",bigd:"forecasts at 70% or more that were wrong"}};
export default async function ErrorLedger({lang,names}:{lang:string;names?:Record<string,string>}){
  const L=(lang in TX?lang:"ar") as "ar"|"fr"|"en";const tx=TX[L];
  const since=new Date(Date.now()-30*864e5).toISOString();
  const rows=await memo("ledger",30*60e3,()=>dbAll<R>(`predictions?kickoff=gte.${encodeURIComponent(since)}&settled_at=not.is.null&void=eq.false&outcome=not.is.null&select=league,p_home,p_draw,p_away,hit&order=match_id.asc`,8000).catch(()=>null));
  if(!rows||rows.length<50)return null;
  const g=new Map<string,{n:number;c:number;h:number}>();let big=0,bigN=0;
  for(const r of rows){const top=Math.max(r.p_home,r.p_draw??0,r.p_away);const k=r.league||"?";const x=g.get(k)||{n:0,c:0,h:0};x.n++;x.c+=top;if(r.hit)x.h++;g.set(k,x);
    if(top>=0.7){bigN++;if(!r.hit)big++}}
  const list=[...g.entries()].filter(([,x])=>x.n>=15).map(([k,x])=>({k,n:x.n,c:x.c/x.n,h:x.h/x.n})).map(x=>({...x,gap:x.c-x.h})).sort((a,b)=>Math.abs(b.gap)-Math.abs(a.gap)).slice(0,8);
  const P=(v:number)=><bdi dir="ltr">{Math.round(v*100)}%</bdi>;
  return <section className="rounded-2xl bg-card border border-line p-5">
    <h2 className="text-lg font-semibold text-white mb-1">{tx.t}</h2>
    <p className="text-sm text-mute mb-4 leading-7">{tx.d}</p>
    <div className="flex items-baseline gap-3 mb-4"><b className="font-display text-3xl text-[#FF4D4D] tabular-nums"><bdi dir="ltr">{big}/{bigN}</bdi></b><span className="text-sm text-mute">{tx.big}: {tx.bigd}</span></div>
    <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-xs text-mute"><th className="text-start font-normal pb-2">{tx.lg}</th><th className="font-normal pb-2">{tx.n}</th><th className="font-normal pb-2">{tx.conf}</th><th className="font-normal pb-2">{tx.hit}</th><th/></tr></thead>
    <tbody>{list.map(x=><tr key={x.k} className="border-t border-line"><td className="py-2 max-w-[160px] truncate"><bdi>{leagueLabel(x.k,L,names)}</bdi></td>
      <td className="py-2 text-center text-mute tabular-nums"><bdi dir="ltr">{x.n}</bdi></td><td className="py-2 text-center tabular-nums">{P(x.c)}</td><td className="py-2 text-center tabular-nums text-white">{P(x.h)}</td>
      <td className="py-2 text-end"><span className={"text-[11px] px-2 py-0.5 rounded-full "+(x.gap>0?"bg-[#FF4D4D]/15 text-[#FF4D4D]":"bg-[#FFB020]/15 text-[#FFB020]")}>{x.gap>0?tx.over:tx.under} <bdi dir="ltr">{x.gap>0?"+":"−"}{Math.round(Math.abs(x.gap)*100)}</bdi></span></td></tr>)}</tbody></table></div>
  </section>;
}
