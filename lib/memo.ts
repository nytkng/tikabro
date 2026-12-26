// ذاكرة مؤقتة داخل نفس الـ isolate (Cloudflare يعاود يستعمل نفس النسخة لطلبات متتالية).
// توفّر وقت المعالج: البيانات اللي ما تتبدلش كل ثانية ما نعاودوش نجيبوها ونفكّوها في كل طلب.
// الذاكرة محدودة (128 MB للـ isolate في الخطة المجانية، وكي تتعدّى يموتو كل الطلبات اللي راهم يخدمو):
// 1) اللي فاتت مدّتو ينمسح (قبل كان يبقى حتى يوصلو 200 مفتاح، حتى أيام كاملة بآلاف الماتشات)؛
// 2) ميزانية بالسطور (طول المصفوفات): كي نتعدّاوها نمسحو الأقدم استعمالاً أولاً.
type E={at:number;exp:number;w:number;v:unknown;p?:Promise<unknown>};
const M=new Map<string,E>();
export const MEMO_MAX_KEYS=150;
export const MEMO_MAX_WEIGHT=25000; // ~25k سطر ≈ 25 MB على الأكثر (أكبر وحدة: value-hist حتى 10,000)
let W=0;
// وزن تقريبي: عدد السطور (مصفوفة، ولا مصفوفات داخل كائن/مصفوفة من مستوى واحد)، والباقي 1.
export function weigh(v:unknown):number{
  if(Array.isArray(v)){let n=v.length;for(const x of v)if(Array.isArray(x))n+=x.length;return Math.max(1,n)}
  if(v&&typeof v==="object"){let n=1;for(const x of Object.values(v as Record<string,unknown>))if(Array.isArray(x))n+=x.length;return n}
  return 1;
}
function drop(k:string){const e=M.get(k);if(e){W-=e.w;M.delete(k)}}
function trim(now:number){
  for(const [k,e] of M)if(!e.p&&e.exp<=now)drop(k);
  for(const [k,e] of M){if(M.size<=MEMO_MAX_KEYS&&W<=MEMO_MAX_WEIGHT)break;if(!e.p)drop(k)}
}
export async function memo<T>(key:string,ttlMs:number,fn:()=>Promise<T>):Promise<T>{
  const now=Date.now(),e=M.get(key);
  if(e&&(e.p||now<e.exp)){
    if(e.p)return e.p as Promise<T>;
    M.delete(key);M.set(key,e); // آخر واحد استعملناه يروح للتالي، باش المسح يبدا بالأقدم
    return e.v as T;
  }
  if(e)drop(key);
  const p=fn().then(v=>{drop(key);const w=weigh(v);
    if(w<=MEMO_MAX_WEIGHT){M.set(key,{at:Date.now(),exp:Date.now()+ttlMs,w,v});W+=w;trim(Date.now())}
    return v},err=>{drop(key);throw err});
  M.set(key,{at:now,exp:now+ttlMs,w:0,v:undefined,p});
  trim(now);
  return p;
}
// للفحص و /api/health: كم مفتاح وكم سطر راهم في الذاكرة (أرقام برك، بلا محتوى).
export function memoStats(){return {keys:M.size,rows:W}}
export function memoClear(){M.clear();W=0}
