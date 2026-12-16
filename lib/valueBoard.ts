// لوحة "الـ AI ضد السوق" (مشتركة بين /value و ملخص /me): نفس القاعدة المتعلّمة ونفس المعايرة، ونفس الذاكرة المؤقتة.
import {db,dbAll} from "./db";
import {memo} from "./memo";
import {calTable,calibrate} from "./arena";
import {learn,flag,type Row,type Rule} from "./valueRule";
export type R={match_id:string;league:string|null;kickoff:string;home:string;away:string;m_home:number|null;m_draw:number|null;m_away:number|null;mkt_home:number;mkt_draw:number|null;mkt_away:number;outcome?:string|null};
export function cal(t:Map<string,number>,r:R):R{
  if(r.m_home==null||r.m_away==null)return r;
  const [h,d,a]=calibrate(t,r.league,[r.m_home,r.m_draw??0,r.m_away]);return {...r,m_home:h,m_draw:r.m_draw==null?null:d,m_away:a};
}
export const row=(r:R):Row=>({kickoff:r.kickoff,m:[r.m_home,r.m_draw,r.m_away],mk:[r.mkt_home,r.mkt_draw,r.mkt_away],outcome:r.outcome});
export const best=(r:R,rule:Rule)=>flag(row(r),rule);
export const SEL="match_id,league,kickoff,home,away,m_home,m_draw,m_away,mkt_home,mkt_draw,mkt_away";
/** القيم الجاية (مرتبة من الأقوى) + السجل المعاير + القاعدة المتعلّمة */
export async function valueBoard(){
  const now=new Date().toISOString(),since=new Date(Date.now()-90*864e5).toISOString();
  const [up,hist]=await Promise.all([
    memo("value-up",60e3,()=>db<R[]>(`predictions?kickoff=gte.${encodeURIComponent(now)}&mkt_home=not.is.null&select=${SEL}&order=kickoff.asc&limit=300`).catch(()=>null)),
    memo("value-hist",10*60e3,()=>dbAll<R>(`predictions?kickoff=gte.${encodeURIComponent(since)}&kickoff=lt.${encodeURIComponent(now)}&mkt_home=not.is.null&settled_at=not.is.null&void=eq.false&select=${SEL},outcome&order=match_id.asc`,10000).catch(()=>null)),
  ]);
  const ct=await calTable();
  const H=(hist||[]).map(r=>cal(ct,r));
  const L=learn(H.map(row));const rule:Rule=L.rule;
  // الجاية برك: نحّيو أي ماتش بدا (الذاكرة المؤقتة تقدر تخلّي ماتش بدا قبل دقيقة)
  const t0=Date.now();
  const ups=(up||[]).filter(r=>Date.parse(r.kickoff)>t0&&!r.outcome).map(r=>cal(ct,r)).map(r=>({r,v:best(r,rule)})).filter(x=>x.v).sort((a,b)=>b.v!.g-a.v!.g);
  return {H,L,rule,ups};
}
