import type {Match,Sport} from "./types";
import {predict,predictDCFull,predictTwoWay,type Rec,type TeamGoals,type Ext} from "./model";
import {memo} from "./memo";
const FEEDS:{sport:Sport;path:string}[]=[
 {sport:"football",path:"soccer/eng.1"},{sport:"football",path:"soccer/esp.1"},{sport:"football",path:"soccer/ger.1"},
 {sport:"football",path:"soccer/ita.1"},{sport:"football",path:"soccer/fra.1"},{sport:"football",path:"soccer/uefa.champions"},
 {sport:"football",path:"soccer/caf.champions"},{sport:"basketball",path:"basketball/nba"},
];
const parse=(s?:string):Rec|null=>{const a=(s||"").split("-").map(x=>parseInt(x,10));
 return a.length>=3&&a.every(x=>!isNaN(x))?{w:a[0],d:a[1],l:a[2]}:a.length===2&&a.every(x=>!isNaN(x))?{w:a[0],d:0,l:a[1]}:null};
const total=(r:Rec|null)=>r?r.w+r.d+r.l:0;
// سجل الفريق: الكلي + سجل الأرض/الخارج إن وُجد (أدقّ في التوقع)
function recs(c:any){
  const list:any[]=c?.records||[];
  const by=(t:string)=>parse(list.find(x=>x.type===t||x.name?.toLowerCase()===t)?.summary);
  return {all:parse(list[0]?.summary),home:by("home"),road:by("road")||by("away")};
}
// جدول ترتيب ESPN: نجيبوه ونفكّوه مرة وحدة كل 6 ساعات في نفس الـ isolate، ونخزنو غير اللي نحتاجو (id، لعب، سجل، عليه، المرتبة).
// قبل: goalsMap و rankMap كانو يجيبو ويفكّو نفس الـ JSON الكبير (مئات KB) جوج مرات في كل صفحة ماتش → Error 1102 (حد المعالج 10ms).
type Row={id:string;gp:number;gf:number;ga:number;rank:number};
type Table={rows:Row[];groups:number};
export function compactStandings(j:any):Table{
  const rows:Row[]=[];let groups=0;
  const walk=(n:any)=>{if(!n)return;const en:any[]=n.standings?.entries;
    if(en?.length){groups++;en.forEach((e:any,i:number)=>{if(!e?.team?.id)return;
      const st=(k:string)=>Number((e.stats||[]).find((s:any)=>s.name===k)?.value);
      const rk=st("rank");rows.push({id:String(e.team.id),gp:st("gamesPlayed"),gf:st("pointsFor"),ga:st("pointsAgainst"),rank:isFinite(rk)&&rk>0?rk:i+1})})}
    (n.children||[]).forEach(walk)};
  walk(j);return {rows,groups};
}
async function standings(path:string):Promise<Table|null>{
  // فشل (شبكة ولا HTTP) يرمي → memo ما يحفظوش، والطلب الجاي يعاود يجرّب
  try{return await memo("standings:"+path,6*3600e3,async()=>{
    const r=await fetch(`https://site.api.espn.com/apis/v2/sports/${path}/standings`,{next:{revalidate:21600}} as any);
    if(!r.ok)throw new Error("HTTP "+r.status);return compactStandings(await r.json())})}catch{return null}
}
export function goalsFrom(t:Table|null):{map:Map<string,TeamGoals>;avg:number}|null{
  if(!t)return null;const map=new Map<string,TeamGoals>();let gf=0,gp=0;
  for(const e of t.rows){if(![e.gp,e.gf,e.ga].every(x=>isFinite(x))||e.gp<=0)continue;map.set(e.id,{gp:e.gp,gf:e.gf,ga:e.ga});gf+=e.gf;gp+=e.gp}
  return map.size>=4&&gp>0?{map,avg:gf/gp}:null;
}
export function ranksFrom(t:Table|null):Map<string,number>|null{
  if(!t||t.groups!==1)return null;const map=new Map<string,number>();for(const e of t.rows)map.set(e.id,e.rank);return map.size>=4?map:null;
}
// أهداف الفريق من جدول الترتيب (مرة كل 6 ساعات)
export async function goalsMap(path:string){return goalsFrom(await standings(path))}
// ترتيب الفرق من جدول ESPN (team id → المرتبة)
export async function rankMap(path:string){return ranksFrom(await standings(path))}
export async function fetchDay(date:string):Promise<Match[]>{
  const ymd=date.replace(/-/g,"");
  const out:Match[]=[];
  await Promise.all(FEEDS.map(async f=>{
    try{
      const [r,gm]=await Promise.all([
        fetch(`https://site.api.espn.com/apis/site/v2/sports/${f.path}/scoreboard?dates=${ymd}`,{next:{revalidate:60}} as any),
        f.sport==="football"?goalsMap(f.path):Promise.resolve(null),
      ]);
      if(!r.ok)return;
      const j:any=await r.json();
      for(const e of j.events||[]){
        const c=e.competitions?.[0];if(!c)continue;
        const h=c.competitors?.find((x:any)=>x.homeAway==="home"),a=c.competitors?.find((x:any)=>x.homeAway==="away");
        if(!h||!a)continue;
        const st=e.status?.type?.state;
        const hs=parseInt(h.score,10),as=parseInt(a.score,10);
        const hr=recs(h),ar=recs(a);
        let probs,ext:Ext|undefined;
        const hg=gm?.map.get(String(h.team?.id)),ag=gm?.map.get(String(a.team?.id));
        if(f.sport==="football"&&gm&&hg&&ag&&hg.gp>=3&&ag.gp>=3){const f=predictDCFull(hg,ag,{avg:gm.avg});probs=f.p;ext=f.ext}
        else if(total(hr.all)>0&&total(ar.all)>0){
          // نعتمد سجل الأرض لأصحاب الأرض وسجل الخارج للضيف إذا توفرا بعينة كافية، وإلا الكلي
          const H=total(hr.home)>=4?hr.home!:hr.all!,A=total(ar.road)>=4?ar.road!:ar.all!;
          probs=f.sport==="basketball"?predictTwoWay(H,A):predict(H,A);
        }
        out.push({id:`${f.path.replace("/","-")}:${e.id}`,sport:f.sport,league:j.leagues?.[0]?.name||f.path,
          home:h.team.displayName,away:a.team.displayName,kickoff:e.date,
          state:st==="in"?"live":st==="post"?"post":"pre",
          score:isNaN(hs)||isNaN(as)||st==="pre"?undefined:[hs,as],
          probs,ext,source:"espn"});
      }
    }catch{}
  }));
  return out.sort((x,y)=>x.kickoff.localeCompare(y.kickoff));
}
