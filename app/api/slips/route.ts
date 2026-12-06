// حالة ونتيجة ماتشات القسائم المحفوظة (للتقييم بعد الماتش). عام: بيانات ماتشات برك.
import {NextResponse} from "next/server";
import {db} from "@/lib/db";
export async function GET(req:Request){
  const e=(new URL(req.url).searchParams.get("e")||"").split(",").filter(x=>/^\d{3,12}$/.test(x)).slice(0,150);
  if(!e.length)return NextResponse.json([]);
  const r=await db<{eid:string;state:string;score_h:number|null;score_a:number|null}[]>(`matches?eid=in.(${e.join(",")})&select=eid,state,score_h,score_a`);
  return NextResponse.json(r||[],{headers:{"Cache-Control":"public, max-age=60"}});
}
