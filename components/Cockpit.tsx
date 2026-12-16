// قمرة القيادة: إنت ضد الـ AI ضد تقدير السوق على نفس الماتشات اللي اخترت فيها، منحنى "صح زايدين على توقع السوق"، والسلسلة الحالية.
import {db} from "@/lib/db";
type Call={match_id:string;kickoff:string;pick:"home"|"draw"|"away";hit:boolean|null;settled:boolean};
type Pr={match_id:string;pick:string|null;outcome:string|null;mkt_home:number|null;mkt_draw:number|null;mkt_away:number|null};
const TX={
 ar:{t:"قمرة القيادة",you:"إنت",ai:"الـ AI",mk:"السوق يتوقع",edge:"الفرق على السوق",curve:"صح زايدين على اللي توقعو السوق",streak:"السلسلة",w:"صح متتالية",l:"غلط متتالية",
  none:"اختار في ماتشات عندها تقدير السوق (الدوريات الكبار) باش تبان مقارنتك بالسوق.",n:"اختيار فيه تقدير السوق",note:"السوق يتوقع = متوسط الاحتمال اللي يعطيه السوق لاختياراتك. إذا صحتك أكبر منو، إنت تقرا الماتشات خير من السوق."},
 fr:{t:"Cockpit",you:"Toi",ai:"IA",mk:"Le marché attendait",edge:"Écart vs marché",curve:"Bons choix de plus que prévu par le marché",streak:"Série",w:"bons d'affilée",l:"ratés d'affilée",
  none:"Fais des choix sur des matchs avec une estimation du marché (grands championnats) pour te comparer au marché.",n:"choix avec estimation du marché",note:"Le marché attendait = probabilité moyenne donnée par le marché à tes choix. Si ta réussite est plus haute, tu lis mieux les matchs que le marché."},
 en:{t:"Cockpit",you:"You",ai:"AI",mk:"Market expected",edge:"Edge vs market",curve:"Right picks above what the market expected",streak:"Streak",w:"right in a row",l:"wrong in a row",
  none:"Pick matches that have a market estimate (top leagues) to see yourself against the market.",n:"picks with a market estimate",note:"Market expected = the average probability the market gave your picks. Beat it and you read matches better than the market."}};
export default async function Cockpit({calls,lang}:{calls:Call[];lang:string}){
  const tx=TX[(lang as "ar")]||TX.ar;
  const done=calls.filter(c=>c.settled&&c.hit!==null).sort((a,b)=>a.kickoff.localeCompare(b.kickoff));
  let streak=0;for(let i=done.length-1;i>=0;i--){const h=!!done[i].hit;if(i===done.length-1)streak=h?1:-1;else if(h===streak>0)streak+=h?1:-1;else break}
  const ids=[...new Set(done.map(c=>c.match_id))].filter(x=>/^\d{3,12}$/.test(x)).slice(-300);
  const pr=ids.length?await db<Pr[]>(`predictions?match_id=in.(${ids.join(",")})&select=match_id,pick,outcome,mkt_home,mkt_draw,mkt_away`).catch(()=>null):null;
  const pm=new Map((pr||[]).map(p=>[p.match_id,p]));
  const priced=done.map(c=>{const p=pm.get(c.match_id);const q=p?(c.pick==="home"?p.mkt_home:c.pick==="away"?p.mkt_away:p.mkt_draw):null;return {c,p,q}}).filter(x=>x.q!=null&&x.q>0) as {c:Call;p:Pr;q:number}[];
  const n=priced.length;
  const you=n?priced.filter(x=>x.c.hit).length/n:0;
  const ai=n?priced.filter(x=>x.p.pick&&x.p.outcome&&x.p.pick===x.p.outcome).length/n:0;
  const exp=n?priced.reduce((s,x)=>s+x.q,0)/n:0;
  // صح فعلي ناقص الصح اللي توقعو السوق (بلا ربح ولا وحدات)
  let cum=0;const pts=priced.map(x=>(cum+=(x.c.hit?1:0)-x.q));
  const W=320,H=90,mx=Math.max(1,...pts.map(Math.abs));
  const path=pts.map((v,i)=>`${i?"L":"M"}${(pts.length<2?W:i/(pts.length-1)*W).toFixed(1)},${(H/2-v/mx*(H/2-6)).toFixed(1)}`).join(" ");
  const P=(v:number)=><bdi dir="ltr">{Math.round(v*100)}%</bdi>;
  return <section className="stage p-5 sm:p-6 rounded-[22px]" aria-label={tx.t}>
    <div className="flex items-center gap-2 mb-4"><h2 className="font-display text-xl text-white">{tx.t}</h2>
      {streak!==0&&<span className={"ms-auto text-xs font-bold rounded-full px-3 py-1 "+(streak>0?"bg-[#C6F432] text-[#0B0C09]":"bg-[#FF4D4D]/15 text-[#FF4D4D]")}>{tx.streak}: <bdi dir="ltr">{Math.abs(streak)}</bdi> {streak>0?tx.w:tx.l}</span>}</div>
    {n<3?<p className="text-sm text-mute leading-7">{tx.none}</p>:<>
      <div className="grid grid-cols-3 gap-3 items-end">
        <div><span className="text-xs text-mute">{tx.you}</span><b className="block font-display text-[34px] leading-none text-[#C6F432] tabular-nums">{P(you)}</b></div>
        <div><span className="text-xs text-mute">{tx.ai}</span><b className="block font-display text-[34px] leading-none text-white tabular-nums">{P(ai)}</b></div>
        <div><span className="text-xs text-mute">{tx.mk}</span><b className="block font-display text-[34px] leading-none text-[#FFB020] tabular-nums">{P(exp)}</b></div>
      </div>
      <p className="mt-3 text-sm"><span className="text-mute">{tx.edge}: </span><b className={you-exp>=0?"text-[#C6F432]":"text-[#FF4D4D]"}><bdi dir="ltr">{you-exp>=0?"+":"−"}{Math.abs(Math.round((you-exp)*100))}</bdi></b> <span className="text-xs text-mute">· <bdi dir="ltr">{n}</bdi> {tx.n}</span></p>
      <div className="mt-4"><div className="text-xs text-mute mb-1">{tx.curve}: <b className={cum>=0?"text-[#C6F432]":"text-[#FF4D4D]"}><bdi dir="ltr">{cum>=0?"+":""}{cum.toFixed(1)}</bdi></b></div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[90px]" style={{direction:"ltr"}} role="img" aria-label={tx.curve}><line x1="0" x2={W} y1={H/2} y2={H/2} stroke="#2A2C2F" strokeDasharray="4 4"/><path d={path} fill="none" stroke={cum>=0?"#C6F432":"#FF4D4D"} strokeWidth="2.5" strokeLinejoin="round"/></svg></div>
      <p className="text-[11px] text-mute leading-5 mt-2">{tx.note}</p></>}
  </section>;
}
