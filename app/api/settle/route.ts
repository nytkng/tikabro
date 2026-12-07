// حسم النتائج: يقرا المباريات المنتهية من ESPN ويكتب النتيجة في predictions ثم ينادي settle_picks.
// محمي بسر CRON_SECRET. المفاتيح تبقى في الخادم.
export const dynamic="force-dynamic";
import {NextResponse} from "next/server";
import {db,dbRaw} from "@/lib/db";

type P={match_id:string;league:string;kickoff:string;p_home:number|null;p_draw:number|null;p_away:number|null};
const LIMIT=20; // حد الطلبات الفرعية في Cloudflare المجاني = 50 (20 ESPN + 20 PATCH + 2)

function same(a:string,b:string){
  if(a.length!==b.length)return false;
  let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}

async function result(p:P):Promise<{rh:number;ra:number}|"skip">{
  const sport=p.league==="nba"||p.league==="wnba"?"basketball":p.league==="nhl"?"hockey":p.league==="nfl"?"football":p.league==="mlb"?"baseball":"soccer";
  try{
    const r=await fetch(`https://site.api.espn.com/apis/site/v2/sports/${sport}/${p.league}/summary?event=${p.match_id}`,{cache:"no-store"});
    if(!r.ok)return "skip";
    const j:any=await r.json();
    const c=j?.header?.competitions?.[0];
    if(!c||c.status?.type?.state!=="post"||c.status?.type?.completed!==true)return "skip";
    const h=c.competitors?.find((x:any)=>x.homeAway==="home"),a=c.competitors?.find((x:any)=>x.homeAway==="away");
    const rh=parseInt(h?.score,10),ra=parseInt(a?.score,10);
    if(isNaN(rh)||isNaN(ra))return "skip";
    return {rh,ra};
  }catch{return "skip"}
}

export async function GET(req:Request){
  const secret=process.env.CRON_SECRET?.trim();
  if(!secret)return NextResponse.json({error:"CRON_SECRET not set"},{status:503});
  const got=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"").trim();
  if(!same(got,secret))return NextResponse.json({error:"unauthorized"},{status:401});

  // ميزانية الطلبات الفرعية في Cloudflare المجاني = 50: 4 ثابتة + 34 تسجيل من الجدول + 4×2 من ESPN مباشرة.
  const before=new Date(Date.now()-2*3600e3).toISOString();
  // 1) التوقعات اللي فات عليها 7 أيام بلا نتيجة (ماتش ملغى/مؤجل): نعلّموها ملغاة باش ما تسدّش الصف
  const stale=new Date(Date.now()-7*864e5).toISOString();
  const voided=await dbRaw(`predictions?settled_at=is.null&void=eq.false&kickoff=lt.${encodeURIComponent(stale)}`,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({void:true})});
  // 2) نقراو صف كبير (الأحدث أولا) ونحسبو منو كل اللي نتيجتو جاهزة في جدول matches
  const rows=await db<P[]>(`predictions?settled_at=is.null&void=eq.false&kickoff=lt.${encodeURIComponent(before)}&select=match_id,league,kickoff,p_home,p_draw,p_away&order=kickoff.desc&limit=300`);
  if(!rows)return NextResponse.json({error:"db read failed"},{status:502});

  let done=0,skipped=0,failed=0;
  const ids=rows.map(r=>r.match_id).filter(x=>/^\d{3,12}$/.test(x));
  const fin=ids.length?await db<{eid:string;state:string;score_h:number|null;score_a:number|null}[]>(`matches?eid=in.(${ids.join(",")})&state=eq.post&select=eid,state,score_h,score_a`):null;
  const fm=new Map((fin||[]).filter(x=>x.score_h!==null&&x.score_a!==null).map(x=>[x.eid,{rh:x.score_h!,ra:x.score_a!}]));
  const ready=rows.filter(p=>fm.has(p.match_id)).slice(0,34);
  const rest=rows.filter(p=>!fm.has(p.match_id)&&/^\d{6,9}$/.test(p.match_id)).slice(0,4);
  const res=[...ready.map(p=>({p,r:fm.get(p.match_id)!as {rh:number;ra:number}|"skip"})),...await Promise.all(rest.map(async p=>({p,r:await result(p)})))];
  skipped=rows.length-res.length;
  // 3) استرجاع: توقعات تعلّمت ملغاة (التسوية كانت محبوسة) بصح الماتش عندو نتيجة نهائية في matches → نحسبوها
  let recovered=0;
  const slots=34-ready.length-2;
  if(slots>0){
    const since=new Date(Date.now()-40*864e5).toISOString();
    const vr=await db<P[]>(`predictions?settled_at=is.null&void=eq.true&kickoff=gte.${encodeURIComponent(since)}&select=match_id,league,kickoff,p_home,p_draw,p_away&order=kickoff.desc&limit=300`);
    const vids=(vr||[]).map(r=>r.match_id).filter(x=>/^\d{3,12}$/.test(x));
    const vf=vids.length?await db<{eid:string;score_h:number|null;score_a:number|null}[]>(`matches?eid=in.(${vids.join(",")})&state=eq.post&select=eid,score_h,score_a`):null;
    const vm=new Map((vf||[]).filter(x=>x.score_h!==null&&x.score_a!==null).map(x=>[x.eid,{rh:x.score_h!,ra:x.score_a!}]));
    for(const p of (vr||[]).filter(p=>vm.has(p.match_id)).slice(0,slots)){res.push({p,r:vm.get(p.match_id)!});recovered++;}
  }
  for(const {p,r} of res){
    if(r==="skip"){skipped++;continue}
    const outcome=r.rh>r.ra?"home":r.rh<r.ra?"away":"draw";
    const ph=p.p_home??0,pd=p.p_draw??0,pa=p.p_away??0;
    const best=Math.max(ph,pd,pa);
    const pickOut=best===ph?"home":best===pa?"away":"draw";
    const brier=(ph-(outcome==="home"?1:0))**2+(pd-(outcome==="draw"?1:0))**2+(pa-(outcome==="away"?1:0))**2;
    const w=await dbRaw(`predictions?match_id=eq.${encodeURIComponent(p.match_id)}&settled_at=is.null`,{
      method:"PATCH",headers:{Prefer:"return=minimal"},
      body:JSON.stringify({result_home:r.rh,result_away:r.ra,outcome,hit:pickOut===outcome,brier,void:false,settled_at:new Date().toISOString()}),
    });
    if(w.ok)done++;else failed++;
  }
  // ننقل النتيجة لتوقعات اللاعبين (الدالة موجودة في قاعدة البيانات)
  const s=await dbRaw("rpc/settle_picks",{method:"POST",body:"{}"});
  return NextResponse.json({ok:true,voided_ok:voided.ok,checked:rows.length,settled:done,recovered,skipped,failed,picks:s.ok?s.json:null,picks_error:s.ok?undefined:s.json?.message});
}
