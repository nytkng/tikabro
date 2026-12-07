// بطاقة نتيجة المبارزة: الجمهور ضد الذكاء الاصطناعي على ماتش واحد (1080×1350). العربية مدعومة.
import {ImageResponse} from "next/og";
import {ogFonts,OG_FAMILY,nm,arLine} from "@/lib/ogFont";
import {matchFromDB} from "@/lib/feed";
import {db} from "@/lib/db";
import {pickOf} from "@/lib/model";
import {lastPollForMatch,pollCounts} from "@/components/poll/lib";

type K="home"|"draw"|"away";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const key=decodeURIComponent((await params).id);const eid=key.split(":")[1]||"";
  const m=/^\d{3,12}$/.test(eid)?await matchFromDB(eid).catch(()=>null):null;
  if(!m)return new Response("not found",{status:404});
  const poll=await lastPollForMatch(eid).catch(()=>null);
  const pv=poll?await pollCounts(poll.id).catch(()=>null):null;const pn=pv?pv.home+pv.draw+pv.away:0;
  const rows=pn?null:await db<{pick:K}[]>(`picks?match_id=eq.${eid}&void=not.is.true&select=pick&limit=20000`);
  const c:Record<K,number>=pn&&pv?{...pv}:{home:0,draw:0,away:0};if(!pn)for(const r of rows||[])c[r.pick]++;
  const n=c.home+c.draw+c.away;const pct=(k:K)=>n?Math.round(c[k]*100/n):0;
  const crowd=n?(["home","draw","away"] as K[]).reduce((a,k)=>c[k]>c[a]?k:a,"home" as K):null;
  const p=m.probs;const ai=p?pickOf(p):null;const aiK=(ai==="h"?"home":ai==="a"?"away":ai==="d"?"draw":null) as K|null;
  const aiP=(k:K)=>{if(!p)return 0;const v=k==="home"?p.h:k==="away"?p.a:p.d;return Math.round(v<=1?v*100:v)};
  const out=m.state==="post"&&m.score?(m.score[0]>m.score[1]?"home":m.score[0]<m.score[1]?"away":"draw") as K:null;
  const cOk=out&&crowd?crowd===out:null,aOk=out&&aiK?aiK===out:null;
  const verdict=!out?"DUEL IN PROGRESS":cOk===aOk?(cOk?"BOTH RIGHT":"BOTH WRONG"):cOk?"THE CROWD WINS":"THE AI WINS";
  const H=nm(m.home,22,"Home"),A=nm(m.away,22,"Away");
  const verdictAr=!out?"المبارزة جارية":cOk===aOk?(cOk?"الزوج صابو":"الزوج غلطو"):cOk?"الجمهور ربح":"الذكاء الاصطناعي ربح";
  const lab=(k:K|null)=>k==="home"?H:k==="away"?A:k==="draw"?"Draw":"-";
  const box=(title:string,pick:K|null,val:number,ok:boolean|null,sub:string)=><div style={{flex:1,display:"flex",flexDirection:"column",background:"#17181A",borderRadius:36,padding:40,border:ok===true?"6px solid #C6F432":ok===false?"6px solid #EF4444":"6px solid #2A2B2E"}}>
    <div style={{fontSize:34,color:"#A3A6A0",display:"flex"}}>{title}</div>
    <div style={{fontSize:52,fontWeight:800,marginTop:14,display:"flex"}}>{lab(pick)}</div>
    <div style={{fontSize:96,fontWeight:800,color:"#C6F432",display:"flex"}}>{val}%</div>
    <div style={{fontSize:28,color:"#A3A6A0",display:"flex"}}>{sub}</div>
    {ok!==null&&<div style={{fontSize:44,fontWeight:800,marginTop:16,color:ok?"#C6F432":"#EF4444",display:"flex"}}>{ok?"RIGHT":"WRONG"}</div>}</div>;
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",background:"#0B0C09",color:"#F5F6F2",padding:72,fontFamily:OG_FAMILY}}>
      <div style={{display:"flex",alignItems:"center",gap:20}}>
        <div style={{width:60,height:60,borderRadius:30,border:"8px solid #FFB020",display:"flex"}}/>
        <div style={{fontSize:52,fontWeight:800,letterSpacing:6,display:"flex"}}>HADAF</div>
        <div style={{marginLeft:"auto",fontSize:32,color:"#A3A6A0",display:"flex"}}>CROWD vs AI</div>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:30,marginTop:70,fontSize:56,fontWeight:800}}>
        <div style={{display:"flex",maxWidth:380,textAlign:"right"}}>{H}</div>
        <div style={{display:"flex",background:"#C6F432",color:"#0B0C09",borderRadius:28,padding:"10px 34px",fontSize:84}}>{m.score?`${m.score[0]}-${m.score[1]}`:"VS"}</div>
        <div style={{display:"flex",maxWidth:380}}>{A}</div>
      </div>
      <div style={{display:"flex",gap:28,marginTop:70}}>
        {box("THE CROWD",crowd,crowd?pct(crowd):0,cOk,`${n} votes`)}
        {box("HADAF AI",aiK,aiK?aiP(aiK):0,aOk,"sealed before kick-off")}
      </div>
      <div style={{marginTop:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:18}}>
        <div style={{fontSize:76,fontWeight:800,color:out?"#C6F432":"#F5F6F2",display:"flex"}}>{verdict}</div>
        <div style={{fontSize:60,fontWeight:800,display:"flex"}}>{arLine(verdictAr)}</div>
        <div style={{fontSize:32,color:"#A3A6A0",display:"flex"}}>tikabro.thenytkng.workers.dev</div>
      </div>
    </div>,{width:1080,height:1350,fonts:ogFonts(),headers:{"Cache-Control":"public, max-age=300"}});
}
