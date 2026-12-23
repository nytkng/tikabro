// رسم بطاقة «أنا ضد الـ AI» (V14-4، 1080×1350). منفصل على route.tsx باش يتجرّب محليا ببيانات مزيفة.
// satori ما يعرفش الاتجاه: العربية تتشكّل وتتقلب بـ arLine. حتى رمز (✓/✗) ما يتكتبش: الخط Cairo ما فيهش، اللون يقول صاب ولا لا.
import {ImageResponse} from "next/og";
import {ogFonts,OG_FAMILY,nm,arLine} from "@/lib/ogFont";
import {TX,INV,verdict,type K,type Line,type Lang} from "@/lib/duelCard";

const LIME="#C6F432",RED="#EF4444",INK="#F5F6F2",MUTE="#A3A6A0",CARD="#17181A",ROW="#121310",BG="#0B0C09";
export function duelCard(r:{lines:Line[];n:number;me:number;ai:number},L:Lang){
  const X=TX[L],t=(s:string)=>L==="ar"?arLine(s):s;
  const day=r.n?new Date(r.lines[r.n-1].k).toLocaleDateString(L==="fr"?"fr-FR":"en-GB",{day:"2-digit",month:"short",timeZone:"Africa/Algiers"}):"";
  const lab=(l:Line,k:K)=>k==="home"?nm(l.h,13,"1"):k==="away"?nm(l.a,13,"2"):t(X.draw);
  const chip=(who:string,l:Line,k:K,ok:boolean)=><div style={{width:224,flexShrink:0,display:"flex",flexDirection:"column",justifyContent:"center",borderRadius:20,padding:"8px 16px",
      background:ok?LIME:CARD,color:ok?BG:INK,border:`4px solid ${ok?LIME:RED}`}}>
    <div style={{fontSize:20,lineHeight:1.2,display:"flex",color:ok?BG:MUTE}}>{t(who)}</div>
    <div style={{fontSize:28,lineHeight:1.25,fontWeight:800,display:"flex"}}>{lab(l,k)}</div></div>;
  const big=(who:string,n:number,lead:boolean)=><div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",background:lead?LIME:CARD,color:lead?BG:INK,borderRadius:40,padding:"18px 20px"}}>
    <div style={{fontSize:34,lineHeight:1.2,display:"flex"}}>{t(who)}</div>
    <div style={{fontSize:130,fontWeight:800,lineHeight:1,display:"flex"}}>{String(n)}</div></div>;
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",background:BG,color:INK,padding:56,fontFamily:OG_FAMILY}}>
      <div style={{display:"flex",alignItems:"center",gap:18,flexShrink:0}}>
        <div style={{width:52,height:52,borderRadius:26,border:"8px solid #FFB020",display:"flex"}}/>
        <div style={{fontSize:46,fontWeight:800,letterSpacing:6,display:"flex"}}>HADAF</div>
        <div style={{marginLeft:"auto",fontSize:30,color:MUTE,display:"flex"}}>{day}</div>
      </div>
      <div style={{display:"flex",justifyContent:"center",marginTop:28,fontSize:56,lineHeight:1.2,fontWeight:800,flexShrink:0}}>{t(X.title)}</div>
      <div style={{display:"flex",gap:24,marginTop:20,flexShrink:0}}>
        {big(X.me,r.me,r.n>0&&r.me>=r.ai)}{big(X.ai,r.ai,r.n>0&&r.ai>=r.me)}
      </div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",marginTop:18,gap:2,flexShrink:0}}>
        <div style={{fontSize:44,lineHeight:1.25,fontWeight:800,color:r.n&&r.me>=r.ai?LIME:INK,display:"flex"}}>{t(verdict(r,L))}</div>
        {r.n?<div style={{fontSize:26,lineHeight:1.25,color:MUTE,display:"flex"}}>{t(X.on(r.n))}</div>:null}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:22,flexShrink:0}}>
        {r.lines.map((l,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,background:ROW,borderRadius:24,padding:"10px 12px 10px 20px"}}>
          <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
            <div style={{fontSize:26,lineHeight:1.25,fontWeight:800,display:"flex"}}>{nm(l.h,16,"Home")}</div>
            <div style={{fontSize:26,lineHeight:1.25,fontWeight:800,display:"flex",color:MUTE}}>{nm(l.a,16,"Away")}</div>
          </div>
          {l.sh!=null&&l.sa!=null?<div style={{fontSize:30,fontWeight:800,display:"flex",flexShrink:0,marginRight:6}}>{`${l.sh}-${l.sa}`}</div>:null}
          {chip(X.me,l,l.me,l.meOk)}{chip(X.ai,l,l.ai,l.aiOk)}
        </div>)}
      </div>
      <div style={{marginTop:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0}}>
        <div style={{fontSize:22,lineHeight:1.3,color:MUTE,display:"flex",textAlign:"center"}}>{t(X.honest)}</div>
        <div style={{fontSize:36,lineHeight:1.3,fontWeight:800,color:LIME,display:"flex"}}>{"hadafbro.pages.dev"}</div>
        <div style={{fontSize:26,lineHeight:1.3,display:"flex"}}>{t(X.cta)}</div>
      </div>
    </div>,{width:1080,height:1350,fonts:ogFonts(),headers:{"Cache-Control":r.n?"public, max-age=3600":"public, max-age=120"}});
}

// دعوة «تقدر تغلبني؟»: نفس الهيكل، والماتشات بلا حتى اختيار
export function inviteCard(ms:{h:string;a:string;k:string}[],L:Lang){
  const X=INV[L],t=(s:string)=>L==="ar"?arLine(s):s;
  const when=(k:string)=>new Date(k).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"});
  return new ImageResponse(
    <div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",background:BG,color:INK,padding:64,fontFamily:OG_FAMILY}}>
      <div style={{display:"flex",alignItems:"center",gap:18,flexShrink:0}}>
        <div style={{width:52,height:52,borderRadius:26,border:"8px solid #FFB020",display:"flex"}}/>
        <div style={{fontSize:46,fontWeight:800,letterSpacing:6,display:"flex"}}>HADAF</div>
      </div>
      <div style={{display:"flex",justifyContent:"center",marginTop:56,fontSize:104,lineHeight:1.15,fontWeight:800,textAlign:"center",flexShrink:0}}>{t(X.title)}</div>
      <div style={{display:"flex",justifyContent:"center",marginTop:48,fontSize:34,lineHeight:1.35,color:MUTE,textAlign:"center",flexShrink:0}}>{t(X.sub)}</div>
      <div style={{display:"flex",flexDirection:"column",gap:14,marginTop:44,flexShrink:0}}>
        {ms.map((m,i)=><div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:CARD,borderRadius:28,padding:"20px 28px"}}>
          <div style={{width:340,fontSize:32,lineHeight:1.25,fontWeight:800,display:"flex"}}>{nm(m.h,24,"Home")}</div>
          <div style={{fontSize:44,fontWeight:800,display:"flex",color:LIME}}>{when(m.k)}</div>
          <div style={{width:340,fontSize:32,lineHeight:1.25,fontWeight:800,display:"flex",justifyContent:"flex-end",textAlign:"right"}}>{nm(m.a,24,"Away")}</div>
        </div>)}
      </div>
      <div style={{marginTop:"auto",display:"flex",flexDirection:"column",alignItems:"center",gap:12,flexShrink:0}}>
        <div style={{display:"flex",background:LIME,color:BG,borderRadius:28,padding:"18px 48px",fontSize:42,lineHeight:1.3,fontWeight:800}}>{t(X.cta)}</div>
        <div style={{fontSize:32,display:"flex",color:MUTE}}>{"hadafbro.pages.dev"}</div>
      </div>
    </div>,{width:1080,height:1350,fonts:ogFonts(),headers:{"Cache-Control":ms.length?"public, max-age=3600":"public, max-age=120"}});
}
