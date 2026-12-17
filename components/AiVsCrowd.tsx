// الـ AI ضد الجمهور (فكرة 003): الماتشات اللي اختار فيها الجمهور جهة والـ AI جهة أخرى، وشكون صاب.
// الأرقام من التوقعات المختومة برك (crowd_* مختوم مع التوقع قبل البداية). آخر 60 يوم، 3 أصوات ولا أكثر.
import {dbAll} from "@/lib/db";
import {memo} from "@/lib/memo";
import {leagueLabel} from "@/lib/leagueName";
type K="home"|"draw"|"away";
type R={match_id:string;league:string|null;home:string;away:string;outcome:K|null;p_home:number;p_draw:number|null;p_away:number;crowd_home:number|null;crowd_draw:number|null;crowd_away:number|null;crowd_n:number|null};
const TX={
 ar:{t:"الـ AI ضد الجمهور",d:"الماتشات اللي اختار فيها الجمهور جهة والـ AI جهة أخرى، قبل البداية. شكون صاب أكثر؟ (آخر 60 يوم، 3 أصوات ولا أكثر)",ai:"الـ AI صاب",cr:"الجمهور صاب",none:"حتى واحد",n:"خلاف",last:"آخر الخلافات",few:"مازال ماكانش خلافات كافية (يلزم 10).",aiw:"الـ AI",crw:"الجمهور"},
 fr:{t:"L'IA contre le public",d:"Les matchs où le public a choisi un camp et l'IA un autre, avant le coup d'envoi. Qui a eu raison ? (60 jours, 3 votes minimum)",ai:"L'IA avait raison",cr:"Le public avait raison",none:"Personne",n:"désaccords",last:"Derniers désaccords",few:"Pas encore assez de désaccords (10 requis).",aiw:"IA",crw:"Public"},
 en:{t:"The AI vs the crowd",d:"Matches where the crowd picked one side and the AI another, before kick-off. Who was right more often? (last 60 days, 3+ votes)",ai:"AI right",cr:"Crowd right",none:"Neither",n:"disagreements",last:"Latest disagreements",few:"Not enough disagreements yet (10 needed).",aiw:"AI",crw:"Crowd"}};
const top=(h:number,d:number,a:number):K=>h>=d&&h>=a?"home":a>=d?"away":"draw";
export default async function AiVsCrowd({lang,names}:{lang:string;names?:Record<string,string>}){
  const L=(lang in TX?lang:"ar") as "ar"|"fr"|"en";const tx=TX[L];
  const since=new Date(Date.now()-60*864e5).toISOString();
  const rows=await memo("aivscrowd",30*60e3,()=>dbAll<R>(`predictions?kickoff=gte.${encodeURIComponent(since)}&settled_at=not.is.null&void=eq.false&outcome=not.is.null&crowd_n=gte.3&select=match_id,league,home,away,outcome,p_home,p_draw,p_away,crowd_home,crowd_draw,crowd_away,crowd_n&order=match_id.asc`,8000).catch(()=>null));
  const dis=(rows||[]).filter(r=>r.crowd_home!=null&&r.outcome).map(r=>({r,ai:top(r.p_home,r.p_draw??0,r.p_away),cr:top(r.crowd_home??0,r.crowd_draw??0,r.crowd_away??0)})).filter(x=>x.ai!==x.cr);
  const n=dis.length,ai=dis.filter(x=>x.ai===x.r.outcome).length,cr=dis.filter(x=>x.cr===x.r.outcome).length,no=n-ai-cr;
  // V13-6: أقل من 10 خلافات = ما نعرضوش بلوك فارغ "(0/10)"
  if(n<10)return null;
  const P=(v:number)=><bdi dir="ltr">{n?Math.round(100*v/n):0}%</bdi>;
  const side=(x:{r:R},k:K)=>k==="home"?x.r.home:k==="away"?x.r.away:(L==="ar"?"تعادل":L==="fr"?"Nul":"Draw");
  return <section className="panel p-5">
    <h2 className="text-lg font-semibold text-white mb-1">{tx.t}</h2>
    <p className="text-xs text-mute leading-5 mb-4">{tx.d}</p>
    {n<10?<p className="text-sm text-mute">{tx.few} <bdi dir="ltr">({n}/10)</bdi></p>:<>
      <div className="flex h-3 rounded-full overflow-hidden gap-[3px]" aria-hidden="true">
        <i className="bg-[#C6F432]" style={{width:`${100*ai/n}%`}}/><i className="bg-[#4A4D45]" style={{width:`${100*no/n}%`}}/><i className="bg-[#FFB020]" style={{width:`${100*cr/n}%`}}/>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
        {([[tx.ai,ai,"text-[#C6F432]"],[tx.none,no,"text-mute"],[tx.cr,cr,"text-[#FFB020]"]] as const).map(([k,v,c])=><div key={k}>
          <b className={"block font-display text-2xl tabular-nums "+c}>{P(v)}</b><span className="text-[11px] text-mute">{k} · <bdi dir="ltr">{v}</bdi></span></div>)}
      </div>
      <p className="text-[11px] text-mute mt-2 text-center"><bdi dir="ltr">{n}</bdi> {tx.n}</p>
      <h3 className="text-sm text-white mt-4 mb-2">{tx.last}</h3>
      <ul className="flex flex-col gap-2">{dis.slice(-5).reverse().map(x=><li key={x.r.match_id} className="text-xs flex flex-wrap gap-x-2 items-baseline">
        <span className="text-white"><bdi>{x.r.home}</bdi> – <bdi>{x.r.away}</bdi></span>
        <span className="text-mute">{leagueLabel(x.r.league,L,names)}</span>
        <span className={x.ai===x.r.outcome?"text-[#C6F432]":"text-mute"}>{tx.aiw}: <bdi>{side(x,x.ai)}</bdi>{x.ai===x.r.outcome?" ✓":""}</span>
        <span className={x.cr===x.r.outcome?"text-[#FFB020]":"text-mute"}>{tx.crw}: <bdi>{side(x,x.cr)}</bdi>{x.cr===x.r.outcome?" ✓":""}</span>
      </li>)}</ul></>}
  </section>;
}
