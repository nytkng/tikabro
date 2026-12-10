// CSP بـ nonce: كل طلب ياخذ رقم عشوائي، وغير السكريبتات اللي تحمله تخدم. هكذا ما يقدرش حد يحقن JavaScript.
import {NextResponse,type NextRequest} from "next/server";
export function middleware(req:NextRequest){
  // /home بلا فلاتر = نفس "/" الثابتة لكن ثقيلة على المعالج (Error 1102 في الخطة المجانية).
  // المتصفح (autocomplete) كان يفتح /home مباشرة: نحوّلوه لـ "/" (ملف ثابت، 0 معالج). ?h=1 يمنع أي حلقة مع gate.js قديم في الكاش.
  // كل /home (حتى بالفلاتر ?d ?l ?s ?live) يروح لـ "/" الثابتة اللي تخدم الأيام والدوريات وحدها (sql/048).
  if(req.nextUrl.pathname==="/home"){const u=new URL("/",req.url);req.nextUrl.searchParams.forEach((v,k)=>{if(k!=="all")u.searchParams.set(k,v)});if(!u.search)u.searchParams.set("h","1");const r=NextResponse.redirect(u,307);
    // "/" ثابتة وما تشوفش الكوكي httpOnly: العلامة تتحط هنا كذلك (قبل كانت تتنسى في هاد التحويل)
    if(req.cookies.has("hadaf_p")&&req.cookies.get("hadaf_in")?.value!=="1")r.cookies.set("hadaf_in","1",{path:"/",maxAge:60*60*24*365,sameSite:"lax",secure:true});
    return r}
  const nonce=btoa(crypto.randomUUID());
  const csp=[`default-src 'self'`,`script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://challenges.cloudflare.com`,`frame-src https://challenges.cloudflare.com`,`connect-src 'self' https://challenges.cloudflare.com`,`img-src 'self' data: https:`,`style-src 'self' 'unsafe-inline'`,`font-src 'self' data:`,`worker-src 'self'`,`manifest-src 'self'`,`object-src 'none'`,`base-uri 'self'`,`form-action 'self'`,`frame-ancestors ${req.nextUrl.pathname.startsWith("/embed/")?"*":"'none'"}`,`upgrade-insecure-requests`].join("; ");
  const h=new Headers(req.headers);h.set("x-nonce",nonce);h.set("Content-Security-Policy",csp);
  const res=NextResponse.next({request:{headers:h}});res.headers.set("Content-Security-Policy",csp);
  // علامة "داخل" (hadaf_in) للصفحة الثابتة "/": تبعث اللاعبين المسجلين لـ /home. ما فيها حتى معلومة، والهوية تبقى في hadaf_p.
  const has=req.cookies.has("hadaf_p"),mark=req.cookies.get("hadaf_in")?.value==="1";
  if(has&&!mark)res.cookies.set("hadaf_in","1",{path:"/",maxAge:60*60*24*365,sameSite:"lax",secure:true});
  else if(!has&&mark)res.cookies.set("hadaf_in","",{path:"/",maxAge:0});
  return res;
}
export const config={matcher:[{source:"/((?!api|_next/static|_next/image|icons|sw.js|manifest|favicon).*)",missing:[{type:"header",key:"next-router-prefetch"},{type:"header",key:"purpose",value:"prefetch"}]}]};
