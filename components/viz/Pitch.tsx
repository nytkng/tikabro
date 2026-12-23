import {t,type Lang} from "@/lib/i18n";
/* أرضية الملعب: تشكيلة الفريقين (SVG يدوي، بلا مكتبات). الصورة غير كي Commons عندو وحدة حرّة (lib/players.ts)، ولا القميص */
export type PP={id?:string;la?:string;img?:string;by?:string;lic?:string;src?:string;n:string;sn:string;j:string;pos:string;fp:number;st:boolean;g:number;yc:number;rc:number;off:boolean;on:boolean};
export type Team={name:string;f?:string;p:PP[];bench:PP[];coach?:string;c?:string;c2?:string};

const W=340,H=540,M=12,MID=H/2;
// العمق من رمز المركز: 0 حارس … 6 رأس حربة
function depth(a:string):number{const p=a.toUpperCase();
 if(p==="G"||p==="GK")return 0;if(/WB/.test(p))return 1.5;if(/^(CD|CB|SW|D|LB|RB)/.test(p))return 1;
 if(/^DM/.test(p))return 2;if(/^AM/.test(p))return 4;if(/^(LM|RM|CM|M)/.test(p))return 3;
 if(/^(LW|RW|W)/.test(p))return 5;if(/^(F|CF|ST|S|LF|RF)/.test(p))return 6;return 3}
// الجانب: -1 يمين اللاعب، +1 يساره
const lat=(a:string)=>{const p=a.toUpperCase();return /-R$|^R/.test(p)?-1:/-L$|^L/.test(p)?1:0};
export const lastName=(x:PP)=>{const s=(x.sn||x.n).replace(/^(\S{1,2}\.\s*)+/,"").trim();return s||x.n};
const cut=(s:string,n=11)=>s.length>n?s.slice(0,n-1)+"…":s;

/* يقسم الأساسيين إلى صفوف حسب الخطة (أول صف = الحارس) */
export function rows(team:Team):PP[][]{
 const p=[...team.p].sort((a,b)=>(a.fp||99)-(b.fp||99));if(!p.length)return[];
 const lines=(team.f||"").split("-").map(Number).filter(n=>n>0);
 const sum=lines.reduce((a,b)=>a+b,0);
 const hasFp=p.every(x=>x.fp>0);
 const gk=p.find(x=>depth(x.pos)===0)||(hasFp?p.find(x=>x.fp===1):undefined)||p[0];
 const rest=p.filter(x=>x!==gk).sort((a,b)=>depth(a.pos)-depth(b.pos)||(a.fp||99)-(b.fp||99));
 const cnt=sum===rest.length?lines:fallback(rest);
 const out:PP[][]=[[gk]];let i=0;
 for(const c of cnt){out.push(rest.slice(i,i+c).sort((a,b)=>lat(a.pos)-lat(b.pos)||(a.fp-b.fp)));i+=c}
 return out}
function fallback(r:PP[]):number[]{const m=new Map<number,number>();for(const x of r){const d=Math.round(depth(x.pos));m.set(d,(m.get(d)||0)+1)}
 return[...m.entries()].sort((a,b)=>a[0]-b[0]).map(e=>e[1])}

// لون → الإضاءة (0..1) باش نختارو لون الرقم ونتفاداو قميص ما يبانش فوق العشب
const lum=(h:string)=>{const n=parseInt(h.slice(1),16);const f=(v:number)=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)};
const dist=(a:string,b:string)=>{const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return Math.abs((x>>16&255)-(y>>16&255))+Math.abs((x>>8&255)-(y>>8&255))+Math.abs((x&255)-(y&255))};
const ok=(h?:string)=>!!h&&/^#[0-9a-f]{6}$/i.test(h);
/* ألوان القميص: لون الفريق إذا يبان، ولا البديل، ولا لون HADAF. الضيف يتبدل إذا قريب بزاف من المضيف */
export function kits(home:Team,away:Team){
 const pick=(t:Team,fb:string)=>[t.c,t.c2].find(c=>ok(c)&&lum(c!)>.06)||fb;
 const h=pick(home,"#C6F432");let a=pick(away,"#FF4D4D");
 if(dist(h,a)<120)a=[away.c2,away.c,"#F5F6F2","#FF4D4D"].find(c=>ok(c)&&lum(c!)>.06&&dist(h,c!)>=120)||"#FF4D4D";
 return {h,a}}
const ink=(c:string)=>lum(c)>.35?"#0B0C09":"#F5F6F2";
// أڤاتار القميص (بلا وجوه: حقوق الصورة). القميص مرسوم: جسم + كمام + ياقة، والرقم في الوسط
const SHIRT="M-9-12 L-4-14 Q0-10 4-14 L9-12 L15-6 L11-1 L9-3 L9 13 Q0 15-9 13 L-9-3 L-11-1 L-15-6 Z";
function Player({x,y,p,c,gk}:{x:number;y:number;p:PP;c:string;gk:boolean}){
 const k=gk?"#FFB020":c,t=ink(k);
 return <g transform={`translate(${x} ${y})`}>
  <ellipse cy="15" rx="11" ry="2.6" fill="#000" fillOpacity=".35"/>
  {p.img?<>
   <circle r="14.5" fill={k}/><image href={p.img} x="-13" y="-13" width="26" height="26" clipPath="url(#face)" preserveAspectRatio="xMidYMin slice"/>
   <circle r="14.5" fill="none" stroke={k} strokeWidth="2.4"/><circle r="15.7" fill="none" stroke="#0B0D14" strokeWidth="1"/>
   <g transform="translate(-12 9)"><circle r="6.2" fill={k} stroke="#0B0D14" strokeWidth="1"/><text y="2.6" textAnchor="middle" fontSize="7" fontWeight="800" fill={t} style={{fontFamily:"var(--font-display, var(--font-sans))"}}>{p.j}</text></g>
  </>:<>
  <path d={SHIRT} fill={k} stroke="#0B0D14" strokeWidth="1.6" strokeLinejoin="round"/>
  <path d={SHIRT} fill="url(#shine)"/>
  <path d="M-4-14 Q0-10 4-14" fill="none" stroke={t} strokeOpacity=".55" strokeWidth="1.2"/>
  <text y="5" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={t} style={{fontFamily:"var(--font-display, var(--font-sans))"}}>{p.j}</text></>}
  <g transform="translate(0 25)"><rect x={-Math.min(30,4+cut(lastName(p)).length*2.7)} y="-7" width={2*Math.min(30,4+cut(lastName(p)).length*2.7)} height="11" rx="5.5" fill="#0B0C09" fillOpacity=".78"/>
  <text y="1.6" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#F5F6F2" direction={/[\u0600-\u06FF]/.test(p.n)?"rtl":"ltr"} style={{fontFamily:"var(--font-sans)"}}>{cut(lastName(p))}</text></g>
  {p.g>0&&<g transform="translate(13 -12)"><circle r="6" fill="#fff" stroke="#0B0D14"/><path d="M0-2.6l2.5 1.8-1 2.9h-3l-1-2.9z" fill="#0B0D14"/>{p.g>1&&<text x="8" y="3" fontSize="8" fill="#fff" fontWeight="700">{p.g}</text>}</g>}
  {(p.rc>0||p.yc>0)&&<rect x="-19" y="-16" width="6" height="8.5" rx="1" fill={p.rc>0?"#E5484D":"#FFD43B"} stroke="#0B0D14" strokeWidth=".8"/>}
  {p.off&&<g transform="translate(13 8)"><circle r="5.5" fill="#0B0D14"/><path d="M0-3v5M-2.6 0.4L0 3l2.6-2.6" stroke="#E5484D" strokeWidth="1.6" fill="none" strokeLinecap="round"/></g>}
 </g>}

export default function Pitch({home,away,lang}:{home:Team;away:Team;lang:Lang}){
 const hr=rows(home),ar=rows(away);const K=kits(home,away);
 const place=(rs:PP[][],top:boolean,c:string)=>rs.map((row,ri)=>{
  const n=rs.length;const yIn=n>1?ri/(n-1):0;// 0 = الحارس
  const y=top?M+26+yIn*(MID-M-58):H-M-26-yIn*(MID-M-58);
  const ord=top?row:[...row].reverse();// المضيف يهاجم للفوق: يسار اللاعب = يسار الشاشة
  return ord.map((p,k)=><Player key={p.j+p.n} x={M+(k+.5)*(W-2*M)/ord.length} y={y} p={p} c={c} gk={ri===0}/>)});
 const stripes=Array.from({length:10},(_,i)=>i);
 const bw=150,bh=62,sw=66,sh=22,pw=W-2*M,ph=H-2*M;
 const lab=(x:Team)=>`${x.name}${x.f?" "+x.f:""}`;
 const badges=(p:PP)=>[p.g>0?t(lang,"pitch.goal")+(p.g>1?" ×"+p.g:""):"",p.yc>0?t(lang,"pitch.yc"):"",p.rc>0?t(lang,"pitch.rc"):"",p.off?t(lang,"pitch.off"):"",p.on?t(lang,"pitch.in"):""].filter(Boolean).join("، ");
 return <div className="min-w-0">
  <div className="flex justify-between items-center text-sm mb-2 text-pink"><span className="font-semibold truncate"><bdi>{away.name}</bdi></span>{away.f&&<bdi dir="ltr" className="text-amber tabular-nums text-xs">{away.f}</bdi>}</div>
  <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[420px] mx-auto block rounded-2xl" role="img" aria-label={t(lang,"pitch.aria",{h:home.name,hf:home.f||"-",a:away.name,af:away.f||"-"})}>
   <defs><clipPath id="face"><circle r="13"/></clipPath><linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35"/><stop offset=".45" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".18"/></linearGradient><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E2A2E"/><stop offset=".5" stopColor="#123A2F"/><stop offset="1" stopColor="#0F2236"/></linearGradient></defs>
   <rect width={W} height={H} rx="16" fill="url(#pg)"/>
   {stripes.map(i=>i%2===0&&<rect key={i} x={M} y={M+i*ph/10} width={pw} height={ph/10} fill="#fff" fillOpacity=".025"/>)}
   <g fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5">
    <rect x={M} y={M} width={pw} height={ph} rx="2"/>
    <line x1={M} y1={MID} x2={W-M} y2={MID}/><circle cx={W/2} cy={MID} r="42"/>
    <rect x={(W-bw)/2} y={M} width={bw} height={bh}/><rect x={(W-sw)/2} y={M} width={sw} height={sh}/>
    <rect x={(W-bw)/2} y={H-M-bh} width={bw} height={bh}/><rect x={(W-sw)/2} y={H-M-sh} width={sw} height={sh}/>
    <path d={`M${W/2-30} ${M+bh}A40 40 0 0 0 ${W/2+30} ${M+bh}`}/><path d={`M${W/2-30} ${H-M-bh}A40 40 0 0 1 ${W/2+30} ${H-M-bh}`}/>
   </g>
   <g fill="#fff" fillOpacity=".35"><circle cx={W/2} cy={MID} r="2.5"/><circle cx={W/2} cy={M+44} r="2"/><circle cx={W/2} cy={H-M-44} r="2"/></g>
   {place(ar,true,K.a)}{place(hr,false,K.h)}
  </svg>
  <div className="flex justify-between items-center text-sm mt-2 text-violet"><span className="font-semibold truncate"><bdi>{home.name}</bdi></span>{home.f&&<bdi dir="ltr" className="text-amber tabular-nums text-xs">{home.f}</bdi>}</div>
  <div className="sr-only">{[home,away].map((x,i)=><ul key={i} aria-label={lab(x)}>{x.p.map((p,k)=><li key={k}><bdi>{p.j} {p.n}</bdi>{badges(p)?" — "+badges(p):""}</li>)}</ul>)}</div>

  {(home.bench.length+away.bench.length>0||home.coach||away.coach)&&<div className="grid grid-cols-2 gap-4 mt-5">{[home,away].map((x,i)=><div key={i} className="min-w-0">
   <div className={"text-xs mb-2 truncate "+(i===0?"text-violet":"text-pink")}>{t(lang,"pitch.subs")} · <bdi>{x.name}</bdi></div>
   <ul className="flex flex-col gap-1.5">{x.bench.map((p,k)=><li key={k} className="flex items-center gap-2 text-sm min-w-0">
    <span className={"w-6 h-6 flex-none rounded-md flex items-center justify-center text-xs font-bold tabular-nums border "+(i===0?"border-violet text-violet":"border-pink text-pink")}>{p.j}</span>
    <span className={"truncate min-w-0 flex-1 "+(p.on?"text-white":"text-mute")}><bdi>{lastName(p)}</bdi></span>
    {p.on&&<span className="text-teal text-xs flex-none" aria-label={t(lang,"pitch.in")}>↑</span>}{p.g>0&&<span className="text-xs flex-none" aria-label={t(lang,"pitch.goal")}>⚽</span>}
    {(p.rc>0||p.yc>0)&&<i aria-label={t(lang,p.rc>0?"pitch.rc":"pitch.yc")} className={"w-2 h-3 rounded-[2px] flex-none "+(p.rc>0?"bg-[#E5484D]":"bg-[#FFD43B]")}/>}</li>)}</ul>
   {x.coach&&<div className="text-xs text-mute mt-3 truncate">{t(lang,"pitch.coach")}: <bdi className="text-white">{x.coach}</bdi></div>}</div>)}</div>}
  <Credits ps={[...home.p,...away.p]} lang={lang}/>
 </div>}

/* كريدي الصور: الصاحب + الرخصة + الرابط، لكل صورة معروضة (شرط CC BY / CC BY-SA) */
function Credits({ps,lang}:{ps:PP[];lang:Lang}){
 const c=ps.filter(p=>p.img&&p.by&&p.lic&&p.src);
 const ar=ps.some(p=>p.la);if(!c.length&&!ar)return null;
 return <details className="mt-4 text-xs text-mute"><summary className="cursor-pointer">{t(lang,"pitch.credits",{n:c.length})}</summary>
  <p className="mt-2">{t(lang,"pitch.credits_note")}</p>
  <ul className="mt-2 flex flex-col gap-1">{c.map((p,i)=><li key={i} className="min-w-0 truncate"><bdi>{p.n}</bdi>: <a className="underline" href={p.src} rel="nofollow noopener" target="_blank"><bdi dir="ltr">{p.by} · {p.lic}</bdi></a></li>)}</ul></details>}
