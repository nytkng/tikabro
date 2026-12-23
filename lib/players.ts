// أسماء اللاعبين بالعربية وصورهم الحرّة (V19 «الوجوه والأسماء»).
// المصدر: جدول players_wd (sql/063) اللي يعمّرو scripts/players_wd.py كل سيمانة من Wikidata (CC0)
// و Wikimedia Commons (رخصة كل صورة وحدها، بلا حقوق شخصية)، ونفس الشي dataset عمومي tikabro/hadaf-players.
// قراءة وحدة صغيرة لكل ماتش (rpc/hadaf_players، 80 رقم أقصى، بالمفتاح). إذا طاحت = الأسماء اللاتينية والقميص كيما قبل.
import {db} from "./db";
import type {Lang} from "./i18n";

export type WP={ar?:string;fr?:string;en?:string;img?:string;by?:string;lic?:string;src?:string};
type Row={espn_id:number|string;ar?:string|null;fr?:string|null;en?:string|null;img?:string|null;img_by?:string|null;img_lic?:string|null;img_src?:string|null};

export const LIC=/^(cc0( 1\.0)?|public domain|pd|cc[ -]by( |-)(\d\.\d|\d)( \w+)?|cc[ -]by-sa( |-)(\d\.\d|\d)( \w+)?)$/i;
const txt=(v:unknown,n:number)=>typeof v==="string"?v.replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e<>]/g,"").trim().slice(0,n):"";

/* سطور القاعدة → خريطة نظيفة. صورة تتعرض غير كي: الرابط من upload.wikimedia.org، الرخصة حرّة، الصاحب معروف، وصفحة الملف موجودة */
export function cleanRows(rows:unknown):Map<string,WP>{
 const out=new Map<string,WP>();if(!Array.isArray(rows))return out;
 for(const r of rows as Row[]){const id=String(r?.espn_id??"");if(!/^\d{1,9}$/.test(id))continue;
  const ar=txt(r.ar,60),fr=txt(r.fr,60),en=txt(r.en,60),img=txt(r.img,300),by=txt(r.img_by,60),lic=txt(r.img_lic,40),src=txt(r.img_src,300);
  const w:WP={};if(ar&&/[\u0600-\u06FF]/.test(ar))w.ar=ar;if(fr)w.fr=fr;if(en)w.en=en;
  if(/^https:\/\/upload\.wikimedia\.org\/[^\s"'()]+$/.test(img)&&by&&LIC.test(lic)&&/^https:\/\/commons\.wikimedia\.org\/[^\s"'()]+$/.test(src)){w.img=img;w.by=by;w.lic=lic;w.src=src}
  if(Object.keys(w).length)out.set(id,w)}
 return out}

type Q=(path:string,init:RequestInit)=>Promise<unknown>;
export async function loadPlayers(ids:string[],q:Q=(p,i)=>db(p,i)):Promise<Map<string,WP>>{
 const want=[...new Set(ids.filter(x=>/^\d{1,9}$/.test(x)))].slice(0,80);if(!want.length)return new Map();
 try{return cleanRows(await q("rpc/hadaf_players",{method:"POST",body:JSON.stringify({p_ids:want.map(Number)})}))}catch{return new Map()}}

/* الاسم حسب اللغة: بالعربية غير إذا Wikidata عندها اسم عربي؛ ما نكتبوش ترجمة حرفية من عندنا */
export function localName(w:WP|undefined,lang:Lang,latin:string,short:string):{n:string;sn:string}{
 if(lang==="ar"&&w?.ar){const parts=w.ar.split(" ").filter(Boolean);return{n:w.ar,sn:parts.length>1?parts[parts.length-1]:w.ar}}
 return{n:latin,sn:short}}
