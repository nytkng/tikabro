// صورة القسيمة الذكية (1080×1350). البيانات في الرابط: l=Home~Away~PICK~PCT|... و o=الأودز الكلية (اختياري).
import {ImageResponse} from "next/og";
import {ogFonts,OG_FAMILY,vs,arLine} from "@/lib/ogFont";
const clean=(s:string)=>s.replace(/[^\x20-\x7EÀ-ɏ\u0600-\u06FF]/g,"").trim().slice(0,22)||"-";
export async function GET(req:Request){
  const u=new URL(req.url);
  const legs=(u.searchParams.get("l")||"").split("|").slice(0,12).map(x=>x.split("~")).filter(x=>x.length===4)
    .map(([h,a,p,c])=>({h:clean(h),a:clean(a),p:clean(p).slice(0,5),c:Math.max(0,Math.min(100,parseFloat(c)||0))}));
  const odds=parseFloat(u.searchParams.get("o")||"");
  const chance=legs.reduce((t,l)=>t*l.c/100,1);
  const fmt=(x:number)=>x>=0.1?(x*100).toFixed(0)+"%":x>=0.001?(x*100).toFixed(2)+"%":(x*100).toFixed(4)+"%";
  const ev=odds>1?chance*odds-1:null;
  const weak=new Set([...legs.keys()].sort((x,y)=>legs[x].c-legs[y].c).slice(0,legs.length>3?3:0));
  const big=legs.length>8;
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",background:"#0B0C09",color:"#F5F6F2",padding:64,fontFamily:OG_FAMILY}}>
      <div style={{display:"flex",alignItems:"center",gap:18}}>
        <div style={{width:56,height:56,borderRadius:28,border:"8px solid #FFB020",display:"flex"}}/>
        <div style={{fontSize:48,fontWeight:800,letterSpacing:6,display:"flex"}}>HADAF</div>
        <div style={{marginLeft:"auto",fontSize:30,color:"#A3A6A0",display:"flex"}}>{arLine("قسيمة ذكية")} · SMART SLIP</div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:big?8:12,marginTop:36}}>
        {legs.map((l,i)=><div key={i} style={{display:"flex",alignItems:"center",background:"#17181A",borderRadius:24,padding:big?"12px 24px":"18px 28px",fontSize:big?28:34,border:weak.has(i)?"3px solid #FFB020":"3px solid #17181A"}}>
          <div style={{display:"flex",flex:1}}>{vs(l.h,l.a)}</div>
          <div style={{display:"flex",background:"#C6F432",color:"#0B0C09",borderRadius:999,padding:"4px 16px",fontWeight:800,marginLeft:16}}>{l.p}</div>
          <div style={{display:"flex",width:110,justifyContent:"flex-end",fontWeight:800}}>{Math.round(l.c)}%</div></div>)}
      </div>
      <div style={{marginTop:"auto",display:"flex",gap:24}}>
        <div style={{flex:1,display:"flex",flexDirection:"column",background:"#C6F432",color:"#0B0C09",borderRadius:36,padding:36}}>
          <div style={{fontSize:28,display:"flex"}}>TRUE CHANCE ({legs.length} legs)</div>
          <div style={{fontSize:96,fontWeight:800,display:"flex"}}>{fmt(chance)}</div></div>
        {odds>1&&<div style={{flex:1,display:"flex",flexDirection:"column",background:"#17181A",borderRadius:36,padding:36}}>
          <div style={{fontSize:28,color:"#A3A6A0",display:"flex"}}>ODDS {odds.toFixed(2)} / VALUE</div>
          <div style={{fontSize:96,fontWeight:800,color:ev!>=0?"#C6F432":"#EF4444",display:"flex"}}>{(ev!>=0?"+":"")+Math.round(ev!*100)}%</div></div>}
      </div>
      <div style={{display:"flex",marginTop:28,fontSize:30,color:"#A3A6A0"}}>Sealed by HADAF AI · tikabro.thenytkng.workers.dev</div>
    </div>,{width:1080,height:1350,fonts:ogFonts()});
}
