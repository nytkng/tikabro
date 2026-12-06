import {memo} from "@/lib/memo";
import {fetchDay} from "./espn";
import {sample} from "./sample";
import {dayFromDB} from "./feed";
export const isDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s));
export async function getDay(date:string){
  // ذاكرة مؤقتة 45 ثانية لكل يوم: الرادار والتنبيهات يقراو 3 أيام من كل الرياضات (آلاف الماتشات)
  return memo(`getDay:${date}`,45e3,()=>getDayRaw(date));
}
async function getDayRaw(date:string){
  const fromDb=await dayFromDB(date).catch(()=>null);
  if(fromDb)return fromDb;
  const m=await fetchDay(date);
  return m.length?m:sample(date);
}
