// بطاقة "أنا ضد الـ AI هذا الأسبوع" (فكرة 004): 1080×1350 للتيك توك والإنستغرام.
// على نفس الماتشات المحسومة في آخر 7 أيام: كم صاب اللاعب وكم صاب الـ AI (التوقعات الجوج مختومين قبل البداية، والملف عمومي في /u/<nick>).
import {ImageResponse} from "next/og";
import {db,dbAll} from "@/lib/db";
import {memo} from "@/lib/memo";
import {ogFonts,OG_FAMILY,nm,arLine,vs} from "@/lib/ogFont";
import {duelOf,type Call,type AiRow,type Duel} from "@/lib/duel";

const post=(b:object)=>({method:"POST",body:JSON.stringify(b)});
const MID=/^\d{3,12}$/;

export async function GET(_:Request,{params}:{params:Promise<{nick:string}>}){
  const nick=decodeURIComponent((await params).nick).trim();
  if(!nick||nick.length>32||/[\x00-\x1f,()"'\\]/.test(nick))return new Response("not found",{status:404});
  const since=new Date(Date.now()-7*864e5);
  const data=await memo(`vs:${nick.toLowerCase()}`,10*60e3,async()=>{
    const p=await db<{id:string;nick:string}[]>(`players?nick=eq.${encodeURIComponent(nick)}&select=id,nick&limit=1`).catch(()=>null);
    const me=p?.[0];if(!me)return null;
    const calls=(await db<Call[]>("rpc/profile_calls",post({p_player:me.id,p_limit:300})).catch(()=>null))??[];
    const ids=[...new Set(calls.filter(c=>c.settled&&Date.parse(c.kickoff)>=since.getTime()).map(c=>c.match_id))].filter(m=>MID.test(m)).slice(0,150);
    const ai=ids.length?(await dbAll<AiRow>(`predictions?match_id=in.(${ids.join(",")})&void=eq.false&select=match_id,hit,home,away&order=match_id.asc`,1000).catch(()=>null))??[]:[];
    return {nick:me.nick,d:duelOf(calls,ai,since)};
  });
  if(!data)return new Response("not found",{status:404});
  return render(data,since);
}
function render(data:{nick:string;d:Duel},since:Date){
  const {d}=data,end=new Date();
  const fmt=(x:Date)=>x.toLocaleDateString("en-GB",{day:"2-digit",month:"short",timeZone:"Africa/Algiers"});
  const few=d.n<3;
  const head=few?["ALMOST THERE","مازال: يلزم 3 ماتشات محسومة"]:d.verdict==="you"?["I BEAT THE AI","غلبت الـ AI هذا الأسبوع"]:d.verdict==="ai"?["THE AI WON THIS WEEK","الـ AI غلبني هذا الأسبوع"]:["A DRAW WITH THE AI","تعادل مع الـ AI"];
  const col=d.verdict==="you"&&!few?"#C6F432":d.verdict==="ai"&&!few?"#FF4D4D":"#FFB020";
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",background:"#0B0C09",color:"#F5F6F2",padding:80,fontFamily:OG_FAMILY}}>
      <div style={{display:"flex",alignItems:"center",gap:20}}>
        <div style={{width:64,height:64,borderRadius:32,border:"8px solid #FFB020",display:"flex"}}/>
        <div style={{fontSize:56,fontWeight:800,letterSpacing:6,display:"flex"}}>HADAF</div>
        <div style={{marginLeft:"auto",fontSize:30,color:"#A3A6A0",display:"flex"}}>{fmt(since)} - {fmt(end)}</div>
      </div>
      <div style={{display:"flex",flexDirection:"column",marginTop:30}}>
        <div style={{fontSize:40,color:"#A3A6A0",display:"flex"}}>ME vs THE AI</div>
        <div style={{fontSize:60,fontWeight:800,color:col,display:"flex",marginTop:10}}>{head[0]}</div>
        <div style={{fontSize:48,display:"flex",justifyContent:"flex-end",marginTop:4}}>{arLine(head[1])}</div>
      </div>
      <div style={{display:"flex",flexShrink:0,alignItems:"center",justifyContent:"space-between",background:"#17181A",borderRadius:48,padding:"36px 64px",marginTop:28,border:`4px solid ${col}`}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",width:360}}>
          <div style={{fontSize:130,fontWeight:800,lineHeight:1,display:"flex"}}>{few?"-":String(d.you)}</div>
          <div style={{fontSize:40,marginTop:16,display:"flex"}}>{nm(data.nick,16,"Player")}</div>
        </div>
        <div style={{fontSize:80,color:"#A3A6A0",display:"flex"}}>:</div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",width:360}}>
          <div style={{fontSize:130,fontWeight:800,lineHeight:1,display:"flex"}}>{few?"-":String(d.ai)}</div>
          <div style={{fontSize:40,marginTop:16,display:"flex"}}>HADAF AI</div>
        </div>
      </div>
      <div style={{display:"flex",flexShrink:0,fontSize:34,color:"#A3A6A0",marginTop:20,justifyContent:"center"}}>{`hits on the same ${d.n} matches`}</div>
      {d.best&&!few?<div style={{display:"flex",flexShrink:0,flexDirection:"column",background:"#C6F432",color:"#0B0C09",borderRadius:32,padding:"26px 40px",marginTop:30}}>
        <div style={{fontSize:30,display:"flex"}}>MY BEST CALL (THE AI MISSED IT)</div>
        <div style={{fontSize:48,fontWeight:800,display:"flex",marginTop:8}}>{vs(d.best.home,d.best.away,20)}</div>
      </div>:null}
      <div style={{marginTop:"auto",paddingTop:24,display:"flex",flexDirection:"column",gap:10,fontSize:30,color:"#A3A6A0"}}>
        <div style={{display:"flex"}}>Every pick sealed before kick-off. No betting.</div>
        <div style={{color:"#C6F432",display:"flex"}}>{`tikabro.thenytkng.workers.dev/u/${nm(data.nick,24,"")}`}</div>
      </div>
    </div>,{width:1080,height:1350,fonts:ogFonts(),headers:{"Cache-Control":"public, max-age=600"}});
}
