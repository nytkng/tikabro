// «تحدّى الـ AI» (V14-1): الزائر يختار شكون يربح في أي ماتش مازال ما بداش، بلا تسجيل، وفي آخر النهار يشوف: أنا ✓ 2 · الـ AI ✓ 3.
// علاش: 26 لاعب و 0 توقع في 7 أيام (2026-12-20). اللعب كان مخبّي ورا التسجيل وصفحة أخرى. هنا يولّي ضغطة وحدة في "/".
// كلش في التيليفون (localStorage، مفتاح واحد، 14 يوم): صفر طلب للسيرفر، صفر كتابة في Supabase، صفر دورو.
// الصدق: الاختيار يتقفل كي يبدا الماتش (ما يتبدلش من بعد). النتيجة من التسوية الرسمية (m.o) ولا من السكور النهائي.
// الـ AI يتحسب غير على التوقع المختوم قبل البداية (m.p). بلا كلام «كنت قريب» ولا «عاود باش تعوّض» (hadaf-core 9).
// ملف واحد لـ today.js (الصفحة الثابتة) وللتستات (tests/duel.test.ts).
var HD=(function(){
"use strict";
var KEY="hadaf_duel_v1",DAYS=14,THREE={soccer:1,rugby:1,"rugby-league":1},PICKS={home:0,draw:1,away:2};
function key(m){return m.s+":"+m.e}
function empty(){return {v:1,p:{}}}
function load(ls){try{var o=JSON.parse(ls.getItem(KEY)||"null");if(o&&o.v===1&&o.p&&typeof o.p==="object")return o}catch(e){}return empty()}
function save(ls,st){try{ls.setItem(KEY,JSON.stringify(st))}catch(e){}}
// يقدر يختار: الماتش مازال ما بداش، والوقت قبل البداية
function can(m,now){var t=Date.parse(m.k);return !!m&&m.st==="pre"&&isFinite(t)&&now<t}
// اختيار جديد (ولا تبديل قبل البداية). null = مقفول ولا اختيار ماشي صحيح
function set(st,m,pick,now){if(!can(m,now)||!(pick in PICKS))return null;if(pick==="draw"&&!THREE[m.s])return null;
 var n={v:1,p:{}},k;for(k in st.p)n.p[k]=st.p[k];
 n.p[key(m)]={k:pick,at:new Date(now).toISOString(),kt:m.k,h:String(m.h||""),a:String(m.a||""),s:m.s};return n}
function get(st,m){return st.p[key(m)]||null}
function argmax(p,three){var h=+p[0]||0,d=three?+p[1]||0:-1,a=+p[2]||0;return h>=a&&h>=d?"home":a>=d?"away":"draw"}
// النتيجة الرسمية: التسوية (m.o) أولا، وإلا السكور النهائي كي يكمل الماتش
function outcome(m){if(m.o==="home"||m.o==="draw"||m.o==="away")return m.o;
 if(m.st!=="post"||m.sh==null||m.sa==null||!isFinite(+m.sh)||!isFinite(+m.sa))return null;
 var h=+m.sh,a=+m.sa;return h>a?"home":a>h?"away":"draw"}
// نكمّلو الاختيارات من بيانات اليوم: النتيجة، وتوقع الـ AI المختوم (غير إذا مختوم)
function sync(st,data){var ch=false;(data||[]).forEach(function(m){var r=st.p[key(m)];if(!r)return;
 if(m.p&&r.ai==null){r.ai=argmax(m.p,!!THREE[m.s]);ch=true}
 var o=outcome(m);if(o&&r.o!==o){r.o=o;ch=true}});return ch}
function prune(st,now){var ch=false;for(var k in st.p){var t=Date.parse(st.p[k].kt);if(!isFinite(t)||now-t>DAYS*864e5){delete st.p[k];ch=true}}return ch}
// نهار الجزائر تاع البداية
function dayOf(iso){return new Date(iso).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"})}
// الحصيلة تاع نهار (+ الاختيارات المفتوحة تاع الأيام الجاية تتحسب «مازال»): me = صبت كم من done؛ المقارنة وجه لوجه (meB ضد ai) غير على نفس الماتشات اللي فيها توقع مختوم ونتيجة (both)
function score(st,day){var s={n:0,done:0,me:0,meB:0,ai:0,both:0,open:0};for(var k in st.p){var r=st.p[k];var dd=dayOf(r.kt);if(day&&dd!==day&&!(!r.o&&dd>day))continue;s.n++;
 if(!r.o){s.open++;continue}s.done++;if(r.k===r.o)s.me++;if(r.ai!=null){s.both++;if(r.ai===r.o)s.ai++;if(r.k===r.o)s.meB++}}return s}
var N=function(x){return "\u2066"+x+"\u2069"};
var TX={
 ar:{h:"⚔️ أنت ضد الـ AI اليوم",cta:"⚔️ تقدر تغلب الـ AI؟ افتح أي ماتش مازال ما بداش واختار شكون يربح. بلا تسجيل.",
  me:"أنت",ai:"الـ AI",open:"مازال",q:"⚔️ شكون يربح في رايك؟",draw:"تعادل",note:"يتحفظ في تيليفونك، بلا تسجيل. تقدر تبدّل حتى يبدا الماتش.",
  mine:"اختيارك: ",locked:"🔒 تقفل كي بدا الماتش",ok:"✓ صبت",no:"✗ ما صبتش",
  won:"غلبت الـ AI اليوم",tie:"متعادلين مع الـ AI اليوم",lost:"الـ AI قدّامك اليوم",wait:"النتيجة تبان كي يكملو الماتشات",
  share:"📤 بارتاجي في واتساب",card:"🖼️ صورة للستوري",msg:function(me,ai,n){return "تحدّيت الـ AI في هدف اليوم: في "+n+" ماتشات مختومة، أنا صبت "+me+" والـ AI صاب "+ai+". جرّب تغلبو، بلا تسجيل:"}},
 fr:{h:"⚔️ Toi contre l'IA aujourd'hui",cta:"⚔️ Tu peux battre l'IA ? Ouvre un match pas encore commencé et choisis qui gagne. Sans inscription.",
  me:"Toi",ai:"L'IA",open:"à venir",q:"⚔️ Qui gagne selon toi ?",draw:"Nul",note:"Gardé sur ton téléphone, sans inscription. Modifiable jusqu'au coup d'envoi.",
  mine:"Ton choix : ",locked:"🔒 Verrouillé au coup d'envoi",ok:"✓ Juste",no:"✗ Raté",
  won:"Tu bats l'IA aujourd'hui",tie:"Égalité avec l'IA aujourd'hui",lost:"L'IA mène aujourd'hui",wait:"Le score s'affiche quand les matchs finissent",
  share:"📤 Partager sur WhatsApp",card:"🖼️ Image pour story",msg:function(me,ai,n){return "J'ai défié l'IA sur HADAF : sur "+n+" matchs scellés, "+me+" justes pour moi, "+ai+" pour l'IA. Essaie de la battre, sans inscription :"}},
 en:{h:"⚔️ You vs the AI today",cta:"⚔️ Can you beat the AI? Open any match that hasn't started and pick who wins. No sign-up.",
  me:"You",ai:"AI",open:"open",q:"⚔️ Who wins, in your view?",draw:"Draw",note:"Saved on your phone, no sign-up. You can change it until kick-off.",
  mine:"Your pick: ",locked:"🔒 Locked at kick-off",ok:"✓ Right",no:"✗ Wrong",
  won:"You beat the AI today",tie:"Level with the AI today",lost:"The AI is ahead today",wait:"The score shows when the matches finish",
  share:"📤 Share on WhatsApp",card:"🖼️ Image for stories",msg:function(me,ai,n){return "I took on the AI on HADAF today: on "+n+" sealed matches I got "+me+" right, the AI got "+ai+". Try to beat it, no sign-up:"}}};
var URL_="https://hadafbro.pages.dev/?r=duel";
// جملة النهار: نقارنو غير على نفس الماتشات (اللي فيها توقع مختوم)
function verdict(s,lang){var X=TX[lang]||TX.en;if(!s.both)return X.wait;return s.meB>s.ai?X.won:s.meB===s.ai?X.tie:X.lost}
// u = رابط البطاقة (card): نبعثو hadafbro.pages.dev/c?... باش معاينة الواتساب تكون البطاقة نفسها (فكرة 030)؛ بلاه الرابط القديم
function link(u){var q=u&&u.split("?")[1];return q?"https://hadafbro.pages.dev/c?"+q:URL_}
function wa(s,lang,u){if(!s.both)return ""; var X=TX[lang]||TX.en;return "https://wa.me/?text="+encodeURIComponent(X.msg(N(s.meB),N(s.ai),N(s.both))+" "+link(u))}
// رابط بطاقة الصورة (V14-4، app/api/card/me): غير الماتشات تاع النهار اللي فيها توقع مختوم ونتيجة، 5 بالكثير.
// الرابط فيه غير «sport:eid:h|d|a»: بلا اسم، بلا رقم جهاز. السيرفر يجيب النتيجة وتوقع الـ AI بروحو من القاعدة
var SH={home:"h",draw:"d",away:"a"};
function card(st,day,lang){var a=[],k;for(k in st.p){var r=st.p[k];if(!r.o||r.ai==null||!(r.k in SH)||dayOf(r.kt)!==day)continue;a.push([r.kt,k+":"+SH[r.k]])}
 if(!a.length)return "";a.sort(function(x,y){return Date.parse(x[0])-Date.parse(y[0])});
 return "/api/card/me?l="+(TX[lang]?lang:"en")+"&p="+encodeURIComponent(a.slice(0,5).map(function(x){return x[1]}).join(","))}
// رابط التحدّي (فكرة 029): اختياراتي على ماتشات مازال ما بداوش، داخل الرابط نفسو. بلا اسم، بلا رقم، بلا سيرفر.
// base64url باش صاحبك ما يقراش اختياراتك في الرابط بالغلطة. ماشي سر وماشي ختم: الصفحة تقول «من صاحبك، ماشي مختوم».
var CKEY="hadaf_ch_v1",SAFE=/^[a-z-]{1,24}:[A-Za-z0-9_-]{1,24}$/,KX={h:"home",d:"draw",a:"away"};
function b64(s){return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function pack(st,now){var a=[],k;for(k in st.p){var r=st.p[k],t=Date.parse(r.kt);if(r.o||!(r.k in SH)||!SAFE.test(k)||!isFinite(t)||t-now<3e5)continue;a.push([t,k+":"+SH[r.k]])}
 a.sort(function(x,y){return x[0]-y[0]});return a.length?b64(a.slice(0,5).map(function(x){return x[1]}).join(",")):""}
// يرجّع {"soccer:1":"home"} ولا null. أي حاجة غريبة تتنحّى
function unpack(c){if(!c||!/^[A-Za-z0-9_-]{8,320}$/.test(c))return null;var t;try{t=atob(c.replace(/-/g,"+").replace(/_/g,"/"))}catch(e){return null}
 var o={},n=0;t.split(",").forEach(function(x){var i=x.lastIndexOf(":"),k=x.slice(0,i),v=KX[x.slice(i+1)];if(n>=5||!v||!SAFE.test(k)||Object.prototype.hasOwnProperty.call(o,k)||(v==="draw"&&!THREE[k.split(":")[0]]))return;o[k]=v;n++});return n?o:null}
function chLoad(ls,now){try{var o=JSON.parse(ls.getItem(CKEY)||"null");if(o&&o.at&&now-o.at<3*864e5){var c=unpack(o.c);if(c)return {c:o.c,p:c,at:o.at}}}catch(e){}return null}
function chSave(ls,c,now){try{ls.setItem(CKEY,JSON.stringify({c:c,at:now}))}catch(e){}}
// وجه لوجه: غير الماتشات اللي اختارو فيهم الزوج. fr = صاحبي صاب، me = أنا صبت
function chScore(st,ch){var s={n:0,mine:0,done:0,me:0,fr:0};for(var k in ch.p){s.n++;var r=st.p[k];if(!r)continue;s.mine++;if(!r.o)continue;s.done++;if(r.k===r.o)s.me++;if(ch.p[k]===r.o)s.fr++}return s}
function chWa(st,now,lang){var c=pack(st,now);if(!c)return "";var X=CX[lang]||CX.en,l=CX[lang]?lang:"en";return "https://wa.me/?text="+encodeURIComponent(X.msg+" https://hadafbro.pages.dev/c?l="+l+"&c="+c)}
var CX={ar:{btn:"تحدّى صاحبك بهاد الماتشات",msg:"اخترت شكون يربح في ماتشات اليوم. جاوب نتا الأول، ومن بعد تشوف واش اخترت أنا. بلا تسجيل:",h:"تحدّي من صاحبك",hid:"اختيارو يبان من بعد اختيارك",same:"نفس اختيار صاحبك",diff:function(n){return "صاحبك اختار "+n},prog:function(a,b){return N(a)+" من "+N(b)},me:"أنت",fr:"صاحبك",wait:"النتيجة تبان كي يكملو الماتشات",won:"غلبت صاحبك",tie:"متعادلين",lost:"صاحبك قدّامك",late:"ماتشات هاد التحدّي بداو. اختار من ماتشات اليوم وابعثلو تحدّي جديد.",back:"ردّ عليه بتحدّي",note:"اختيارات صاحبك جات في الرابط، ماشي مختومة عندنا."},
 fr:{btn:"Défier un ami sur ces matchs",msg:"J'ai choisi qui gagne aujourd'hui. Réponds d'abord, tu verras mes choix après. Sans inscription :",h:"Défi d'un ami",hid:"Son choix s'affiche après le tien",same:"Même choix que ton ami",diff:function(n){return "Ton ami a choisi "+n},prog:function(a,b){return a+" sur "+b},me:"Toi",fr:"Ton ami",wait:"Le score s'affiche quand les matchs finissent",won:"Tu bats ton ami",tie:"Égalité",lost:"Ton ami mène",late:"Les matchs de ce défi ont commencé. Choisis ceux du jour et renvoie un défi.",back:"Lui renvoyer un défi",note:"Les choix de ton ami viennent du lien, ils ne sont pas scellés chez nous."},
 en:{btn:"Challenge a friend on these matches",msg:"I picked who wins today. Answer first, then you'll see my picks. No sign-up:",h:"A friend's challenge",hid:"Their pick shows after yours",same:"Same pick as your friend",diff:function(n){return "Your friend picked "+n},prog:function(a,b){return a+" of "+b},me:"You",fr:"Your friend",wait:"The score shows when the matches finish",won:"You beat your friend",tie:"Level",lost:"Your friend is ahead",late:"The matches in this challenge have started. Pick from today's and send a new one.",back:"Send one back",note:"Your friend's picks came in the link. They are not sealed by us."}};
// «احفظ سجلّي» (V14-5): الاختيارات اللي مازال ماتشها ما بداش وما تحفظتش، الأقرب أولا، 20 بالكثير → /api/pick/save
// اللي بدا ولا كمل ما يتبعثش: يبقى «محفوظ في تيليفوني» (السيرفر يعاود يتأكد من الوقت من القاعدة)
function saveList(st,now){var a=[],k;for(k in st.p){var r=st.p[k],t=Date.parse(r.kt);if(r.sv||!(r.k in SH)||!isFinite(t)||t-now<6e4)continue;if(r.k==="draw"&&!THREE[r.s||k.split(":")[0]])continue;a.push([t,k+":"+SH[r.k]])}
 a.sort(function(x,y){return x[0]-y[0]});return a.slice(0,20).map(function(x){return x[1]})}
// السيرفر يرجّع «sport:eid» تاع اللي تختم فعلا: نعلّموهم sv=1 (ما يتبعثوش مرة أخرى). تبديل الاختيار من بعد يرجّع sv=0 (HD.set يكتب سطر جديد)
function markSaved(st,keys){var ch=false;(keys||[]).forEach(function(k){var r=st.p[k];if(r&&!r.sv){r.sv=1;ch=true}});return ch}
function savedN(st,now){var n=0,k;for(k in st.p){var t=Date.parse(st.p[k].kt);if(st.p[k].sv&&isFinite(t)&&t>now-864e5)n++}return n}
var SX={ar:{btn:"💾 احفظ اختياراتي في حساب",hint:"غير الماتشات اللي مازال ما بداتش تتختم في حسابك وتدخل الترتيب. اللي بدا يبقى في تيليفونك.",ok:function(n){return "✅ "+n+" اختيارات مختومة في حسابك"},late:"الماتشات اللي بدات بقات في تيليفونك برك.",err:"ما تحفظش، عاود من بعد شوية."},
 fr:{btn:"💾 Garder mes choix dans un compte",hint:"Seuls les matchs pas encore commencés sont scellés dans ton compte et comptent au classement. Le reste reste sur ton téléphone.",ok:function(n){return "✅ "+n+" choix scellés dans ton compte"},late:"Les matchs déjà commencés restent seulement sur ton téléphone.",err:"Pas enregistré, réessaie plus tard."},
 en:{btn:"💾 Save my picks to an account",hint:"Only matches that haven't started get sealed in your account and count on the leaderboard. The rest stays on your phone.",ok:function(n){return "✅ "+n+" picks sealed in your account"},late:"Matches that already started stay on your phone only.",err:"Not saved, try again in a bit."}};
return {KEY:KEY,CX:CX,pack:pack,unpack:unpack,chLoad:chLoad,chSave:chSave,chScore:chScore,chWa:chWa,card:card,link:link,saveList:saveList,markSaved:markSaved,savedN:savedN,SX:SX,DAYS:DAYS,key:key,empty:empty,load:load,save:save,can:can,set:set,get:get,outcome:outcome,sync:sync,prune:prune,dayOf:dayOf,score:score,verdict:verdict,wa:wa,TX:TX,N:N};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HD;
