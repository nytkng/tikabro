// «نحسبو بلا ما نتجسسو» (V14-2): أعداد مجمّعة لكل نهار برك (شحال زاير، شحال واحد لعب، شحال بارتاجا).
// علاه: قبل هاد الملف ما كاش حتى رقم على الزوار، وما نقدروش نعرفو واش حاجة نبنيوها تخدم ولا لا.
// الخصوصية: التيليفون هو اللي يعرف واش هاد أول زيارة/أول توقع اليوم ولا هاد السيمانة، ويبعث غير «+1».
// بلا رقم جهاز، بلا كوكي، بلا اسم ماتش، بلا رابط. اللي مفعّل «Do Not Track» ولا GPC ما يتحسبش.
// التكلفة: كلش يتجمّع ويتبعث مرة كي الصفحة تتخبّى (sendBeacon)؛ زيارة عادية = طلب واحد في النهار لكل جهاز.
// ملف واحد للصفحة الثابتة وللتستات (tests/count.test.ts). القائمة لازم تطابق lib/counts.ts و sql/061.
var HC=(function(){
"use strict";
var KEY="hadaf_count_v1",URL_="/api/count",REFS={duel:"visit_ref_duel",tiktok:"visit_ref_tiktok",cal:"visit_ref_cal"};
// نهار الجزائر، والسيمانة = تاريخ الاثنين تاعها
function dayOf(ms){return new Date(ms).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"})}
function weekOf(day){var d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
function empty(){return {v:1,vd:"",rd:"",pd:"",pw:"",q:{}}}
function load(ls){try{var o=JSON.parse(ls.getItem(KEY)||"null");if(o&&o.v===1&&o.q&&typeof o.q==="object")return o}catch(e){}return empty()}
// يرجع false كي التخزين مسدود: بلا ذاكرة نحسبو نفس الجهاز بزاف مرات، إذن ما نحسبوش
function save(ls,s){try{ls.setItem(KEY,JSON.stringify(s));return true}catch(e){return false}}
function add(s,k){s.q[k]=(s.q[k]||0)+1}
function visit(s,now,search){var d=dayOf(now),m=/[?&]r=([a-z]+)(?:&|$)/.exec(search||""),r=m&&REFS.hasOwnProperty(m[1])?REFS[m[1]]:"";
 if(s.vd!==d){add(s,"visit");if(s.vd)add(s,"visit_back");s.vd=d}
 if(r&&s.rd!==d){add(s,r);s.rd=d}return s}
// fresh = ماتش جديد (تبديل الاختيار ما يتحسبش مرتين). duel_week = المقياس الكبير: أجهزة لعبت هاد السيمانة
function pick(s,now,fresh){if(!fresh)return s;var d=dayOf(now),w=weekOf(d);add(s,"duel_pick");
 if(s.pd!==d){add(s,"duel_player");s.pd=d}if(s.pw!==w){add(s,"duel_week");s.pw=w}return s}
function share(s){add(s,"duel_share");return s}
// «ذكّرني غدوة» (V14-3): ضغطة على زر التذكير
function remind(s){add(s,"duel_remind");return s}
// «احفظ سجلّي» (V14-5): duel_save = ضغط الزر، duel_saved = السيرفر ختم ولو اختيار واحد (= حساب جاي من اللعب)
function saveTap(s){add(s,"duel_save");return s}
function saved(s){add(s,"duel_saved");return s}
function off(nav){return !nav||nav.webdriver===true||nav.globalPrivacyControl===true||nav.doNotTrack==="1"}
// يبعث اللي تجمّع ويفرّغ. إذا المتصفح ما قبلش (sendBeacon=false) يبقى للمرة الجاية
function flush(s,send){var any=false,k;for(k in s.q)any=true;if(!any)return false;if(!send(JSON.stringify({k:s.q})))return false;s.q={};return true}
function start(win){try{
 var nav=win.navigator,ls=win.localStorage,doc=win.document;if(off(nav)||!nav.sendBeacon)return null;
 var s=load(ls),up=function(){return save(ls,s)};
 var see=function(){s=load(ls);visit(s,Date.now(),win.location.search);if(!up())s.q={}};
 var go=function(){s=load(ls);if(flush(s,function(b){return nav.sendBeacon(URL_,b)}))up()};
 see();doc.addEventListener("visibilitychange",function(){if(doc.hidden)go();else see()});win.addEventListener("pagehide",go);
 return {pick:function(f){s=load(ls);pick(s,Date.now(),f);up()},share:function(){s=load(ls);share(s);up()},remind:function(){s=load(ls);remind(s);up()},save:function(){s=load(ls);saveTap(s);up()},saved:function(){s=load(ls);saved(s);up()}}}catch(e){return null}}
return {KEY:KEY,dayOf:dayOf,weekOf:weekOf,empty:empty,load:load,save:save,visit:visit,pick:pick,share:share,remind:remind,saveTap:saveTap,saved:saved,off:off,flush:flush,start:start};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HC;
