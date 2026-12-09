// "/" تتقدّم كملف ثابت (public/index.html) من Cloudflare بلا Worker: مجانية وبلا حد، حتى كي يجيو آلاف من اللايف.
// هذي الصفحة احتياط برك: إذا وصل طلب "/" للـ Worker لأي سبب، نبعثوه للنسخة الكاملة /home بنفس الفلاتر.
import {redirect} from "next/navigation";
export const dynamic="force-dynamic";
export default async function Root({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const sp=await searchParams,p=new URLSearchParams();
  for(const [k,v] of Object.entries(sp))if(typeof v==="string")p.set(k,v);
  const q=p.toString();redirect(q?`/home?${q}`:"/home");
}
