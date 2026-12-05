// منطق تنبيهات الفرق في المتصفح: نفس المفتاح بين زر صفحة المباراة وصفحة /alerts، باش الحالة تبقى متزامنة.
import {VAPID_PUBLIC} from "@/lib/push";
export const TA_KEY="hadaf_team_alerts";
export const TA_MIN=70;
const u8=(s:string)=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))};
export const taList=():string[]=>{try{return JSON.parse(localStorage.getItem(TA_KEY)||"[]")}catch{return[]}};
export const taSupported=()=>typeof window!=="undefined"&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
/** يرجع القائمة الجديدة، ولا "denied" / "error". */
export async function taToggle(team:string,list:string[]):Promise<string[]|"denied"|"error">{
  const on=!list.includes(team);
  try{
    if(Notification.permission!=="granted"&&(await Notification.requestPermission())!=="granted")return "denied";
    const reg=await navigator.serviceWorker.register("/sw.js");await navigator.serviceWorker.ready;
    const sub=(await reg.pushManager.getSubscription())||(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID_PUBLIC)}));
    const r=await fetch("/api/alerts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:sub.toJSON().endpoint,team,min_pct:TA_MIN,on})});
    if(!r.ok)return "error";
    const next=on?[...list.filter(x=>x!==team),team]:list.filter(x=>x!==team);
    try{localStorage.setItem(TA_KEY,JSON.stringify(next.slice(-30)))}catch{}
    return next;
  }catch{return "error"}
}
