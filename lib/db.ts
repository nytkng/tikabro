// عميل PostgREST بسيط. للخادم فقط. المفتاح لا يخرج أبدا للمتصفح.
import {supaOrigin} from "./supa";
export async function db<T=unknown>(path:string,init:RequestInit={}):Promise<T|null>{
  const url=supaOrigin(process.env.SUPABASE_URL),key=process.env.SUPABASE_SERVICE_KEY?.trim();
  if(!url||!key)return null;
  const r=await fetch(`${url}/rest/v1/${path}`,{...init,headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
  if(!r.ok)return null;
  return (await r.json()) as T;
}

// نسخة تُرجع الحالة والخطأ (للتمييز بين تكرار الاسم وغيره)
export async function dbRaw(path:string,init:RequestInit={}):Promise<{ok:boolean;status:number;json:any}>{
  const url=supaOrigin(process.env.SUPABASE_URL),key=process.env.SUPABASE_SERVICE_KEY?.trim();
  if(!url||!key)return {ok:false,status:0,json:null};
  try{
    const r=await fetch(`${url}/rest/v1/${path}`,{...init,headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
    return {ok:r.ok,status:r.status,json:await r.json().catch(()=>null)};
  }catch{return {ok:false,status:0,json:null}}
}

// عدد السطور بلا ما نجيبوهم (Content-Range). ما يتأثرش بحد الـ1000 سطر تاع PostgREST.
export async function dbCount(path:string):Promise<number|null>{
  const url=supaOrigin(process.env.SUPABASE_URL),key=process.env.SUPABASE_SERVICE_KEY?.trim();
  if(!url||!key)return null;
  try{
    const r=await fetch(`${url}/rest/v1/${path}`,{method:"HEAD",headers:{apikey:key,...(key.startsWith("sb_")?{}:{Authorization:`Bearer ${key}`}),Prefer:"count=exact",Range:"0-0"},cache:"no-store"});
    const n=Number((r.headers.get("content-range")||"").split("/")[1]);
    return Number.isFinite(n)?n:null;
  }catch{return null}
}
