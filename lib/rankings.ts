// /rankings: الفرز رجال/سيدات/جامعات/شباب من أسماء الدوريات، وقراءة sql/067 (300 سطر صغير بدل 4,500 ماتش).
import {db} from "./db";
import {memo} from "./memo";
export type RankRow={key:string;team:string;elo:number;n:number;slug?:string|null;league?:string|null;logo?:string|null;tags?:string|null};
export type Kind="men"|"women"|"college"|"youth";
const WOMEN=/women|feminine|w\b|\.w\.|wsl|nwsl|liga.f|frauen|d1.arkema|womens/i,COLLEGE=/ncaa|college/i,YOUTH=/u17|u19|u20|u21|u23|youth/i;
export function kindOf(tags:string|null|undefined):Kind{const g=tags||"";return WOMEN.test(g)?"women":COLLEGE.test(g)?"college":YOUTH.test(g)?"youth":"men"}
// tab "all" = الكل؛ غير هكا الفرق اللي من نفس النوع، أول 100.
export function pickTab<T extends {tags?:string|null}>(rows:T[],tab:string,max=100):T[]{return rows.filter(r=>tab==="all"||kindOf(r.tags)===tab).slice(0,max)}
// قراءة واحدة من sql/067. null = الدالة مازال ما تطبّقتش ولا القاعدة طاحت → الصفحة ترجع للطريقة القديمة.
// 10 دقايق في نفس الـ isolate: التقييمات تتبدّل كل 10 دقايق (hadaf-learn) والنتيجة صغيرة (~300 سطر).
export async function rankingsRpc(sport:string):Promise<RankRow[]|null>{
  return memo(`rankings:${sport}`,10*60e3,async()=>{const r=await db<RankRow[]>("rpc/hadaf_rankings",{method:"POST",body:JSON.stringify({p_sport:sport})});
    if(!Array.isArray(r))throw new Error("rankings rpc");return r}).catch(()=>null);
}
