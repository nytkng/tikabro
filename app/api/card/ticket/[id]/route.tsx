// تذكرة الختم (فكرة 001؛ V7 «التذكرة المباشرة»: وقت الماتش تبان الدقيقة والنتيجة، كاش دقيقة): بطاقة ستوري 1080×1920 بشكل تذكرة صعود هولوغرافية، للتيك توك والإنستغرام.
// فيها التوقع المختوم ووقت الختم والـ hash (باركود مرسوم من الـ hash) ورابط التحقق. بعد الماتش تولي ✓ ولا ✗ والنتيجة.
// بلا صور لاعبين (حقوق الصورة)؛ الشعارات كيما في الموقع. كلش مرسوم بالـ CSS: صفر تكلفة.
import {ImageResponse} from "next/og";
import {ogFonts,OG_FAMILY,nm} from "@/lib/ogFont";
import {matchFromDB} from "@/lib/feed";
import {db} from "@/lib/db";

type K="home"|"draw"|"away";
type P={p_home:number;p_draw:number|null;p_away:number;created_at:string;model_version:string|null};
const sc=(x:number|null|undefined)=>x==null?0:Math.round(x<=1?x*100:x);
// باركود من الـ hash: كل حرف hex يعطي عرض خط (2..7 px) وفراغ
function bars(hash:string){const out:{w:number;gap:number}[]=[];for(let i=0;i<Math.min(hash.length,52);i++){const v=parseInt(hash[i],16);out.push({w:2+(v%6),gap:2+((v>>2)%4)})}return out}

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const key=decodeURIComponent((await params).id);const eid=key.split(":")[1]||key;
  if(!/^\d{3,12}$/.test(eid))return new Response("not found",{status:404});
  const m=await matchFromDB(eid).catch(()=>null);
  if(!m)return new Response("not found",{status:404});
  const p=(await db<P[]>(`predictions?match_id=eq.${eid}&void=eq.false&select=p_home,p_draw,p_away,created_at,model_version&limit=1`).catch(()=>null))?.[0]??null;
  const led=(await db<{entry_hash:string}[]>(`ledger_entries?match_id=eq.${eid}&select=entry_hash&order=seq.desc&limit=1`).catch(()=>null))?.[0]??null;
  const hash=(led?.entry_hash||"").toLowerCase();
  const H=nm(m.home,20,"Home"),A=nm(m.away,20,"Away");
  const pr=p?{home:sc(p.p_home),draw:sc(p.p_draw),away:sc(p.p_away)}:null;
  const pick:K|null=pr?(pr.home>=pr.draw&&pr.home>=pr.away?"home":pr.away>=pr.draw?"away":"draw"):null;
  const pickName=pick==="home"?H:pick==="away"?A:pick==="draw"?"DRAW":"";
  const out:K|null=m.state==="post"&&m.score?(m.score[0]>m.score[1]?"home":m.score[0]<m.score[1]?"away":"draw"):null;
  const ok=out&&pick?out===pick:null;
  const t=(iso:string,o:Intl.DateTimeFormatOptions)=>new Date(iso).toLocaleString("en-GB",{timeZone:"Africa/Algiers",...o});
  const kick=t(m.kickoff,{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
  const sealed=p?t(p.created_at,{hour:"2-digit",minute:"2-digit"}):"--:--";
  const code=(hash||eid).slice(0,6).toUpperCase();
  const BG="#0B0C09";
  const Logo=({u}:{u?:string|null})=>u&&/^https:\/\//.test(u)?<img src={u} width={150} height={150} style={{objectFit:"contain"}}/>:<div style={{width:150,height:150,borderRadius:75,background:"rgba(255,255,255,.18)",display:"flex"}}/>;
  const Notch=({side,top}:{side:"left"|"right";top:number})=><div style={{position:"absolute",top,[side]:-46,width:92,height:92,borderRadius:46,background:BG,display:"flex"}}/>;
  const label={fontSize:26,letterSpacing:4,color:"rgba(11,12,9,.62)",display:"flex"} as const;
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",background:BG,fontFamily:OG_FAMILY}}>
      <div style={{position:"relative",width:900,height:1700,borderRadius:56,display:"flex",flexDirection:"column",overflow:"hidden",color:BG,
        backgroundImage:"radial-gradient(circle at 18% 12%, #F2FF9A 0%, rgba(242,255,154,0) 38%), radial-gradient(circle at 85% 30%, #7FF3FF 0%, rgba(127,243,255,0) 40%), radial-gradient(circle at 25% 70%, #FFB020 0%, rgba(255,176,32,0) 42%), radial-gradient(circle at 80% 88%, #C6F432 0%, rgba(198,244,50,0) 45%), linear-gradient(160deg, #E9FFB0, #B9F0FF 45%, #FFE3A3)"}}>
        {/* اللمعة الهولوغرافية */}
        <div style={{position:"absolute",top:0,left:0,right:0,bottom:0,display:"flex",backgroundImage:"linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,.55) 50%, rgba(255,255,255,0) 65%)"}}/>
        <Notch side="left" top={540}/><Notch side="right" top={540}/>
        <div style={{display:"flex",flexDirection:"column",padding:"70px 72px 0",position:"relative"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{display:"flex",background:BG,color:"#C6F432",fontSize:34,fontWeight:800,padding:"8px 22px",borderRadius:12}}>HADAF</div>
            <div style={{display:"flex",fontSize:28,letterSpacing:6,fontWeight:700}}>SEALED PASS</div>
          </div>
          <div style={{display:"flex",fontSize:30,marginTop:34,letterSpacing:2}}>{nm(m.league,34,"")}</div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:38}}>
            <Logo u={m.homeLogo}/><div style={{display:"flex",fontSize:64,fontWeight:800}}>VS</div><Logo u={m.awayLogo}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:18,fontSize:34,fontWeight:700}}>
            <div style={{display:"flex",width:330}}>{H}</div><div style={{display:"flex",width:330,justifyContent:"flex-end"}}>{A}</div>
          </div>
        </div>
        {/* خط القطع */}
        <div style={{display:"flex",margin:"50px 60px 0",borderTop:"5px dashed rgba(11,12,9,.35)"}}/>
        <div style={{display:"flex",flexDirection:"column",padding:"40px 72px 0"}}>
          <div style={label}>THE AI CALLED</div>
          <div style={{display:"flex",fontSize:pickName.length>14?96:128,fontWeight:800,lineHeight:1,marginTop:14}}>{pickName||"NOT SEALED YET"}</div>
          {pr&&<div style={{display:"flex",flexDirection:"column",marginTop:10}}><div style={{display:"flex",fontSize:110,fontWeight:800,lineHeight:1}}>{pick?pr[pick]:0}%</div>
            <div style={{display:"flex",fontSize:30,marginTop:10}}>{`${H} ${pr.home}%${pr.draw?` · DRAW ${pr.draw}%`:""} · ${A} ${pr.away}%`}</div></div>}
          <div style={{display:"flex",marginTop:32,gap:40}}>
            {[["KICK-OFF",kick],["SEALED",sealed],["PASS",code]].map(([k,v])=><div key={k} style={{display:"flex",flexDirection:"column"}}><div style={label}>{k}</div><div style={{display:"flex",fontSize:38,fontWeight:700,marginTop:6}}>{v}</div></div>)}
          </div>
          {m.state==="live"&&<div style={{display:"flex",alignItems:"center",marginTop:32,background:BG,color:"#FF4D4D",borderRadius:28,padding:"22px 34px",fontSize:46,fontWeight:800}}>
            <div style={{display:"flex",width:22,height:22,borderRadius:11,background:"#FF4D4D",marginRight:20}}/>{`LIVE ${m.clock||""}`.trim()}
            <div style={{display:"flex",color:"#F5F6F2",marginLeft:"auto"}}>{`${m.score?.[0]??0} : ${m.score?.[1]??0}`}</div></div>}
          {out&&<div style={{display:"flex",alignItems:"center",marginTop:32,background:BG,color:ok?"#C6F432":"#FF4D4D",borderRadius:28,padding:"22px 34px",fontSize:52,fontWeight:800}}>
            <div style={{display:"flex",width:26,height:26,borderRadius:13,background:ok?"#C6F432":"#FF4D4D",marginRight:20}}/>{ok?"CALLED IT":"MISSED"}<div style={{display:"flex",color:"#F5F6F2",marginLeft:"auto"}}>{`${m.score?.[0]??"-"} : ${m.score?.[1]??"-"}`}</div></div>}
        </div>
        {/* الباركود من الـ hash */}
        <div style={{position:"absolute",left:0,right:0,bottom:56,display:"flex",flexDirection:"column",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"flex-end",height:110,background:"#F5F6F2",padding:"14px 22px",borderRadius:10}}>
            {(hash?bars(hash):bars(eid.padEnd(52,"7"))).map((b,i)=><div key={i} style={{display:"flex",width:b.w,height:82,background:BG,marginRight:b.gap}}/>)}
          </div>
          <div style={{display:"flex",fontSize:22,marginTop:14,letterSpacing:2}}>{hash?hash.slice(0,32):"seal pending"}</div>
          <div style={{display:"flex",fontSize:26,marginTop:6,fontWeight:700}}>verify · tikabro.thenytkng.workers.dev/verify</div>
        </div>
      </div>
    </div>,{width:1080,height:1920,fonts:ogFonts(),headers:{"Cache-Control":out?"public, max-age=86400":m.state==="live"?"public, max-age=60":"public, max-age=600"}});
}
