// الصفحة الثابتة "/": ماتشات اليوم من rpc/hadaf_today (Supabase، المفتاح publishable مصمّم يكون عمومي؛ الدالة تقرا معلومات عمومية برك).
// ما تمسّ الـ Worker أبدا: لا طلب، لا وقت معالج. التحديث: كل دقيقة كي يكون مباشر، وإلا كل 5 دقايق، وتحبس كي تكون الصفحة مخبية ولا منسية.
(function(){
"use strict";
var SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
var TX={
 ar:{stQ:"شكون يربح؟",stK:"أكبر الماتشات الجايين",stAI:"الـ AI اختار",stMe:"اختيارك",stSame:"نفس اختيار الـ AI",stDiff:"راك ضد الـ AI",stSeal:"مختوم قبل البداية",stPre:"رأي أولي، يتبدل حتى الختم",stNext:"الماتش الجاي",stDone:"شوف الماتشات",stNote:"بلا تسجيل. رأي الـ AI يبان بعد اختيارك.",kM:"ماتش",kL:"مباشر دركا",kS:"مختوم قبل البداية",kA:"الـ AI صاب، آخر 24 ساعة",kF:"صاب في المرشحين القويين",today:"ماتشات اليوم",trH:"الرياضات",sq:"ابحث على فريق ولا دوري",sqN:function(n){return "⁦"+n+"⁩ ماتش فيه هاد الاسم"},noRes:"ماكانش ماتش بهاد الاسم في هاد النهار.",vfT:"تحقّق من ختم",vfS:"كل توقع عندو بصمة SHA-256 تتسجل قبل البداية، والسلسلة تتثبّت كل نهار في بيتكوين (OpenTimestamps). شوف بعينيك.",vfB:"افتح صفحة التحقق ←",liveTag:"مباشر",sbTitle:"توقع الـ AI المختوم قبل البداية",sbVerify:"تحقق من الختم ←",sbOut:function(k){return "يعني تقريبا "+k+" من 10 ماتشات كيما هذي تخرج هكا"},withS:"مع الـ AI",vsS:"ضد الـ AI",liveNow:"مباشر دركا",motd:"ماتش النهار",withAI:"مع الـ AI دركا",vsAI:"ضد الـ AI دركا",tabs:["اليوم","مباشر","سجل الـ AI","الترتيب","حسابي"],tLogin:"دخول",ft:"نهاية",hitS:"✓ صاب",missS:"✗ غلط",sealedS:"🔒 مختوم",days:["البارح","اليوم","غدوة","بعد غدوة"],allLg:"كل الدوريات",receipt:"إيصال الختم: تحقّق بنفسك",dis:"ضد الجمهور",disChip:"الـ AI ضد الجمهور",crowd:"الجمهور",votes:"صوت",crowdPick:"الجمهور اختار",aiPick:"الـ AI اختار",whoWins:"شكون يصيب أكثر كي يختلفو؟",peekFull:"الصفحة الكاملة: التحليل، الأسواق، توقعك ←",close:"سكّر",model:"النموذج",sealedAt:"مختوم قبل البداية وما يتبدلش",notSealed:"مازال ما تختمش: يتختم قبل البداية بـ 2 حتى 45 دقيقة",hit:"صاب ✓",miss:"غلط ✗",home:"فوز",away:"فوز",brand:"هدف",h1:"ماتشات اليوم والتوقعات المختومة",sub:"توقعات الـ AI تتختم قبل البداية وما تتبدلش. النتائج تتجدد وحدها.",
  clrH:"أوضح الماتشات اليوم",clrSub:"الـ AI قال 70% ولا أكثر، وفي الماتشات اللي كيما هادو صاب 75% ولا أكثر (مختوم قبل البداية، آخر 90 يوم).",clrNote:function(k){return "حتى واحد ما هو مضمون: من 10 ماتشات كيما هادو، حوالي ⁦"+k+"⁩ يخيّبو."},clrStar:"حصيلة مثبوتة عالية",vsW:"ضد",
  trust:"كل توقع مختوم ومسجّل في سلسلة مشفّرة.",verify:"تحقّق بنفسك",login:"دخول",me:"حسابي",hi:"✅ راك داخل بحسابك. التوقعات اللي تختمها تتسجل باسمك.",ctaIn:"ختار ماتش وختم توقعك ↓",more:"كل الماتشات والأيام الأخرى ←",cta:"ختم توقعك وتحدّى الـ AI ←",
  legal:"للتوقع فقط، بلا مراهنة. ماشي نصيحة مالية.",fl:"الشروط",fd:"البيانات المفتوحة",fv:"التحقق",upd:"آخر تحديث",off:"📴 بلا انترنت: آخر نسخة مختومة على ",offNote:"التوقعات المختومة ما تتبدلش، كي ترجع الشبكة تتجدد وحدها.",offLive:"السكور كي ترجع الشبكة",
  nav:[["سجل الـ AI","/ai"],["الـ AI ضد السوق","/value"],["الترتيب","/leaders"],["توقعاتي","/slip"],["للبث","/creator"]],
  all:"الكل",live:"مباشر",sealed:"مختوم",post:"كمل",soon:"يتختم قبل البداية",wait:"الـ AI مازال يقرا هاد الماتش. الرقم تاعو يبان قبل البداية.",end:"النهاية",draw:"تعادل",
  aiSealed:"الـ AI ختم",prelim:"التوقع الأولي",changes:"(يتبدل حتى الختم)",
  in:function(h,m){return h?"بعد "+h+"س "+m+"د":"بعد "+m+" دقيقة"},
  empty:"ماكانش ماتشات هنا دركا. جرّب رياضة أخرى ولا شوف",emptyA:"كل الماتشات",err:"ما قدرناش نجيبو الماتشات دركا.",errA:"دخل للنسخة الكاملة",
  sp:{soccer:"⚽ كرة القدم",basketball:"🏀 السلة",hockey:"🏒 الهوكي",football:"🏈 الأمريكية",baseball:"⚾ البيسبول",handball:"🤾 اليد",volleyball:"🏐 الطائرة",rugby:"🏉 الرغبي",lacrosse:"🥍 اللاكروس"}},
 fr:{stQ:"Qui gagne ?",stK:"Prochains grands matchs",stAI:"L'IA a choisi",stMe:"Ton choix",stSame:"Même choix que l'IA",stDiff:"Tu es contre l'IA",stSeal:"Scellé avant le coup d'envoi",stPre:"Avis provisoire, peut changer jusqu'au scellé",stNext:"Match suivant",stDone:"Voir les matchs",stNote:"Sans inscription. L'avis de l'IA apparaît après ton choix.",kM:"matchs",kL:"en direct",kS:"scellés avant le match",kA:"IA juste, 24 dernières h",kF:"IA juste sur les grands favoris",today:"Matchs du jour",trH:"Sports",sq:"Chercher une équipe ou une ligue",sqN:function(n){return n+" match(s) avec ce nom"},noRes:"Aucun match avec ce nom ce jour-là.",vfT:"Vérifier un sceau",vfS:"Chaque prono a une empreinte SHA-256 enregistrée avant le coup d'envoi, et la chaîne est ancrée chaque jour dans Bitcoin (OpenTimestamps). Vérifie toi-même.",vfB:"Ouvrir la vérification →",liveTag:"EN DIRECT",sbTitle:"Prono de l'IA scellé avant le coup d'envoi",sbVerify:"Vérifier le sceau →",sbOut:function(k){return "Soit environ "+k+" matchs sur 10 comme celui-ci"},withS:"avec l'IA",vsS:"contre l'IA",liveNow:"En direct maintenant",motd:"Match du jour",withAI:"Avec l'IA pour l'instant",vsAI:"Contre l'IA pour l'instant",tabs:["Aujourd'hui","Direct","Bilan IA","Classement","Compte"],tLogin:"Connexion",ft:"Fin",hitS:"✓ Juste",missS:"✗ Raté",sealedS:"🔒 Scellé",days:["Hier","Aujourd'hui","Demain","Après-demain"],allLg:"Toutes les ligues",receipt:"Reçu du scellé : vérifie toi-même",dis:"contre la foule",disChip:"L'IA contre la foule",crowd:"La foule",votes:"votes",crowdPick:"La foule a choisi",aiPick:"L'IA a choisi",whoWins:"Qui a raison le plus souvent quand ils divergent ?",peekFull:"Page complète : analyse, marchés, ton prono →",close:"Fermer",model:"Modèle",sealedAt:"Scellé avant le coup d'envoi, ne change plus",notSealed:"Pas encore scellé : il le sera 2 à 45 min avant le match",hit:"Juste ✓",miss:"Raté ✗",home:"Victoire",away:"Victoire",brand:"HADAF",h1:"Matchs du jour et pronos scellés",sub:"Les pronos de l'IA sont scellés avant le coup d'envoi et ne changent plus. Les scores se mettent à jour seuls.",
  clrH:"Les matchs les plus clairs du jour",clrSub:"L'IA dit 70 % ou plus, et sur les matchs de ce type elle a eu juste au moins 75 % du temps (scellé avant le match, 90 derniers jours).",clrNote:function(k){return "Rien n'est garanti : sur 10 matchs de ce type, environ "+k+" ratent."},clrStar:"Bilan prouvé élevé",vsW:"contre",
  trust:"Chaque prono est scellé et inscrit dans une chaîne chiffrée.",verify:"Vérifie toi-même",login:"Connexion",me:"Mon compte",hi:"✅ Tu es connecté. Tes pronos scellés sont enregistrés à ton nom.",ctaIn:"Choisis un match et scelle ton prono ↓",more:"Tous les matchs et les autres jours →",cta:"Scelle ton prono et défie l'IA →",
  legal:"Pronostics uniquement, sans paris. Pas un conseil financier.",fl:"Conditions",fd:"Données ouvertes",fv:"Vérification",upd:"Mis à jour",off:"📴 Hors ligne : dernière copie scellée à ",offNote:"Les pronos scellés ne changent pas ; tout se met à jour au retour du réseau.",offLive:"score au retour du réseau",
  nav:[["Bilan de l'IA","/ai"],["IA vs marché","/value"],["Classement","/leaders"],["Mes pronos","/slip"],["Streamers","/creator"]],
  all:"Tout",live:"En direct",sealed:"Scellé",post:"Terminé",soon:"Scellé avant le match",wait:"L'IA analyse encore ce match. Son chiffre arrive avant le coup d'envoi.",end:"Fin",draw:"Nul",
  aiSealed:"L'IA a scellé",prelim:"Prono provisoire",changes:"(peut changer jusqu'au scellé)",
  in:function(h,m){return h?"dans "+h+" h "+m+" min":"dans "+m+" min"},
  empty:"Aucun match ici pour l'instant. Essaie un autre sport ou vois",emptyA:"tous les matchs",err:"Impossible de charger les matchs pour l'instant.",errA:"Ouvrir la version complète",
  sp:{soccer:"⚽ Football",basketball:"🏀 Basket",hockey:"🏒 Hockey",football:"🏈 Foot US",baseball:"⚾ Baseball",handball:"🤾 Handball",volleyball:"🏐 Volley",rugby:"🏉 Rugby",lacrosse:"🥍 Lacrosse"}},
 en:{stQ:"Who wins?",stK:"Next big matches",stAI:"The AI picked",stMe:"Your pick",stSame:"Same pick as the AI",stDiff:"You're against the AI",stSeal:"Sealed before kick-off",stPre:"Early view, may change until sealed",stNext:"Next match",stDone:"See the matches",stNote:"No sign-up. The AI's view shows after your pick.",kM:"matches",kL:"live now",kS:"sealed before kick-off",kA:"AI right, last 24 h",kF:"AI right on strong favourites",today:"Today's matches",trH:"Sports",sq:"Search a team or league",sqN:function(n){return n+" match"+(n===1?"":"es")+" with that name"},noRes:"No match with that name on this day.",vfT:"Verify a seal",vfS:"Every forecast gets a SHA-256 fingerprint before kick-off, and the chain is anchored in Bitcoin every day (OpenTimestamps). Check it yourself.",vfB:"Open the verifier →",liveTag:"LIVE",sbTitle:"AI forecast sealed before kick-off",sbVerify:"Verify the seal →",sbOut:function(k){return "About "+k+" in 10 matches like this one"},withS:"with AI",vsS:"vs AI",liveNow:"Live now",motd:"Match of the day",withAI:"With the AI right now",vsAI:"Against the AI right now",tabs:["Today","Live","AI record","Leaders","Me"],tLogin:"Sign in",ft:"FT",hitS:"✓ Right",missS:"✗ Wrong",sealedS:"🔒 Sealed",days:["Yesterday","Today","Tomorrow","In 2 days"],allLg:"All leagues",receipt:"Seal receipt: verify it yourself",dis:"vs the crowd",disChip:"AI vs the crowd",crowd:"The crowd",votes:"votes",crowdPick:"The crowd picked",aiPick:"The AI picked",whoWins:"Who is right more often when they disagree?",peekFull:"Full page: analysis, markets, your pick →",close:"Close",model:"Model",sealedAt:"Sealed before kick-off, never changes",notSealed:"Not sealed yet: sealed 2 to 45 min before kick-off",hit:"Right ✓",miss:"Wrong ✗",home:"Win",away:"Win",brand:"HADAF",h1:"Today's matches and sealed forecasts",sub:"AI forecasts are sealed before kick-off and never change. Scores update by themselves.",
  clrH:"Today's clearest matches",clrSub:"The AI says 70% or more, and on matches like these it was right at least 75% of the time (sealed before kick-off, last 90 days).",clrNote:function(k){return "Nothing is guaranteed: out of 10 matches like these, about "+k+" go the other way."},clrStar:"High proven record",vsW:"vs",
  trust:"Every forecast is sealed and written to a hash chain.",verify:"Verify it yourself",login:"Sign in",me:"My account",hi:"✅ You're signed in. The picks you seal are saved to your name.",ctaIn:"Pick a match and seal your forecast ↓",more:"All matches and other days →",cta:"Seal your pick and take on the AI →",
  legal:"Forecasts only, no betting. Not financial advice.",fl:"Terms",fd:"Open data",fv:"Verify",upd:"Updated",off:"📴 Offline: last sealed copy at ",offNote:"Sealed forecasts never change; everything refreshes when the network is back.",offLive:"score when back online",
  nav:[["AI track record","/ai"],["AI vs market","/value"],["Leaderboard","/leaders"],["My picks","/slip"],["Streamers","/creator"]],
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
// الإيموجي يبان مختلف في كل تيليفون: في الواجهة نستعملو كلام وأيقونات SVG برك (الإيموجي يبقى في رسائل الواتساب)
function clean(t){return String(t==null?"":t).replace(/^[^\p{L}\p{N}\u2066]+/u,"")}
var LOCK='<svg class="ic lk" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.6"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/></svg>',WAIT='<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6"/><path d="M8 5v3.2l2 1.3"/></svg>';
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
// نهار الجزائر: ماتش غدوة لازم يبان «غدوة» (القائمة تاع اليوم توصل 30 ساعة لقدام)
function dayTag(iso){var d=new Date(iso).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"});return doff===0&&d===dz(1)?T.days[2]:""}
function left(iso){var s=Math.floor((Date.parse(iso)-Date.now())/1000);if(s<=0)return "";return T.in(Math.floor(s/3600),Math.floor(s%3600/60))}
// خلاف: التوقع المختوم والجمهور المختوم (3 أصوات ولا أكثر، من sql/038) ما اختاروش نفس النتيجة
function argmax(v,three){var h=+v[0]||0,d=three?+v[1]||0:-1,a=+v[2]||0;return h>=a&&h>=d?0:a>=d?2:1}
function dis(m){return !!(m.p&&m.cr&&m.cn>=3&&argmax(m.p,!!THREE[m.s])!==argmax(m.cr,!!THREE[m.s]))}
function side(m,i){return i===0?m.h:i===2?m.a:T.draw}
// الحصيلة المثبوتة (public/s/trust.js + rpc/hadaf_trust، sql/056): «كي قال الـ AI 80%+ هنا، صاب 451 من 481». بلا بيانات = والو
var TR=null,HTX=window.HT||null;
function pf(m,p){return HTX&&TR&&p?HTX.proof(TR,m,p):null}
function pfLine(m,p){var x=pf(m,p);if(!x)return "";return '<div class="pf'+(x.weak?" weak":"")+'">'+esc(clean(HTX.line(x,m,L)))+(x.weak?'<br>'+esc((HTX.TX[L]||HTX.TX.en).weak):"")+'</div>'}
// «تحدّى الـ AI» (public/s/duel.js، V14-1): اختيار بضغطة في النظرة السريعة، والحصيلة «أنت ضد الـ AI» فوق القائمة. كلش في التيليفون، صفر طلب
var HDX=window.HD||null,LS=null;try{LS=window.localStorage}catch(e){LS=null}
var DS=HDX&&LS?HDX.load(LS):(HDX?HDX.empty():null);
function dsSave(){if(HDX&&LS)HDX.save(LS,DS)}
// عدّاد مجمّع بلا هوية (public/s/count.js، V14-2). null = مسدود ولا Do Not Track: الصفحة تخدم كيما هي
var CT=window.HC?window.HC.start(window):null;
// «ارجع غدوة» (public/s/back.js، V14-3): نتيجة آخر نهار لعبت فيه، سلسلة الأيام، وماتشات غدوة مع تذكير
var HBX=HDX&&LS&&window.HB||null,BS=HBX?HBX.load(LS):null,TMR=[];
function bsSave(){if(HBX)HBX.save(LS,BS)}
function backCard(){var s=HBX&&HBX.last(DS,Date.now());if(!s)return "";var X=HBX.TX[L]||HBX.TX.en,w=HBX.wa(s,L,HDX.card&&HDX.card(DS,s.day,L)),t=s.y?X.y:X.l,n=function(v){return ' <b><bdi dir="ltr">'+v+'</bdi></b></span>'};
 return '<section class="duel" id="back" aria-label="'+esc(t)+'"><div class="dh"><b>'+esc(clean(t))+'</b><span class="dv">'+esc(s.both?HBX.verdict(s,L):X.of(s.me,s.done))+'</span></div>'+
  (s.both?'<div class="dn"><span class="me">'+esc(X.me)+n(s.meB)+'<span class="ai">'+esc(X.ai)+n(s.ai)+'<span class="op">'+esc(X.on)+n(s.both)+'</div>':"")+
  (w?'<a class="dsh" href="'+esc(w)+'" target="_blank" rel="noopener">'+esc(clean(X.share))+'</a>':"")+cardLink(s.day)+'</section>'}
// زر «صورة للستوري» (V14-4): البطاقة تتبنى في السيرفر (next/og) من الماتشات المختومة برك. Web Share بالصورة إذا يقدر التيليفون، وإلا تتحل الصورة (ضغطة طويلة = حفظ)
function cardLink(day){var u=HDX&&HDX.card?HDX.card(DS,day,L):"";if(!u)return "";var X=HDX.TX[L]||HDX.TX.en;
 return '<a class="dsh dimg" href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(clean(X.card))+'</a>'}
var CARDS={};
function cardShare(a,e){var u=a.getAttribute("href"),nav=navigator;if(!nav.share||!nav.canShare||typeof File!=="function"||!window.fetch)return;
 e.preventDefault();var go=function(b){var f=new File([b],"hadaf-me-vs-ai.png",{type:"image/png"});
  if(!nav.canShare({files:[f]})){window.open(u,"_blank","noopener");return}
  nav.share({files:[f],url:"https://hadafbro.pages.dev/?r=duel"}).catch(function(x){if(x&&x.name==="NotAllowedError")window.open(u,"_blank","noopener")})};
 if(CARDS[u]){go(CARDS[u]);return}
 fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){CARDS[u]=b;go(b)}).catch(function(){window.open(u,"_blank","noopener")})}
// غير للي لعب اليوم: قبل ما يختار، الصفحة عندها طلب واحد برك (اختار شكون يربح)
function tomorrow(){TMR=[];if(!HBX||BS.sd!==dz(0))return "";TMR=HBX.next(data,HDX.can,Date.now(),rank);if(!TMR.length)return "";
 var X=HBX.TX[L]||HBX.TX.en,ev=HBX.event(TMR,L),C=window.HCAL;
 return '<section class="tmr" aria-labelledby="tmrh"><h2 id="tmrh">'+esc(clean(X.h))+'</h2><p>'+esc(X.sub)+'</p>'+TMR.map(function(m){var key=m.s+":"+m.e,r=HDX.get(DS,m);byE[key]=m;
  return '<a class="cl" data-e="'+esc(key)+'" href="/match/'+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e)+'"><span class="clt"><b dir="ltr">'+tm(m.k)+'</b></span><span class="clm"><b>'+esc(m.h)+' × '+esc(m.a)+'</b><small>'+esc(m.l||"")+'</small></span>'+
   (r?'<span class="clp on"><small>'+esc(X.mine)+'</small><b>'+esc(r.k==="home"?m.h:r.k==="away"?m.a:X.draw)+'</b></span>':'<span class="clp go1"><b>'+esc(X.pick)+'</b></span>')+'</a>'}).join("")+
  (C?'<div class="tmb"><button type="button" id="rem">'+esc(clean(X.add))+'</button><a id="remg" href="'+esc(C.gcal(ev))+'" target="_blank" rel="noopener nofollow">'+esc(X.g)+'</a></div><p>'+esc(X.hint)+'</p>':"")+'</section>'}
// نتائج الأيام اللي فاتت: غير كي يكون اختيار بلا نتيجة (HB.due: نهارين بالكثير، مرة في الساعة). فشل = نعاودو من بعد ساعة، والصفحة تبقى كيما هي
function settle(){if(!HBX)return;HBX.due(DS,BS,Date.now()).forEach(function(d){BS.c[d]=Date.now();bsSave();
 fetch(SUPA+"/rest/v1/rpc/hadaf_day",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({p_date:d})}).then(function(r){if(!r.ok)throw 0;return r.json()})
  .then(function(j){if(Array.isArray(j)&&HDX.sync(DS,j)){dsSave();render()}}).catch(function(){})})}
function duelStrip(l){if(!HDX)return "";var X=HDX.TX[L]||HDX.TX.en,sc=HDX.score(DS,dz(0));
 if(!sc.n)return "";
 var w=HDX.wa(sc,L,HDX.card&&HDX.card(DS,dz(0),L));
 return '<section class="duel" aria-label="'+esc(X.h)+'"><div class="dh"><b>'+esc(clean(X.h))+'</b><span class="dv">'+esc(HDX.verdict(sc,L))+'</span></div>'+
  '<div class="dn">'+(sc.both?'<span class="me">'+esc(X.me)+' <b><bdi dir="ltr">'+sc.meB+'</bdi></b></span><span class="ai">'+esc(X.ai)+' <b><bdi dir="ltr">'+sc.ai+'</bdi></b></span>':"")+(sc.open?'<span class="op">'+esc(X.open)+' <b><bdi dir="ltr">'+sc.open+'</bdi></b></span>':"")+'</div>'+
  (HBX&&HBX.streak(BS,Date.now())?'<p class="dstk">'+esc((HBX.TX[L]||HBX.TX.en).st(BS.sn).replace(/^[^\p{L}\p{N}\u2066]+/u,""))+'</p>':"")+
  (w?'<a class="dsh" href="'+esc(w)+'" target="_blank" rel="noopener">'+esc(clean(X.share))+'</a>':chBtn("dsh",(HDX.CX[L]||HDX.CX.en).btn))+cardLink(dz(0))+saveBox()+'</section>'}
// «احفظ سجلّي» (V14-5): ضغطة وحدة تبعث اختيارات التيليفون اللي ماتشها مازال ما بداش لـ /api/pick/save (لازم حساب).
// بلا حساب: نحفظو «راهو حاب يحفظ» (ساعة) ونروحو لـ /login؛ كي يرجع لـ "/" داخل، الحفظ يكمل وحدو. اللي بدا يبقى في التيليفون، وقولناها بصراحة
var SVK="hadaf_save_go",SVING=false,SVMSG="";
function signedIn(){return cookie("hadaf_in")==="1"}
function saveBox(){if(!HDX||!HDX.saveList||!LS)return "";var X=HDX.SX[L]||HDX.SX.en,now=Date.now(),n=HDX.savedN(DS,now),q=HDX.saveList(DS,now);
 return (n?'<p class="dsv ok">'+esc(X.ok(n))+'</p>':"")+(SVMSG?'<p class="dsv">'+esc(SVMSG)+'</p>':"")+
  (q.length?'<button type="button" class="dsh dsave" id="dsave"'+(SVING?' disabled aria-busy="true"':'')+'>'+esc(clean(X.btn))+'</button><small class="dsvh">'+esc(X.hint)+'</small>':"")}
function goLogin(){try{LS.setItem(SVK,String(Date.now()))}catch(e){}location.href="/login"}
function doSave(){if(!HDX||!HDX.saveList||SVING)return;var q=HDX.saveList(DS,Date.now()),X=HDX.SX[L]||HDX.SX.en;if(!q.length)return;
 if(!signedIn()){goLogin();return}
 SVING=true;SVMSG="";render();
 fetch("/api/pick/save",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({p:q.join(",")})})
  .then(function(r){if(r.status===401){SVING=false;goLogin();throw 1}if(!r.ok)throw 0;return r.json()})
  .then(function(j){SVING=false;try{LS.removeItem(SVK)}catch(e){}var ks=j&&Array.isArray(j.sealed)?j.sealed:[];
   if(HDX.markSaved(DS,ks))dsSave();if(ks.length&&CT)CT.saved();SVMSG=j&&j.late?X.late:j&&j.failed?X.err:"";render()})
  .catch(function(x){SVING=false;if(x!==1){SVMSG=X.err;render()}})}
function doPick(m,k){var fresh=!HDX.get(DS,m),n=HDX.set(DS,m,k,Date.now());if(!n)return false;DS=n;dsSave();if(HBX){HBX.played(BS,Date.now());bsSave()}if(CT)CT.pick(fresh);return true}
function duelBox(m){if(!HDX)return "";var X=HDX.TX[L]||HDX.TX.en,r=HDX.get(DS,m),three=!!THREE[m.s];
 var nm=function(k){return k==="home"?m.h:k==="away"?m.a:X.draw};
 if(HDX.can(m,Date.now())){var b=function(k){return '<button type="button" class="dp'+(r&&r.k===k?" on":"")+'" data-dp="'+k+'" aria-pressed="'+(r&&r.k===k?"true":"false")+'">'+esc(nm(k))+'</button>'};
  return '<div class="dbox"><b>'+esc(clean(X.q))+'</b><div class="dps">'+b("home")+(three?b("draw"):"")+b("away")+'</div><small>'+esc(X.note)+'</small></div>'}
 if(!r)return "";var o=r.o;
 return '<div class="dbox"><b>'+esc(X.mine)+esc(nm(r.k))+'</b> '+(o?'<span class="res '+(o===r.k?"ok":"no")+'">'+esc(o===r.k?X.ok:X.no)+'</span>':'<small>'+esc(X.locked)+'</small>')+'</div>'}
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
 var badge=live?'<span class="badge b-live"><span class="dot"></span>'+T.live+'</span>':sealed?'<span class="badge b-seal">'+LOCK+T.sealed+'</span>':post?'<span class="badge b-pre">'+T.post+'</span>':'<span class="badge b-pre">'+T.soon+'</span>';
 var mid=live&&off?'<b>–</b><small>'+T.offLive+'</small>':live||post?'<b dir="ltr">'+(L==="ar"?esc(m.sa==null?"–":m.sa)+" : "+esc(m.sh==null?"–":m.sh):esc(m.sh==null?"–":m.sh)+" : "+esc(m.sa==null?"–":m.sa))+'</b><small>'+(live?'<bdi dir="ltr">'+esc(m.c||"")+'</bdi>':T.end)+'</small>':'<b>'+tm(m.k)+'</b><small>'+left(m.k)+'</small>';
 var pr="";if(p){var h=pc(p[0]),d=pc(p[1]),a=pc(p[2]),k=h>=a&&h>=d?m.h:a>=d?m.a:T.draw,o=L==="ar"?"right":"left";
  var F=favOf(p,three);pr='<div class="bar" aria-hidden="true"><i class="ph'+(F===0?" f":"")+'" style="width:'+h+'%;transform-origin:'+o+'"></i>'+(three&&d?'<i class="pd'+(F===1?" f":"")+'" style="width:'+d+'%"></i>':"")+'<i class="pa'+(F===2?" f":"")+'" style="width:'+a+'%"></i></div>'+
  '<div class="lab"><span><bdi dir="ltr">'+h+'%</bdi></span>'+(three&&d?'<span>'+T.draw+' <bdi dir="ltr">'+d+'%</bdi></span>':"")+'<span><bdi dir="ltr">'+a+'%</bdi></span></div>'+
  (function(){var V=vd(p,three,m);return '<div class="pick vd-'+V.t+'"><b>'+esc(clean(V.head))+'</b>'+(sealed?"":' <span class="note">'+T.changes+'</span>')+'<div class="note">'+esc(V.sub)+'</div></div>'+pfLine(m,p)})()}
 else if(!live&&!post)pr='<div class="bar wait" aria-hidden="true"><i></i></div><div class="pick"><span class="note">'+T.wait+'</span></div>'
 var key=m.s+":"+m.e;byE[key]=m;return '<a class="card" data-e="'+esc(key)+'" href="'+href+'" style="animation-delay:'+Math.min(i,8)*40+'ms"><div class="top">'+img(m.ll)+'<span class="lg">'+esc(m.l||"")+'</span>'+(dis(m)?'<span class="badge b-dis">'+T.dis+'</span>':"")+badge+'</div>'+
 '<div class="row"><div class="tm">'+img(m.hl)+'<span>'+esc(m.h)+'</span></div><div class="mid">'+mid+'</div><div class="tm">'+img(m.al)+'<span>'+esc(m.a)+'</span></div></div>'+pr+'</a>'}

// ───── V13 «حي وبريميوم»: صف مضغوط (كيما SofaScore/FotMob)، شريط المباشر، ماتش النهار، وتجميع بالدوري ─────
function favOf(p,three){var v=[+p[0]||0,three?+p[1]||0:-1,+p[2]||0];return v[0]>=v[2]&&v[0]>=v[1]?0:v[2]>=v[1]?2:1}
// مع/ضد الـ AI «دركا» (V11): مؤقت، غير كي السكور ماشي متعادل، وما يتحسبش
function nowMark(m,short){if(m.st!=="in"||!m.p||m.sh==null||m.sa==null||+m.sh===+m.sa)return "";var f=favOf(m.p,!!THREE[m.s]);if(f===1)return "";var lead=+m.sh>+m.sa?0:2;
 return '<span class="now '+(lead===f?"ok":"no")+'">'+(short?(lead===f?T.withS:T.vsS):(lead===f?T.withAI:T.vsAI))+'</span>'}
function mrow(m){var live=m.st==="in",post=m.st==="post",sealed=!!m.p,p=sealed?m.p.map(function(x){return x==null?0:+x}):est(m),three=!!THREE[m.s];
 var href="/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e),key=m.s+":"+m.e;byE[key]=m;
 var f=p?favOf(p,three):-1,V=p?vd(p,three,m):null;
 var st=live?'<b class="lvm"><span class="dot"></span><bdi dir="ltr">'+esc(off?"–":(m.c||T.live))+'</bdi></b>'+nowMark(m,1):post?'<b>'+T.ft+'</b>':'<b dir="ltr">'+tm(m.k)+'</b>'+(left(m.k)&&Date.parse(m.k)-Date.now()<3*3600e3?'<small>'+left(m.k)+'</small>':dayTag(m.k)?'<small>'+esc(dayTag(m.k))+'</small>':"");
 var sc=function(v){return live||post?'<span class="ms">'+(live&&off?"–":esc(v==null?"–":v))+'</span>':""};
 var tl=function(i,nm,lg,v){return '<div class="tl'+(f===i?" fav":"")+'">'+(img(lg)||'<span class="nl"></span>')+'<span class="tn">'+esc(nm)+'</span>'+sc(v)+'</div>'};
 var right="";
 if(post&&sealed&&m.o){var pk=f===0?"home":f===2?"away":"draw";right='<span class="stamp '+(m.o===pk?"ok":"no")+'">'+(m.o===pk?T.hitS:T.missS)+'</span>'}
 else if(p&&f!==1)right='<span class="pp vd-'+V.t+'">'+(HTX&&!post&&HTX.clear(pf(m,p))?'<i class="star" role="img" aria-label="'+esc(T.clrStar)+'" title="'+esc(T.clrStar)+'">★</i>':"")+'<b><bdi dir="ltr">'+pc(p[f])+'%</bdi></b><small>'+(sealed?LOCK+"AI":WAIT)+'</small></span>';
 else if(p)right='<span class="pp vd-tossup"><b><bdi dir="ltr">'+pc(p[1])+'%</bdi></b><small>'+T.draw+'</small></span>';
 var bar=p?'<i class="mb" aria-hidden="true"><i'+(f===0?' class="f"':"")+' style="width:'+pc(p[0])+'%"></i>'+(three&&p[1]?'<i'+(f===1?' class="f"':"")+' style="width:'+pc(p[1])+'%"></i>':"")+'<i'+(f===2?' class="f"':"")+' style="width:'+pc(p[2])+'%"></i></i>':"";
 return '<a class="mr'+(live?" in":post?" post":"")+'" data-e="'+esc(key)+'" href="'+href+'"><div class="mt">'+st+'</div><div class="mtm">'+tl(0,m.h,m.hl,m.sh)+tl(2,m.a,m.al,m.sa)+nowMark(m)+'</div><div class="mpr">'+(dis(m)?'<span class="badge b-dis">'+T.dis+'</span>':"")+right+'</div>'+bar+'</a>'}
function rail(lv){return '<section class="rail" aria-label="'+esc(T.liveNow)+'"><h2 class="rh"><span class="dot"></span>'+esc(T.liveNow)+' <span class="n">'+lv.length+'</span></h2><div class="rs">'+lv.slice(0,12).map(function(m){var key=m.s+":"+m.e;byE[key]=m;
 var href="/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e);
 return '<a class="rt" data-e="'+esc(key)+'" href="'+href+'"><div class="rl">'+esc(m.l||"")+'</div><div class="rr">'+(img(m.hl)||'<span class="nl"></span>')+'<span class="tn">'+esc(m.h)+'</span><b class="ms">'+(off?"–":esc(m.sh==null?"–":m.sh))+'</b></div><div class="rr">'+(img(m.al)||'<span class="nl"></span>')+'<span class="tn">'+esc(m.a)+'</span><b class="ms">'+(off?"–":esc(m.sa==null?"–":m.sa))+'</b></div><div class="rm"><span class="lvm"><span class="dot"></span><bdi dir="ltr">'+esc(m.c||T.live)+'</bdi></span>'+nowMark(m)+'</div></a>'}).join("")+'</div></section>'}
// صندوق «توقع الـ AI المختوم» الذهبي (بلوبرنت المالك): الاختيار، النسبة بالعدد من 10، ورابط التحقق. بلا «ثقة 89%» ولا «Edge».
function sealBox(m){if(!m.p)return "";var three=!!THREE[m.s],p=m.p.map(function(x){return x==null?0:+x}),f=favOf(p,three),k=Math.round(p[f]*10);
 var who=f===1?T.draw:(f===0?m.h:m.a);
 return '<div class="sealbox"><div class="sbt1">'+LOCK+esc(T.sbTitle)+'</div><div class="sbp1"><b>'+esc(who)+'</b> <bdi dir="ltr">'+pc(p[f])+'%</bdi></div><div class="sbn1">'+esc(T.sbOut(k))+'</div><a class="sbv" href="/verify?q='+encodeURIComponent(m.e)+'">'+esc(T.sbVerify)+'</a></div>'}
// المنصة (فكرة 028): أول شاشة = أول اختيار. أكبر 3 ماتشات اللي مازال ما بداوش، واحد بواحد. رأي الـ AI ما يبان غير بعد اختيار الزائر،
// والأزرار بروحهم يتمددو ويولّيو النسب (flex-grow). نفس HD.set ونفس القفل عند البداية، صفر طلب جديد.
var STMAX=3,SHOW=null;
// رابط التحدّي (فكرة 029): ?c=... فيه اختيارات صاحبي. نحفظوه في التيليفون 3 أيام باش النتيجة تبان غدوة. رابطي أنا (نفس اختياراتي) ما يتحسبش تحدّي
var CH=null;(function(){if(!HDX||!HDX.unpack)return;var c=q.get("c")||"",p=HDX.unpack(c),now=Date.now();
 if(p){var own=Object.keys(p).every(function(k){return DS.p[k]&&DS.p[k].k===p[k]});if(!own){CH={c:c,p:p,at:now};if(LS)HDX.chSave(LS,c,now);return}}
 if(LS)CH=HDX.chLoad(LS,now)})();
function chOpen(){if(!CH||doff!==0)return [];var now=Date.now();return data.filter(function(m){var k=m.s+":"+m.e;return Object.prototype.hasOwnProperty.call(CH.p,k)&&HDX.can(m,now)&&!HDX.get(DS,m)}).sort(function(a,b){return Date.parse(a.k)-Date.parse(b.k)})}
function chBtn(cls,lbl){var w=HDX&&HDX.chWa?HDX.chWa(DS,Date.now(),L):"";return w?'<a class="'+cls+'" href="'+esc(w)+'" target="_blank" rel="noopener">'+esc(lbl)+'</a>':""}
// بطاقة «أنت ضد صاحبك»: تبان كي تكمل الاختيارات ولا كي يفوت الوقت
function chCard(){if(!CH||chOpen().length)return "";var X=HDX.CX[L]||HDX.CX.en;
 return '<section class="duel" id="chal" aria-label="'+esc(X.h)+'"><div class="dh"><b>'+esc(X.h)+'</b><span class="dv"></span></div><div class="dn" hidden><span class="me">'+esc(X.me)+' <b dir="ltr"></b></span><span class="ai">'+esc(X.fr)+' <b dir="ltr"></b></span></div><p class="dstk"></p>'+chBtn("dsh",X.back)+'</section>'}
// الأرقام محسوبة من الرابط: تتكتب كنص (textContent) من بعد الرسم، كيما chFill
function chNums(){var el=$("#chal");if(!el||!CH)return;var X=HDX.CX[L]||HDX.CX.en,s=HDX.chScore(DS,CH),b=el.querySelectorAll(".dn b");
 el.querySelector(".dv").textContent=!s.mine?"":!s.done?X.wait:s.me>s.fr?X.won:s.me===s.fr?X.tie:X.lost;
 el.querySelector(".dstk").textContent=s.mine?X.note:X.late;el.querySelector(".dn").hidden=!s.done;b[0].textContent=s.me;b[1].textContent=s.fr}
function stagePool(){if(!HDX||doff!==0)return [];var now=Date.now();return data.filter(function(m){return HDX.can(m,now)&&!HDX.get(DS,m)&&(m.p||est(m))}).sort(function(a,b){var far=function(m){return Date.parse(m.k)-now>14*36e5?1:0};return far(a)-far(b)||rank(a.sl)-rank(b.sl)||Date.parse(a.k)-Date.parse(b.k)})}
function stagePicked(){return HDX?HDX.score(DS,dz(0)).n:0}
function stageNow(){if(SHOW&&byE[SHOW]&&HDX.get(DS,byE[SHOW]))return byE[SHOW];SHOW=null;if(HDX&&doff===0){var co=chOpen();if(co.length)return co[0]}return stagePicked()<STMAX?stagePool()[0]||null:null}
function stage(m){var r=HDX.get(DS,m),three=!!THREE[m.s],p=(m.p||est(m)||[]).map(function(x){return x==null?0:+x}),key=m.s+":"+m.e,f=p.length?favOf(p,three):-1;byE[key]=m;
 var ks=three?["home","draw","away"]:["home","away"],ix={home:0,draw:1,away:2},nm={home:m.h,draw:T.draw,away:m.a},open=!!(r&&p.length);
 var team=function(n,lg){return '<div class="stt">'+(img(lg)||'<span class="nl"></span>')+'<b>'+esc(n)+'</b></div>'};
 var btn=ks.map(function(k){var v=open?pc(p[ix[k]]):0,me=r&&r.k===k;return '<button type="button" data-sp="'+k+'"'+(r?' disabled':'')+' aria-pressed="'+(me?"true":"false")+'" class="'+(me?"me ":"")+(open&&f===ix[k]?"ai":"")+'" style="flex-grow:'+(open?Math.max(v,1):1)+'"><span class="sn">'+esc(nm[k])+'</span>'+(open?'<b dir="ltr">'+v+'%</b>':"")+'</button>'}).join("");
 var left3=more3();
 return '<div class="stg'+(open?" open":"")+'" data-e="'+esc(key)+'"><div class="sth"><span>'+esc(m.l||"")+'</span><span>'+esc(T.stK)+'</span></div>'+
  '<div class="stm">'+team(m.h,m.hl)+'<div class="stc"><b dir="ltr">'+tm(m.k)+'</b><small>'+esc((dayTag(m.k)?dayTag(m.k)+" · ":"")+left(m.k))+'</small></div>'+team(m.a,m.al)+'</div>'+
  (open?'<p class="stq">'+esc(f>=0&&ks[three?f:f?1:0]===r.k?T.stSame:T.stDiff)+'</p>':'<h2 class="stq">'+esc(T.stQ)+'</h2>')+
  '<div class="sts" role="group" aria-label="'+esc(T.stQ)+'">'+btn+'</div>'+
  (open?'<div class="stf"><span>'+(m.p?LOCK+esc(T.stSeal):WAIT+esc(T.stPre))+'</span><button type="button" class="stn" data-sn="1">'+esc(left3?T.stNext:T.stDone)+'</button></div>':'<p class="sto">'+esc(T.stNote)+'</p>')+(open&&!left3?chBtn("dsh stw",(HDX.CX[L]||HDX.CX.en).btn):"")+'</div>'}
// كلام التحدّي فوق المنصة: القيم جاية من الرابط، إذن تتكتب كنص (textContent) وعمرها ما تدخل في HTML
function chFill(el,m){if(!CH||!m)return;var k=m.s+":"+m.e;if(!Object.prototype.hasOwnProperty.call(CH.p,k))return;
 var fr=CH.p[k],r=HDX.get(DS,m),X=HDX.CX[L]||HDX.CX.en,s=HDX.chScore(DS,CH),set=function(c,t){var e=el.querySelector(c);if(e)e.textContent=t};
 set(".sth span:last-child",X.h+" · "+X.prog(Math.min(s.n,s.mine+(r?0:1)),s.n));
 if(r)set(".stq",fr===r.k?X.same:X.diff(fr==="home"?m.h:fr==="away"?m.a:T.draw));else set(".sto",X.hid);set(".stw",X.back)}
function more3(){return chOpen().length>0||(stagePicked()<STMAX&&stagePool().length>0)}
// رأس الصفحة + المنصة + شريط الأرقام: أرقام اليوم الحقيقية برك
// hadaf_today يرجّع 120 ماتش بالكثير (sql/052): كي نوصلو للحد نكتبو «120+» بلاصة ما نقولو هادو كامل
var KB=null;function cnt(n){return doff===0&&n>=120?"120+":n}
function put(el,h){if(el&&el._h!==h){el._h=h;el.innerHTML=h}}
function arena(){var el=$("#arena"),h1=$("#h1"),tr=$("#trustn");if(!el)return;
 var n=data.length,sd=data.filter(function(m){return m.p}).length,lv=data.filter(function(m){return m.st==="in"}).length;
 if(h1)h1.textContent=doff===0?T.today:T.days[DOFF.indexOf(doff)]+" · "+new Date(dz(doff)+"T12:00:00Z").toLocaleDateString(LOC[L]||"en-GB",{day:"numeric",month:"long",timeZone:"UTC"});
 put(tr,'<bdi dir="ltr">'+cnt(n)+'</bdi> '+esc(T.kM)+' · <bdi>'+sd+'</bdi> '+esc(T.kS)+' · ');
 var m=doff===0?stageNow():null;el.hidden=!m;put(el,m?stage(m):"");chFill(el,m);
 var lb=$("#livebadge");if(lb){lb.hidden=!lv;lb.innerHTML='<span class="dot"></span><span class="t">'+esc(T.liveTag)+' </span><bdi dir="ltr">'+lv+'</bdi>'}
 kpi(n,lv,sd)}
function kpi(n,lv,sd){var el=$("#kpi");if(!el||!DESK.matches)return;var c=function(v,sub,t,cl){return '<div class="kc '+(cl||"")+'"><b dir="ltr">'+v+(sub?'<small>'+sub+'</small>':"")+'</b><span>'+esc(t)+'</span></div>'};
 var B=doff===0?KB:null;el.hidden=doff!==0;
 put(el,c(cnt(n),"",T.kM)+c(lv,"",T.kL,lv?"lv":"")+c(sd,"",T.kS)+(B&&B.done?c(B.pct+"%",B.hit+"/"+B.done,T.kA,"ok"):"")+(B&&B.strongN?c(Math.round(B.strongHit*100/B.strongN)+"%",B.strongHit+"/"+B.strongN,T.kF):""))}
document.addEventListener("hadaf:board",function(e){KB=e.detail||null;if(loaded)arena()});
// «أوضح الماتشات اليوم» (اللي مازال ما بداوش، باش الفان يقدر يختار): ماشي كاملين، غير اللي الـ AI قال فيهم ≥ 70% وحصيلتهم المثبوتة ≥ 75%. الأعلى حصيلة أولا، 5 برك.
function clearest(l){if(!HTX||!TR)return "";var c=l.filter(function(m){if(m.st!=="pre"||Date.parse(m.k)<=Date.now())return false;var three=!!THREE[m.s],p=m.p?m.p.map(function(x){return x==null?0:+x}):est(m);if(!p||favOf(p,three)===1)return false;m._pf=pf(m,p);m._p=p;return HTX.clear(m._pf)});
 if(!c.length)return "";c.sort(function(a,b){return b._pf.r-a._pf.r||HTX.top(b._p,b.s)-HTX.top(a._p,a.s)});c=c.slice(0,5);
 var miss=Math.max(1,Math.round(10-10*c.reduce(function(s,m){return s+m._pf.r},0)/c.length));
 return '<section class="clr" aria-labelledby="clrh"><h2 id="clrh">'+esc(T.clrH)+'</h2><p class="clrs">'+esc(T.clrSub)+'</p>'+c.map(function(m){var three=!!THREE[m.s],f=favOf(m._p,three),key=m.s+":"+m.e;byE[key]=m;
  var href="/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e);
  return '<a class="cl" data-e="'+esc(key)+'" href="'+href+'"><span class="clt"><b dir="ltr">'+tm(m.k)+'</b><small>'+(m.p?LOCK:WAIT)+esc(dayTag(m.k))+'</small></span>'+
   '<span class="clm"><b>'+esc(side(m,f))+'</b><small>'+esc(T.vsW)+' '+esc(f===0?m.a:m.h)+' · '+esc(m.l||"")+'</small></span>'+
   '<span class="clp"><b><bdi dir="ltr">'+pc(m._p[f])+'%</bdi></b><small>✓ '+(HTX.TX[L]||HTX.TX.en).short(m._pf.w,m._pf.n)+'</small></span></a>'}).join("")+
  '<p class="clrn">'+esc(T.clrNote(miss))+'</p></section>'}
function rank(k){var i=BIGL.indexOf(k);return i<0?99:i}
function heroOf(l){var c=l.filter(function(m){return m.p&&m.st!=="post"&&rank(m.sl)<99});if(!c.length)return null;
 c.sort(function(a,b){return rank(a.sl)-rank(b.sl)||(a.st==="in"?-1:0)-(b.st==="in"?-1:0)||Date.parse(a.k)-Date.parse(b.k)});return c[0]}
var CLS="hadaf_closed_v1",closed={};try{closed=JSON.parse(localStorage.getItem(CLS)||"{}")||{}}catch(e){closed={}}
function saveClosed(){try{localStorage.setItem(CLS,JSON.stringify(closed))}catch(e){}}
function groups(l){var g={},order=[];l.forEach(function(m){var k=m.sl||m.l||"?";if(!g[k]){g[k]={k:k,n:m.l||k,lg:m.ll,ms:[],live:0};order.push(k)}g[k].ms.push(m);if(m.st==="in")g[k].live++});
 var gs=order.map(function(k){return g[k]});
 gs.sort(function(a,b){return rank(a.k)-rank(b.k)||(b.live>0)-(a.live>0)||b.ms.length-a.ms.length});
 return gs.map(function(x,i){var open=league?true:closed[x.k]!=null?!closed[x.k]:(i<5||rank(x.k)<99||x.live>0);
  return '<details class="lgg"'+(open?" open":"")+' data-k="'+esc(x.k)+'"><summary>'+(img(x.lg)||'<span class="nl"></span>')+'<span class="gn">'+esc(x.n)+'</span>'+(x.live?'<span class="gl"><span class="dot"></span>'+x.live+'</span>':"")+'<span class="n">'+x.ms.length+'</span><span class="chev" aria-hidden="true"></span></summary><div class="gm">'+x.ms.map(mrow).join("")+'</div></details>'}).join("")}
var BIGL=["uefa.champions","eng.1","esp.1","alg.1","ita.1","ger.1","fra.1","caf.champions","uefa.europa","ksa.1","nba"];
function daysNav(){var el=$("#days");if(!el)return;el.innerHTML=DOFF.map(function(o,i){return '<button class="chip'+(o===doff?" on":"")+'" data-d="'+o+'">'+esc(T.days[i])+'</button>'}).join("")}
function lgNav(){var el=$("#lgs");if(!el)return;if(!league){el.innerHTML="";return}var c={},nm={};data.forEach(function(m){if(sport&&m.s!==sport)return;var k=m.sl||m.l;c[k]=(c[k]||0)+1;nm[k]=m.l});
 var ks=Object.keys(c).sort(function(a,b){var ia=BIGL.indexOf(a),ib=BIGL.indexOf(b);ia=ia<0?99:ia;ib=ib<0?99:ib;return ia-ib||c[b]-c[a]}).slice(0,14);
 if(league&&ks.indexOf(league)<0&&c[league])ks.unshift(league);
 el.innerHTML=ks.length>1?'<button class="chip'+(!league?" on":"")+'" data-lg="">'+esc(T.allLg)+'</button>'+ks.map(function(k){return '<button class="chip'+(k===league?" on":"")+'" data-lg="'+esc(k)+'">'+esc(nm[k]||k)+'<span class="n">'+c[k]+'</span></button>'}).join(""):""}
function chips(){var n={};data.forEach(function(m){n[m.s]=(n[m.s]||0)+1});
 var ks=Object.keys(T.sp).filter(function(k){return n[k]||k===sport});
 var lv=data.filter(function(m){return m.st==="in"&&(!sport||m.s===sport)}).length,lvAll=data.filter(function(m){return m.st==="in"}).length;var nd=data.filter(dis).length;
 // 🔴 مباشر ثاني زر بعد «الكل»: في 390 px كان في الآخر ومخبّي برّا الشاشة
 $("#chips").innerHTML='<button class="chip'+(!sport?" on":"")+'" data-s="">'+T.all+'<span class="n">'+data.length+'</span></button>'+
  (lvAll?'<button class="chip'+(only==="live"?" on":"")+'" data-o="live"><span class="dot"></span>'+T.live+'<span class="n">'+(lv||lvAll)+'</span></button>':"")+
  ks.map(function(k){return '<button class="chip'+(k===sport?" on":"")+'" data-s="'+k+'">'+clean(T.sp[k])+'<span class="n">'+(n[k]||0)+'</span></button>'}).join("")+
  '<button class="chip'+(only==="seal"?" on":"")+'" data-o="seal">'+T.sealed+'</button>'+
  (nd?'<button class="chip'+(only==="dis"?" on":"")+'" data-o="dis">'+T.disChip+'<span class="n">'+nd+'</span></button>':"")}
// نفس الفلاتر = تحديث هادئ (بلا ما تعاود الكروت تطلع وتتعمّر)؛ فلتر جديد = حركة الدخول
var lastView="";
function vt(f){if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.startViewTransition(f);else f()}
function render(){if(!loaded)return;if(only==="live"&&sport&&!liveIn(sport))only="";chips();daysNav();lgNav();sync();
 if(HDX){var dc=HDX.sync(DS,data),dp=HDX.prune(DS,Date.now());if(dc||dp)dsSave()}
 var view=[sport,league,only,doff,L].join("|"),calm=view===lastView;lastView=view;$("#list").classList.toggle("calm",calm);
 var l=data.filter(function(m){return (!sport||m.s===sport)&&(!league||(m.sl||m.l)===league)});
 if(only==="live")l=l.filter(function(m){return m.st==="in"});if(only==="seal")l=l.filter(function(m){return m.p});if(only==="dis")l=l.filter(dis);
 var qn=norm(qs);if(qn)l=l.filter(function(m){return norm(m.h+" "+m.a+" "+(m.l||"")+" "+(m.sl||"")).indexOf(qn)>=0});
 var qe=$("#qn");if(qe)qe.textContent=qn?T.sqN(l.length):"";
 tabs();arena();tree();if(!l.length){$("#list").innerHTML='<div class="empty">'+(qn?esc(T.noRes):T.empty+' <a href="/?d='+dz(1)+'">'+T.emptyA+'</a>.')+'</div>';return}
 var lv=l.filter(function(m){return m.st==="in"}),h=(!league&&!only&&!qn)?heroOf(l):null,out="";
 if(lv.length>1&&only!=="live"&&!qn)out+=rail(lv);
 var sg=doff===0?stageNow():null;if(h&&!(sg&&sg.e===h.e&&sg.s===h.s))out+='<div class="hero" id="motd"><div class="hl">'+esc(T.motd)+'</div>'+card(h,0)+sealBox(h)+'</div>';
 if(!only&&!qn&&doff===0)out+=(league||sport?"":chCard()+backCard())+duelStrip(l)+(league||sport?"":tomorrow());
 if(!league&&!only&&!qn&&doff>=0)out+=clearest(l);
 $("#list").innerHTML=out+groups(l);chNums()}
// ───── V13-4 «تيرمينال» الكمبيوتر (≥ 1100 px): شجرة الرياضات، البحث (Ctrl+K)، واللوحة في العمود اليمين ─────
var DESK=window.matchMedia?matchMedia("(min-width:1100px)"):{matches:false},qs="",topen={};
// بحث ما يفرقش بين الحروف: بلا تشكيل ولا أكسان، أ/إ/آ = ا، ة = ه، ى = ي
function norm(s){return String(s||"").normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,"").toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/[^a-z0-9\u0621-\u064a]+/g," ").trim()}
// شجرة الرياضات: نفس الفلاتر تاع الأزرار (sport / league / only)، والأعداد من ماتشات النهار الحقيقية
function tree(){var el=$("#tree");if(!el||!DESK.matches)return;var n={},lg={};
 data.forEach(function(m){n[m.s]=(n[m.s]||0)+1;var g=lg[m.s]||(lg[m.s]={}),k=m.sl||m.l||"?";if(!g[k])g[k]={k:k,n:m.l||k,lg:m.ll,c:0};g[k].c++});
 var lv=data.filter(function(m){return m.st==="in"}).length,sd=data.filter(function(m){return m.p}).length,nd=data.filter(dis).length;
 var b=function(at,cls,tx,c){return '<button '+at+' class="'+(cls||"")+'"><span class="tx">'+tx+'</span>'+(c!=null?'<span class="n"><bdi dir="ltr">'+esc(c)+'</bdi></span>':"")+'</button>'};
 var ks=Object.keys(T.sp).filter(function(k){return n[k]});
 var S0=!!sport,L0=league?String(league):"",O0=only?String(only):"",SP0=sport?String(sport):"",allOn=!S0&&!L0&&!O0;
 var h='<div class="pnl"><h2 class="twh">'+esc(T.trH)+'</h2><div class="tw">'+
  b('data-ts=""',"",esc(T.all),data.length)+
  (lv?b('data-to="live"',"lv",'<span class="dot"></span>'+esc(T.live),lv):"")+
  '<div class="tsep"></div>'+
  ks.map(function(k){var op=!!topen[k],ls=Object.keys(lg[k]).map(function(x){return lg[k][x]}).sort(function(a,c){return rank(a.k)-rank(c.k)||c.c-a.c});
   var K=esc(k);return '<button data-ts="'+K+'" aria-expanded="'+(op?"true":"false")+'" class="'+(op?"op":"")+'"><span class="tx">'+esc(clean(T.sp[k]))+'</span><span class="n"><bdi dir="ltr">'+esc(n[k])+'</bdi></span><span class="chev" aria-hidden="true"></span></button>'+
    (op?'<div class="tlg">'+ls.map(function(x){return '<button data-ts="'+K+'" data-tl="'+esc(x.k)+'">'+(img(x.lg)||'<span class="nl"></span>')+'<span class="tx">'+esc(x.n)+'</span><span class="n"><bdi dir="ltr">'+esc(x.c)+'</bdi></span></button>'}).join("")+'</div>':"")}).join("")+
  '<div class="tsep"></div>'+b('data-to="seal"',"",esc(T.sealed),sd)+(nd?b('data-to="dis"',"",esc(T.disChip),nd):"")+'</div></div>';el.innerHTML=h;
 // الزر المختار يتعلّم من بعد بالـ DOM: قيم الرابط (?s ?l) ما يدخلوش أبدا في نص الـ HTML
 Array.prototype.forEach.call(el.querySelectorAll("button"),function(x){var ts=x.getAttribute("data-ts"),tl=x.getAttribute("data-tl"),to=x.getAttribute("data-to"),
  on=to?O0===to:tl!=null?L0===tl:ts===""?allOn:(ts===SP0&&!L0);if(on){x.classList.add("on");x.setAttribute("aria-pressed","true")}})}
// اللوحة (#sb) تروح للعمود اليمين في الكمبيوتر وترجع لبلاصتها في التيليفون (board.js يخدم بنفس العنصر)
function place(){var sb=$("#sb"),slot=$("#drsb"),dy=$("#days");if(!sb||!slot||!dy)return;
 if(DESK.matches){if(sb.parentNode!==slot)slot.appendChild(sb)}else if(sb.nextElementSibling!==dy)dy.parentNode.insertBefore(sb,dy);tree();if(loaded)arena()}
if(DESK.addEventListener)DESK.addEventListener("change",place);else if(DESK.addListener)DESK.addListener(place);
// شريط التبويبات تحت (كيما التطبيقات): اليوم · مباشر · السجل · الترتيب · حسابي
function tabs(){var el=$("#tabs");if(!el)return;var lv=data.filter(function(m){return m.st==="in"}).length,t=T.tabs;
 var ic=['<path d="M4 6h16M4 12h16M4 18h10"/>','<circle cx="12" cy="12" r="3.2"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>','<path d="M5 19V11M12 19V5M19 19v-6"/>','<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>','<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'];
 var href=["/","/?live=1","/ai","/leaders",IN?"/me":"/login"],lab=[t[0],t[1],t[2],t[3],IN?t[4]:T.tLogin],on=only==="live"?1:0;
 el.innerHTML=lab.map(function(x,i){return '<a href="'+href[i]+'" data-t="'+i+'"'+(i===on?' class="on" aria-current="page"':"")+'><svg viewBox="0 0 24 24" aria-hidden="true">'+ic[i]+'</svg><span>'+esc(x)+'</span>'+(i===1&&lv?'<em>'+lv+'</em>':"")+'</a>'}).join("")}
// لوحة "صاب / غلط" (public/s/board.js) تتبع اللغة والنهار
function ctx(){try{document.dispatchEvent(new CustomEvent("hadaf:ctx",{detail:{lang:L,doff:doff}}))}catch(e){}}
function texts(){document.documentElement.lang=L;document.documentElement.dir=L==="ar"?"rtl":"ltr";ctx();
 ["brand","trust","verify","login","more","cta","legal","fl","fd","fv","vfT","vfS","vfB"].forEach(function(k){var e=document.getElementById(k);if(e)e.textContent=T[k]});
 // داخل (علامة hadaf_in من الـ middleware/الدخول): "حسابي" بلاصة "دخول"، والزر الكبير يهبط للماتشات بلاصة ما يرجع للدخول
 if(IN){var lg=$("#login"),ct=$("#cta");if(lg){lg.textContent=T.me;lg.setAttribute("href","/me")}if(ct){ct.textContent=T.ctaIn;ct.setAttribute("href","#list")}}
 if(HI){var hb=$("#hib");if(!hb){hb=document.createElement("p");hb.id="hib";hb.className="hib";hb.setAttribute("role","status");var tr=document.querySelector(".trust");if(tr)tr.parentNode.insertBefore(hb,tr.nextSibling)}hb.textContent=T.hi}
 if($("#nav"))$("#nav").innerHTML=T.nav.map(function(x){return '<a href="'+x[1]+'">'+esc(x[0])+'</a>'}).join("");
 var qi=$("#q");if(qi)qi.placeholder=T.sq;var tw=$("#tree");if(tw)tw.setAttribute("aria-label",T.trH);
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
  :'<b style="font:800 30px/1 \'Barlow Condensed\',Cairo,sans-serif">'+tm(m.k)+'</b><div class="note">'+esc((dayTag(m.k)?dayTag(m.k)+" · ":"")+left(m.k))+'</div>';
 var rows="";if(p){var h=pc(p[0]),d=pc(p[1]),a=pc(p[2]);pk=h>=a&&h>=d?"home":a>=d?"away":"draw";
  var row=function(lbl,v,c){return '<div><span>'+esc(lbl)+'<span class="tr" style="display:block;margin-top:4px"><i style="width:'+v+'%;background:'+c+'"></i></span></span><b><bdi dir="ltr">'+v+'%</bdi></b></div>'};
  var cl=function(k){return k===pk?"var(--lime)":"#6B6F66"};
  rows='<div class="pct">'+row(T.home+" "+m.h,h,cl("home"))+(three&&d?row(T.draw,d,cl("draw")):"")+row(T.away+" "+m.a,a,cl("away"))+'</div>'}
 if(post&&sealed&&m.o&&pk)res=' <span class="res '+(m.o===pk?"ok":"no")+'">'+(m.o===pk?T.hit:T.miss)+'</span>';
 $("#pk").innerHTML='<div class="grab"></div><button class="x" id="pk-x" aria-label="'+T.close+'">✕</button>'+
  '<div class="top">'+img(m.ll)+'<span class="lg" id="pk-t">'+esc(m.l||"")+'</span></div>'+
  '<div class="big"><div>'+img(m.hl)+'<div class="nm">'+esc(m.h)+'</div></div><div>'+score+'</div><div>'+img(m.al)+'<div class="nm">'+esc(m.a)+'</div></div></div>'+rows+
  (dis(m)?'<div class="disbox"><b>'+T.disChip+'</b><br>'+T.aiPick+': <b>'+esc(side(m,argmax(m.p,three)))+'</b><br>'+T.crowdPick+(+m.cn>=PUBLIC_MIN?' (<bdi dir="ltr">'+(+m.cn)+'</bdi> '+T.votes+')':'')+': <b>'+esc(side(m,argmax(m.cr,three)))+'</b> <bdi dir="ltr">'+pc(+m.cr[argmax(m.cr,three)])+'%</bdi><br><a href="/ai">'+T.whoWins+'</a></div>':"")+(p?pfLine(m,p):"")+duelBox(m)+'<ul class="facts"><li>'+(sealed?LOCK+T.sealedAt+res:WAIT+(post||live?T.prelim:T.notSealed))+'</li>'+(sealed&&m.v?'<li>'+T.model+': <bdi dir="ltr">'+esc(m.v)+'</bdi></li>':"")+(sealed?'<li><a href="/verify?q='+encodeURIComponent(m.e)+'" style="color:var(--gold)">'+T.receipt+'</a></li>':"")+'</ul>'+
  '<a class="go" href="'+esc(stat(m)||href)+'" data-alt="'+href+'">'+T.peekFull+'</a>';
 $("#pk-x").addEventListener("click",function(){dlg.close()});
 if(dlg.open)return;try{dlg.showModal();history.pushState({peek:1},"")}catch(e){location.href=href}}
$("#arena").addEventListener("click",function(e){if(CT&&e.target.closest("a.dsh"))CT.share();var b=e.target.closest("button");if(!b||!HDX)return;
 if(b.hasAttribute("data-sn")){var more=more3();SHOW=null;render();if(more){var q1=$("#arena [data-sp]");if(q1)q1.focus({preventScroll:true})}else $("#days").scrollIntoView({behavior:"smooth",block:"start"});return}
 var k=b.getAttribute("data-sp"),bx=b.closest(".stg"),m=k&&bx&&byE[bx.getAttribute("data-e")];if(!m||!doPick(m,k)){render();return}
 SHOW=m.s+":"+m.e;render();var g=$("#arena .sts"),x=$("#arena .stn");if(g&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var bs=[].slice.call(g.children),to=bs.map(function(c){return c.style.flexGrow});bs.forEach(function(c){c.style.transition="none";c.style.flexGrow=1});void g.offsetWidth;bs.forEach(function(c,i){c.style.transition="";c.style.flexGrow=to[i]})}if(x)x.focus({preventScroll:true})});
$("#list").addEventListener("click",function(e){if(e.target.closest("#dsave")){if(CT)CT.save();doSave();return}if(CT&&e.target.closest("a.dsh"))CT.share();var ci=e.target.closest("a.dimg");if(ci)cardShare(ci,e);
 var b=e.target.closest("#rem,#remg");if(!b)return;if(CT)CT.remind();if(b.id==="rem"&&window.HCAL&&TMR.length){var ev=HBX.event(TMR,L);window.HCAL.dl(ev,ev.id)}});
if(dlg&&typeof dlg.showModal==="function"){
 $("#list").addEventListener("click",function(e){var a=e.target.closest("a.card,a.mr,a.rt,a.cl");if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;var m=byE[a.getAttribute("data-e")];if(!m)return;e.preventDefault();opener=a;peek(m)});
 dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
 // اختيار «شكون يربح»: يتحفظ في التيليفون ويتقفل كي يبدا الماتش (HD.set يرجع null بعد البداية)
 dlg.addEventListener("click",function(e){var b=e.target.closest("button[data-dp]");if(!b||!HDX||!opener)return;var m=byE[opener.getAttribute("data-e")];if(!m)return;
  if(!doPick(m,b.getAttribute("data-dp")))return;var sc=$("#pk").scrollTop;peek(m);$("#pk").scrollTop=sc;render()});
 // إذا الصفحة الثابتة مازال ما تبناتش (ماتش جديد)، نروحو للصفحة الكاملة
 dlg.addEventListener("click",function(e){var a=e.target.closest("a.go");if(!a||!a.getAttribute("data-alt")||a.getAttribute("href")===a.getAttribute("data-alt"))return;e.preventDefault();
  fetch(a.getAttribute("href"),{method:"HEAD"}).then(function(r){location.href=r.ok?a.getAttribute("href"):a.getAttribute("data-alt")}).catch(function(){location.href=a.getAttribute("data-alt")})});
 dlg.addEventListener("close",function(){if(history.state&&history.state.peek)history.back();if(opener)opener.focus()});
 addEventListener("popstate",function(){if(dlg.open)dlg.close()});
}
$("#list").addEventListener("toggle",function(e){var d=e.target;if(!d||!d.matches||!d.matches("details.lgg"))return;closed[d.getAttribute("data-k")]=!d.open;saveClosed()},true);
var tb=$("#tabs");if(tb)tb.addEventListener("click",function(e){var a=e.target.closest("a[data-t]");if(!a)return;var t=+a.getAttribute("data-t");if(t>1)return;e.preventDefault();only=t===1?"live":"";if(t===1){sport="";league=""}vt(render);window.scrollTo({top:0,behavior:"smooth"})});
$("#chips").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var s=b.getAttribute("data-s"),o=b.getAttribute("data-o");if(s!==null)sport=s;if(o)only=only===o?"":o;if(o==="live"&&only==="live"){sport="";league=""}
 // «مباشر» + رياضة ما فيها حتى ماتش مباشر = شاشة فارغة والزوج مضويين (شافها المالك 24/12): نطفيو «مباشر» ونبيّنو الرياضة
 if(s!==null&&only==="live"&&!liveIn(sport))only="";vt(render)});
function liveIn(sp){return data.some(function(m){return m.st==="in"&&(!sp||m.s===sp)})}
var dn=$("#days");if(dn)dn.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var o=+b.getAttribute("data-d");if(o===doff)return;doff=o;league="";loaded=false;
 $("#list").innerHTML='<div class="sk"></div><div class="sk"></div><div class="sk"></div>';daysNav();texts();load()});
var lgn=$("#lgs");if(lgn)lgn.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;league=b.getAttribute("data-lg")||"";vt(render);window.scrollTo({top:$("#list").offsetTop-120,behavior:"smooth"})});
$("#langs").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;L=b.getAttribute("data-l");T=TX[L];
 document.cookie="hadaf_lang="+L+"; path=/; max-age=31536000; samesite=lax; secure";texts();render();stamp();if(off)banner(true)});
var twe=$("#tree");if(twe)twe.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var s=b.getAttribute("data-ts"),l=b.getAttribute("data-tl"),o=b.getAttribute("data-to");
 if(o){only=only===o?"":o;if(o==="live"&&only==="live"){sport="";league=""}}
 else if(l!==null){sport=s;league=l;only=""}
 else if(s!==null){if(!s){sport="";league="";only=""}else if(sport===s&&!league)topen[s]=!topen[s];else{sport=s;league="";topen[s]=true}}
 vt(render);var lt=$("#list").getBoundingClientRect().top;if(lt<0)window.scrollTo({top:scrollY+lt-90,behavior:"smooth"})});
var qin=$("#q");if(qin){qin.addEventListener("input",function(){qs=qin.value;render()});
 qin.addEventListener("keydown",function(e){if(e.key==="Escape"&&qin.value){qin.value="";qs="";render()}})}
// Ctrl+K (ولا ⌘K) يحط المؤشر في البحث، غير كي يكون باين (الكمبيوتر)
document.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==="k"||e.key==="K")&&qin&&qin.offsetParent!==null){e.preventDefault();qin.focus();qin.select()}});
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
document.addEventListener("visibilitychange",function(){if(!document.hidden&&at&&Date.now()-Date.parse(at)>60000)load().then(settle)});
addEventListener("online",function(){if(off)load()});
// عامل الخدمة: يحفظ "/" وهاد السكريبت باش الصفحة تتحل حتى بلا شبكة (نفس public/sw.js تاع الموقع)
if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})});
// الحصيلة المثبوتة: تتجدد كل 6 سوايع (تتبدل غير كي تتحسم ماتشات)، محفوظة في الجهاز. إذا فشلت = الكروت تبقى كيما كانت
var TK="hadaf_trust_v1";function trust(){try{var o=JSON.parse(localStorage.getItem(TK)||"null");if(o&&o.j&&o.j.a){TR=o.j;if(Date.now()-o.t<6*3600e3)return}}catch(e){}
 fetch(SUPA+"/rest/v1/rpc/hadaf_trust",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:"{}"}).then(function(r){if(!r.ok)throw 0;return r.json()})
  .then(function(j){if(!j||!j.a)return;TR=j;try{localStorage.setItem(TK,JSON.stringify({t:Date.now(),j:j}))}catch(e){}render()}).catch(function(){})}
// رجع من /login داخل وكان ضغط «احفظ» قبل ساعة بالكثير: نكمّلو الحفظ وحدنا (مرة وحدة: المفتاح يتنحّى قبل الطلب)
function resumeSave(){if(!LS||!signedIn())return;var g=0;try{g=+LS.getItem(SVK)||0;if(g)LS.removeItem(SVK)}catch(e){}if(g&&Date.now()-g<36e5)doSave()}
texts();place();trust();load().then(function(){settle();tick();resumeSave()});
})();
