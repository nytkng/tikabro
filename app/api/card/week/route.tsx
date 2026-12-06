// بطاقة فائز الأسبوع (1080×1350، للتيك توك والإنستغرام). لاتيني برك: تشكيل العربية في satori ماشي موثوق.
import {ImageResponse} from "next/og";
import {db} from "@/lib/db";
import {memo} from "@/lib/memo";

type P={nick:string;n:number;hits:number;peer:number};
const latin=(s:string)=>/^[\x20-\x7E]{1,24}$/.test(s)?s:"Player";
const post=(b:object)=>({method:"POST",body:JSON.stringify(b)});

export async function GET(){
  const since=new Date(Date.now()-7*864e5).toISOString();
  const [top,ai]=await memo("weekcard",10*60e3,()=>Promise.all([
    db<P[]>("rpc/peer_board",post({p_since:since,p_min:5,p_limit:3})).catch(()=>null),
    db<{hit:boolean|null}[]>(`predictions?settled_at=gte.${encodeURIComponent(since)}&void=eq.false&select=hit&limit=5000`).catch(()=>null)]));
  const L=top||[];const done=(ai||[]).filter(x=>x.hit!==null),an=done.length,ah=done.filter(x=>x.hit).length;
  const w=L[0];
  const end=new Date(),start=new Date(Date.now()-6*864e5);
  const fmt=(d:Date)=>d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",timeZone:"Africa/Algiers"});
  const pct=(a:number,n:number)=>n?Math.round(100*a/n)+"%":"-";
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",background:"#0B0C09",color:"#F5F6F2",padding:80,fontFamily:"sans-serif"}}>
      <div style={{display:"flex",alignItems:"center",gap:20}}>
        <div style={{width:64,height:64,borderRadius:32,border:"8px solid #FFB020",display:"flex"}}/>
        <div style={{fontSize:56,fontWeight:800,letterSpacing:6,display:"flex"}}>HADAF</div>
        <div style={{marginLeft:"auto",fontSize:30,color:"#A3A6A0",display:"flex"}}>{fmt(start)} - {fmt(end)}</div>
      </div>
      <div style={{fontSize:44,color:"#A3A6A0",marginTop:90,display:"flex"}}>FORECASTER OF THE WEEK</div>
      <div style={{display:"flex",flexDirection:"column",background:"#C6F432",color:"#0B0C09",borderRadius:48,padding:60,marginTop:30}}>
        <div style={{fontSize:110,fontWeight:800,lineHeight:1,display:"flex"}}>{w?latin(w.nick):"-"}</div>
        <div style={{display:"flex",gap:60,marginTop:40}}>
          <div style={{display:"flex",flexDirection:"column"}}><div style={{fontSize:30,display:"flex"}}>HIT RATE</div><div style={{fontSize:96,fontWeight:800,display:"flex"}}>{w?pct(w.hits,w.n):"-"}</div></div>
          <div style={{display:"flex",flexDirection:"column"}}><div style={{fontSize:30,display:"flex"}}>PICKS</div><div style={{fontSize:96,fontWeight:800,display:"flex"}}>{w?String(w.n):"-"}</div></div>
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:20,marginTop:50}}>
        {L.slice(1,3).map((p,i)=><div key={i} style={{display:"flex",alignItems:"center",background:"#17181A",borderRadius:32,padding:"28px 40px",fontSize:44}}>
          <div style={{width:60,height:60,borderRadius:30,background:i===0?"#C9CDD3":"#C07A45",color:"#0B0C09",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:32}}>{i+2}</div>
          <div style={{marginLeft:28,display:"flex"}}>{latin(p.nick)}</div>
          <div style={{marginLeft:"auto",fontWeight:800,display:"flex"}}>{pct(p.hits,p.n)}</div></div>)}
      </div>
      <div style={{marginTop:"auto",display:"flex",flexDirection:"column",gap:14,fontSize:34,color:"#A3A6A0"}}>
        <div style={{display:"flex"}}>AI this week: {pct(ah,an)} on {an} sealed forecasts</div>
        <div style={{color:"#C6F432",display:"flex"}}>tikabro.thenytkng.workers.dev</div>
      </div>
    </div>,{width:1080,height:1350,headers:{"Cache-Control":"public, max-age=600"}});
}
