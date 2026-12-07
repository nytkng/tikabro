export const dynamic = "force-dynamic";
import {dbRaw} from "@/lib/db";
// فحص صحة الموقع بلا SQL: الاتصال، طزاجة البيانات (آخر تحديث للماتشات)، عدد الماتشات في كل نهار،
// الختم والتسوية. ما يكشف حتى مفتاح ولا معلومة شخصية.
const iso=(d:Date)=>d.toISOString();
const dayKey=(s:string)=>new Date(new Date(s).getTime()+3600e3).toISOString().slice(0,10); // توقيت الجزائر
export async function GET(){
  const now=Date.now();
  const [p,last,win,sealed,backlog]=await Promise.all([
    dbRaw("predictions?select=match_id&limit=1"),
    dbRaw("matches?select=sport,updated_at&order=updated_at.desc&limit=400"),
    dbRaw(`matches?select=sport,kickoff&kickoff=gte.${iso(new Date(now-2*864e5))}&kickoff=lt.${iso(new Date(now+3*864e5))}&limit=6000`),
    dbRaw(`predictions?select=match_id&created_at=gte.${iso(new Date(now-864e5))}&limit=5000`),
    dbRaw(`predictions?select=match_id&settled_at=is.null&void=is.false&kickoff=lt.${iso(new Date(now-6*3600e3))}&kickoff=gt.${iso(new Date(now-7*864e5))}&limit=2000`),
  ]);
  const lastBy:Record<string,number>={};
  for(const r of (last.json as {sport:string;updated_at:string}[]|null)||[]){
    const t=Date.parse(r.updated_at);if(!(r.sport in lastBy)||t>lastBy[r.sport])lastBy[r.sport]=t;
  }
  const ageMin=(t?:number)=>t?Math.round((now-t)/6e4):null;
  const freshest=Math.max(0,...Object.values(lastBy));
  const days:Record<string,{all:number;football:number}>={};
  for(const r of (win.json as {sport:string;kickoff:string}[]|null)||[]){
    const k=dayKey(r.kickoff);(days[k]||={all:0,football:0}).all++;if(r.sport==="soccer")days[k].football++;
  }
  const feedAge=ageMin(freshest||undefined);
  const issues:string[]=[];
  if(!p.ok)issues.push("db");
  if(feedAge===null||feedAge>45)issues.push("feed_stale");
  if(sealed.ok&&(sealed.json?.length??0)===0)issues.push("no_seals_24h");
  if(backlog.ok&&(backlog.json?.length??0)>200)issues.push("settle_backlog");
  return Response.json({
    ok:issues.length===0, issues,
    db:p.ok?"connected":"failed",
    feed:{freshest_min:feedAge,by_sport_min:Object.fromEntries(Object.entries(lastBy).map(([k,v])=>[k,ageMin(v)]))},
    days:Object.fromEntries(Object.entries(days).sort()),
    sealed_24h:sealed.ok?sealed.json?.length??0:null,
    unsettled_backlog:backlog.ok?backlog.json?.length??0:null,
    at:new Date(now).toISOString(),
  },{headers:{"Cache-Control":"no-store"}});
}
