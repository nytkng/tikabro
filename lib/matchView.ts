// أرقام صفحة الماتش (V13-5 «الرادار المباشر»): مصدر واحد لكل نسبة في الصفحة.
// القاعدة (ثغرة التدقيق #1): كي يتختم التوقع، كل رقم (البطاقة الذهبية، علاش؟، وصف البحث، الأسواق) يجي من سطر الختم
// (جدول predictions)، ماشي من تقدير الوقت الحاضر في جدول matches. دوال صافية باش نختبروها بلا قاعدة بيانات.
import type {Match} from "./types";
import {t,type Lang} from "./i18n";
import {verdict} from "./verdict";

export type SealRow={p_home:number;p_draw:number|null;p_away:number;model_version:string;created_at:string;
  outcome?:string|null;hit?:boolean|null;settled_at?:string|null;void?:boolean|null};
export type Probs={h:number;d:number;a:number};
export type PickK="h"|"d"|"a";
export const SEAL_SELECT="p_home,p_draw,p_away,model_version,created_at,outcome,hit,settled_at,void";

/** 0.67 ولا 67 → 67 */
export const pct=(x:number|null|undefined)=>{const v=+(x??0)||0;return Math.round(v<=1?v*100:v)};
/** نسب الختم كأعداد صحيحة مجموعها 100 (الزايد يروح للضيف كيما كان). */
export function sealedProbs(r:Pick<SealRow,"p_home"|"p_draw"|"p_away">):Probs{
  const h=pct(r.p_home),d=pct(r.p_draw);return {h,d,a:Math.max(0,100-h-d)};
}
export const pickOf=(p:Probs):PickK=>p.h>=p.a&&p.h>=p.d?"h":p.a>p.d?"a":"d";

/** الماتش كيما يتعرض: بعد الختم، النسب من الختم، والأسواق غير المختومة (ext) تتنحّى باش ما يبانش رقم ثاني. */
export function applySeal<M extends Pick<Match,"probs"|"ext">>(m:M,seal:SealRow|null):M&{sealed:boolean}{
  if(!seal)return {...m,sealed:false};
  return {...m,probs:sealedProbs(seal),ext:undefined,sealed:true};
}

/** وقت الماتش: مع الـ AI ولا ضدو، مؤقت. ما نقولو حتى حاجة كي النتيجة متعادلة. */
export function liveCall(state:Match["state"],score:[number,number]|null|undefined,pick:PickK|null):"with"|"against"|"level"|null{
  if(state!=="live"||!score||!pick)return null;
  if(score[0]===score[1])return "level";
  const lead:PickK=score[0]>score[1]?"h":"a";
  return lead===pick?"with":"against";
}
/** بعد النهاية: الختم الرسمي برك (settled_at + hit من التسوية)، ماشي حسابنا من النتيجة. */
export function stampOf(seal:SealRow|null,state:Match["state"]):"right"|"wrong"|"pending"|"void"|null{
  if(!seal)return null;
  if(seal.void)return "void";
  if(seal.settled_at&&seal.hit!=null)return seal.hit?"right":"wrong";
  return state==="post"?"pending":null;
}
export const outOf10=(p:number)=>Math.max(0,Math.min(10,Math.round(p/10)));

const C={
 ar:{sealed:"توقع الـ AI المختوم",draft:"تقدير الـ AI، مازال ما تختمش",count:(n:number)=>`من 10 ماتشات كيما هذي، يصرا هذا فـ ${n} تقريبا`,other:(n:number)=>`وفـ ${n} من 10 ما يصراش`,
  sealedAt:"تختم قبل البداية",pre:"⏳ أولي، يتبدل حتى الختم",verify:"تحقق من الختم",with:"دروك: مع الـ AI (مؤقت)",against:"دروك: ضد الـ AI (مؤقت)",level:"دروك: تعادل، مازال ما تحسمش",
  right:"✓ صاب",wrong:"✗ غلط",pending:"⏳ نستناو النتيجة الرسمية",void:"ملغى، ما يتحسبش",official:"حسب التسوية الرسمية",ticket:"تذكرة الختم (ستوري)",three:"الاحتمالات",two:"الاحتمالات",
  fromSeal:"أرقام الختم، ما تتبدلش",fromNow:"تقدير الوقت الحاضر، يتبدل حتى الختم",of10:"من 10"},
 fr:{sealed:"Pronostic scellé de l'IA",draft:"Estimation de l'IA, pas encore scellée",count:(n:number)=>`Sur 10 matchs comme celui-ci, ça arrive environ ${n} fois`,other:(n:number)=>`et ${n} fois sur 10, non`,
  sealedAt:"Scellé avant le coup d'envoi",pre:"⏳ Préliminaire, change jusqu'au scellé",verify:"Vérifier le sceau",with:"Pour l'instant : avec l'IA (provisoire)",against:"Pour l'instant : contre l'IA (provisoire)",level:"Égalité pour l'instant, rien n'est joué",
  right:"✓ Juste",wrong:"✗ Faux",pending:"⏳ En attente du résultat officiel",void:"Annulé, non compté",official:"Selon le résultat officiel",ticket:"Ticket du sceau (story)",three:"Les trois issues",two:"Les deux issues",
  fromSeal:"Chiffres du sceau, ils ne changent plus",fromNow:"Estimation actuelle, change jusqu'au scellé",of10:"sur 10"},
 en:{sealed:"Sealed AI prediction",draft:"AI estimate, not sealed yet",count:(n:number)=>`In 10 matches like this, it happens about ${n} times`,other:(n:number)=>`and ${n} in 10 it doesn't`,
  sealedAt:"Sealed before kick-off",pre:"⏳ Preliminary, changes until sealed",verify:"Verify the seal",with:"Right now: with the AI (provisional)",against:"Right now: against the AI (provisional)",level:"Level right now, nothing decided",
  right:"✓ Right",wrong:"✗ Wrong",pending:"⏳ Waiting for the official result",void:"Void, not counted",official:"From the official result",ticket:"Sealed ticket (story)",three:"All three outcomes",two:"Both outcomes",
  fromSeal:"Sealed numbers, they no longer change",fromNow:"Current estimate, changes until sealed",of10:"in 10"},
};
export const radarCopy=(l:Lang)=>C[l]||C.ar;

/** نص البطاقة الذهبية من نفس النسب اللي تتعرض في كل الصفحة. */
export function sealedCardText(p:Probs,o:{home:string;away:string;lang:Lang;sealed:boolean;three:boolean}){
  const c=radarCopy(o.lang),k=pickOf(p),v=p[k],n=outOf10(v);
  const pick=k==="h"?t(o.lang,"win",{t:o.home}):k==="a"?t(o.lang,"win",{t:o.away}):t(o.lang,"draw");
  const vd=verdict([p.h/100,p.d/100,p.a/100],o.three,o.home,o.away,o.lang);
  return {ribbon:o.sealed?c.sealed:c.draft,pickKey:k,pick,pct:v,n10:n,line:`${c.count(n)}${o.lang==="ar"?"، ":", "}${c.other(10-n)}.`,head:vd.head,sub:vd.sub,tier:vd.tier,tone:vd.tone};
}

/** أسطر «علاش؟» (كانت داخل WhyCard): elo اختياري. تستعمل m.probs، يعني لازم تجي بعد applySeal. */
type Rec3={w:number;d:number;l:number};
const rec=(s?:string|null):Rec3|null=>{if(!s||!/^\d+(-\d+){1,2}$/.test(s))return null;const a=s.split("-").map(Number);return a.length===3?{w:a[0],d:a[1],l:a[2]}:{w:a[0],d:0,l:a[1]}};
export function whyLines(m:Pick<Match,"probs"|"home"|"away"|"homeRec"|"awayRec">,elo:{eh:number|null;ea:number|null;nh:number;na:number}|null,lang:Lang):string[]{
  const p=m.probs;if(!p)return [];
  const lines:string[]=[];
  const fav=p.h>=p.a?m.home:m.away,dog=p.h>=p.a?m.away:m.home,fp=Math.max(p.h,p.a);
  if(elo&&elo.eh!==null&&elo.ea!==null&&elo.nh>=3&&elo.na>=3){const g=Math.round(Math.abs(elo.eh-elo.ea));const up=elo.eh>=elo.ea?m.home:m.away;
    lines.push(g<25?t(lang,"w.even",{g}):t(lang,"w.elo",{t:up,g,n:Math.min(elo.nh,elo.na)}))}
  const rh=rec(m.homeRec),ra=rec(m.awayRec);
  const fmt=(r:Rec3)=>r.d?t(lang,"w.rec_d",r):t(lang,"w.rec",r);
  if(rh&&ra)lines.push(t(lang,"w.season",{h:m.home,rh:fmt(rh),a:m.away,ra:fmt(ra)}));
  lines.push(t(lang,"w.home",{t:m.home}));
  if(p.d>=28)lines.push(t(lang,"w.drawy",{p:p.d}));
  else if(fp<50)lines.push(t(lang,"w.open",{f:fav,p:fp,d:dog}));
  else lines.push(t(lang,"w.fav",{f:fav,p:fp,n:Math.round((100-fp)/10)}));
  return lines;
}
