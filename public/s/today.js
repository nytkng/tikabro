// الصفحة الثابتة "/": ماتشات اليوم من rpc/hadaf_today (Supabase، المفتاح publishable مصمّم يكون عمومي؛ الدالة تقرا معلومات عمومية برك).
// ما تمسّ الـ Worker أبدا: لا طلب، لا وقت معالج. التحديث: كل دقيقة كي يكون مباشر، وإلا كل 5 دقايق، وتحبس كي تكون الصفحة مخبية ولا منسية.
(function(){
"use strict";
var SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
var TX={
 ar:{days:["البارح","اليوم","غدوة","بعد غدوة"],allLg:"كل الدوريات",receipt:"إيصال الختم: تحقّق بنفسك",dis:"ضد الجمهور",disChip:"الـ AI ضد الجمهور",crowd:"الجمهور",votes:"صوت",crowdPick:"الجمهور اختار",aiPick:"الـ AI اختار",whoWins:"شكون يصيب أكثر كي يختلفو؟",peekFull:"الصفحة الكاملة: التحليل، الأسواق، توقعك ←",close:"سكّر",model:"النموذج",sealedAt:"مختوم قبل البداية وما يتبدلش",notSealed:"مازال ما تختمش: يتختم قبل البداية بـ 2 حتى 45 دقيقة",hit:"صاب ✓",miss:"غلط ✗",home:"فوز",away:"فوز",brand:"هدف",h1:"ماتشات اليوم والتوقعات المختومة",sub:"توقعات الـ AI تتختم قبل البداية وما تتبدلش. النتائج تتجدد وحدها.",
  trust:"كل توقع مختوم ومسجّل في سلسلة مشفّرة.",verify:"تحقّق بنفسك",login:"دخول",me:"حسابي",hi:"✅ راك داخل بحسابك. التوقعات اللي تختمها تتسجل باسمك.",ctaIn:"ختار ماتش وختم توقعك ↓",more:"كل الماتشات والأيام الأخرى ←",cta:"ختم توقعك وتحدّى الـ AI ←",
  legal:"للتوقع فقط، بلا مراهنة. ماشي نصيحة مالية.",fl:"الشروط",fd:"البيانات المفتوحة",fv:"التحقق",upd:"آخر تحديث",off:"📴 بلا انترنت: آخر نسخة مختومة على ",offNote:"التوقعات المختومة ما تتبدلش، كي ترجع الشبكة تتجدد وحدها.",offLive:"السكور كي ترجع الشبكة",
  nav:[["سجل الـ AI","/ai"],["قيم اليوم","/value"],["الترتيب","/leaders"],["القسيمة الذكية","/slip"],["للبث","/creator"]],
  all:"الكل",live:"مباشر",sealed:"مختوم",post:"كمل",soon:"يتختم قبل البداية",wait:"الـ AI مازال يقرا هاد الماتش. الرقم تاعو يبان قبل البداية.",end:"النهاية",draw:"تعادل",
  aiSealed:"الـ AI ختم",prelim:"التوقع الأولي",changes:"(يتبدل حتى الختم)",
  in:function(h,m){return h?"بعد "+h+"س "+m+"د":"بعد "+m+" دقيقة"},
  empty:"ماكانش ماتشات هنا دركا. جرّب رياضة أخرى ولا شوف",emptyA:"كل الماتشات",err:"ما قدرناش نجيبو الماتشات دركا.",errA:"دخل للنسخة الكاملة",
  sp:{soccer:"⚽ كرة القدم",basketball:"🏀 السلة",hockey:"🏒 الهوكي",football:"🏈 الأمريكية",baseball:"⚾ البيسبول",handball:"🤾 اليد",volleyball:"🏐 الطائرة",rugby:"🏉 الرغبي",lacrosse:"🥍 اللاكروس"}},
 fr:{days:["Hier","Aujourd'hui","Demain","Après-demain"],allLg:"Toutes les ligues",receipt:"Reçu du scellé : vérifie toi-même",dis:"contre la foule",disChip:"L'IA contre la foule",crowd:"La foule",votes:"votes",crowdPick:"La foule a choisi",aiPick:"L'IA a choisi",whoWins:"Qui a raison le plus souvent quand ils divergent ?",peekFull:"Page complète : analyse, marchés, ton prono →",close:"Fermer",model:"Modèle",sealedAt:"Scellé avant le coup d'envoi, ne change plus",notSealed:"Pas encore scellé : il le sera 2 à 45 min avant le match",hit:"Juste ✓",miss:"Raté ✗",home:"Victoire",away:"Victoire",brand:"HADAF",h1:"Matchs du jour et pronos scellés",sub:"Les pronos de l'IA sont scellés avant le coup d'envoi et ne changent plus. Les scores se mettent à jour seuls.",
  trust:"Chaque prono est scellé et inscrit dans une chaîne chiffrée.",verify:"Vérifie toi-même",login:"Connexion",me:"Mon compte",hi:"✅ Tu es connecté. Tes pronos scellés sont enregistrés à ton nom.",ctaIn:"Choisis un match et scelle ton prono ↓",more:"Tous les matchs et les autres jours →",cta:"Scelle ton prono et défie l'IA →",
  legal:"Pronostics uniquement, sans paris. Pas un conseil financier.",fl:"Conditions",fd:"Données ouvertes",fv:"Vérification",upd:"Mis à jour",off:"📴 Hors ligne : dernière copie scellée à ",offNote:"Les pronos scellés ne changent pas ; tout se met à jour au retour du réseau.",offLive:"score au retour du réseau",
  nav:[["Bilan de l'IA","/ai"],["Values","/value"],["Classement","/leaders"],["Ticket intelligent","/slip"],["Streamers","/creator"]],
  all:"Tout",live:"En direct",sealed:"Scellé",post:"Terminé",soon:"Scellé avant le match",wait:"L'IA analyse encore ce match. Son chiffre arrive avant le coup d'envoi.",end:"Fin",draw:"Nul",
  aiSealed:"L'IA a scellé",prelim:"Prono provisoire",changes:"(peut changer jusqu'au scellé)",
  in:function(h,m){return h?"dans "+h+" h "+m+" min":"dans "+m+" min"},
  empty:"Aucun match ici pour l'instant. Essaie un autre sport ou vois",emptyA:"tous les matchs",err:"Impossible de charger les matchs pour l'instant.",errA:"Ouvrir la version complète",
  sp:{soccer:"⚽ Football",basketball:"🏀 Basket",hockey:"🏒 Hockey",football:"🏈 Foot US",baseball:"⚾ Baseball",handball:"🤾 Handball",volleyball:"🏐 Volley",rugby:"🏉 Rugby",lacrosse:"🥍 Lacrosse"}},
 en:{days:["Yesterday","Today","Tomorrow","In 2 days"],allLg:"All leagues",receipt:"Seal receipt: verify it yourself",dis:"vs the crowd",disChip:"AI vs the crowd",crowd:"The crowd",votes:"votes",crowdPick:"The crowd picked",aiPick:"The AI picked",whoWins:"Who is right more often when they disagree?",peekFull:"Full page: analysis, markets, your pick →",close:"Close",model:"Model",sealedAt:"Sealed before kick-off, never changes",notSealed:"Not sealed yet: sealed 2 to 45 min before kick-off",hit:"Right ✓",miss:"Wrong ✗",home:"Win",away:"Win",brand:"HADAF",h1:"Today's matches and sealed forecasts",sub:"AI forecasts are sealed before kick-off and never change. Scores update by themselves.",
  trust:"Every forecast is sealed and written to a hash chain.",verify:"Verify it yourself",login:"Sign in",me:"My account",hi:"✅ You're signed in. The picks you seal are saved to your name.",ctaIn:"Pick a match and seal your forecast ↓",more:"All matches and other days →",cta:"Seal your pick and take on the AI →",
  legal:"Forecasts only, no betting. Not financial advice.",fl:"Terms",fd:"Open data",fv:"Verify",upd:"Updated",off:"📴 Offline: last sealed copy at ",offNote:"Sealed forecasts never change; everything refreshes when the network is back.",offLive:"score when back online",
  nav:[["AI track record","/ai"],["Value","/value"],["Leaderboard","/leaders"],["Smart slip","/slip"],["Streamers","/creator"]],
  all:"All",live:"Live",sealed:"Sealed",post:"Final",soon:"Seals before kick-off",wait:"The AI is still reading this match. Its number shows up before kick-off.",end:"Full time",draw:"Draw",
  aiSealed:"AI sealed",prelim:"Early forecast",changes:"(may change until sealed)",
  in:function(h,m){return h?"in "+h+"h "+m+"m":"in "+m+" min"},
  empty:"No matches here right now. Try another sport or see",emptyA:"all matches",err:"Couldn't load the matches right now.",errA:"Open the full version",
  sp:{soccer:"⚽ Football",basketball:"🏀 Basketball",hockey:"🏒 Hockey",football:"🏈 American football",baseball:"⚾ Baseball",handball:"🤾 Handball",volleyball:"🏐 Volleyball",rugby:"🏉 Rugby",lacrosse:"🥍 Lacrosse"}}};
var LOC={ar:"ar-DZ",fr:"fr-FR",en:"en-GB"};
// عدد الناس يبان غير من PUBLIC_MIN (lib/social.ts)
var PUBLIC_MIN=30;
var THREE={soccer:1,rugby:1,"rugby-league":1};
// روابط الموقع تستعمل "football" لكرة القدم و "american" للأمريكية
var FROM_SITE={football:"soccer",american:"football"};
function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function cookie(n){var m=new RegExp("(?:^|;\\s*)"+n+"=([^;]+)").exec(document.cookie);return m?decodeURIComponent(m[1]):null}
function pickLang(){var c=cookie("hadaf_lang");if(c==="ar"||c==="fr"||c==="en")return c;var n=(navigator.language||"").slice(0,2).toLowerCase();return n==="fr"?"fr":n==="en"?"en":"ar"}
var L=pickLang(),T=TX[L];
// الدخول: hadaf_in=1 (ماشي سر، الهوية في hadaf_p httpOnly). ?in=1 = راهو جا من الدخول دركا
var IN=cookie("hadaf_in")==="1",HI=IN&&new URLSearchParams(location.search).get("in")==="1";
var q=new URLSearchParams(location.search),s0=q.get("s")||"";
var sport=FROM_SITE[s0]||s0,only="",data=[],loaded=false;
// الأيام والدوري (كانو في /home السيرفر، دركا هنا في المتصفح): ?d=YYYY-MM-DD ?l=slug ?live=1
function dz(o){return new Date(Date.now()+o*864e5).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"})}
var DOFF=[-1,0,1,2],d0=q.get("d")||"",doff=0;DOFF.forEach(function(o){if(dz(o)===d0)doff=o});
var league=q.get("l")||"";if(q.get("live"))only="live";
function sync(){var u=new URLSearchParams();if(sport)u.set("s",sport);if(doff)u.set("d",dz(doff));if(league)u.set("l",league);if(only==="live")u.set("live","1");
 var t=u.toString();try{history.replaceState(null,"",t?"/?"+t:"/")}catch(e){}}
function img(u){return u&&/^https:\/\//.test(u)?'<img src="'+esc(u)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':""}
function rec(s){if(!s||!/^\d+(-\d+){1,2}$/.test(s))return null;var a=s.split("-").map(Number);return a.length===3?{w:a[0],d:a[1],l:a[2]}:{w:a[0],d:0,l:a[1]}}
function str(r){return (r.w+0.4*r.d+2)/(r.w+r.d+r.l+4)}
// نفس نموذج الموقع (lib/model.ts) للتوقع الأولي قبل الختم
function prelim(m){var h=rec(m.hr),a=rec(m.ar);if(!h||!a)return null;
 if(THREE[m.s]){var df=str(h)+0.05-str(a),dr=Math.max(0.16,0.30-Math.abs(df)*0.35),rest=1-dr,hh=Math.min(Math.max(rest*(0.5+df*0.6),0.12),rest-0.12);return [hh,dr,rest-hh]}
 var z=2.6*(str(h)-str(a))+0.28,p=Math.min(0.92,Math.max(0.08,1/(1+Math.exp(-z))));return [p,0,1-p]}
// قبل الختم: آخر رأي تاع النموذج (q، sql/052، يتحدّث كل ساعة)، وإلا الحساب من سجل الفريقين. يبان "يتبدل حتى الختم"
function est(m){var q=m.q;if(q&&q.length===3&&q.every(function(x){return x==null||isFinite(+x)})&&(+q[0]||0)+(+q[2]||0)>0)return q.map(function(x){return x==null?0:+x});return prelim(m)}
function pc(x){return Math.round(x>1?x:x*100)}
function tm(iso){return new Date(iso).toLocaleTimeString(L==="en"?"en-GB":"fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"})}
function left(iso){var s=Math.floor((Date.parse(iso)-Date.now())/1000);if(s<=0)return "";return T.in(Math.floor(s/3600),Math.floor(s%3600/60))}
// خلاف: التوقع المختوم والجمهور المختوم (3 أصوات ولا أكثر، من sql/038) ما اختاروش نفس النتيجة
function argmax(v,three){var h=+v[0]||0,d=three?+v[1]||0:-1,a=+v[2]||0;return h>=a&&h>=d?0:a>=d?2:1}
function dis(m){return !!(m.p&&m.cr&&m.cn>=3&&argmax(m.p,!!THREE[m.s])!==argmax(m.cr,!!THREE[m.s]))}
function side(m,i){return i===0?m.h:i===2?m.a:T.draw}
// الحكم (V9، نسخة مختصرة من scripts/verdict.mjs: نفس العتبات 0.60/0.20 و 0.45/0.08، اختبار يتأكد)
var VD={ar:{s:"✅ مرشح قوي: ",l:"↗️ يميل لـ ",t:"⚖️ متقارب، ما كاش مرشح واضح",dc:function(t,p){return "الأقرب: "+t+" ولا تعادل "+p}},
 fr:{s:"✅ Grand favori : ",l:"↗️ Penche pour ",t:"⚖️ Match serré, pas de favori clair",dc:function(t,p){return "Le plus probable : "+t+" ou nul "+p}},
 en:{s:"✅ Strong favourite: ",l:"↗️ Leans to ",t:"⚖️ Too close to call",dc:function(t,p){return "Most likely: "+t+" or draw "+p}}};
function vd(p,three,m){var v=[+p[0]||0,three?+p[1]||0:0,+p[2]||0],srt=v.slice().sort(function(a,b){return b-a}),top=srt[0],gap=top-srt[1];
 var tier=top>=0.60&&gap>=0.20?"strong":top>=0.45&&gap>=0.08?"lean":"tossup",fav=v[0]>=v[2]?0:2,pick=three&&v[1]>Math.max(v[0],v[2])?1:fav,X=VD[L]||VD.en;
 var nm=function(i){return i===0?m.h:m.a},num=function(x){return "⁦"+pc(x)+"%⁩"};
 if(tier==="tossup"||pick===1)return {t:"tossup",head:X.t,sub:three?X.dc(nm(fav),num(v[fav]+v[1])):nm(fav)+" "+num(v[fav])};
 if(tier==="lean")return {t:"lean",head:X.l+nm(pick),sub:three?X.dc(nm(pick),num(v[pick]+v[1])):"AI "+num(v[pick])};
 return {t:"strong",head:X.s+nm(pick),sub:"AI "+num(v[pick])}}
function card(m,i){
 var live=m.st==="in",post=m.st==="post",sealed=!!m.p,p=sealed?m.p.map(function(x){return x==null?0:+x}):est(m);
 var three=!!THREE[m.s],href="/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e);
 var badge=live?'<span class="badge b-live"><span class="dot"></span>'+T.live+'</span>':sealed?'<span class="badge b-seal">🔒 '+T.sealed+'</span>':post?'<span class="badge b-pre">'+T.post+'</span>':'<span class="badge b-pre">'+T.soon+'</span>';
 var mid=live&&off?'<b>–</b><small>'+T.offLive+'</small>':live||post?'<b dir="ltr">'+(L==="ar"?esc(m.sa==null?"–":m.sa)+" : "+esc(m.sh==null?"–":m.sh):esc(m.sh==null?"–":m.sh)+" : "+esc(m.sa==null?"–":m.sa))+'</b><small>'+(live?esc(m.c||""):T.end)+'</small>':'<b>'+tm(m.k)+'</b><small>'+left(m.k)+'</small>';
 var pr="";if(p){var h=pc(p[0]),d=pc(p[1]),a=pc(p[2]),k=h>=a&&h>=d?m.h:a>=d?m.a:T.draw,o=L==="ar"?"right":"left";
  pr='<div class="bar" aria-hidden="true"><i class="ph" style="width:'+h+'%;transform-origin:'+o+'"></i>'+(three&&d?'<i class="pd" style="width:'+d+'%"></i>':"")+'<i class="pa" style="width:'+a+'%"></i></div>'+
  '<div class="lab"><span><bdi dir="ltr">'+h+'%</bdi></span>'+(three&&d?'<span>'+T.draw+' <bdi dir="ltr">'+d+'%</bdi></span>':"")+'<span><bdi dir="ltr">'+a+'%</bdi></span></div>'+
  (function(){var V=vd(p,three,m);return '<div class="pick vd-'+V.t+'"><b>'+esc(V.head)+'</b>'+(sealed?"":' <span class="note">⏳ '+T.changes+'</span>')+'<div class="note">'+esc(V.sub)+'</div></div>'})()}
 else if(!live&&!post)pr='<div class="bar wait" aria-hidden="true"><i></i></div><div class="pick"><span class="note">⏳ '+T.wait+'</span></div>'
 var key=m.s+":"+m.e;byE[key]=m;return '<a class="card" data-e="'+esc(key)+'" href="'+href+'" style="animation-delay:'+Math.min(i,8)*40+'ms"><div class="top">'+img(m.ll)+'<span class="lg">'+esc(m.l||"")+'</span>'+(dis(m)?'<span class="badge b-dis">⚡ '+T.dis+'</span>':"")+badge+'</div>'+
 '<div class="row"><div class="tm">'+img(m.hl)+'<span>'+esc(m.h)+'</span></div><div class="mid">'+mid+'</div><div class="tm">'+img(m.al)+'<span>'+esc(m.a)+'</span></div></div>'+pr+'</a>'}
var BIGL=["uefa.champions","eng.1","esp.1","alg.1","ita.1","ger.1","fra.1","caf.champions","uefa.europa","ksa.1","nba"];
function daysNav(){var el=$("#days");if(!el)return;el.innerHTML=DOFF.map(function(o,i){return '<button class="chip'+(o===doff?" on":"")+'" data-d="'+o+'">'+esc(T.days[i])+'</button>'}).join("")}
function lgNav(){var el=$("#lgs");if(!el)return;var c={},nm={};data.forEach(function(m){if(sport&&m.s!==sport)return;var k=m.sl||m.l;c[k]=(c[k]||0)+1;nm[k]=m.l});
 var ks=Object.keys(c).sort(function(a,b){var ia=BIGL.indexOf(a),ib=BIGL.indexOf(b);ia=ia<0?99:ia;ib=ib<0?99:ib;return ia-ib||c[b]-c[a]}).slice(0,14);
 if(league&&ks.indexOf(league)<0&&c[league])ks.unshift(league);
 el.innerHTML=ks.length>1?'<button class="chip'+(!league?" on":"")+'" data-lg="">'+esc(T.allLg)+'</button>'+ks.map(function(k){return '<button class="chip'+(k===league?" on":"")+'" data-lg="'+esc(k)+'">'+esc(nm[k]||k)+'<span class="n">'+c[k]+'</span></button>'}).join(""):""}
function chips(){var n={};data.forEach(function(m){n[m.s]=(n[m.s]||0)+1});
 var ks=Object.keys(T.sp).filter(function(k){return n[k]||k===sport});
 var lv=data.filter(function(m){return m.st==="in"}).length;var nd=data.filter(dis).length;
 // 🔴 مباشر ثاني زر بعد «الكل»: في 390 px كان في الآخر ومخبّي برّا الشاشة
 $("#chips").innerHTML='<button class="chip'+(!sport?" on":"")+'" data-s="">'+T.all+'<span class="n">'+data.length+'</span></button>'+
  (lv?'<button class="chip'+(only==="live"?" on":"")+'" data-o="live">🔴 '+T.live+'<span class="n">'+lv+'</span></button>':"")+
  ks.map(function(k){return '<button class="chip'+(k===sport?" on":"")+'" data-s="'+k+'">'+T.sp[k]+'<span class="n">'+(n[k]||0)+'</span></button>'}).join("")+
  '<button class="chip'+(only==="seal"?" on":"")+'" data-o="seal">🔒 '+T.sealed+'</button>'+
  (nd?'<button class="chip'+(only==="dis"?" on":"")+'" data-o="dis">⚡ '+T.disChip+'<span class="n">'+nd+'</span></button>':"")}
// نفس الفلاتر = تحديث هادئ (بلا ما تعاود الكروت تطلع وتتعمّر)؛ فلتر جديد = حركة الدخول
var lastView="";
function vt(f){if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.startViewTransition(f);else f()}
function render(){if(!loaded)return;chips();daysNav();lgNav();sync();
 var view=[sport,league,only,doff,L].join("|"),calm=view===lastView;lastView=view;$("#list").classList.toggle("calm",calm);
 var l=data.filter(function(m){return (!sport||m.s===sport)&&(!league||(m.sl||m.l)===league)});
 if(only==="live")l=l.filter(function(m){return m.st==="in"});if(only==="seal")l=l.filter(function(m){return m.p});if(only==="dis")l=l.filter(dis);
 $("#list").innerHTML=l.length?l.map(card).join(""):'<div class="empty">'+T.empty+' <a href="/?d='+dz(1)+'">'+T.emptyA+'</a>.</div>'}
// لوحة "صاب / غلط" (public/s/board.js) تتبع اللغة والنهار
function ctx(){try{document.dispatchEvent(new CustomEvent("hadaf:ctx",{detail:{lang:L,doff:doff}}))}catch(e){}}
function texts(){document.documentElement.lang=L;document.documentElement.dir=L==="ar"?"rtl":"ltr";ctx();
 ["brand","h1","sub","trust","verify","login","more","cta","legal","fl","fd","fv"].forEach(function(k){var e=document.getElementById(k);if(e)e.textContent=T[k]});
 // داخل (علامة hadaf_in من الـ middleware/الدخول): "حسابي" بلاصة "دخول"، والزر الكبير يهبط للماتشات بلاصة ما يرجع للدخول
 if(IN){var lg=$("#login"),ct=$("#cta");if(lg){lg.textContent=T.me;lg.setAttribute("href","/me")}if(ct){ct.textContent=T.ctaIn;ct.setAttribute("href","#list")}}
 if(HI){var hb=$("#hib");if(!hb){hb=document.createElement("p");hb.id="hib";hb.className="hib";hb.setAttribute("role","status");var tr=document.querySelector(".trust");if(tr)tr.parentNode.insertBefore(hb,tr.nextSibling)}hb.textContent=T.hi}
 if(doff!==0&&$("#h1"))$("#h1").textContent=T.days[DOFF.indexOf(doff)]+" · "+new Date(dz(doff)+"T12:00:00Z").toLocaleDateString(LOC[L]||"en-GB",{day:"numeric",month:"long",timeZone:"UTC"});
 $("#nav").innerHTML=T.nav.map(function(x){return '<a href="'+x[1]+'">'+esc(x[0])+'</a>'}).join("");
 Array.prototype.forEach.call(document.querySelectorAll("#langs button"),function(b){b.className=b.getAttribute("data-l")===L?"on":"";b.setAttribute("aria-pressed",b.getAttribute("data-l")===L?"true":"false")})}
// نظرة سريعة: أول ضغطة على كرت تفتح ورقة من نفس البيانات (بلا طلب للـ Worker)، والزر يفتح الصفحة الكاملة.
var byE={},opener=null,dlg=$("#peek");
// الصفحة الثابتة تاع الماتش (scripts/seo_pages.mjs): تتحل في لحظة وبلا سيرفر. نفس الـ slug بالضبط.
function slug(x){return String(x||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)}
var SEO_SL={nba:1,wnba:1,nfl:1,nhl:1,mlb:1,ufc:1,"college-football":1,"mens-college-basketball":1};
function stat(m){if(m.s!=="soccer"&&!SEO_SL[m.sl])return null;var h=slug(m.h)||"home",a=slug(m.a)||"away",d=new Date(m.k).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"});
 return L==="ar"?"/ar/m/tawaqqu-"+h+"-vs-"+a+"-"+d:L==="fr"?"/fr/m/pronostic-"+h+"-"+a+"-"+d:"/en/m/"+h+"-vs-"+a+"-prediction-"+d}
function peek(m){var live=m.st==="in",post=m.st==="post",sealed=!!m.p,p=sealed?m.p.map(function(x){return x==null?0:+x}):est(m),three=!!THREE[m.s];
 var href="/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e),pk=null,res="";
 var score=live&&off?'<b style="font:800 30px/1 \'Barlow Condensed\',Cairo,sans-serif">–</b><div class="note">'+T.offLive+'</div>':live||post?'<b dir="ltr" style="font:800 34px/1 \'Barlow Condensed\',Cairo,sans-serif">'+(L==="ar"?esc(m.sa==null?"–":m.sa)+" : "+esc(m.sh==null?"–":m.sh):esc(m.sh==null?"–":m.sh)+" : "+esc(m.sa==null?"–":m.sa))+'</b><div class="note">'+(live?'<span class="dot"></span>'+esc(m.c||T.live):T.end)+'</div>'
  :'<b style="font:800 30px/1 \'Barlow Condensed\',Cairo,sans-serif">'+tm(m.k)+'</b><div class="note">'+left(m.k)+'</div>';
 var rows="";if(p){var h=pc(p[0]),d=pc(p[1]),a=pc(p[2]);pk=h>=a&&h>=d?"home":a>=d?"away":"draw";
  var row=function(lbl,v,c){return '<div><span>'+esc(lbl)+'<span class="tr" style="display:block;margin-top:4px"><i style="width:'+v+'%;background:'+c+'"></i></span></span><b><bdi dir="ltr">'+v+'%</bdi></b></div>'};
  rows='<div class="pct">'+row(T.home+" "+m.h,h,"var(--lime)")+(three&&d?row(T.draw,d,"#6B6F66"):"")+row(T.away+" "+m.a,a,"var(--live)")+'</div>'}
 if(post&&sealed&&m.o&&pk)res=' <span class="res '+(m.o===pk?"ok":"no")+'">'+(m.o===pk?T.hit:T.miss)+'</span>';
 $("#pk").innerHTML='<div class="grab"></div><button class="x" id="pk-x" aria-label="'+T.close+'">✕</button>'+
  '<div class="top">'+img(m.ll)+'<span class="lg" id="pk-t">'+esc(m.l||"")+'</span></div>'+
  '<div class="big"><div>'+img(m.hl)+'<div class="nm">'+esc(m.h)+'</div></div><div>'+score+'</div><div>'+img(m.al)+'<div class="nm">'+esc(m.a)+'</div></div></div>'+rows+
  (dis(m)?'<div class="disbox">⚡ <b>'+T.disChip+'</b><br>'+T.aiPick+': <b>'+esc(side(m,argmax(m.p,three)))+'</b><br>'+T.crowdPick+(+m.cn>=PUBLIC_MIN?' (<bdi dir="ltr">'+(+m.cn)+'</bdi> '+T.votes+')':'')+': <b>'+esc(side(m,argmax(m.cr,three)))+'</b> <bdi dir="ltr">'+pc(+m.cr[argmax(m.cr,three)])+'%</bdi><br><a href="/ai">'+T.whoWins+'</a></div>':"")+'<ul class="facts"><li>'+(sealed?"🔒 "+T.sealedAt+res:"⏳ "+(post||live?T.prelim:T.notSealed))+'</li>'+(sealed&&m.v?'<li>'+T.model+': <bdi dir="ltr">'+esc(m.v)+'</bdi></li>':"")+(sealed?'<li>🔐 <a href="/verify?q='+encodeURIComponent(m.e)+'" style="color:var(--gold)">'+T.receipt+'</a></li>':"")+'</ul>'+
  '<a class="go" href="'+esc(stat(m)||href)+'" data-alt="'+href+'">'+T.peekFull+'</a>';
 $("#pk-x").addEventListener("click",function(){dlg.close()});
 try{dlg.showModal();history.pushState({peek:1},"")}catch(e){location.href=href}}
if(dlg&&typeof dlg.showModal==="function"){
 $("#list").addEventListener("click",function(e){var a=e.target.closest("a.card");if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;var m=byE[a.getAttribute("data-e")];if(!m)return;e.preventDefault();opener=a;peek(m)});
 dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
 // إذا الصفحة الثابتة مازال ما تبناتش (ماتش جديد)، نروحو للصفحة الكاملة
 dlg.addEventListener("click",function(e){var a=e.target.closest("a.go");if(!a||!a.getAttribute("data-alt")||a.getAttribute("href")===a.getAttribute("data-alt"))return;e.preventDefault();
  fetch(a.getAttribute("href"),{method:"HEAD"}).then(function(r){location.href=r.ok?a.getAttribute("href"):a.getAttribute("data-alt")}).catch(function(){location.href=a.getAttribute("data-alt")})});
 dlg.addEventListener("close",function(){if(history.state&&history.state.peek)history.back();if(opener)opener.focus()});
 addEventListener("popstate",function(){if(dlg.open)dlg.close()});
}
$("#chips").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var s=b.getAttribute("data-s"),o=b.getAttribute("data-o");if(s!==null)sport=s;if(o)only=only===o?"":o;if(o==="live"&&only==="live"){sport="";league=""}vt(render)});
var dn=$("#days");if(dn)dn.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var o=+b.getAttribute("data-d");if(o===doff)return;doff=o;league="";loaded=false;
 $("#list").innerHTML='<div class="sk"></div><div class="sk"></div><div class="sk"></div>';daysNav();texts();load()});
var lgn=$("#lgs");if(lgn)lgn.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;league=b.getAttribute("data-lg")||"";vt(render);window.scrollTo({top:$("#list").offsetTop-120,behavior:"smooth"})});
$("#langs").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;L=b.getAttribute("data-l");T=TX[L];
 document.cookie="hadaf_lang="+L+"; path=/; max-age=31536000; samesite=lax; secure";texts();render();stamp();if(off)banner(true)});
var last=Date.now(),at=null;
["pointerdown","keydown","scroll","visibilitychange"].forEach(function(e){document.addEventListener(e,function(){last=Date.now()},{passive:true})});
function stamp(){if(at)$("#upd").textContent=T.upd+" "+tm(at)}
// بلا انترنت (idea 007): آخر جواب صحيح تاع hadaf_today يتحفظ في الجهاز (مفتاح واحد، بلا لوغوهات، ≤ 400 ألف حرف).
// التوقع المختوم ما يتبدلش، إذن النسخة القديمة صادقة؛ السكور المباشر يتخبّى بلاصة ما يبان قديم.
var CK="hadaf_today_v1",CMAX=400000,off=false;
function slim(j){return j.map(function(m){var o={},k;for(k in m)if(k!=="hl"&&k!=="al"&&k!=="ll")o[k]=m[k];return o})}
function save(j){try{var s=JSON.stringify({day:dz(0),at:new Date().toISOString(),j:slim(j)});if(s.length<=CMAX)localStorage.setItem(CK,s)}catch(e){}}
function saved(){try{var o=JSON.parse(localStorage.getItem(CK)||"null");return o&&Array.isArray(o.j)&&o.at?o:null}catch(e){return null}}
function banner(on){var b=$("#offb");if(!on){if(b)b.remove();return}
 var d=new Date(at),same=d.toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"})===dz(0);
 var when=(same?"":d.toLocaleDateString(LOC[L]||"en-GB",{day:"numeric",month:"short",timeZone:"Africa/Algiers"})+" ")+tm(at);
 if(!b){b=document.createElement("div");b.id="offb";b.className="offb";b.setAttribute("role","status");$("#list").parentNode.insertBefore(b,$("#list"))}
 b.innerHTML='<b>'+esc(T.off)+'<bdi dir="ltr">'+esc(when)+'</bdi></b><small>'+esc(T.offNote)+'</small>'}
function fallback(){if(doff!==0)return false;if(!loaded){var c=saved();if(!c)return false;data=c.j;at=c.at;loaded=true}
 off=true;render();banner(true);stamp();return true}
function load(){
 // اليوم: hadaf_today (المباشر أولا، يتجدد). الأيام الأخرى: hadaf_day (sql/048)
 var fn=doff===0?"hadaf_today":"hadaf_day",body=doff===0?"{}":JSON.stringify({p_date:dz(doff)}),me=doff,done=false;
 // شبكة ضعيفة: بعد 6 ثواني نبيّنو النسخة المحفوظة، والطلب يكمّل ويبدّلها كي يوصل
 var slow=setTimeout(function(){if(!done&&!loaded&&me===doff)fallback()},6000);
 return fetch(SUPA+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:body})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(function(j){done=true;clearTimeout(slow);if(me!==doff)return;data=Array.isArray(j)?j:[];loaded=true;off=false;banner(false);render();at=new Date().toISOString();stamp();if(me===0)save(data)})
  .catch(function(){done=true;clearTimeout(slow);if(me!==doff)return;if(!fallback()){off=false;banner(false)}if(!loaded)$("#list").innerHTML='<div class="err">'+T.err+'</div>'})}
function tick(){var live=data.some(function(m){return m.st==="in"}),wait=live?60000:300000;
 setTimeout(function(){if(!document.hidden&&Date.now()-last<1200000)load().then(tick);else tick()},wait)}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&at&&Date.now()-Date.parse(at)>60000)load()});
addEventListener("online",function(){if(off)load()});
// عامل الخدمة: يحفظ "/" وهاد السكريبت باش الصفحة تتحل حتى بلا شبكة (نفس public/sw.js تاع الموقع)
if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})});
texts();load().then(tick);
})();
