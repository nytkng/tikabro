// /stage: شاشة اللايف. تقرا rpc/hadaf_today (المفتاح publishable عمومي بالتصميم)، تختار أحسن 5 توقعات الليلة، وتدوّرهم كل 9 ثواني.
// ما تمسّ الـ Worker أبدا: 2,000 متفرج يحلّو الصفحة = 0 طلبات Worker. التحديث كل دقيقة (Supabase يتحمّل).
// p جاية من جدول predictions = مختوم. التوقع المختوم (🔒) ما يتبدلش؛ قبل الختم نبيّنو التوقع الأولي بعلامة ⏳ كيما "/".
// خيارات الرابط: ?lang=fr|en  ?s=soccer (رياضة وحدة)  ?n=3..8 (عدد التوقعات)  ?t=6..30 (ثواني الدوران)
(function(){
"use strict";
var SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
var THREE={soccer:1,rugby:1,"rugby-league":1};
// الدوريات اللي الجمهور الجزائري يتبعها أكثر: تاخذ أولوية في الاختيار
var TOP={"eng.1":.2,"esp.1":.2,"uefa.champions":.22,"ita.1":.15,"ger.1":.15,"fra.1":.15,"uefa.europa":.12,"alg.1":.2,"caf.champions":.15,"caf.nations":.25,"fifa.world":.3,"ksa.1":.08,"nba":.1,"ufc":.1};
var TX={
 ar:{tag:"توقعات الـ AI المختومة قبل البداية",onair:"LIVE مع Tikabro",cta:"ادخل من تيليفونك، ختم توقعك قبل البداية وتحدّى الـ AI",legal:"للتوقع فقط، بلا مراهنة. مجاني 100%.",
  pick:"الـ AI يقول",draw:"تعادل",sealed:"🔒 مختوم",prelim:"⏳ يتختم قبل البداية",live:"مباشر",ai:"الـ AI",crowd:"الجمهور",votes:"صوت",
  today:"الـ AI اليوم",hits:"صاب",none:"ماكانش ماتشات كبار دركا. نرجعو بعد شوية!",err:"مشكل في الجلب، نعاودو بعد دقيقة…",
  in:function(h,m){return h?"بعد "+h+"س "+m+"د":"بعد "+m+" دقيقة"},now:"يبدا دركا"},
 fr:{tag:"Pronostics IA scellés avant le coup d'envoi",onair:"LIVE avec Tikabro",cta:"Entre depuis ton téléphone, scelle ton prono et défie l'IA",legal:"Pronostic uniquement, sans pari. 100% gratuit.",
  pick:"L'IA dit",draw:"Nul",sealed:"🔒 Scellé",prelim:"⏳ Scellé avant le match",live:"En direct",ai:"IA",crowd:"Public",votes:"votes",
  today:"L'IA aujourd'hui",hits:"justes",none:"Pas de gros match pour l'instant. À tout de suite !",err:"Erreur de chargement, nouvel essai dans une minute…",
  in:function(h,m){return h?"dans "+h+"h "+m+"min":"dans "+m+" min"},now:"commence"},
 en:{tag:"AI picks sealed before kick-off",onair:"LIVE with Tikabro",cta:"Open it on your phone, seal your pick and beat the AI",legal:"Predictions only, no betting. 100% free.",
  pick:"AI says",draw:"Draw",sealed:"🔒 Sealed",prelim:"⏳ Seals before kick-off",live:"Live",ai:"AI",crowd:"Crowd",votes:"votes",
  today:"AI today",hits:"correct",none:"No big matches right now. Back soon!",err:"Loading problem, retrying in a minute…",
  in:function(h,m){return h?"in "+h+"h "+m+"m":"in "+m+" min"},now:"starting"}
};
var q=new URLSearchParams(location.search);
// الافتراضي عربية (اللايف جزائري)؛ ?lang=fr ولا en للايفات الأخرى
var L=TX[q.get("lang")]?q.get("lang"):"ar",T=TX[L];
var ONLY=q.get("s")||"",N=Math.min(8,Math.max(3,+q.get("n")||5)),SEC=Math.min(30,Math.max(6,+q.get("t")||9));
function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function img(u,n){return u&&/^https:\/\//.test(u)?'<img src="'+esc(u)+'" alt="" referrerpolicy="no-referrer">':'<div class="ph">'+esc(String(n||"?").charAt(0))+'</div>'}
function pc(x){return Math.round((+x||0)*100)}
function am(v,three){var h=+v[0]||0,d=three?+v[1]||0:-1,a=+v[2]||0;return h>=a&&h>=d?0:a>=d?2:1}
function side(m,i){return i===0?m.h:i===2?m.a:T.draw}
function tm(iso){return new Date(iso).toLocaleTimeString(L==="en"?"en-GB":"fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"})}
function left(iso){var s=Math.floor((Date.parse(iso)-Date.now())/1000);if(s<=60)return T.now;return T.in(Math.floor(s/3600),Math.floor(s%3600/60))}
// نفس التوقع الأولي تاع "/" (lib/model.ts) للماتشات اللي مازال ما تختموش
function rec(s){if(!s||!/^\d+(-\d+){1,2}$/.test(s))return null;var a=s.split("-").map(Number);return a.length===3?{w:a[0],d:a[1],l:a[2]}:{w:a[0],d:0,l:a[1]}}
function str(r){return (r.w+0.4*r.d+2)/(r.w+r.d+r.l+4)}
function prelim(m){var h=rec(m.hr),a=rec(m.ar);if(!h||!a)return null;
 if(THREE[m.s]){var df=str(h)+0.05-str(a),dr=Math.max(0.16,0.30-Math.abs(df)*0.35),rest=1-dr,hh=Math.min(Math.max(rest*(0.5+df*0.6),0.12),rest-0.12);return [hh,dr,rest-hh]}
 var z=2.6*(str(h)-str(a))+0.28,p=Math.min(0.92,Math.max(0.08,1/(1+Math.exp(-z))));return [p,0,1-p]}
// الاختيار: ماتشات ما بداوش (في 12 ساعة الجاية) ولا مباشرة، فيها توقع؛ الترتيب = ثقة الـ AI + وزن الدوري + زيادة صغيرة للمختوم
function choose(data){var now=Date.now();
 return data.filter(function(m){if(ONLY&&m.s!==ONLY)return false;var k=Date.parse(m.k);if(!(m.st==="in"||(m.st==="pre"&&k-now<12*3600e3&&k>now-600e3)))return false;
   if(m.sealed===undefined){m.sealed=!!m.p;if(!m.p)m.p=prelim(m)}return !!m.p})
  .map(function(m){var three=!!THREE[m.s],i=am(m.p,three);return {m:m,i:i,c:+m.p[i]||0,r:(+m.p[i]||0)+(TOP[m.sl]||0)+(m.sealed?.04:0)+(m.s==="soccer"?.15:0)+(m.st==="in"?.12:0)}})
  .sort(function(a,b){return b.r-a.r}).slice(0,N)}
// سجل اليوم الصادق: كل ماتش كمل، فيه توقع مختوم ونتيجة
function record(data){var n=0,w=0;data.forEach(function(m){if(m.st==="post"&&m.p&&m.o&&m.sealed!==false){var i=am(m.p,!!THREE[m.s]),k=["home","draw","away"][i];n++;if(m.o===k)w++}});return {n:n,w:w}}
var picks=[],cur=0,timer=null,data=[];
function spot(){var el=$("#spot");if(!picks.length){el.innerHTML='<div class="empty">'+T.none+'</div>';return}
 var x=picks[cur%picks.length],m=x.m,three=!!THREE[m.s],live=m.st==="in",sealed=m.sealed;
 var sh=esc(m.sh==null?"–":m.sh),sa=esc(m.sa==null?"–":m.sa);
 // في العربية المضيف على اليمين، إذن النتيجة تتقرا من اليمين كيما "/"
 var mid=live?'<b dir="ltr">'+(L==="ar"?sa+" - "+sh:sh+" - "+sa)+'</b><small>'+esc(m.c||T.live)+'</small>':'<b dir="ltr">'+tm(m.k)+'</b><small>'+left(m.k)+'</small>';
 var h=pc(m.p[0]),d=three?pc(m.p[1]):0,a=pc(m.p[2]);
 var duel="";if(m.cr&&m.cn>=3){var ci=am(m.cr,three);duel='<div class="duel"><div class="ai"><small>'+T.ai+'</small><b>'+esc(side(m,x.i))+'</b></div><div class="cr"><small>'+T.crowd+' · <bdi dir="ltr">'+(+m.cn)+'</bdi> '+T.votes+'</small><b>'+esc(side(m,ci))+' <bdi dir="ltr">'+pc(m.cr[ci])+'%</bdi></b></div></div>'}
 el.innerHTML='<div class="fade" style="display:flex;flex-direction:column;gap:2vmin;flex:1">'+
  '<div class="lg">'+(m.ll?'<img src="'+esc(m.ll)+'" alt="" referrerpolicy="no-referrer">':"")+'<span>'+esc(m.l||"")+'</span>'+
  (live?'<span class="badge b-live">● '+T.live+'</span>':sealed?'<span class="badge b-seal">'+T.sealed+'</span>':'<span class="badge b-pre">'+T.prelim+'</span>')+'</div>'+
  '<div class="vs"><div class="tm">'+img(m.hl,m.h)+'<b>'+esc(m.h)+'</b></div><div class="mid">'+mid+'</div><div class="tm">'+img(m.al,m.a)+'<b>'+esc(m.a)+'</b></div></div>'+
  '<div class="pick"><span class="k">'+T.pick+'</span><span class="v">'+esc(side(m,x.i))+'</span><span class="p" dir="ltr">'+pc(x.c)+'%</span></div>'+
  '<div class="bar"><i class="ih" style="width:'+h+'%"></i>'+(d?'<i class="id" style="width:'+d+'%"></i>':"")+'<i class="ia" style="width:'+a+'%"></i></div>'+
  '<div class="lab"><span><bdi dir="ltr">'+h+'%</bdi></span>'+(d?'<span>'+T.draw+' <bdi dir="ltr">'+d+'%</bdi></span>':"")+'<span><bdi dir="ltr">'+a+'%</bdi></span></div>'+duel+
  '<div class="dots">'+picks.map(function(_,i){return '<i class="'+(i===cur%picks.length?"on":"")+'"></i>'}).join("")+'</div></div>';
 Array.prototype.forEach.call(document.querySelectorAll(".row"),function(r,i){r.className="row card"+(i===cur%picks.length?" on":"")})}
function list(){var r=record(data);
 $("#list").innerHTML=(r.n?'<div class="score card"><b dir="ltr">'+r.w+"/"+r.n+'</b><span>'+T.today+' · '+T.hits+' <bdi dir="ltr">'+Math.round(r.w*100/r.n)+'%</bdi></span></div>':"")+
  picks.map(function(x,i){var m=x.m;return '<div class="row card" data-i="'+i+'"><span class="n">'+(i+1)+'</span><span class="t"><b>'+esc(m.h)+" × "+esc(m.a)+'</b><small>'+(m.st==="in"?"● "+T.live:tm(m.k))+" · "+esc(side(m,x.i))+'</small></span><span class="c" dir="ltr">'+pc(x.c)+'%</span></div>'}).join("")}
function go(i){cur=i;spot();clearInterval(timer);timer=setInterval(function(){cur++;spot()},SEC*1000)}
$("#list").addEventListener("click",function(e){var r=e.target.closest(".row");if(r)go(+r.getAttribute("data-i"))});
function load(){return fetch(SUPA+"/rest/v1/rpc/hadaf_today",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:"{}"})
 .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
 .then(function(j){data=Array.isArray(j)?j:[];var keep=picks[cur%Math.max(1,picks.length)];picks=choose(data);
  var at=keep?picks.findIndex(function(x){return x.m.e===keep.m.e}):-1;list();go(at<0?0:at)})
 .catch(function(){if(!picks.length)$("#spot").innerHTML='<div class="empty">'+T.err+'</div>'})}
function clock(){$("#clock").textContent=new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"})}
document.documentElement.lang=L;document.documentElement.dir=L==="ar"?"rtl":"ltr";
$("#tag").textContent=T.tag;$("#onair").textContent=T.onair;$("#ctaTxt").textContent=T.cta;$("#legal").textContent=T.legal;
clock();setInterval(clock,15000);load();setInterval(load,60000);
// الشاشة تبقى شاعلة في اللايف (إذا المتصفح يسمح)
try{navigator.wakeLock&&navigator.wakeLock.request("screen").catch(function(){})}catch(e){}
})();
