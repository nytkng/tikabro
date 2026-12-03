// كل 10 دقايق (pg_cron): لكل فريق متابع، لو عندو توقع AI فوق الحد في مباراة قريبة، نحطو رسالة في الطابور.
// محمي بـ CRON_SECRET. الإرسال الفعلي يتكفل بيه /api/push/send.
import {NextResponse} from "next/server";
import {db,dbRaw} from "@/lib/db";

const same=(a:string,b:string)=>{if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};
const pct=(x:number|null)=>x==null?null:(x>1?x:x*100);

type F={endpoint:string;team:string;min_pct:number;lang:string|null};
type P={match_id:string;home:string;away:string;kickoff:string;p_home:number|null;p_draw:number|null;p_away:number|null};

export async function GET(req:Request){
  const secret=process.env.CRON_SECRET?.trim();if(!secret)return NextResponse.json({error:"CRON_SECRET not set"},{status:503});
  const got=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"").trim();
  if(!same(got,secret))return NextResponse.json({error:"unauthorized"},{status:401});

  const now=new Date(),until=new Date(now.getTime()+6*3600*1000);
  const follows=(await db<F[]>("push_team_follows?select=endpoint,team,min_pct,push_subs(lang)&limit=5000"))||[];
  const upcoming=(await db<P[]>(`predictions?void=eq.false&settled_at=is.null&kickoff=gte.${now.toISOString()}&kickoff=lte.${until.toISOString()}&select=match_id,home,away,kickoff,p_home,p_draw,p_away&limit=2000`))||[];

  let queued=0;
  for(const m of upcoming){
    const ph=pct(m.p_home),pa=pct(m.p_away);
    if(ph==null||pa==null)continue;
    for(const f of follows){
      if(f.team!==m.home&&f.team!==m.away)continue;
      const mine=f.team===m.home?ph:pa;
      if(mine<f.min_pct)continue;
      const ins=await dbRaw("push_alerts_sent",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=representation"},body:JSON.stringify({endpoint:f.endpoint,match_id:m.match_id})});
      if(!ins.ok||!Array.isArray(ins.json)||ins.json.length===0)continue;
      const lang=(f.lang||"ar");
      const title=lang==="fr"?`Pronostic IA : ${f.team}`:lang==="en"?`AI forecast: ${f.team}`:`توقع الذكاء الاصطناعي: ${f.team}`;
      const body=`${m.home} - ${m.away} · ${Math.round(mine)}%`;
      const q=await dbRaw("push_queue",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({endpoint:f.endpoint,title,body,url:`/match/${m.match_id}`})});
      if(q.ok)queued++;
    }
  }
  return NextResponse.json({queued,follows:follows.length,upcoming:upcoming.length});
}
