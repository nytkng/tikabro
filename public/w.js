/*! HADAF widget · AI sports predictions sealed before kick-off · free · AGPL-3.0 code, CC BY 4.0 data
 * Usage:
 * <div class="hadaf-widget" data-lang="ar" data-sport="soccer" data-n="5"><a href="https://tikabro.thenytkng.workers.dev/ar/m/">توقعات الماتشات بالذكاء الاصطناعي · هدف</a></div>
 * <script src="https://tikabro.thenytkng.workers.dev/w.js" async></script>
 * Options: data-lang ar|fr|en · data-sport soccer|basketball|hockey|football · data-league eng.1 · data-team Arsenal · data-n 1..10 · data-theme auto|light|dark
 */
// ماكينة الظهور 4: widget للمدونات. ملف ثابت (0 طلبات Worker)، يقرا rpc/hadaf_widget (~5 KB) بالمفتاح العمومي.
// الرابط اللي داخل الـ div (backlink) يبقى ظاهر في الأسفل عبر <slot>، حتى بلا JavaScript.
// كل شي يتبنى بـ textContent (بلا HTML نصّي) باش ما يكونش XSS في مواقع الناس.
(function(){
"use strict";
var SITE="https://tikabro.thenytkng.workers.dev",SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
var THREE={soccer:1,rugby:1};
var TX={
 ar:{t:"توقعات الذكاء الاصطناعي",draw:"تعادل",live:"مباشر",sealed:"مختوم قبل البداية",pre:"تقدير أولي",none:"ماكانش ماتشات دركا.",err:"ما قدرناش نجيبو التوقعات.",by:"بلا مراهنة · "},
 fr:{t:"Pronostics de l'IA",draw:"Nul",live:"En direct",sealed:"Scellé avant le match",pre:"Estimation",none:"Pas de match pour l'instant.",err:"Pronostics indisponibles.",by:"Sans pari · "},
 en:{t:"AI match predictions",draw:"Draw",live:"Live",sealed:"Sealed before kick-off",pre:"Preliminary",none:"No matches right now.",err:"Predictions unavailable.",by:"No betting · "}
};
var CSS=":host{all:initial;display:block;font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Arabic',sans-serif;max-width:420px}"+
 ".w{border-radius:14px;border:1px solid var(--e);background:var(--b);color:var(--i);overflow:hidden}"+
 ".h{display:flex;align-items:center;gap:8px;padding:10px 12px;font-weight:700;border-bottom:1px solid var(--e)}.h i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;color:#FFB020;box-shadow:inset 0 0 0 2px #FFB020}"+
 "a.r{display:block;padding:9px 12px;text-decoration:none;color:inherit;border-bottom:1px solid var(--e)}a.r:hover{background:var(--hv)}"+
 ".l{font-size:11px;color:var(--m);display:flex;justify-content:space-between;gap:8px}.l span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}"+
 ".v{font-weight:600;margin:2px 0}.p{font-size:13px}.p b{color:var(--a)}.lv{color:#FF4D4D}"+
 ".f{padding:8px 12px;font-size:11px;color:var(--m)}.f ::slotted(a){color:var(--a)!important}.x{padding:12px;color:var(--m)}"+
 ".lt{--b:#fff;--i:#14150f;--m:#62665d;--e:rgba(0,0,0,.1);--hv:rgba(0,0,0,.04);--a:#3d6b00}"+
 ".dk{--b:#151618;--i:#F5F6F2;--m:#A3A6A0;--e:rgba(255,255,255,.1);--hv:rgba(255,255,255,.05);--a:#C6F432}";
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=String(txt);return e}
function pc(x){return Math.round((+x||0)*100)}
function am(p,three){var h=+p[0]||0,d=three?+p[1]||0:-1,a=+p[2]||0;return h>=a&&h>=d?0:a>=d?2:1}
function rec(s){if(!s||!/^\d+(-\d+){1,2}$/.test(s))return null;var a=s.split("-").map(Number);return a.length===3?{w:a[0],d:a[1],l:a[2]}:{w:a[0],d:0,l:a[1]}}
function str(r){return (r.w+0.4*r.d+2)/(r.w+r.d+r.l+4)}
// نفس التوقع الأولي تاع الموقع (قبل الختم)
function prelim(m){var h=rec(m.hr),a=rec(m.ar);if(!h||!a)return null;
 if(THREE[m.s]){var df=str(h)+0.05-str(a),dr=Math.max(0.16,0.30-Math.abs(df)*0.35),rest=1-dr,hh=Math.min(Math.max(rest*(0.5+df*0.6),0.12),rest-0.12);return [hh,dr,rest-hh]}
 var z=2.6*(str(h)-str(a))+0.28,p=Math.min(0.92,Math.max(0.08,1/(1+Math.exp(-z))));return [p,0,1-p]}
function tm(iso,L){try{return new Date(iso).toLocaleTimeString(L==="en"?"en-GB":"fr-FR",{hour:"2-digit",minute:"2-digit"})}catch(e){return ""}}
function opt(d,k,re){var v=(d.getAttribute("data-"+k)||"").trim();return v&&re.test(v)?v:null}
function get(params){var key="hadafw:"+JSON.stringify(params),now=Date.now();
 try{var c=JSON.parse(sessionStorage.getItem(key)||"null");if(c&&now-c.t<300000)return Promise.resolve(c.d)}catch(e){}
 return fetch(SUPA+"/rest/v1/rpc/hadaf_widget",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify(params)})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(function(d){try{sessionStorage.setItem(key,JSON.stringify({t:now,d:d}))}catch(e){}return d})}
function mount(d){
 if(d.getAttribute("data-hadaf-on"))return;d.setAttribute("data-hadaf-on","1");
 var L=opt(d,"lang",/^(ar|fr|en)$/)||"en",T=TX[L],th=opt(d,"theme",/^(auto|light|dark)$/)||"auto";
 var dark=th==="dark"||(th==="auto"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
 var root=d.attachShadow?d.attachShadow({mode:"open"}):null;if(!root)return; // متصفح قديم: يبقى الرابط برك
 var st=el("style");st.textContent=CSS;root.appendChild(st);
 var w=el("div","w "+(dark?"dk":"lt"));w.setAttribute("dir",L==="ar"?"rtl":"ltr");w.setAttribute("lang",L);root.appendChild(w);
 var hd=el("div","h");hd.appendChild(el("i",null,"ه"));hd.appendChild(el("span",null,T.t));w.appendChild(hd);
 var body=el("div");w.appendChild(body);
 var ft=el("div","f",T.by);ft.appendChild(el("slot"));w.appendChild(ft);
 var params={p_sport:opt(d,"sport",/^[a-z-]{3,20}$/),p_league:opt(d,"league",/^[a-z0-9._-]{2,40}$/),p_team:opt(d,"team",/^[^<>"]{2,40}$/),p_n:Math.min(10,Math.max(1,parseInt(d.getAttribute("data-n"),10)||5))};
 var ref="";try{ref=location.hostname}catch(e){}
 get(params).then(function(rows){
  if(!Array.isArray(rows)||!rows.length){body.appendChild(el("div","x",T.none));return}
  rows.forEach(function(m){var three=!!THREE[m.s],sealed=!!m.p,p=sealed?m.p:prelim(m),live=m.st==="in";
   var a=el("a","r");a.href=SITE+"/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e)+"?utm_source=widget&utm_medium=embed&utm_campaign="+encodeURIComponent(ref);
   a.target="_blank";a.rel="noopener";
   var l=el("div","l");l.appendChild(el("span",null,m.l||""));l.appendChild(el("span",live?"lv":null,live?("● "+T.live+(m.c?" "+m.c:"")):tm(m.k,L)));a.appendChild(l);
   a.appendChild(el("div","v",m.h+(live&&m.sh!=null?"  "+m.sh+"-"+m.sa+"  ":" × ")+m.a));
   if(p){var i=am(p,three),pk=el("div","p");pk.appendChild(document.createTextNode((sealed?"🔒 ":"⏳ ")+"AI: "));
    pk.appendChild(el("b",null,(i===0?m.h:i===2?m.a:T.draw)+" "+pc(p[i])+"%"));pk.title=sealed?T.sealed:T.pre;a.appendChild(pk)}
   body.appendChild(a)})
 }).catch(function(){body.appendChild(el("div","x",T.err))});
}
function scan(){var n=document.querySelectorAll(".hadaf-widget");for(var i=0;i<n.length;i++)mount(n[i])}
window.HADAF_WIDGET_SCAN=scan;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",scan);else scan();
})();
