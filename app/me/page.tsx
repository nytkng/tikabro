export const dynamic="force-dynamic";
import {db} from "@/lib/db";
import {currentPlayer} from "@/lib/auth";
import {starsV2,divisionOf,badgesOf} from "@/lib/badges";
import {goldProgress,can} from "@/lib/plans";
import {planForPlayer} from "@/lib/myPlan";
import {monthPeerVals} from "@/lib/entitlement";
import {formOf,weakestOf} from "@/lib/brief";
import {valueBoard} from "@/lib/valueBoard";
import Brief,{type TopValue} from "@/components/Brief";
import GoldQuest from "@/components/GoldQuest";
import Seal from "@/components/ui/Seal";
import Calibration,{type Bin} from "@/components/charts/Calibration";
import {getLang} from "@/lib/lang";
import {t,locOf,dirOf} from "@/lib/i18n";
import Cockpit from "@/components/Cockpit";
import WelcomeSteps from "@/components/WelcomeSteps";

type S={n:number;hits:number;ai_hits:number;open:number;points:number;ai_points:number;days:number};
type C={match_id:string;league:string;kickoff:string;pick:"home"|"draw"|"away";hit:boolean|null;points:number|null;settled:boolean};
type PK={match_id:string;hit:boolean|null;void:boolean|null};
type CF={match_id:string;conf:number};

const MID=/^\d{3,12}$/;
const card="panel p-5 sm:p-6";
const post=(b:object)=>({method:"POST",body:JSON.stringify(b)});
const avg=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;

export async function generateMetadata(){return {title:t(await getLang(),"me.title")}}

export default async function Me(){
  const [me,lang]=await Promise.all([currentPlayer(),getLang()]);
  const T=(k:Parameters<typeof t>[1],v?:Record<string,string|number>)=>t(lang,k,v);

  // زائر بلا حساب: الترحيب الذهبي (3 خطوات) فوق، والدخول تحتو
  if(!me)return(<div className="flex flex-col gap-5" dir={dirOf(lang)}>
    <WelcomeSteps lang={lang}/>
    <section className={card}>
    <h1 className="font-display text-2xl text-white mb-3">{T("me.title")}</h1>
    <p className="text-mute leading-7 mb-4">{T("me.login")}</p>
    <a href="/login" className="btn h-11 rounded-xl bg-violet !text-bg font-semibold px-5 inline-flex items-center">{T("me.login_btn")}</a>
  </section></div>);

  const id=me.id;
  const [st,calls,confs,plan]=await Promise.all([
    db<S[]>("rpc/player_stats",post({p_player:id})),
    db<C[]>("rpc/profile_calls",post({p_player:id,p_limit:300})),
    db<CF[]>(`pick_conf?player_id=eq.${id}&select=match_id,conf&limit=500`),
    planForPlayer(id), // الباقة الفعلية: اشتراك حي ولا الذهبية بالمجهود (نفس الحساب تاع /api/me/record.csv)
  ]);
  const all=calls??[];
  const s=st?.[0]??{n:0,hits:0,ai_hits:0,open:0,points:0,ai_points:0,days:0};
  const settled=all.filter(c=>c.settled&&c.hit!==null);

  // Peer score (نفس فكرة peer_board): صبت ناقص نسبة الجمهور اللي صابو في نفس المباراة. يتحسب هنا من picks مباشرة.
  const mids=[...new Set(settled.map(c=>c.match_id))].filter(m=>MID.test(m));
  const crowdRows=mids.length?(await db<PK[]>(`picks?match_id=in.(${mids.join(",")})&select=match_id,hit,void&limit=10000`))??[]:[];
  const crowd=new Map<string,{sum:number;n:number}>();
  for(const r of crowdRows){
    if(r.void||r.hit===null)continue;
    const g=crowd.get(r.match_id)??{sum:0,n:0};
    g.sum+=r.hit?1:0;g.n++;crowd.set(r.match_id,g);
  }
  const peer=settled
    .filter(c=>(crowd.get(c.match_id)?.n??0)>=2)
    .sort((a,b)=>a.kickoff<b.kickoff?-1:1)
    .map(c=>{const g=crowd.get(c.match_id)!;return {c,v:((c.hit?1:0)-g.sum/g.n)*100}});
  const peerAll=avg(peer.map(p=>p.v));
  const peerLast=avg(peer.slice(-10).map(p=>p.v));

  // الثقة (Brier): كل ما يصغر أحسن. 0.25 = كيما واحد يقول 50% ديما.
  const confMap=new Map((confs??[]).map(x=>[String(x.match_id),Number(x.conf)]));
  const withConf=settled.filter(c=>confMap.has(c.match_id)).map(c=>({c,conf:confMap.get(c.match_id)!}));
  const brier=withConf.length?avg(withConf.map(({c,conf})=>Math.pow(conf/100-(c.hit?1:0),2))):null;
  const bins:Bin[]=Array.from({length:10},(_,i)=>{
    const g=withConf.filter(x=>Math.floor(x.conf/10)===i);
    return {said:avg(g.map(x=>x.conf/100))??0,happened:avg(g.map(x=>x.c.hit?1:0))??0,n:g.length};
  });

  const vals=peer.map(p=>p.v);
  const stars=starsV2(vals),rate=s.n?Math.round(s.hits/s.n*100):null;
  // الدرجة شهرية: نحسب فقط توقعات الشهر الحالي (توقيت الجزائر)
  const monthVals=monthPeerVals(peer.map(p=>({kickoff:p.c.kickoff,v:p.v})));
  const division=divisionOf(monthVals),gq=goldProgress(monthVals);
  // ملخص اليوم: الفورمة للجميع، الباقي للذهبية (مكسوبة بالقسم هذا الشهر ولا اشتراك حي)
  const gold=plan!=="silver",csvOk=can(plan,"csv");
  const sAll=settled.map(c=>({kickoff:c.kickoff,hit:!!c.hit,league:c.league}));
  const form=formOf(sAll),weak=weakestOf(sAll);
  let top:TopValue=null;
  if(gold){const day=(d:string)=>new Date(d).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"}),today=day(new Date().toISOString());
    const vb=await valueBoard().catch(()=>null);const u=vb?.ups.find(x=>day(x.r.kickoff)===today);
    if(u&&u.v){const k=u.v.k,r=u.r;
      top={home:r.home,away:r.away,pick:k==="home"?r.home:k==="away"?r.away:t(lang,"draw"),ai:u.v.m,mk:u.v.mk,href:"/value"}}}
  const upsetHits=peer.filter(p=>p.c.hit&&(crowd.get(p.c.match_id)!.sum/crowd.get(p.c.match_id)!.n)<0.3).length;
  const lmap=new Map<string,{n:number;hits:number}>();
  for(const c of settled){const g=lmap.get(c.league)??{n:0,hits:0};g.n++;if(c.hit)g.hits++;lmap.set(c.league,g);}
  const badges=badgesOf({n:s.n,brier,confN:withConf.length,upsetHits,overallRate:s.n?s.hits/s.n:0,
    leagues:[...lmap].map(([league,g])=>({league,...g}))});
  const col=me.hue??260;
  const sign=(v:number|null)=>v===null?"—":(v>0?"+":"")+v.toFixed(1);
  // بلاطات Bento (V7 #4): كل بلاطة لون واحد، رقم كبير، وسطر واحد يشرح. المستوى = كل 10 توقعات محسومة؛ السلسلة = صح متتابعين من آخر واحد.
  const lvl=Math.floor(s.n/10)+1,lvlP=(s.n%10)*10;
  const streak=(()=>{let k=0;for(const c of [...settled].sort((a,b)=>a.kickoff<b.kickoff?1:-1)){if(c.hit)k++;else break}return k})();
  const L3=(ar:string,fr:string,en:string)=>lang==="fr"?fr:lang==="en"?en:ar;
  const tiles:{k:string;v:string|number;sub:string;bg:string;bar?:number}[]=[
    {k:L3("المستوى","Niveau","Level"),v:lvl,sub:L3(`${10-s.n%10} توقعات للمستوى ${lvl+1}`,`${10-s.n%10} pronos pour le niveau ${lvl+1}`,`${10-s.n%10} picks to level ${lvl+1}`),bg:"#C6F432",bar:lvlP},
    {k:T("u.rate"),v:rate===null?"—":rate+"%",sub:L3(`على ${s.n} محسومة`,`sur ${s.n} réglés`,`on ${s.n} settled`),bg:"#B9F0FF"},
    {k:L3("السلسلة","Série","Streak"),v:streak,sub:streak?L3("صح متتابعين، حافظ عليها!","d'affilée, garde-la !","in a row, keep it going!"):L3("ابدا سلسلة اليوم","Lance une série aujourd'hui","Start a streak today"),bg:"#FFB3A3"},
    {k:T("u.points"),v:s.points,sub:L3("نقاط هذا الموسم","points cette saison","season points"),bg:"#FFB020"},
    {k:T("me.peer_avg"),v:sign(peerAll),sub:L3("مقارنة بالجمهور","face au public","vs the crowd"),bg:"#D9C8FF"},
  ];
  const lab=(c:C)=>c.pick==="home"?T("u.home_win"):c.pick==="away"?T("u.away_win"):T("ai.out.draw");
  const recent=[...all].sort((a,b)=>a.kickoff<b.kickoff?1:-1).slice(0,25);
  const P=peer.slice(-40),M=Math.max(20,...P.map(p=>Math.abs(p.v))),W=320,H=120,mid=H/2,bw=W/Math.max(P.length,1);

  return(<div className="flex flex-col gap-5" dir={dirOf(lang)}>
    <section className="stage relative overflow-hidden rounded-[22px] p-5 sm:p-7">
      <div className="relative flex items-center gap-4">
        <div aria-hidden className="relative shrink-0 rounded-full p-[3px]" style={{background:`conic-gradient(hsl(${col} 70% 62%),hsl(${(col+60)%360} 70% 60%),hsl(${col} 70% 62%))`}}>
          <div className="size-[64px] rounded-full bg-[#0A0D17] p-1"><div className="size-full rounded-full grid place-items-center font-display text-3xl text-[#0B0D14]" style={{background:`radial-gradient(circle at 35% 30%,hsl(${col} 80% 75%),hsl(${col} 60% 55%))`}}>{[...me.nick][0]?.toUpperCase()}</div></div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-mute">{T("me.title")}</p>
          <h1 className="font-display text-[26px] sm:text-3xl leading-tight text-white break-words"><bdi>{me.nick}</bdi></h1>
          <a href={`/u/${encodeURIComponent(me.nick)}`} className="text-xs text-mute underline">{T("me.public")}</a>
          <a href={`/api/card/vs/${encodeURIComponent(me.nick)}`} target="_blank" rel="noopener" className="chip mt-2 inline-flex">⚔️ {T("vs.card")} ↗</a>
          <a href="/me/tickets" className="chip mt-2 ms-2 inline-flex">🎟 {lang==="fr"?"Mes tickets":lang==="en"?"Ticket wallet":"محفظة التذاكر"}</a>
        </div>
      </div>
      <div className="relative mt-5 flex items-center gap-2 flex-wrap" role="img" aria-label={T("u.stars_aria",{n:stars})}>
        {[0,1,2,3,4].map(i=><Seal key={i} size={32} className={i<stars?"seal":"!text-[#3A4160] !shadow-[inset_0_0_0_2px_#2A3048] !bg-none"}>★</Seal>)}
        <span className="text-xs rounded-full bg-white/5 px-3 py-1.5 text-[#C9CCE0] ms-1">{stars===0?T("u.new"):T("u.stars",{n:stars})}</span>
      </div>
    </section>

    {/* لاعب جديد (أقل من 3 توقعات): الترحيب الذهبي باسمو */}
    {s.n+s.open<3&&<WelcomeSteps lang={lang} nick={me.nick}/>}
    <Brief lang={lang} form={form} weak={weak} top={top} gold={gold}/>
    <Cockpit calls={all} lang={lang}/>

    <section className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">{tiles.map((x,i)=>
      <div key={x.k} className={"bento rounded-[22px] p-4 text-[#0B0C09] flex flex-col"+(i===0?" col-span-2 sm:col-span-1":"")} style={{background:`linear-gradient(160deg,${x.bg},color-mix(in srgb,${x.bg} 78%,#0B0C09))`}}>
        <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">{x.k}</div>
        <b className="block font-display text-4xl leading-none mt-2 tabular-nums"><bdi dir="ltr">{x.v}</bdi></b>
        <div className="text-[11px] mt-2 opacity-75 leading-4">{x.sub}</div>
        {x.bar!==undefined&&<div className="mt-3 h-2 rounded-full bg-[#0B0C09]/15 overflow-hidden"><i className="block h-full rounded-full bg-[#0B0C09]" style={{width:`${x.bar}%`}}/></div>}
      </div>)}
    </section>

    <section className={card}>
      <h2 className="font-display text-xl text-white mb-3 flex items-center gap-2"><i aria-hidden className="w-1.5 h-5 rounded-full bg-violet"/>{T("me.calib_h")}</h2>
      {withConf.length?<>
        <Calibration bins={bins} lang={lang}/>
        <p className="text-sm text-[#C9CCE0] mt-4">{T("me.brier")}: <b dir="ltr" className="tabular-nums text-white">{brier===null?"—":brier.toFixed(3)}</b></p>
        <p className="text-xs text-mute leading-6 mt-1">{T("me.brier_note")}</p>
      </>:<p className="text-mute text-sm leading-6">{T("me.calib_none")}</p>}
    </section>

    <section id="gold" className={card+" scroll-mt-20"}>
      <h2 className="font-display text-xl text-white mb-3">{T("me.div_h")}</h2>
      <p className="text-white font-display text-2xl">{division?T(("div."+division) as Parameters<typeof t>[1]):T("me.div_none")}</p>
      <p className="text-xs text-mute leading-6 mt-1">{T("me.div_note")}</p>
      <GoldQuest lang={lang} gq={gq}/>
      {/* أول ميزة ذهبية: سجلك الشخصي CSV. فضية = سطر هادي يشرح كيفاش تتربح، بلا زر شراء وبلا ضغط */}
      <div className="mt-4 rounded-2xl border border-line bg-white/[0.03] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-white text-[15px] font-semibold">{L3("سجلك الشخصي CSV","Ton bilan en CSV","Your record as CSV")}</p>
          <p className="text-xs text-mute leading-5 mt-0.5">{csvOk
            ?<>{L3("كل توقعاتك: وقتاش ختمتها، النتيجة، النقاط. يتحل في Excel ولا Sheets.","Tous tes pronos : heure, résultat, points. S'ouvre dans Excel ou Sheets.","Every pick: when you locked it, result, points. Opens in Excel or Sheets.")}{" "}
              {/* فكرة 022: الملف مثبوت؛ اللي يشك يحطو في /verify/record */}
              <a href="/verify/record" className="underline text-[#FFC857]">{L3("أي واحد يقدر يتحقق بلي ما تبدّلش","Chacun peut vérifier qu'il n'a pas été modifié","Anyone can check it was not changed")}</a></>
            :L3("ميزة ذهبية. تتربح مجانا: ادخل القسم الذهبي هذا الشهر (المشوار فوق).","Fonction Or. Gratuite si tu atteins la division Or ce mois-ci (voir ci-dessus).","Gold feature. Earn it free by reaching the Gold division this month (see above).")}</p>
        </div>
        {csvOk
          ?<a href="/api/me/record.csv" download className="btn h-10 rounded-xl bg-[#FFB020] !text-[#0B0C09] font-semibold px-4 inline-flex items-center shrink-0">⬇ {L3("حمّل","Télécharger","Download")}</a>
          :<span className="chip shrink-0" aria-label={L3("مقفول","Verrouillé","Locked")}>🔒 {L3("ذهبية","Or","Gold")}</span>}
      </div>
      <div className="flex flex-wrap gap-2 mt-4">{badges.length?badges.map(b=><span key={b} className="ai-chip hit">{T(("badge."+b) as Parameters<typeof t>[1])}</span>):<span className="text-mute text-sm">{T("me.badges_none")}</span>}</div>
      <p className="text-xs text-mute leading-6 mt-3">{T("me.badges_note")}</p>
    </section>

    <section className={card}>
      <h2 className="font-display text-xl text-white mb-1 flex items-center gap-2"><i aria-hidden className="w-1.5 h-5 rounded-full bg-teal"/>{T("me.peer_h")}</h2>
      <p className="text-xs text-mute leading-6 mb-3">{T("me.peer_note")}</p>
      {P.length?<svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-[120px]" preserveAspectRatio="none" role="img" aria-label={T("me.peer_h")}>
        <line x1="0" x2={W} y1={mid} y2={mid} stroke="#1E2436"/>
        {P.map((p,i)=>{const h=Math.abs(p.v)/M*(H/2-4),pos=p.v>=0;return <rect key={p.c.match_id+p.c.kickoff} x={i*bw+1} y={pos?mid-h:mid} width={Math.max(bw-2,1)} height={Math.max(h,0.5)} rx="1" fill={pos?"#5EC8B8":"#FF4D4D"}><title>{sign(p.v)}</title></rect>})}
      </svg>:<p className="text-mute text-sm">{T("me.peer_none")}</p>}
      {peerLast!==null&&<p className="text-sm text-[#C9CCE0] mt-3">{T("me.peer_avg")}: <b dir="ltr" className="tabular-nums text-white">{sign(peerLast)}</b></p>}
    </section>

    <section className={card}>
      <h2 className="font-display text-xl text-white mb-3 flex items-center gap-2"><i aria-hidden className="w-1.5 h-5 rounded-full bg-amber"/>{T("me.picks_h")}</h2>
      {recent.length?<ol className="relative ps-5 before:content-[''] before:absolute before:top-2 before:bottom-2 before:start-[5px] before:w-px before:bg-line">{recent.map(c=>{
        const dot=!c.settled?"bg-[#3A4160]":c.hit?"bg-teal":"bg-pink";
        const conf=confMap.get(c.match_id);
        return <li key={c.match_id+c.kickoff} className="relative flex items-center justify-between gap-3 py-2.5">
          <i aria-hidden className={"absolute -start-5 top-1/2 -translate-y-1/2 size-[11px] rounded-full "+dot}/>
          <div className="min-w-0">
            <div className="text-white text-[14px] truncate">{MID.test(c.match_id)?<a href={`/match/${c.match_id}`} className="hover:text-violet">{lab(c)}</a>:lab(c)}</div>
            <div className="text-xs text-mute mt-0.5 truncate"><bdi>{c.league}</bdi> · {new Date(c.kickoff).toLocaleDateString(locOf(lang),{day:"numeric",month:"short",timeZone:"Africa/Algiers"})}{conf!==undefined&&<> · {T("me.conf_n",{c:conf})}</>}</div>
          </div>
          <span className={"ai-chip shrink-0 "+(!c.settled?"":c.hit?"hit":"miss !no-underline !text-pink !border-pink/40")}>{!c.settled?T("u.open"):c.hit?`${T("hit")}${c.points?` +${c.points}`:""}`:T("miss")}</span>
        </li>})}</ol>
      :<p className="text-mute text-sm">{T("u.none")}</p>}
    </section>
  </div>);
}
