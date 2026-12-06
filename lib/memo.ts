// ذاكرة مؤقتة داخل نفس الـ isolate (Cloudflare يعاود يستعمل نفس النسخة لطلبات متتالية).
// توفّر وقت المعالج: البيانات اللي ما تتبدلش كل ثانية ما نعاودوش نجيبوها ونفكّوها في كل طلب.
type E={at:number;v:unknown;p?:Promise<unknown>};
const M=new Map<string,E>();
export async function memo<T>(key:string,ttlMs:number,fn:()=>Promise<T>):Promise<T>{
  const now=Date.now(),e=M.get(key);
  if(e&&now-e.at<ttlMs){if(e.p)return e.p as Promise<T>;return e.v as T}
  const p=fn().then(v=>{M.set(key,{at:Date.now(),v});return v},err=>{M.delete(key);throw err});
  M.set(key,{at:now,v:undefined,p});
  if(M.size>200){const k=M.keys().next().value;if(k)M.delete(k)}
  return p;
}
