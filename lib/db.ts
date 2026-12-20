// عميل PostgREST بسيط. للخادم فقط. المفتاح لا يخرج أبدا للمتصفح.
// كل طلب يمر على guardedFetch: مهلة 8 ث للقراءة / 10 ث للكتابة، وتوقف 20 ث بعد 3 فشلات (lib/dbGuard.ts).
import {supaOrigin} from "./supa";
import {guardedFetch} from "./dbGuard";
export async function db<T=unknown>(path:string,init:RequestInit={}):Promise<T|null>{
  const url=supaOrigin(process.env.SUPABASE_URL),key=process.env.SUPABASE_SERVICE_KEY?.trim();
  if(!url||!key)return null;
  const r=await guardedFetch(`${url}/rest/v1/${path}`,{...init,headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
  if(!r||!r.ok)return null;
  try{return (await r.json()) as T}catch{return null}
}

// نسخة تُرجع الحالة والخطأ (للتمييز بين تكرار الاسم وغيره)
export async function dbRaw(path:string,init:RequestInit={}):Promise<{ok:boolean;status:number;json:any}>{
  const url=supaOrigin(process.env.SUPABASE_URL),key=process.env.SUPABASE_SERVICE_KEY?.trim();
  if(!url||!key)return {ok:false,status:0,json:null};
  const r=await guardedFetch(`${url}/rest/v1/${path}`,{...init,headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
  if(!r)return {ok:false,status:0,json:null};
  return {ok:r.ok,status:r.status,json:await r.json().catch(()=>null)};
}

// عدد السطور بلا ما نجيبوهم (Content-Range). ما يتأثرش بحد الـ1000 سطر تاع PostgREST.
export async function dbCount(path:string):Promise<number|null>{
  const url=supaOrigin(process.env.SUPABASE_URL),key=process.env.SUPABASE_SERVICE_KEY?.trim();
  if(!url||!key)return null;
  const r=await guardedFetch(`${url}/rest/v1/${path}`,{method:"HEAD",headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),Prefer:"count=exact",Range:"0-0"},cache:"no-store"});
  if(!r)return null;
  const n=Number((r.headers.get("content-range")||"").split("/")[1]);
  return Number.isFinite(n)?n:null;
}

// يجيب كل السطور صفحة بصفحة (PostgREST يقطع عند 1000). path لازم يكون فيه order ثابت.
export async function dbAll<T>(path:string,max=5000):Promise<T[]|null>{
  const out:T[]=[];
  for(let off=0;off<max;off+=1000){
    const r=await db<T[]>(`${path}&offset=${off}&limit=${Math.min(1000,max-off)}`);
    if(!r)return off?out:null;out.push(...r);if(r.length<1000)break;
  }
  return out;
}
