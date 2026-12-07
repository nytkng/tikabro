// خطوط صور المشاركة (Cairo عربي + لاتيني) + تنظيف الأسماء. العربية تتشكّل بـ arLine.
import {AR,LA} from "./fonts/ogData";
import {arLine} from "./arShape";
type F={name:string;data:ArrayBuffer;weight:700;style:"normal"};
let cache:F[]|null=null;
const buf=(b:string)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
export function ogFonts():F[]{
  return cache||=[{name:"CairoLa",data:buf(LA),weight:700,style:"normal"},{name:"CairoAr",data:buf(AR),weight:700,style:"normal"}];
}
export const OG_FAMILY="CairoLa, CairoAr";
// اسم فريق/لاعب: حروف لاتينية وعربية برك، مقصوص، ومشكّل للعرض.
export function nm(s:string|null|undefined,max=24,fb="-"):string{
  const t=(s||"").replace(/[^\x20-\x7EÀ-ɏ؀-ۿ]/g,"").replace(/\s+/g," ").trim().slice(0,max).trim();
  return t?arLine(t):fb;
}
export {arLine};
import {hasAr} from "./arShape";
// "المضيف - الضيف": كي يكونو الزوج بالعربية، المضيف يبان على اليمين.
export function vs(h:string,a:string,max=22):string{
  return hasAr(h)&&hasAr(a)?nm(a,max)+" - "+nm(h,max):nm(h,max)+" - "+nm(a,max);
}
