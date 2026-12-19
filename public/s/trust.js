// «حصيلة مثبوتة» لكل ماتش: كي قال الـ AI نسبة كيما هادي (نفس الدرجة)، في نفس البطولة ولا نفس الرياضة، قدّاش صاب بصح.
// البيانات من rpc/hadaf_trust (sql/056): مختوم قبل البداية برك، نتيجة رسمية، آخر 90 يوم، خانات ≥ 30 ماتش.
// ملف واحد للصفحة الثابتة "/" (today.js) ولـ lib/trust.ts (نفس الحساب، tests/trust.test.ts يتأكد).
// القاعدة: ما نخترعو حتى رقم. ما كاش 30 ماتش كيما هادا = نقولو «عينة صغيرة»، ماشي رقم من رياضة أخرى.
var HT=(function(){
"use strict";
var THREE={soccer:1,rugby:1,"rugby-league":1},MIN=30;
function top(p,s){var v=[+p[0]||0,THREE[s]?+p[1]||0:0,+p[2]||0];return Math.max(v[0],v[1],v[2])}
function band(t){return t>=0.80?"80":t>=0.70?"70":t>=0.60?"60":t>=0.50?"50":"0"}
var LOW={"80":0.80,"70":0.70,"60":0.60,"50":0.50,"0":0};
// tr = جواب hadaf_trust؛ m = {s: الرياضة، sl: البطولة}؛ p = [h,d,a]
function proof(tr,m,p){if(!tr||!p)return null;var b=band(top(p,m.s)),c=null,sc="";
 var L=tr.l&&tr.l[m.sl],S=tr.s&&tr.s[m.s];
 if(L&&L[b]&&L[b][0]>=MIN){c=L[b];sc="l"}else if(S&&S[b]&&S[b][0]>=MIN){c=S[b];sc="s"}
 if(!c)return {b:b,n:0,w:0,sc:"",r:null,weak:false};
 var n=+c[0],w=+c[1],r=n?w/n:0;
 // ضعيف: صاب أقل بكثير من اللي قالو (≥ 8 نقاط تحت أدنى الدرجة). الدرجة «أقل من 50%» ما عندهاش حد.
 return {b:b,n:n,w:w,sc:sc,r:r,weak:b!=="0"&&r<LOW[b]-0.08}}
var SP={ar:{soccer:"كرة القدم",basketball:"السلة",hockey:"الهوكي",football:"الكرة الأمريكية",baseball:"البيسبول",handball:"كرة اليد",volleyball:"الطائرة",rugby:"الرغبي",lacrosse:"اللاكروس"},
 fr:{soccer:"le football",basketball:"le basket",hockey:"le hockey",football:"le foot US",baseball:"le baseball",handball:"le handball",volleyball:"le volley",rugby:"le rugby",lacrosse:"la crosse"},
 en:{soccer:"football",basketball:"basketball",hockey:"hockey",football:"American football",baseball:"baseball",handball:"handball",volleyball:"volleyball",rugby:"rugby",lacrosse:"lacrosse"}};
var N=function(x){return "\u2066"+x+"\u2069"};
var BL={ar:{"80":"80% ولا أكثر","70":"بين 70 و 80%","60":"بين 60 و 70%","50":"بين 50 و 60%","0":"أقل من 50%"},
 fr:{"80":"80 % ou plus","70":"entre 70 et 80 %","60":"entre 60 et 70 %","50":"entre 50 et 60 %","0":"moins de 50 %"},
 en:{"80":"80% or more","70":"70–80%","60":"60–70%","50":"50–60%","0":"under 50%"}};
var TX={
 ar:{said:function(b,where){return "📊 كي قال الـ AI "+BL.ar[b]+" "+where+": "},l:"في هاد البطولة",s:function(k){return "في "+(SP.ar[k]||k)},
  right:function(w,n){return "صاب "+N(w)+" من "+N(n)},out:function(k){return "يعني حوالي "+N(k)+" من "+N(10)},
  few:"📊 مازال ما عندناش 30 ماتش مختوم كيما هادا باش نعطيو رقم مثبوت.",weak:"⚠️ الـ AI ضعيف في هاد النوع من الماتشات لدركا",short:function(w,n){return N(w+"/"+n)}},
 fr:{said:function(b,where){return "📊 Quand l'IA a dit "+BL.fr[b]+" "+where+" : "},l:"dans cette ligue",s:function(k){return "dans "+(SP.fr[k]||k)},
  right:function(w,n){return N(w)+" justes sur "+N(n)},out:function(k){return "soit environ "+N(k)+" sur "+N(10)},
  few:"📊 Pas encore 30 matchs scellés de ce type pour donner un chiffre prouvé.",weak:"⚠️ L'IA est faible sur ce type de match pour l'instant",short:function(w,n){return N(w+"/"+n)}},
 en:{said:function(b,where){return "📊 When the AI said "+BL.en[b]+" "+where+": "},l:"in this league",s:function(k){return "in "+(SP.en[k]||k)},
  right:function(w,n){return "right "+N(w)+" of "+N(n)},out:function(k){return "about "+N(k)+" in "+N(10)},
  few:"📊 Not yet 30 sealed matches like this one to give a proven number.",weak:"⚠️ The AI is weak on this kind of match for now",short:function(w,n){return N(w+"/"+n)}}};
// سطر واحد بكلام الناس
function line(pf,m,lang){var X=TX[lang]||TX.en;if(!pf)return "";if(!pf.n)return X.few;
 return X.said(pf.b,pf.sc==="l"?X.l:X.s(m.s))+X.right(pf.w,pf.n)+" ("+X.out(Math.round(pf.r*10))+")"}
// «أوضح الماتشات»: درجة ≥ 70، حصيلة ≥ 75%، والاختيار ماشي تعادل
function clear(pf){return !!(pf&&pf.n&&!pf.weak&&(pf.b==="80"||pf.b==="70")&&pf.r>=0.75)}
return {THREE:THREE,MIN:MIN,top:top,band:band,proof:proof,line:line,clear:clear,TX:TX};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HT;
