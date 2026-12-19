// الحصيلة المثبوتة لصفحات Next (صفحة الماتش): «كي قال الـ AI 80%+ في هاد البطولة، صاب 451 من 481».
// نفس الحساب ونفس الجمل تاع public/s/trust.js (الصفحة الثابتة "/")؛ tests/proven.test.ts يشغّل الجوج ويتأكد بلي ما يتفرقوش.
// البيانات: rpc/hadaf_trust (sql/056). ما كاش = ما يبان والو. (lib/trust.ts = ثقة الدوري القديمة من ai_summary، حاجة أخرى.)
import {db} from "./db";
import {memo} from "./memo";
import type {Lang} from "./i18n";

export type Cell=[number,number];
export type TrustBands={d:number;a:Record<string,Cell>;s:Record<string,Record<string,Cell>>;l:Record<string,Record<string,Cell>>};
export type Band="80"|"70"|"60"|"50"|"0";
export type Proof={b:Band;n:number;w:number;sc:""|"l"|"s";r:number|null;weak:boolean};

export const THREE:Record<string,1>={soccer:1,rugby:1,"rugby-league":1};
export const MIN=30;
const LOW:Record<Band,number>={"80":0.80,"70":0.70,"60":0.60,"50":0.50,"0":0};
export const top=(p:number[],s:string)=>Math.max(+p[0]||0,THREE[s]?+p[1]||0:0,+p[2]||0);
export const band=(t:number):Band=>t>=0.80?"80":t>=0.70?"70":t>=0.60?"60":t>=0.50?"50":"0";

/** رياضة الموقع → رياضة القاعدة (football = soccer، american = football) */
export const dbSport=(s:string)=>s==="football"?"soccer":s==="american"?"football":s;
/** الاحتمالات تجي ساعات بالمية (71) وساعات بالكسور (0.71) */
export const frac=(p:{h:number;d?:number|null;a:number})=>{const d=p.d||0,k=Math.max(p.h,d,p.a)>1?100:1;return [p.h/k,d/k,p.a/k]};

export function proof(tr:TrustBands|null,m:{s:string;sl?:string|null},p:number[]|null):Proof|null{
  if(!tr||!p)return null;
  const b=band(top(p,m.s)),L=m.sl?tr.l?.[m.sl]:undefined,S=tr.s?.[m.s];
  let c:Cell|null=null,sc:""|"l"|"s"="";
  if(L?.[b]&&L[b][0]>=MIN){c=L[b];sc="l"}else if(S?.[b]&&S[b][0]>=MIN){c=S[b];sc="s"}
  if(!c)return {b,n:0,w:0,sc:"",r:null,weak:false};
  const n=+c[0],w=+c[1],r=n?w/n:0;
  return {b,n,w,sc,r,weak:b!=="0"&&r<LOW[b]-0.08};
}
export const clear=(pf:Proof|null)=>!!(pf&&pf.n&&!pf.weak&&(pf.b==="80"||pf.b==="70")&&(pf.r??0)>=0.75);

const SP:Record<"ar"|"fr"|"en",Record<string,string>>={
  ar:{soccer:"كرة القدم",basketball:"السلة",hockey:"الهوكي",football:"الكرة الأمريكية",baseball:"البيسبول",handball:"كرة اليد",volleyball:"الطائرة",rugby:"الرغبي",lacrosse:"اللاكروس"},
  fr:{soccer:"le football",basketball:"le basket",hockey:"le hockey",football:"le foot US",baseball:"le baseball",handball:"le handball",volleyball:"le volley",rugby:"le rugby",lacrosse:"la crosse"},
  en:{soccer:"football",basketball:"basketball",hockey:"hockey",football:"American football",baseball:"baseball",handball:"handball",volleyball:"volleyball",rugby:"rugby",lacrosse:"lacrosse"}};
const N=(x:string|number)=>"\u2066"+x+"\u2069";
const BL:Record<"ar"|"fr"|"en",Record<Band,string>>={
  ar:{"80":"80% ولا أكثر","70":"بين 70 و 80%","60":"بين 60 و 70%","50":"بين 50 و 60%","0":"أقل من 50%"},
  fr:{"80":"80 % ou plus","70":"entre 70 et 80 %","60":"entre 60 et 70 %","50":"entre 50 et 60 %","0":"moins de 50 %"},
  en:{"80":"80% or more","70":"70–80%","60":"60–70%","50":"50–60%","0":"under 50%"}};
type X={said:(b:Band,w:string)=>string;l:string;s:(k:string)=>string;right:(w:number,n:number)=>string;out:(k:number)=>string;few:string;weak:string;short:(w:number,n:number)=>string};
export const TX:Record<"ar"|"fr"|"en",X>={
  ar:{said:(b,w)=>"📊 كي قال الـ AI "+BL.ar[b]+" "+w+": ",l:"في هاد البطولة",s:k=>"في "+(SP.ar[k]||k),
    right:(w,n)=>"صاب "+N(w)+" من "+N(n),out:k=>"يعني حوالي "+N(k)+" من "+N(10),
    few:"📊 مازال ما عندناش 30 ماتش مختوم كيما هادا باش نعطيو رقم مثبوت.",weak:"⚠️ الـ AI ضعيف في هاد النوع من الماتشات لدركا",short:(w,n)=>N(w+"/"+n)},
  fr:{said:(b,w)=>"📊 Quand l'IA a dit "+BL.fr[b]+" "+w+" : ",l:"dans cette ligue",s:k=>"dans "+(SP.fr[k]||k),
    right:(w,n)=>N(w)+" justes sur "+N(n),out:k=>"soit environ "+N(k)+" sur "+N(10),
    few:"📊 Pas encore 30 matchs scellés de ce type pour donner un chiffre prouvé.",weak:"⚠️ L'IA est faible sur ce type de match pour l'instant",short:(w,n)=>N(w+"/"+n)},
  en:{said:(b,w)=>"📊 When the AI said "+BL.en[b]+" "+w+": ",l:"in this league",s:k=>"in "+(SP.en[k]||k),
    right:(w,n)=>"right "+N(w)+" of "+N(n),out:k=>"about "+N(k)+" in "+N(10),
    few:"📊 Not yet 30 sealed matches like this one to give a proven number.",weak:"⚠️ The AI is weak on this kind of match for now",short:(w,n)=>N(w+"/"+n)}};

export function line(pf:Proof|null,m:{s:string},lang:string):string{
  const X=TX[lang as "ar"]||TX.en;if(!pf)return "";if(!pf.n)return X.few;
  return X.said(pf.b,pf.sc==="l"?X.l:X.s(m.s))+X.right(pf.w,pf.n)+" ("+X.out(Math.round((pf.r??0)*10))+")";
}

/** صفحة الماتش: السطر + تحذير الضعف، من رياضة الموقع والاحتمالات كيما هوما */
export function provenFor(tr:TrustBands|null,sport:string,slug:string|null|undefined,p:{h:number;d?:number|null;a:number}|null,lang:Lang){
  if(!tr||!p)return null;
  const s=dbSport(sport),pf=proof(tr,{s,sl:slug??null},frac(p));
  if(!pf)return null;
  return {pf,text:line(pf,{s},lang),weak:pf.weak?(TX[lang as "ar"]||TX.en).weak:null};
}

/** 30 دقيقة في نفس الـ isolate: الحصيلة تتبدل غير كي تتحسم ماتشات */
export async function getTrustBands():Promise<TrustBands|null>{
  return memo("hadaf_trust",30*60e3,async()=>{
    const j=await db<TrustBands>("rpc/hadaf_trust",{method:"POST",body:"{}"});
    return j&&typeof j==="object"&&j.a?j:null;
  }).catch(()=>null);
}
