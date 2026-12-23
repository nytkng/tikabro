// «اسمع التحليل» (idea 039): جملة قصيرة يقراها التيليفون بصوتو (speechSynthesis، مجاني، بلا خدمة برّا).
// نفس الأرقام اللي في الصفحة، بالتكرارات الطبيعية ("تقريباً 6 مرات من 10") كيما يقول hadaf-forecast-canon.
// ما نقولوش "مضمون"، ما نذكروش رهان، والتوقع المختوم يتسمّى مختوم.
import type {Lang} from "./i18n";
export type Speech={home:string;away:string;h:number;d:number;a:number;hasDraw:boolean;sealed:boolean;post:boolean};
const ten=(p:number)=>Math.max(1,Math.min(9,Math.round(p/10)));
const clean=(s:string)=>s.replace(/[<>{}[\]\\]/g,"").replace(/\s+/g," ").trim().slice(0,60);
export function matchSpeech(lang:Lang,x:Speech):string{
  const home=clean(x.home),away=clean(x.away);
  const top=Math.max(x.h,x.a,x.hasDraw?x.d:-1);
  const fav=top===x.h?home:top===x.a?away:null;const n=ten(top);
  const close=top<45;
  if(lang==="fr"){
    const a=`${home} contre ${away}.`;
    const b=fav?`L'IA penche pour ${fav} : environ ${n} fois sur 10.`:`L'IA voit plutôt un match nul : environ ${n} fois sur 10.`;
    const c=close?" Match serré, rien n'est joué.":"";
    const d=x.hasDraw?` Le nul, environ ${ten(x.d)} fois sur 10.`:"";
    const e=x.post?" Le match est terminé : le résultat est sur la page.":x.sealed?" Ce pronostic est scellé avant le coup d'envoi et ne change plus.":"";
    return a+" "+b+c+d+e}
  if(lang==="en"){
    const a=`${home} versus ${away}.`;
    const b=fav?`The AI leans to ${fav}: about ${n} times in 10.`:`The AI leans to a draw: about ${n} times in 10.`;
    const c=close?" A close one, nothing is decided.":"";
    const d=x.hasDraw?` A draw, about ${ten(x.d)} times in 10.`:"";
    const e=x.post?" The match is over: the result is on the page.":x.sealed?" This pick was sealed before kick-off and cannot change.":"";
    return a+" "+b+c+d+e}
  const a=`${home} ضد ${away}.`;
  const b=fav?`الذكاء الاصطناعي يميل لـ ${fav}، تقريباً ${n} مرات من 10.`:`الذكاء الاصطناعي يميل للتعادل، تقريباً ${n} مرات من 10.`;
  const c=close?" ماتش متقارب، والو مازال ما تحسم.":"";
  const d=x.hasDraw?` التعادل، تقريباً ${ten(x.d)} مرات من 10.`:"";
  const e=x.post?" الماتش كمل، والنتيجة كاينة في الصفحة.":x.sealed?" هاد التوقع تختم قبل الماتش، وما يتبدلش.":"";
  return a+" "+b+c+d+e}
export const VOICE_LANG:Record<Lang,string>={ar:"ar",fr:"fr-FR",en:"en-US"};
