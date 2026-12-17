// بطاقة "الدليل" تاع /verify (V12 1.5، audit #25): نقراو السطر القانوني المختوم (payload) ونحكيوه بكلام الناس.
// السطر: match_id|league|kickoff|home|away|p_home|p_draw|p_away|pick|model_version|created_at (sql/015a)
// كل رقم هنا جاي من السطر المختوم برك، ماشي من matches، باش يبقى رقم واحد للماتش (V12 1.1).
export type Lang="ar"|"fr"|"en";
export type Proof={matchId:string;league:string;kickoff:string;home:string;away:string;p:[number,number,number];pick:"home"|"draw"|"away"|null;model:string;sealedAt:string;twoWay:boolean};
export type Settle={hit:boolean|null;settled_at:string|null;void:boolean|null}|null;
export type ResultState="upcoming"|"waiting"|"hit"|"miss"|"void";

const num=(s:string)=>{const x=Number(s);return Number.isFinite(x)&&x>=0&&x<=1?x:NaN};

/** يرجع null إذا السطر ماشي 11 خانة ولا الأرقام ماشي احتمالات. الأسماء ما فيهاش "|" (الختم يكتبها كيما هي). */
export function parsePayload(s:string):Proof|null{
  const f=(s||"").split("|");if(f.length!==11)return null;
  const p=[num(f[5]),f[6]===""?0:num(f[6]),num(f[7])] as [number,number,number];
  if(p.some(Number.isNaN))return null;
  const pick=f[8]==="home"||f[8]==="draw"||f[8]==="away"?f[8]:null;
  return {matchId:f[0],league:f[1],kickoff:f[2],home:f[3],away:f[4],p,pick,model:f[9],sealedAt:f[10],twoWay:!(p[1]>0)};
}

/** فلتر PostgREST للبحث: بصمة 64 حرف، ولا رقم الماتش (حتى "soccer-ind.1:401925387" كيما في رابط الماتش). */
export function lookupFilter(raw:string):string|null{
  const q=(raw||"").trim().slice(0,120);if(!q)return null;
  if(/^[0-9a-f]{64}$/i.test(q))return `entry_hash=eq.${q.toLowerCase()}`;
  const id=q.includes(":")?q.slice(q.lastIndexOf(":")+1):q;
  if(!/^[\w.-]{1,64}$/.test(id))return null;
  return `match_id=eq.${encodeURIComponent(id)}`;
}

/** الدقايق بين الختم والبداية (موجب = قبل البداية). */
export function minutesBefore(pr:Proof):number|null{
  const k=Date.parse(pr.kickoff),s=Date.parse(pr.sealedAt);
  return Number.isFinite(k)&&Number.isFinite(s)?Math.round((k-s)/60000):null;
}

/** حالة النتيجة: من التسوية الرسمية برك (predictions.settled_at + hit)، أبداً من السكور المباشر. */
export function resultState(pr:Proof,st:Settle,now=Date.now()):ResultState{
  if(st?.void)return "void";
  if(st?.settled_at&&st.hit!=null)return st.hit?"hit":"miss";
  return Date.parse(pr.kickoff)>now?"upcoming":"waiting";
}

/** معرّفات TheSportsDB (ts-5109) ما تتعرضش كاسم دوري. */
export const showLeague=(k:string)=>!!k&&!/^ts-\d+$/i.test(k);

const W="\u2066",E="\u2069",n=(x:number|string)=>W+x+E;
const C={
  ar:{draw:"تعادل",head:(m:string)=>`هذا التوقع تختم قبل البداية بـ ${m}`,late:(m:string)=>`هذا التوقع تختم بعد البداية بـ ${m}`,
    pick:"اختيار الـ AI",count:(p:number,k:number,o:number)=>`${n(p+"%")} = تقريباً ${n(k)} من ${n(10)} ماتشات كيما هذي تصيب، و${n(o)} من ${n(10)} لا.`,
    res:{upcoming:"⏳ الماتش مازال ما بداش",waiting:"⏳ نستناو النتيجة الرسمية",hit:"✓ صاب",miss:"✗ ما صابش",void:"ماتش ملغي: ما يتحسبش"} as Record<ResultState,string>,
    h:"ساعة",m:"دقيقة",d:"يوم"},
  fr:{draw:"Match nul",head:(m:string)=>`Ce prono a été scellé ${m} avant le coup d'envoi`,late:(m:string)=>`Ce prono a été scellé ${m} après le coup d'envoi`,
    pick:"Choix de l'IA",count:(p:number,k:number,o:number)=>`${n(p+" %")} ≈ ${n(k)} matchs sur ${n(10)} comme celui-ci se réalisent, ${n(o)} sur ${n(10)} non.`,
    res:{upcoming:"⏳ Le match n'a pas commencé",waiting:"⏳ En attente du résultat officiel",hit:"✓ Juste",miss:"✗ Raté",void:"Match annulé : non compté"} as Record<ResultState,string>,
    h:"h",m:"min",d:"j"},
  en:{draw:"Draw",head:(m:string)=>`This forecast was sealed ${m} before kick-off`,late:(m:string)=>`This forecast was sealed ${m} after kick-off`,
    pick:"AI pick",count:(p:number,k:number,o:number)=>`${n(p+"%")} ≈ ${n(k)} in ${n(10)} matches like this come true, ${n(o)} in ${n(10)} don't.`,
    res:{upcoming:"⏳ The match hasn't started",waiting:"⏳ Waiting for the official result",hit:"✓ Right",miss:"✗ Wrong",void:"Match void: not counted"} as Record<ResultState,string>,
    h:"h",m:"min",d:"d"},
};

/** "2 ساعة و 15 دقيقة" / "2 h 15 min". */
export function duration(l:Lang,mins:number):string{
  const c=C[l]||C.en,a=Math.abs(mins);
  if(a<60)return `${n(a)} ${c.m}`;
  if(a<48*60){const h=Math.floor(a/60),m=a%60;return m?(l==="ar"?`${n(h)} ${c.h} و${n(m)} ${c.m}`:`${n(h)} ${c.h} ${n(m)} ${c.m}`):`${n(h)} ${c.h}`}
  return `${n(Math.round(a/1440))} ${c.d}`;
}

/** السطور اللي تتعرض فوق (بلا تفاصيل تقنية). العدد من 10 أولاً، والجهة الأخرى دايماً مكتوبة (hadaf-forecast-canon §4). */
export function proofLines(l:Lang,pr:Proof,st:Settle,now=Date.now()){
  const c=C[l]||C.en,mb=minutesBefore(pr);
  const head=mb==null?"":mb>=0?c.head(duration(l,mb)):c.late(duration(l,mb));
  const i=pr.pick==="home"?0:pr.pick==="draw"?1:pr.pick==="away"?2:-1;
  const who=i===0?pr.home:i===2?pr.away:i===1?c.draw:"";
  const pct=i>=0?Math.round((pr.p[i as 0|1|2]??0)*100):null;
  const k=pct==null?null:Math.round(pct/10);
  return {head,pickLabel:c.pick,who,pct,count:pct==null||k==null?"":c.count(pct,k,10-k),state:resultState(pr,st,now),result:c.res[resultState(pr,st,now)]};
}
