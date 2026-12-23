// سجل الـ AI العلني: كل توقع مختوم ومحسوم، بلا انتقاء. التجميع الثقيل في SQL (008)، وإذا غاب نحسبو هنا.
export const dynamic="force-dynamic";
import {db,dbAll} from "@/lib/db";
import {memo} from "@/lib/memo";
import {type Bin} from "@/components/charts/Calibration";
import Crest from "@/components/Crest";
import {leagueLabel} from "@/lib/leagueName";
import {dbCount} from "@/lib/db";
import {pct as pctOf,outOf10,randomBrier,marketCompare,topPick,topProb,isStrong,sportOf,statusOf,shortHash,norm,type ArenaRow,type Side} from "@/lib/ledger";
import LedgerRing from "@/components/ai/LedgerRing";
import Reliability from "@/components/ai/Reliability";
import LedgerFeed,{type FeedRow,type FeedTx} from "@/components/ai/LedgerFeed";
import {LeagueBubbles} from "@/components/viz/Viz";
import {getLang} from "@/lib/lang";
import {t,type Lang} from "@/lib/i18n";
import MarketsRecord from "@/components/MarketsRecord";
import ArenaRecord from "@/components/ArenaRecord";
import ErrorLedger from "@/components/ErrorLedger";
import AiVsCrowd from "@/components/AiVsCrowd";
import DayHeat,{type Day} from "@/components/charts/DayHeat";
import {basicMeta,SITE_URL} from "@/lib/seo";
import {badgeSnippet} from "@/lib/badge";
export async function generateMetadata(){return basicMeta("/ai",t(await getLang(),"ai.title"))}
type S={grp:string;k:string;n:number;hits:number;brier:number|null;logloss:number|null;crowd_cnt:number;crowd_brier:number|null;model_brier_c:number|null};
type W={match_id:string;league:string|null;home:string;away:string;pick:string;outcome:string;prob:number;home_logo:string|null;away_logo:string|null;score_h:number|null;score_a:number|null};
type R={match_id:string;league:string|null;model_version:string|null;home:string;away:string;outcome:string|null;hit:boolean|null;p_home:number;p_draw:number|null;p_away:number;crowd_home:number|null;crowd_draw:number|null;crowd_away:number|null;crowd_n:number|null};
const VER=(l:Lang):Record<string,string>=>({"v1-dc":t(l,"ai.v1"),"v0-rec-sql":t(l,"ai.v0"),"v2-elo-crowd":t(l,"ai.v2"),"v3":t(l,"ai.v3"),"v3-cal":t(l,"ai.v3cal"),"v3-mkt":t(l,"ai.v3mkt"),"v3-cal-mkt":t(l,"ai.v3calmkt"),"v2-learning.1":t(l,"ai.v2old")});
const OUT=(l:Lang,k:string)=>k==="home"?t(l,"ai.out.home"):k==="draw"?t(l,"ai.out.draw"):k==="away"?t(l,"ai.out.away"):k;
const pct=(a:number,b:number)=>b?Math.round(100*a/b):0;
const f3=(x:number|null|undefined)=>x==null?"—":x.toFixed(3);
const sc=(x:number|null)=>x==null?null:x>1?x/100:x;

function local(rows:R[]){
  const ok=rows.filter(r=>r.outcome);
  const agg=new Map<string,S>();const bins:Bin[]=Array.from({length:10},()=>({said:0,happened:0,n:0}));const worst:W[]=[];
  for(const r of ok){
    const p={home:sc(r.p_home)!,draw:sc(r.p_draw)??0,away:sc(r.p_away)!};const o=r.outcome as keyof typeof p;
    const bm=(["home","draw","away"] as const).reduce((a,k)=>a+(p[k]-(k===o?1:0))**2,0);
    const ll=-Math.log(Math.max(1e-6,p[o]));
    const hasC=(r.crowd_n||0)>0&&r.crowd_home!=null;
    const c={home:r.crowd_home??0,draw:r.crowd_draw??0,away:r.crowd_away??0};
    const bc=hasC?(["home","draw","away"] as const).reduce((a,k)=>a+(c[k]-(k===o?1:0))**2,0):null;
    const pk=(["home","draw","away"] as const).reduce((a,k)=>p[k]>p[a]?k:a,"home" as "home"|"draw"|"away");
    for(const [g,k] of [["version",r.model_version||"?"],["league",r.league||"?"]]){
      const key=g+"|"+k;let s=agg.get(key);if(!s){s={grp:g,k,n:0,hits:0,brier:0,logloss:0,crowd_cnt:0,crowd_brier:0,model_brier_c:0};agg.set(key,s)}
      s.n++;if(pk===o)s.hits++;s.brier!+=bm;s.logloss!+=ll;if(bc!=null){s.crowd_cnt++;s.crowd_brier!+=bc;s.model_brier_c!+=bm}}
    for(const k of ["home","draw","away"] as const){if(r.p_draw==null&&k==="draw")continue;const i=Math.min(9,Math.floor(p[k]*10));bins[i].said+=p[k];bins[i].happened+=k===o?1:0;bins[i].n++}
    if(pk!==o)worst.push({match_id:r.match_id,league:r.league,home:r.home,away:r.away,pick:pk,outcome:o,prob:p[pk],home_logo:null,away_logo:null,score_h:null,score_a:null});
  }
  const summary=[...agg.values()].map(s=>({...s,brier:s.brier!/s.n,logloss:s.logloss!/s.n,crowd_brier:s.crowd_cnt?s.crowd_brier!/s.crowd_cnt:null,model_brier_c:s.crowd_cnt?s.model_brier_c!/s.crowd_cnt:null})).sort((a,b)=>b.n-a.n);
  return {summary,bins:bins.map(b=>({said:b.n?b.said/b.n:0,happened:b.n?b.happened/b.n:0,n:b.n})),worst:worst.sort((a,b)=>b.prob-a.prob).slice(0,8)};
}

// نصوص السجل المختوم (V13-6). قواعد forecast-canon §4: من 10 قبل النسبة، n مع كل رقم، بلا كلمات يقين، بلا ROI ولا "Edge".
type TXT={chipChain:string;chipHit:string;chipSealed:string;intro:string;right:string;wrong:string;pending:string;rightSub:string;wrongSub:string;pendingSub:string;
  ringAria:string;ten:string;onN:string;brierT:string;lower:string;aiAll:string;random:string;market:string;mktSame:string;brierNote:string;mktWait:string;
  win:string;draw:string;moreT:string;moreNote:string;rel:Parameters<typeof Reliability>[0]["tx"];feed:FeedTx};
const SPORTS={
  ar:{soccer:"كرة القدم",basketball:"كرة السلة",hockey:"الهوكي",football:"كرة القدم الأمريكية",baseball:"البيسبول",volleyball:"الكرة الطائرة",rugby:"الرغبي",handball:"كرة اليد",tennis:"التنس",cricket:"الكريكت"},
  fr:{soccer:"Football",basketball:"Basket",hockey:"Hockey",football:"Football US",baseball:"Baseball",volleyball:"Volley",rugby:"Rugby",handball:"Handball",tennis:"Tennis",cricket:"Cricket"},
  en:{soccer:"Football",basketball:"Basketball",hockey:"Hockey",football:"American football",baseball:"Baseball",volleyball:"Volleyball",rugby:"Rugby",handball:"Handball",tennis:"Tennis",cricket:"Cricket"}};
const TX:Record<"ar"|"fr"|"en",TXT>={
 ar:{chipChain:"سلسلة هاش SHA-256 + OpenTimestamps",chipHit:"صح",chipSealed:"توقع مختوم",
  intro:"كل توقع يتختم قبل ما يبدا الماتش ويدخل في سلسلة هاش SHA-256، والجذر تاع كل نهار يتسجّل في OpenTimestamps. بعد الماتش نكتبو صح ولا غلط، وما نخبيو حتى غلطة.",
  right:"صح",wrong:"غلط",pending:"يستنى",rightSub:"توقعات صابت",wrongSub:"توقعات غلطت",pendingSub:"مختومة، تستنى النتيجة",
  ringAria:"نسبة الصح {p}% على {n} ماتش",ten:"من 10 توقعات، يصيب فـ {a} تقريبا ويغلط فـ {b}.",onN:"على {n} ماتش محسوم",
  brierT:"دقة الاحتمالات (Brier)",lower:"كل ما يصغر خير",aiAll:"الـ AI",random:"تخمين عشوائي (نفس الماتشات)",market:"تقدير السوق (للمقارنة برك)",mktSame:"على {n} ماتش، الـ AI فيهم {a}",
  brierNote:"Brier يقيس قداش كانت الاحتمالات قريبة من الواقع. التخمين العشوائي يعطي نفس الفرصة لكل نتيجة.",mktWait:"تقدير السوق مازال يتجمّع.",
  win:"فوز {t}",draw:"تعادل",moreT:"أرقام أكثر للمختصين",moreNote:"حسب الدوري، نسخ النموذج، RPS، الأغلاط الكبار، الـ AI ضد الجمهور.",
  rel:{title:"كي يقول 70%، يصرا 7 من 10؟",note:"كل نقطة مجموعة توقعات. كي تكون النقطة قريبة من الخط المتقطع، معناها الاحتمالات صادقة. النقطة الكبيرة فيها ماتشات أكثر.",said:"قال الـ AI",happened:"صرا فعلا",table:"شوف كجدول",range:"الخانة",n:"احتمالات",gap:"البعد المتوسط على الخط (نقاط):",small:"النقاط الفارغة فيها أقل من 20 وتتقلب بزاف.",aria:"مخطط الموثوقية: واش قال الـ AI مقابل واش صرا"},
  feed:{title:"خيط التوقعات المختومة",note:"آخر التوقعات، كل وحدة مختومة قبل البداية. ابحث بفريق، دوري ولا رقم الماتش.",all:"الكل",strong:"مرشحين أقوياء",right:"صح",wrong:"غلط",pending:"مختوم",search:"ابحث: فريق، دوري، رقم الماتش",shown:"{n} من {m}",empty:"حتى توقع ما يطابق.",more:"ورّيني أكثر",said:"الـ AI قال:",sealed:"تختم",verify:"تحقق من الختم",sports:SPORTS.ar}},
 fr:{chipChain:"Chaîne SHA-256 + OpenTimestamps",chipHit:"Justes",chipSealed:"pronos scellés",
  intro:"Chaque prono est scellé avant le coup d'envoi dans une chaîne de hachage SHA-256, et la racine du jour est ancrée dans OpenTimestamps. Après le match on note juste ou faux, sans rien cacher.",
  right:"Juste",wrong:"Faux",pending:"En attente",rightSub:"pronos justes",wrongSub:"pronos ratés",pendingSub:"scellés, résultat à venir",
  ringAria:"{p} % de justes sur {n} matchs",ten:"Sur 10 pronos, environ {a} justes et {b} faux.",onN:"sur {n} matchs réglés",
  brierT:"Précision des probabilités (Brier)",lower:"plus bas = mieux",aiAll:"L'IA",random:"Hasard (mêmes matchs)",market:"Estimation du marché (comparaison)",mktSame:"sur {n} matchs, l'IA y fait {a}",
  brierNote:"Le Brier mesure l'écart entre les probabilités et la réalité. Le hasard donne la même chance à chaque issue.",mktWait:"Estimation du marché en cours de collecte.",
  win:"Victoire {t}",draw:"Nul",moreT:"Plus de chiffres pour les experts",moreNote:"Par ligue, versions du modèle, RPS, grosses erreurs, IA contre le public.",
  rel:{title:"Quand elle dit 70 %, ça arrive 7 fois sur 10 ?",note:"Chaque point est un groupe de pronos. Près de la diagonale = probabilités honnêtes. Plus le point est gros, plus il y a de matchs.",said:"Annoncé",happened:"Réel",table:"Voir en tableau",range:"Tranche",n:"probabilités",gap:"Écart moyen à la diagonale (points) :",small:"Points vides : moins de 20, très variables.",aria:"Diagramme de fiabilité : annoncé contre réel"},
  feed:{title:"Fil des pronos scellés",note:"Les derniers pronos, tous scellés avant le coup d'envoi. Cherchez une équipe, une ligue ou un numéro de match.",all:"Tous",strong:"Grands favoris",right:"Juste",wrong:"Faux",pending:"Scellé",search:"Chercher : équipe, ligue, n° de match",shown:"{n} sur {m}",empty:"Aucun prono ne correspond.",more:"Voir plus",said:"L'IA a dit :",sealed:"Scellé",verify:"Vérifier le sceau",sports:SPORTS.fr}},
 en:{chipChain:"SHA-256 hash chain + OpenTimestamps",chipHit:"Right",chipSealed:"sealed forecasts",
  intro:"Every forecast is sealed before kick-off into a SHA-256 hash chain, and each day's root is anchored in OpenTimestamps. After the match we mark it right or wrong, and we hide no misses.",
  right:"Right",wrong:"Wrong",pending:"Pending",rightSub:"forecasts right",wrongSub:"forecasts wrong",pendingSub:"sealed, awaiting result",
  ringAria:"{p}% right over {n} matches",ten:"Out of 10 forecasts, about {a} are right and {b} are wrong.",onN:"over {n} settled matches",
  brierT:"Probability accuracy (Brier)",lower:"lower is better",aiAll:"The AI",random:"Random guess (same matches)",market:"Market estimate (comparison only)",mktSame:"on {n} matches, the AI there: {a}",
  brierNote:"Brier measures how far the probabilities were from what happened. A random guess gives every outcome the same chance.",mktWait:"Market estimate still being collected.",
  win:"{t} win",draw:"Draw",moreT:"More numbers for experts",moreNote:"By league, model versions, RPS, biggest misses, AI vs the crowd.",
  rel:{title:"When it says 70%, does it happen 7 in 10?",note:"Each dot is a group of forecasts. Close to the dashed line = honest probabilities. Bigger dot = more matches.",said:"AI said",happened:"Happened",table:"View as table",range:"Bin",n:"probabilities",gap:"Average distance from the line (points):",small:"Hollow dots have fewer than 20 and move a lot.",aria:"Reliability diagram: what the AI said vs what happened"},
  feed:{title:"Sealed forecast feed",note:"The latest forecasts, each sealed before kick-off. Search a team, a league or a match id.",all:"All",strong:"Strong favourites",right:"Right",wrong:"Wrong",pending:"Sealed",search:"Search: team, league, match id",shown:"{n} of {m}",empty:"No forecast matches.",more:"Show more",said:"The AI said:",sealed:"Sealed",verify:"Verify the seal",sports:SPORTS.en}},
};

// حد العرض (خطأ 1102): الصفحة تتحضّر في Cloudflare بـ 10ms معالج في الخطة المجانية، وكل سطر يتكتب مرتين (HTML + بيانات React).
// جدول الدوريات كان ~180 سطر (80 KB): نعرضو الأكبر برك، والكل في ‎/ai?all=1‎.
const TOP_LEAGUES=15;
export default async function AI({searchParams}:{searchParams:Promise<{all?:string}>}){
  const lang=await getLang();const showAll=(await searchParams).all==="1";
  // الأرقام هاذو ما يتبدلوش غير كي تتحسم ماتشات: ذاكرة 5 دقايق في نفس الـ isolate، باش ما نعاودوش نجيبوها ونفكّوها في كل طلب.
  // null (فشل) ما يتخزنش: نرميوه باش memo ينساه، ونرجعو null للمسار الاحتياطي.
  const keep=<T,>(k:string,f:()=>Promise<T|null>)=>memo(k,5*60e3,()=>f().then(v=>v??Promise.reject(new Error(k)))).catch(()=>null);
  const [s0,c0,w0]=await Promise.all([keep("ai-sum",()=>db<S[]>("rpc/ai_summary")),keep("ai-cal",()=>db<Bin[]>("rpc/ai_calibration",{method:"POST",body:"{}"})),keep("ai-worst",()=>db<W[]>("rpc/ai_worst?p_limit=8"))]);
  let summary=s0,bins=c0,worst=w0;
  if(!summary||!bins||!worst){
    const rows=(await db<R[]>("predictions?settled_at=not.is.null&void=eq.false&outcome=not.is.null&select=match_id,league,model_version,home,away,outcome,hit,p_home,p_draw,p_away,crowd_home,crowd_draw,crowd_away,crowd_n&order=settled_at.desc&limit=5000"))||[];
    const l=local(rows);summary=summary||l.summary;bins=bins||l.bins;worst=worst||l.worst;
  }
  // الخريطة اليومية + RPS + الاختيار الآمن: تتحسب في Postgres (sql/047 ai_rr) بلاصة 8,000 سطر في الـ Worker (كانت تسبب Error 1102).
  // المسار القديم يبقى احتياط برك إذا الدالة مازالت ما تطبقتش.
  type RR={days:Day[];rps:number|null;rn:number;sg:{all:{n:number;s:number;d:number};low:{n:number;s:number;d:number}}};
  let agg2=await keep("ai-rr2",()=>db<RR>("rpc/ai_rr",{method:"POST",body:"{}"}));
  if(!agg2){
  const since=new Date(Date.now()-92*864e5).toISOString();
    const rr=(await memo(`ai-rr`,30*60e3,()=>dbAll<{settled_at:string;hit:boolean|null;outcome:string;p_home:number;p_draw:number|null;p_away:number}>(`predictions?settled_at=gte.${encodeURIComponent(since)}&void=eq.false&outcome=not.is.null&select=settled_at,hit,outcome,p_home,p_draw,p_away&order=match_id.asc`,8000)))||[];
    const dm=new Map<string,Day>();let rs=0,rn=0;
    for(const r of rr){const k=r.settled_at.slice(0,10);const x=dm.get(k)||{d:k,n:0,h:0};x.n++;if(r.hit)x.h++;dm.set(k,x);
      if(r.p_draw!=null){const ph=sc(r.p_home)!,pd=sc(r.p_draw)!;const oh=r.outcome==="home"?1:0,od=r.outcome==="draw"?1:0;rs+=((ph-oh)**2+(ph+pd-oh-od)**2)/2;rn++}}
    const rps=rn?rs/rn:null;
    // الاختيار الآمن (فرصة مزدوجة) مقابل الاختيار المباشر، على نفس الماتشات (3 نتائج ممكنة)، آخر 92 يوم
    const sg={all:{n:0,s:0,d:0},low:{n:0,s:0,d:0}};
    for(const r of rr){if(r.p_draw==null)continue;const ph=sc(r.p_home)!,pd=sc(r.p_draw)!,pa=sc(r.p_away)!;
      const straight=ph>=pd&&ph>=pa?"home":pa>=pd?"away":"draw";const dcHome=ph+pd>=pa+pd;
      const sHit=r.outcome===straight,dHit=r.outcome==="draw"||r.outcome===(dcHome?"home":"away");
      for(const g of [sg.all,...(Math.max(ph,pd,pa)<0.55?[sg.low]:[])]){g.n++;if(sHit)g.s++;if(dHit)g.d++}}
    agg2={days:[...dm.values()],rps,rn,sg};
  }
  const dm=new Map<string,Day>(agg2.days.map(x=>[x.d,x]));const rps=agg2.rps,rn=agg2.rn;const sg=agg2.sg;
  const vers=summary.filter(s=>s.grp==="version"),lgs=summary.filter(s=>s.grp==="league");
  const lgTop=showAll?lgs:[...lgs].sort((a,b)=>b.n-a.n).slice(0,TOP_LEAGUES),lgMore=lgs.length-lgTop.length;
  const n=vers.reduce((a,s)=>a+s.n,0),hits=vers.reduce((a,s)=>a+s.hits,0);
  const wavg=(f:(s:S)=>number|null,w:(s:S)=>number)=>{let a=0,b=0;for(const s of vers){const v=f(s);if(v!=null){a+=v*w(s);b+=w(s)}}return b?a/b:null};
  const brier=wavg(s=>s.brier,s=>s.n);

  // ===== V13-6: السجل المختوم. كل رقم من مصدر موجود: predictions، matches، ledger_entries، leagues، tsdb_leagues، ai_arena. بلا SQL جديد.
  const L3=(lang==="fr"||lang==="en"?lang:"ar") as "ar"|"fr"|"en";const X=TX[L3];
  const SET="settled_at=not.is.null&void=eq.false&outcome=not.is.null";
  type P={match_id:string;league:string|null;kickoff:string;home:string;away:string;p_home:number;p_draw:number|null;p_away:number;outcome:string|null;hit:boolean|null;created_at:string|null};
  type M={eid:string;sport:string|null;league_name:string|null;score_h:number|null;score_a:number|null};
  const tsIds=[...new Set(lgs.map(s=>s.k).filter(k=>/^ts-\d+$/.test(k)).map(k=>k.slice(3)))].slice(0,300);
  const [counts,arena,lgNames,feed]=await Promise.all([
    // [مختومين في السلسلة، يستناو النتيجة، محسومين، محسومين بنتيجتين (بلا تعادل)]
    memo("ai-counts",5*60e3,()=>Promise.all([dbCount("ledger_entries?select=seq"),dbCount("predictions?void=eq.false&outcome=is.null&select=match_id"),dbCount(`predictions?${SET}&select=match_id`),dbCount(`predictions?${SET}&p_draw=is.null&select=match_id`)])).catch(()=>[null,null,null,null] as (number|null)[]),
    memo("arena",10*60e3,()=>db<ArenaRow[]>("rpc/ai_arena").catch(()=>null)),
    // أسماء الدوريات من قاعدة البيانات (ESPN leagues + TheSportsDB) باش ما يخرجش "Ts 5109" ولا "nor.1"
    memo("ai-lgnames",60*60e3,async()=>{const out:Record<string,string>={};
      const [es,tr]=await Promise.all([db<{slug:string|null;name:string|null}[]>("leagues?select=slug,name&limit=2000"),
        tsIds.length?db<{id:string;name:string|null}[]>(`tsdb_leagues?id=in.(${tsIds.join(",")})&select=id,name`):Promise.resolve(null)]);
      for(const r of es||[])if(r.slug&&r.name)out[r.slug]=r.name;
      for(const r of tr||[])if(r.name)out["ts-"+r.id]=r.name;
      return out}).catch(()=>({} as Record<string,string>)),
    // آخر 80 توقع مختوم (حتى اللي يبداو في 24 ساعة الجاية)، مع النتيجة والهاش
    memo("ai-feed",2*60e3,async()=>{
      const until=new Date(Date.now()+24*3600e3).toISOString();
      const ps=await db<P[]>(`predictions?void=eq.false&kickoff=lte.${encodeURIComponent(until)}&select=match_id,league,kickoff,home,away,p_home,p_draw,p_away,outcome,hit,created_at&order=kickoff.desc,match_id.desc&limit=80`);
      if(!ps?.length)return null;
      const inl=`in.(${ps.map(p=>`"${encodeURIComponent(String(p.match_id))}"`).join(",")})`;
      const [ms,ls]=await Promise.all([db<M[]>(`matches?eid=${inl}&select=eid,sport,league_name,score_h,score_a`),db<{match_id:string;entry_hash:string}[]>(`ledger_entries?match_id=${inl}&select=match_id,entry_hash`)]);
      return {ps,ms:ms||[],ls:ls||[]};
    }).catch(()=>null),
  ]);
  const [sealedN,pendingN,settledN,twoWayN]=counts;
  const rb=settledN!=null&&twoWayN!=null?randomBrier(settledN-twoWayN,twoWayN):2/3;
  const mk=marketCompare(arena);
  const LG=(k:string|null|undefined)=>leagueLabel(k,L3,lgNames);
  const fmt=(iso:string|null)=>iso?new Date(iso).toLocaleString(L3==="ar"?"ar-DZ":L3==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"}):"—";
  const MM=new Map((feed?.ms||[]).map(m=>[String(m.eid),m])),HM=new Map((feed?.ls||[]).map(l=>[String(l.match_id),l.entry_hash]));
  const feedRows:FeedRow[]=(feed?.ps||[]).map(p=>{const id=String(p.match_id),m=MM.get(id);const pk:Side=topPick(p.p_home,p.p_draw,p.p_away);
    const hit=p.hit??(p.outcome?pk===p.outcome:null);const lg=p.league&&!lgNames[p.league]&&m?.league_name?leagueLabel(p.league,L3,{[p.league]:m.league_name}):LG(p.league);
    const done=!!p.outcome;
    return {id,sport:sportOf(m?.sport,p.league),status:statusOf(p.outcome,hit),strong:isStrong(p.p_home,p.p_draw,p.p_away),
      hay:norm([p.home,p.away,lg,p.league||"",id,m?.league_name||""].join(" ")),league:lg,when:fmt(p.kickoff),home:p.home,away:p.away,
      sh:done&&m?.score_h!=null?m.score_h:null,sa:done&&m?.score_a!=null?m.score_a:null,
      said:pk==="draw"?X.draw:X.win.replace("{t}",pk==="home"?p.home:p.away),pp:Math.round(100*topProb(p.p_home,p.p_draw,p.p_away)),
      sealed:fmt(p.created_at),hash:shortHash(HM.get(id))}});
  const a10=outOf10(hits,n);
  const card="rounded-2xl bg-card border border-line p-5";
  const th="font-normal pb-2 px-2 first:ps-0 text-end first:text-start whitespace-nowrap";const td="py-2.5 px-2 text-end whitespace-nowrap";const T=(k:Parameters<typeof t>[1],v?:Record<string,string|number>)=>t(lang,k,v);
  const Table=({rows,name}:{rows:S[];name:(k:string)=>React.ReactNode})=>(<div className="overflow-x-auto -mx-1 px-1"><table className="w-full text-sm tabular-nums">
    <thead><tr className="text-mute text-xs"><th className={th}>{T("ai.col.name")}</th><th className={th}>{T("ai.col.n")}</th><th className={th}>{T("ai.col.hit")}</th><th className={th}>Brier</th><th className={th+" hidden sm:table-cell"}>Log loss</th></tr></thead>
    <tbody>{rows.map(s=><tr key={s.k} className="border-t border-line"><td className="py-2.5 pe-2 text-white leading-5 min-w-[9rem]">{name(s.k)}</td><td dir="ltr" className={td}>{s.n}</td><td dir="ltr" className={td}>{pct(s.hits,s.n)}%</td>
      <td dir="ltr" className={td+" font-semibold "+(s.brier!=null&&s.brier<0.667?"text-violet":"text-amber")}>{f3(s.brier)}</td><td dir="ltr" className={td+" text-mute hidden sm:table-cell"}>{f3(s.logloss)}</td></tr>)}</tbody></table></div>);
  const N=(v:number)=><bdi dir="ltr">{v.toLocaleString("en-US")}</bdi>;
  const Tile=({k,v,bg,sub}:{k:string;v:number|null;bg:string;sub:string})=><div className="rounded-2xl p-3 text-[#0B0C09] min-w-0" style={{background:bg,boxShadow:"inset 0 1px 0 rgba(255,255,255,.45),0 14px 26px -18px rgba(0,0,0,.9)"}}>
    <span className="block text-[11px] font-bold uppercase tracking-wide opacity-75">{k}</span>
    <b className="block font-display text-[30px] leading-none mt-1 tabular-nums">{v==null?"—":N(v)}</b>
    <span className="block text-[10px] opacity-70 mt-1 leading-4">{sub}</span></div>;
  const Bar=({k,v,c,note}:{k:string;v:number;c:string;note?:string})=><li className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 items-center text-sm">
    <span className="text-[#E9EAE6] min-w-0 leading-5"><bdi>{k}</bdi>{note&&<span className="block text-[11px] text-mute"><bdi>{note}</bdi></span>}</span><b className="font-display text-xl tabular-nums" style={{color:c}}><bdi dir="ltr">{v.toFixed(3)}</bdi></b>
    <span className="col-span-2 h-1.5 rounded-full bg-white/5 overflow-hidden"><i className="block h-full rounded-full" style={{width:`${Math.min(100,Math.max(3,Math.round(100*v/0.75)))}%`,background:c}}/></span></li>;
  return(<div className="flex flex-col gap-6">
   <section className="panel ldg-hero p-5" aria-labelledby="ai-h">
    <div className="flex flex-wrap gap-2 mb-3">
     <a href="/verify" className="ldg-chip gold">🔒 {X.chipChain}</a>
     {n>0&&<span className="ldg-chip">✓ {X.chipHit} <bdi dir="ltr">{pctOf(hits,n)}%</bdi></span>}
     {sealedN!=null&&<span className="ldg-chip">{N(sealedN)} {X.chipSealed}</span>}
    </div>
    <h1 id="ai-h" className="font-display text-[34px] leading-tight text-white">{T("ai.title")}</h1>
    <p className="text-mute mt-2 leading-7 text-sm">{X.intro}</p>
    {n===0?<p className="text-mute mt-6">{T("ai.none")}</p>:<>
    <div className="mt-5 flex flex-col sm:flex-row items-center gap-5">
     <LedgerRing value={hits/n} label={X.right} sub={`n=${n.toLocaleString("en-US")}`} aria={X.ringAria.replace("{p}",String(pctOf(hits,n))).replace("{n}",String(n))}/>
     <div className="grid grid-cols-3 gap-2 w-full">
      <Tile k={X.right} v={hits} bg="#C6F432" sub={X.rightSub}/>
      <Tile k={X.wrong} v={n-hits} bg="#FFB3A3" sub={X.wrongSub}/>
      <Tile k={X.pending} v={pendingN} bg="#FFB020" sub={X.pendingSub}/>
     </div>
    </div>
    <p className="text-sm text-[#E9EAE6] mt-4 leading-7">{X.ten.replace("{a}",String(a10)).replace("{b}",String(10-a10))} <span className="text-mute">({X.onN.replace("{n}",n.toLocaleString("en-US"))})</span></p>
    {brier!=null&&<div className="rounded-2xl bg-black/30 border border-white/10 p-4 mt-4">
     <div className="flex items-baseline gap-2 mb-3"><h2 className="text-sm text-white font-semibold">{X.brierT}</h2><span className="ms-auto text-[11px] text-mute">{X.lower}</span></div>
     <ul className="flex flex-col gap-3">
      <Bar k={X.aiAll} v={brier} c="#C6F432" note={`n=${n.toLocaleString("en-US")}`}/>
      {rb!=null&&<Bar k={X.random} v={rb} c="#A3A6A0"/>}
      {mk&&<Bar k={X.market} v={mk.mkt} c="#B9F0FF" note={X.mktSame.replace("{n}",mk.n.toLocaleString("en-US")).replace("{a}",mk.ai.toFixed(3))}/>}
     </ul>
     <p className="text-[11px] text-mute mt-3 leading-5">{X.brierNote}{!mk&&<> {X.mktWait}</>}</p>
    </div>}
    </>}
   </section>

   {n>0&&<Reliability bins={bins} tx={X.rel}/>}

   {feedRows.length>0&&<LedgerFeed rows={feedRows} tx={X.feed}/>}

   <details className="panel group" open={showAll}>
    <summary className="cursor-pointer list-none p-5 flex items-center gap-3 min-h-[44px]"><span className="text-base font-semibold text-white">{X.moreT}</span><span className="ms-auto text-mute text-sm group-open:rotate-180 transition-transform" aria-hidden="true">▾</span></summary>
    <div className="flex flex-col gap-6 px-3 pb-4 sm:px-5">
   <p className="text-sm text-mute leading-7 px-2">{X.moreNote}</p>
   {vers.length>0&&<section className={card}><h2 className="text-lg font-semibold text-white mb-4">{T("ai.versions")}</h2><Table rows={vers} name={k=><bdi>{VER(lang)[k]||k}</bdi>}/></section>}
   {lgs.length>0&&<section id="by-league" className={card}><h2 className="text-lg font-semibold text-white mb-4">{T("ai.by_league")}</h2><Table rows={lgTop} name={k=><bdi>{LG(k)}</bdi>}/>
    {lgMore>0&&<a href="/ai?all=1#by-league" className="mt-3 inline-block text-sm text-violet underline underline-offset-4">{T("ai.all_leagues",{n:lgs.length})}</a>}</section>}

   {lgs.filter(s=>s.n>=5).length>=2&&<section className={card}><h2 className="text-lg font-semibold text-white mb-1">{t(lang,"viz.bubble")}</h2>
    <p className="text-sm text-mute mb-4 leading-7">{t(lang,"viz.bubble_note")}</p>
    <LeagueBubbles lang={lang} data={[...lgs].sort((a,b)=>b.n-a.n).slice(0,showAll?lgs.length:TOP_LEAGUES*2).filter(s=>s.n>=5).map(s=>({k:s.k,label:LG(s.k),n:s.n,hit:pct(s.hits,s.n)}))}/></section>}
   {dm.size>0&&<section className={card}><h2 className="text-lg font-semibold text-white mb-1">{T("hm.title")}</h2><p className="text-sm text-mute mb-4 leading-7">{T("hm.note")}</p><DayHeat days={[...dm.values()]} lang={lang}/></section>}
   {sg.all.n>0&&(()=>{const X=({"ar": ["الاختيار الآمن مقابل الاختيار المباشر", "على نفس الماتشات، آخر 3 شهور. الاختيار الآمن = فوز الفريق الأقوى أو تعادل.", "كل الماتشات", "كي يكون الذكاء الاصطناعي أقل من 55%", "مباشر", "آمن"], "fr": ["Choix sûr contre choix direct", "Mêmes matchs, 3 derniers mois. Choix sûr = victoire du favori ou nul.", "Tous les matchs", "Quand l'IA est sous 55 %", "Direct", "Sûr"], "en": ["Safe pick vs straight pick", "Same matches, last 3 months. Safe pick = the stronger side wins or draws.", "All matches", "When the AI is under 55%", "Straight", "Safe"]} as Record<string,string[]>)[lang]||[];const P=(a:number,n:number)=>n?Math.round(100*a/n)+"%":"—";
    return <section className={card}><h2 className="text-lg font-semibold text-white mb-1">{X[0]}</h2><p className="text-sm text-mute mb-4 leading-7">{X[1]}</p>
     <div className="grid sm:grid-cols-2 gap-3">{[[X[2],sg.all],[X[3],sg.low]].map(([k,g])=>{const v=g as {n:number;s:number;d:number};return <div key={String(k)} className="rounded-2xl bg-s3 p-4">
      <span className="text-xs text-mute">{String(k)} · <bdi dir="ltr">{v.n}</bdi></span>
      <div className="grid grid-cols-2 gap-2 mt-2"><div><span className="text-xs text-mute">{X[4]}</span><b className="block font-display text-3xl text-white tabular-nums"><bdi dir="ltr">{P(v.s,v.n)}</bdi></b></div>
       <div><span className="text-xs text-mute">{X[5]}</span><b className="block font-display text-3xl text-[#C6F432] tabular-nums"><bdi dir="ltr">{P(v.d,v.n)}</bdi></b></div></div></div>})}</div>
    </section>})()}
   {rps!=null&&<section className={card}><h2 className="text-lg font-semibold text-white mb-1">{T("ai.rps")}</h2><p className="font-display text-4xl text-white tabular-nums my-2" dir="ltr">{rps.toFixed(3)} <span className="text-sm text-mute font-sans">n={rn}</span></p><p className="text-sm text-mute leading-7">{T("ai.rps_note")}</p></section>}
   {(()=>{const L=lgs.filter(s=>s.n>=10&&s.brier!=null).map(s=>({s,sk:1-(s.brier as number)/0.667})).sort((a,b)=>b.sk-a.sk);if(L.length<2)return null;const mx=Math.max(.01,...L.map(x=>x.sk));
    return <section className={card}><h2 className="text-lg font-semibold text-white mb-1">{T("tr.title")}</h2><p className="text-sm text-mute mb-4 leading-7">{T("tr.note")}</p>
     <ul className="flex flex-col gap-2.5">{L.slice(0,12).map(({s,sk})=>{const c=sk>=.12?"#2FBF71":sk>=.03?"#FFB020":"#E5484D";const lb=sk>=.12?"tr.high":sk>=.03?"tr.mid":"tr.low";
      return <li key={s.k} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 items-center text-sm"><span className="truncate text-white"><bdi>{LG(s.k)}</bdi> <span className="text-mute text-xs tabular-nums" dir="ltr">({s.n})</span></span>
       <span className="text-xs font-semibold" style={{color:c}}>{T(lb as Parameters<typeof t>[1])}</span>
       <span className="col-span-2 h-1.5 rounded-full bg-white/5 overflow-hidden"><i className="block h-full rounded-full" style={{width:`${Math.max(3,Math.round(100*Math.max(0,sk)/mx))}%`,background:c}}/></span></li>})}</ul></section>})()}
   <ArenaRecord lang={lang}/>
   <ErrorLedger lang={lang} names={lgNames}/>
   <AiVsCrowd lang={lang} names={lgNames}/>
   <MarketsRecord lang={lang}/>
   {worst.length>0&&<section className={card}>
    <h2 className="text-lg font-semibold text-white mb-1">{T("ai.worst")}</h2>
    <p className="text-sm text-mute mb-4">{T("ai.worst_note")}</p>
    <ul className="flex flex-col">{worst.map(w=><li key={w.match_id} className="flex items-center gap-3 py-2.5 border-t border-line first:border-0 text-sm">
      <Crest name={w.home} logo={w.home_logo} size={24}/><bdi className="text-white truncate">{w.home}</bdi>
      {w.score_h!=null&&<span dir="ltr" className="tabular-nums text-mute">{w.score_h}-{w.score_a}</span>}
      <bdi className="text-white truncate">{w.away}</bdi><Crest name={w.away} logo={w.away_logo} size={24}/>
      <span className="ms-auto text-mute whitespace-nowrap">{T("ai.said",{p:OUT(lang,w.pick),pc:Math.round(w.prob*100)+"%",o:OUT(lang,w.outcome)})}</span></li>)}</ul>
   </section>}

    </div>
   </details>

   <section className={card}>
    <h2 className="text-lg font-semibold text-white mb-2">{T("ai.how")}</h2>
    <ol className="list-decimal ps-5 text-sm text-mute leading-7 flex flex-col gap-1">
     {(["ai.how1","ai.how2","ai.how3","ai.how4"] as const).map(k=><li key={k}>{T(k)}</li>)}
    </ol>
   </section>
   {/* شارة «سجل هدف» لمواقع الناس (روابط حقيقية بلا سبام) */}
   <section id="badge" className={card}>
    <h2 className="text-lg font-semibold text-white mb-1">{T("bd.title")}</h2>
    <p className="text-sm text-mute mb-3 leading-7">{T("bd.note")}</p>
    <img src={`/api/badge?l=${lang}&d=30`} width={360} height={72} alt={T("bd.title")} className="max-w-full h-auto"/>
    <textarea readOnly dir="ltr" rows={3} aria-label={T("bd.copy")} className="mt-3 w-full rounded-xl bg-s2 border border-line p-3 text-[12px] text-ink font-mono" value={badgeSnippet(SITE_URL,lang,30)}/>
    <p className="text-[11px] text-mute mt-1">{T("bd.copy")}</p>
   </section>
  </div>);
}
