// توقيع هوية اللاعب (HMAC) بلا أي import تاع Next: يخدم في الـ Worker وفي node --test.
// lib/auth.ts يعاود يصدّر COOKIE و cookieValue و verifyCookie من هنا (نفس السلوك بالضبط).
export const enc=new TextEncoder();
export const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
export async function hmac(msg:string){
  // PLAYER_SECRET إن وُجد، وإلا نشتق سرا من مفتاح الخدمة (لا يخرج أبدا)
  const base=process.env.PLAYER_SECRET||("hadaf-player:"+(process.env.SUPABASE_SERVICE_KEY||"dev"));
  const k=await crypto.subtle.importKey("raw",enc.encode(base),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return hex(await crypto.subtle.sign("HMAC",k,enc.encode(msg)));
}
export const COOKIE="hadaf_p";
export const cookieValue=async(id:string)=>`${id}.${await hmac(id)}`;
export async function verifyCookie(v?:string):Promise<string|null>{
  if(!v)return null;const i=v.lastIndexOf(".");if(i<1)return null;
  const id=v.slice(0,i),sig=v.slice(i+1);
  if(!/^[0-9a-f-]{36}$/.test(id))return null;
  const want=await hmac(id);if(sig.length!==want.length)return null;
  let d=0;for(let j=0;j<want.length;j++)d|=sig.charCodeAt(j)^want.charCodeAt(j); // مقارنة بوقت ثابت
  return d===0?id:null;
}
/** يقرا كوكي من الطلب. كوكي مكسور (%E0…) = ماكانش (بلاصة URIError و 500). */
export function cookieFrom(req:Request,name:string):string|undefined{
  for(const part of (req.headers.get("cookie")??"").split(";")){
    const i=part.indexOf("=");
    if(i>0&&part.slice(0,i).trim()===name){try{return decodeURIComponent(part.slice(i+1).trim())}catch{return undefined}}
  }
}
