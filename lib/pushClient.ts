"use client";
// اشتراك Web Push على هذا الجهاز (يطلب الإذن مرة وحدة). يرجّع null كي ما يكونش مدعوم ولا رفض.
import {VAPID_PUBLIC} from "@/lib/push";
const u8=(s:string)=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))};
export const pushSupported=()=>typeof window!=="undefined"&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
export async function pushSub():Promise<PushSubscriptionJSON|"denied"|null>{
  if(!pushSupported())return null;
  if(Notification.permission!=="granted"&&(await Notification.requestPermission())!=="granted")return "denied";
  const reg=await navigator.serviceWorker.register("/sw.js");await navigator.serviceWorker.ready;
  const sub=(await reg.pushManager.getSubscription())||(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID_PUBLIC)}));
  return sub.toJSON();
}
