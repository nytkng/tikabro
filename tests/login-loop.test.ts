// عطب 2026-12-10: بعد الدخول بجوجل، "/" (ملف ثابت) كانت تبقى تقول "دخول" → المالك يعاود يدخل بلا نهاية.
// الحل: كل دخول يحط العلامة hadaf_in ويرجع لـ "/?in=1"، و "/" تبدّل "دخول" بـ "حسابي"، و /login تبعث الداخلين لـ /me.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const rd=(p:string)=>readFileSync(new URL("../"+p,import.meta.url),"utf8");

test("every sign-in path sets the hadaf_in mark next to the session cookie", ()=>{
  for(const p of ["app/api/auth/google/callback/route.ts","app/api/register/route.ts","app/api/recover/route.ts"]){
    const s=rd(p);assert.match(s,/cookies\.set\(COOKIE,[^;]+;\s*res\.cookies\.set\(MARK,"1",markOpts\)/,p);
  }
  const a=rd("lib/auth.ts");assert.match(a,/export const markOpts=\{secure:true,sameSite:"lax" as const,path:"\/"/);
  assert.doesNotMatch(a,/markOpts=\{[^}]*httpOnly/,"the mark must be readable by the static page (it holds no identity)");
});

test("google sign-in lands on the dashboard with ?in=1, never on /home", ()=>{
  const s=rd("app/api/auth/google/callback/route.ts");
  assert.match(s,/redirect\(new URL\(AFTER_LOGIN,req\.url\)\)/);assert.doesNotMatch(s,/"\/home"/);
  assert.match(rd("lib/auth.ts"),/AFTER_LOGIN="\/\?in=1"/);
  assert.doesNotMatch(rd("components/AuthForm.tsx"),/"\/home"/);
});

test("/login sends someone already signed in to /me", ()=>{
  const s=rd("app/login/page.tsx");assert.match(s,/if\(await currentPlayer\(\)\)redirect\("\/me"\)/);
});

test("static home shows 'My account' instead of 'Sign in' when the mark is there", ()=>{
  const s=rd("public/s/today.js");
  assert.match(s,/var IN=cookie\("hadaf_in"\)==="1"/);
  assert.match(s,/lg\.textContent=T\.me;lg\.setAttribute\("href","\/me"\)/);
  for(const w of ['me:"حسابي"','me:"Mon compte"','me:"My account"'])assert.ok(s.includes(w),w);
  assert.doesNotMatch(s,/cookie\("hadaf_p"\)/,"the static page never reads the real session cookie");
});

test("middleware also sets the mark on the /home → / redirect", ()=>{
  const s=rd("middleware.ts");const i=s.indexOf('pathname==="/home"');
  assert.match(s.slice(i,i+900),/r\.cookies\.set\("hadaf_in","1"/);
});
