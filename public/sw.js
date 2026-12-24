// عامل خدمة بسيط لهدف
// كل ملف وحدو: ملف واحد طاح ما يمنعش الباقي يتحفظ (قبل كان addAll يطيّح الكل)
// v18: النسخة المحفوظة (V21-1، فكرة 046): صفحة جاوبت 5xx (Worker تعب، 1102، Next 503) ولا الشبكة طاحت → نوريو آخر نسخة شافها التليفون مع شريط هادي «نسخة محفوظة من HH:MM · التوقعات المختومة ما تتبدّلش»؛ صفحة ما تشافتش قبل → شاشة هدف هادية بدل صفحة الغلطة الخام. v16: رابط التحدّي (?c=، فكرة 029). v15: شكل V17 (المنصة، شريط الأرقام، خطوطنا في /fonts). v14: «احفظ سجلّي» (V14-5، /api/pick/save ما يتحفظش). v13: زر «صورة للستوري» (V14-4، /api/card/me ما يتحفظش). v12: «ارجع غدوة» (/s/back.js + /s/cal.js). v11: عدّاد مجمّع بلا هوية (/s/count.js). v10: «تحدّى الـ AI» (/s/duel.js) يخدم حتى بلا انترنت. v8: شاشة الكمبيوتر بثلاث أعمدة (V13-4). v6: الصفحة الرئيسية V13 (صفوف مجمّعة، تبويبات). v5: لوحة صاب/غلط (/s/board.js) محفوظة كذلك. v4: "/" يخدم بلا انترنت (idea 007): سكريبتات /s/ محفوظة (الشبكة أولا)، و "/?s=…" يرجع لنسخة "/"
const V="hadaf-v18",SHELL=["/","/s/trust.js","/s/duel.js","/s/count.js","/s/cal.js","/s/back.js","/s/today.js","/s/board.js","/manifest.webmanifest","/icons/icon-192.png","/icons/icon-512.png"];
const AT="x-hadaf-at",T={ar:["نسخة محفوظة من","نسخة محفوظة","التوقعات المختومة ما تتبدّلش","عاود","الموقع ياخذ نفس","ارجع بعد دقيقة. التوقعات المختومة محفوظة وما تتبدّلش.","ما كاينش انترنت","تحقق من الاتصال وعاود المحاولة.","الرئيسية"],
fr:["Copie enregistrée de","Copie enregistrée","les pronostics scellés ne changent pas","Réessayer","Le site reprend son souffle","Revenez dans une minute. Les pronostics scellés sont gardés et ne changent pas.","Pas de connexion","Vérifiez la connexion et réessayez.","Accueil"],
en:["Saved copy from","Saved copy","sealed picks don't change","Retry","HADAF is catching its breath","Back in a minute. Sealed picks are kept and never change.","No connection","Check your connection and try again.","Home"]};
const lang=l=>{l=String(l||"").slice(0,2).toLowerCase();return T[l]?l:"ar"};
const esc=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const hhmm=at=>{const d=new Date(Number(at));return isFinite(d)&&Number(at)>0?String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"):""};
// شريط فوق الصفحة المحفوظة (لغة الصفحة نفسها، ما يغطيش الأزرار، يتسكّر بـ «عاود»)
function banner(html,at){const m=/<html[^>]*\slang="([a-z-]+)"/i.exec(html),L=lang(m&&m[1]),t=T[L],h=hhmm(at),dir=L==="ar"?"rtl":"ltr";
  const bar='<div id="hadaf-saved" role="status" dir="'+dir+'" style="position:relative;z-index:2147483000;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px 12px;background:#1A1D29;color:#E8E6E1;font:600 13px/1.4 system-ui,sans-serif;border-bottom:1px solid #F5B30155">'+
  '<span>'+esc(h?t[0]+" "+h:t[1])+' · '+esc(t[2])+'</span><a href="" style="color:#F5B301;text-decoration:none;padding:4px 10px;border:1px solid #F5B30188;border-radius:999px">'+esc(t[3])+'</a></div>';
  const b=/<body[^>]*>/i.exec(html);return b?html.slice(0,b.index+b[0].length)+bar+html.slice(b.index+b[0].length):bar+html}
// شاشة هدف كي ما كاين حتى نسخة: offline = الشبكة طاحت، وإلا الموقع جاوب بغلطة
function down(l,offline){const L=lang(l),t=T[L],dir=L==="ar"?"rtl":"ltr";
  return '<!doctype html><html lang="'+L+'" dir="'+dir+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>هدف · HADAF</title><body style="background:#0B0D14;color:#E8E6E1;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px;box-sizing:border-box"><div style="max-width:340px"><div style="width:56px;height:56px;margin:0 auto 18px;border-radius:50%;border:2px solid #F5B301;display:grid;place-items:center;color:#F5B301;font:700 22px system-ui">هدف</div><h1 style="color:#F5B301;font-size:22px;margin:0 0 10px">'+esc(offline?t[6]:t[4])+'</h1><p style="margin:0 0 22px;opacity:.85;line-height:1.6">'+esc(offline?t[7]:t[5])+'</p><a href="" style="display:inline-block;background:#F5B301;color:#0B0D14;font-weight:700;padding:10px 22px;border-radius:999px;text-decoration:none">'+esc(t[3])+'</a> <a href="/" style="display:inline-block;color:#F5B301;padding:10px 14px;text-decoration:none">'+esc(t[8])+'</a></div></body></html>'}
// نحفظو الصفحة الصالحة مع وقتها (header داخلي، ما يخرجش للشبكة)
function keep(req,r){const cp=r.clone();cp.blob().then(b=>{const h=new Headers(cp.headers);h.set(AT,String(Date.now()));return caches.open(V).then(c=>c.put(req,new Response(b,{status:200,headers:h})))}).catch(()=>{})}
function saved(req,u,offline){return caches.match(req).then(hit=>hit||(u.pathname==="/"?caches.match("/"):null)).then(hit=>hit?hit.text().then(html=>new Response(banner(html,hit.headers.get(AT)),{headers:{"Content-Type":"text/html; charset=utf-8","x-hadaf-saved":"1"}})):new Response(down(self.navigator&&self.navigator.language,offline),{status:offline?200:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}}))}
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const u=new URL(req.url);if(u.origin!==location.origin||u.pathname.startsWith("/api/"))return;
  if(u.pathname.startsWith("/_next/static/")||u.pathname.startsWith("/icons/")||u.pathname.startsWith("/fonts/")){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp))}return r})));return;
  }
  // سكريبتات الصفحة الثابتة: ما عندهمش hash، إذن الشبكة أولا والنسخة المحفوظة كي تطيح الشبكة
  if(u.pathname.startsWith("/s/")&&u.pathname.endsWith(".js")){
    e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||Response.error())));return;
  }
  if(req.mode==="navigate"){
    e.respondWith(fetch(req).then(r=>{if(r.ok){keep(req,r);return r}return r.status>=500?saved(req,u,false):r}).catch(()=>saved(req,u,true)));
  }
});
// إشعارات: الدقة جات فارغة، نجبدو الرسائل من الموقع
self.addEventListener("push",e=>{e.waitUntil(self.registration.pushManager.getSubscription().then(s=>s?fetch("/api/push/pull",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:s.endpoint})}).then(r=>r.json()):{items:[]}).then(j=>{const it=(j&&j.items)||[];if(!it.length)return self.registration.showNotification("هدف",{body:"تحديث جديد",icon:"/icons/icon-192.png"});return Promise.all(it.map(x=>self.registration.showNotification(x.title,{body:x.body,icon:"/icons/icon-192.png",badge:"/icons/icon-192.png",tag:x.url+"|"+String(x.body||"").replace(/[0-9]/g,""),renotify:true,data:{url:x.url}})))}).catch(()=>{}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||"/";e.waitUntil(clients.matchAll({type:"window"}).then(cs=>{for(const c of cs){if("focus" in c){c.navigate(u);return c.focus()}}return clients.openWindow(u)}))});
