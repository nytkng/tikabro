export const dynamic = "force-dynamic";
import {dbRaw,dbCount} from "@/lib/db";
import {memoStats} from "@/lib/memo";
// فحص صحة الموقع بلا SQL: الاتصال، طزاجة البيانات (آخر تحديث للماتشات)، عدد الماتشات في كل نهار،
// الختم والتسوية. ما يكشف حتى مفتاح ولا معلومة شخصية.
const iso=(d:Date)=>d.toISOString();
export async function GET(){
  const now=Date.now();
  // أيام بتوقيت الجزائر (UTC+1): من أول أمس حتى بعد غدوة
  const d0=new Date(now+3600e3);d0.setUTCHours(0,0,0,0);
  const dayList=[-2,-1,0,1,2].map(i=>{const a=new Date(d0.getTime()+i*864e5-3600e3);return {k:new Date(a.getTime()+3600e3).toISOString().slice(0,10),a,b:new Date(a.getTime()+864e5)}});
  const counts=Promise.all(dayList.map(d=>{const q=`matches?select=eid&kickoff=gte.${iso(d.a)}&kickoff=lt.${iso(d.b)}`;return Promise.all([dbCount(q),dbCount(q+"&sport=eq.soccer")])}));
  const odds=dbCount(`matches?select=eid&mk_h=not.is.null&kickoff=gte.${iso(new Date(now))}&kickoff=lt.${iso(new Date(now+2*864e5))}`);
  const sealedMkt=dbCount(`predictions?select=match_id&mkt_home=not.is.null&created_at=gte.${iso(new Date(now-864e5))}`);
  const [p,last,sealed,backlog]=await Promise.all([
    dbRaw("predictions?select=match_id&limit=1"),
    dbRaw("matches?select=sport,updated_at&order=updated_at.desc&limit=400"),
    dbCount(`predictions?select=match_id&created_at=gte.${iso(new Date(now-864e5))}`),
    dbCount(`predictions?select=match_id&settled_at=is.null&void=is.false&kickoff=lt.${iso(new Date(now-6*3600e3))}&kickoff=gt.${iso(new Date(now-7*864e5))}`),
  ]);
  const lastBy:Record<string,number>={};
  for(const r of (last.json as {sport:string;updated_at:string}[]|null)||[]){
    const t=Date.parse(r.updated_at);if(!(r.sport in lastBy)||t>lastBy[r.sport])lastBy[r.sport]=t;
  }
  const ageMin=(t?:number)=>t?Math.round((now-t)/6e4):null;
  const freshest=Math.max(0,...Object.values(lastBy));
  const cs=await counts;
  const days=Object.fromEntries(dayList.map((d,i)=>[d.k,{all:cs[i][0],football:cs[i][1]}]));
  const feedAge=ageMin(freshest||undefined);
  const issues:string[]=[];
  if(!p.ok)issues.push("db");
  if(feedAge===null||feedAge>45)issues.push("feed_stale");
  if(sealed===0)issues.push("no_seals_24h");
  if((backlog??0)>200)issues.push("settle_backlog");
  return Response.json({
    ok:issues.length===0, issues,
    db:p.ok?"connected":"failed",
    feed:{freshest_min:feedAge,by_sport_min:Object.fromEntries(Object.entries(lastBy).map(([k,v])=>[k,ageMin(v)]))},
    days,
    sealed_24h:sealed,
    odds_next_48h:await odds, sealed_with_market_24h:await sealedMkt,
    unsettled_backlog:backlog,
    // ذاكرة هاذ الـ isolate برك (عدد المفاتيح والسطور، بلا محتوى): باش نشوفو واش تكبر قبل ما يطيح بـ 1102
    memo:memoStats(),
    at:new Date(now).toISOString(),
  },{headers:{"Cache-Control":"no-store"}});
}
