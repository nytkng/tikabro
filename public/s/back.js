// «ارجع غدوة» (V14-3): واش صرا في اختياراتك تاع البارح، ماتشات غدوة، وتذكير بضغطة وحدة. ملف واحد للصفحة وللتستات (tests/back.test.ts).
// علاه: hadaf_today ينحّي الماتش 3 سوايع بعد البداية، إذن اللي لعب البارح ورجع اليوم ما كان يشوف حتى نتيجة (0 من 400 ماتش تاع البارح باقي في قائمة اليوم).
// الحل: غير اللي عندو اختيار قديم بلا نتيجة، نجيبو نهارو من hadaf_day (نهارين بالكثير، مرة في الساعة لكل نهار). الباقي = صفر طلب زايد.
// ماتشات غدوة من البيانات اللي راهي محمّلة. ما نقولوش «أكبر ماتشات»: القائمة توصل غير لـ 30 ساعة، وفي الصباح ناقصة.
// الصدق (hadaf-core 9): السلسلة عدد هادئ برك، بلا «ما تضيّعهاش»، بلا «كنت قريب»، بلا «عوّض»، ونفس الكلام سوا ربحت ولا خسرت.
var HB=(function(){
"use strict";
var KEY="hadaf_back_v1",H=36e5,D=864e5,SETTLE=3*H,RETRY=H,MAXD=3;
function dayOf(t){return new Date(t).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"})}
function hourOf(t){return +new Date(t).toLocaleTimeString("en-GB",{hour:"2-digit",hour12:false,timeZone:"Africa/Algiers"}).slice(0,2)}
// النهار اللي قبل/بعد بالتقويم (ماشي 24 ساعة)
function shift(day,n){var d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function empty(){return {v:1,sd:"",sn:0,c:{}}}
function load(ls){try{var o=JSON.parse(ls.getItem(KEY)||"null");if(o&&o.v===1&&o.c&&typeof o.c==="object"&&isFinite(o.sn))return o}catch(e){}return empty()}
function save(ls,s){try{ls.setItem(KEY,JSON.stringify(s))}catch(e){}}
// سلسلة الأيام: يوم لعب فيه = +1، يوم بلا لعب = تبدا من جديد وبلا حتى كلمة عليها
function played(s,now){var d=dayOf(now);if(s.sd===d)return s;s.sn=s.sd===shift(d,-1)?s.sn+1:1;s.sd=d;return s}
function streak(s,now){return s.sd===dayOf(now)&&s.sn>=2?s.sn:0}
// الأيام اللي لازم نجيبو نتائجها: اختيار بلا نتيجة، بدا قبل 3 سوايع ولا أكثر، وما فاتش 3 أيام (ماتش مؤجل ما نبقاوش نسقسيو عليه)
function due(st,s,now){var o={},k;for(k in s.c)if(!(now-s.c[k]<MAXD*D+D))delete s.c[k];
 for(k in st.p){var r=st.p[k],t=Date.parse(r.kt);if(r.o||!isFinite(t)||now-t<SETTLE||now-t>MAXD*D)continue;var d=dayOf(t);if(!(now-s.c[d]<RETRY))o[d]=1}
 return Object.keys(o).sort().reverse().slice(0,2)}
// آخر نهار (قبل اليوم، 3 أيام بالكثير) كملت فيه اختيارات. المقارنة مع الـ AI غير على نفس الماتشات المختومة
function last(st,now){var today=dayOf(now),by={},k;
 for(k in st.p){var r=st.p[k];if(!r.o)continue;var d=dayOf(r.kt);if(d>=today||d<shift(today,-MAXD))continue;
  var s=by[d]||(by[d]={day:d,done:0,me:0,meB:0,ai:0,both:0});s.done++;if(r.k===r.o)s.me++;
  if(r.ai!=null){s.both++;if(r.ai===r.o)s.ai++;if(r.k===r.o)s.meB++}}
 var ds=Object.keys(by).sort();if(!ds.length)return null;var x=by[ds[ds.length-1]];x.y=x.day===shift(today,-1);return x}
// ماتشات غدوة اللي يقدر يختار فيهم: الدوريات الكبار أولا، ومن 10 الصباح (ماتش الوحدة تاع الليل ما نفطّنوش عليه حتى واحد)
function next(data,can,now,rank){var t=shift(dayOf(now),1);
 return (data||[]).filter(function(m){return dayOf(m.k)===t&&hourOf(m.k)>=10&&can(m,now)})
  .sort(function(a,b){return rank(a.sl)-rank(b.sl)||Date.parse(a.k)-Date.parse(b.k)}).slice(0,3)
  .sort(function(a,b){return Date.parse(a.k)-Date.parse(b.k)})}
var N=function(x){return "\u2066"+x+"\u2069"};
var TX={
 ar:{y:"📬 نتيجة البارح",l:"📬 نتيجة آخر نهار لعبت فيه",me:"أنت",ai:"الـ AI",on:"ماتشات مختومة",of:function(a,b){return "صبت "+N(a)+" من "+N(b)},
  won:"غلبت الـ AI",tie:"متعادلين مع الـ AI",lost:"الـ AI كان قدّامك",
  st:function(n){return "🗓️ لعبت "+(n===2?"يومين متتابعين":n<11?N(n)+" أيام متتابعة":N(n)+" يوم متتابعة")},
  h:"🌙 غدوة تقدر تختار في هادو",sub:"اختار من دركا ولا غدوة، حتى يبدا الماتش.",mine:"اختيارك: ",pick:"اختار",draw:"تعادل",
  add:"📅 ذكّرني غدوة",g:"Google Calendar",hint:"يتزاد في رزنامة تيليفونك، والتنبيه ساعة قبل أول ماتش (في Google: وقت التنبيه العادي تاعك). بلا حساب.",
  ti:"تحدّى الـ AI",share:"📤 بارتاجي في واتساب",msg:function(me,ai,n){return "تحدّيت الـ AI في هدف: في "+n+" ماتشات مختومة، أنا صبت "+me+" والـ AI صاب "+ai+". جرّب تغلبو، بلا تسجيل:"}},
 fr:{y:"📬 Ton résultat d'hier",l:"📬 Résultat de ton dernier jour joué",me:"Toi",ai:"L'IA",on:"matchs scellés",of:function(a,b){return N(a)+" juste(s) sur "+N(b)},
  won:"Tu as battu l'IA",tie:"Égalité avec l'IA",lost:"L'IA était devant",
  st:function(n){return "🗓️ "+n+" jours de suite"},
  h:"🌙 Demain, tu peux choisir ici",sub:"Choisis maintenant ou demain, jusqu'au coup d'envoi.",mine:"Ton choix : ",pick:"Choisir",draw:"Nul",
  add:"📅 Me rappeler demain",g:"Google Agenda",hint:"Ajouté au calendrier de ton téléphone, alarme 1 h avant le premier match (Google : ton rappel habituel). Sans compte.",
  ti:"Défie l'IA",share:"📤 Partager sur WhatsApp",msg:function(me,ai,n){return "J'ai défié l'IA sur HADAF : sur "+n+" matchs scellés, "+me+" justes pour moi, "+ai+" pour l'IA. Essaie de la battre, sans inscription :"}},
 en:{y:"📬 Yesterday's result",l:"📬 Result of your last day played",me:"You",ai:"AI",on:"sealed matches",of:function(a,b){return N(a)+" right out of "+N(b)},
  won:"You beat the AI",tie:"Level with the AI",lost:"The AI was ahead",
  st:function(n){return "🗓️ "+n+" days in a row"},
  h:"🌙 Tomorrow you can pick here",sub:"Pick now or tomorrow, until kick-off.",mine:"Your pick: ",pick:"Pick",draw:"Draw",
  add:"📅 Remind me tomorrow",g:"Google Calendar",hint:"Goes in your phone's calendar, alarm 1 hour before the first match (Google: your usual alert). No account.",
  ti:"Beat the AI",share:"📤 Share on WhatsApp",msg:function(me,ai,n){return "I took on the AI on HADAF: on "+n+" sealed matches I got "+me+" right, the AI got "+ai+". Try to beat it, no sign-up:"}}};
var BASE="https://hadafbro.pages.dev/?r=";
function verdict(s,L){var X=TX[L]||TX.en;return !s.both?"":s.meB>s.ai?X.won:s.meB===s.ai?X.tie:X.lost}
function wa(s,L,u){if(!s||!s.both)return "";var X=TX[L]||TX.en,q=u&&u.split("?")[1];return "https://wa.me/?text="+encodeURIComponent(X.msg(N(s.meB),N(s.ai),N(s.both))+" "+(q?"https://hadafbro.pages.dev/c?"+q:BASE+"duel"))}
// حدث واحد في الرزنامة (ماشي 3): عند أول ماتش، والتنبيه ساعة قبل، يعني مازال وقت باش يختار
function event(ms,L){if(!ms||!ms.length)return null;var X=TX[L]||TX.en;
 return {id:"back-"+dayOf(ms[0].k),start:ms[0].k,mins:60,alarm:60,title:X.ti,line:ms.map(function(m){return m.h+" × "+m.a}).join("\n"),url:BASE+"cal"}}
return {KEY:KEY,dayOf:dayOf,shift:shift,empty:empty,load:load,save:save,played:played,streak:streak,due:due,last:last,next:next,verdict:verdict,wa:wa,event:event,TX:TX};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HB;
