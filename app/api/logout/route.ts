import {NextResponse} from "next/server";
import {COOKIE,MARK} from "@/lib/auth";
export async function POST(req:Request){
  const res=NextResponse.redirect(new URL("/",req.url),303);
  res.cookies.set(COOKIE,"",{path:"/",maxAge:0});
  res.cookies.set(MARK,"",{path:"/",maxAge:0});
  return res;
}
