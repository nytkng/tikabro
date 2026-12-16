// لوحة "🎯 الـ AI اليوم: صاب / غلط" في "/" (V11، docs/MASTER_PROMPT_V11_SCOREBOARD.md).
// كل التوقعات المختومة تاع النهار في كل الرياضات (كرة القدم، السلة، النسائي، الهوكي، الأمريكية…) مع النتيجة الرسمية predictions.hit.
// الصاب والغالط يبانو بجوج، لكل الناس: الصدق هو الماركة. والماتش اللي يكمل وانت في الصفحة يطلعلك تنبيه صغير (صاب ولا غلط).
// البيانات: rpc/hadaf_scoreboard (sql/050، قراءة برك، المفتاح العمومي). صفر طلب للـ Worker.
// التحديث: كل دقيقة كي يكون كاش ماتش جاري، وإلا كل 5 دقايق؛ يحبس كي تكون الصفحة مخبية ولا منسية (نفس قاعدة today.js).
(function(root){
"use strict";
var THREE={soccer:1,rugby:1,"rugby-league":1};
var ICON={soccer:"⚽",basketball:"🏀",hockey:"🏒",football:"🏈",baseball:"⚾",handball:"🤾",volleyball:"🏐",rugby:"🏉","rugby-league":"🏉",lacrosse:"🥍",ufc:"🥊",mma:"🥊",tennis:"🎾",golf:"⛳",f1:"🏎️",racing:"🏎️",cricket:"🏏"};
// ── منطق صافي (يتجرّب في tests/board.test.ts بلا متصفح) ─────────────────────────
// نفس عتبات الحكم (V9، scripts/verdict.mjs و sql/046): قوي = أعلى ≥ 0.60 وفرق ≥ 0.20
function tier(p,three){var v=[+p[0]||0,three?+p[1]||0:0,+p[2]||0],s=v.slice().sort(function(a,b){return b-a}),top=s[0],gap=top-s[1];
 return top>=0.60&&gap>=0.20?"strong":top>=0.45&&gap>=0.08?"lean":"tossup"}
function state(m){return m.hit===true?"hit":m.hit===false?"miss":m.st==="in"?"live":"wait"}
// ماتش جاري: واش النتيجة دركا تمشي مع اختيار الـ AI؟ (مؤقت، يتكتب "حاليا"، والرسمي غير كي يكمل)
function onTrack(m){if(m.st!=="in"||m.sh==null||m.sa==null)return null;var h=+m.sh,a=+m.sa;if(isNaN(h)||isNaN(a))return null;
 if(h===a)return null;return (h>a?"home":"away")===m.pk}
function sum(rows,f){var o={n:0,hit:0,miss:0,live:0,wait:0,strongN:0,strongHit:0,by:{},women:{n:0,hit:0,miss:0}};
 rows.forEach(function(m){if(f&&!f(m))return;var s=state(m);o.n++;o[s]++;
  var b=o.by[m.s]||(o.by[m.s]={n:0,hit:0,miss:0});b.n++;if(s==="hit")b.hit++;if(s==="miss")b.miss++;
  if(m.w){o.women.n++;if(s==="hit")o.women.hit++;if(s==="miss")o.women.miss++}
  if((s==="hit"||s==="miss")&&m.p&&tier(m.p,!!THREE[m.s])==="strong"){o.strongN++;if(s==="hit")o.strongHit++}});
 o.done=o.hit+o.miss;o.pct=o.done?Math.round(o.hit*100/o.done):null;return o}
// اللي كملو بين جوابين (نفس النهار): للتنبيه. أول تحميل ما يعطي والو (ما نزعجوش بماتشات قدام).
function landed(prev,rows){if(!prev)return [];return rows.filter(function(m){return (m.hit===true||m.hit===false)&&prev[m.s+":"+m.e]===null})}
function snap(rows){var o={};rows.forEach(function(m){o[m.s+":"+m.e]=m.hit===true||m.hit===false?m.hit:null});return o}
function order(rows,tab){var l=rows.filter(function(m){var s=state(m);return tab==="pend"?(s==="live"||s==="wait"):s===tab});
 return l.sort(function(a,b){if(tab==="pend")return (b.st==="in")-(a.st==="in")||Date.parse(a.k)-Date.parse(b.k);return Date.parse(b.r||b.k)-Date.parse(a.r||a.k)})}
var C={tier:tier,state:state,onTrack:onTrack,sum:sum,landed:landed,snap:snap,order:order};
root.HadafBoard=C;
if(!root.document||!root.document.getElementById)return;

// ── الواجهة ─────────────────────────────────────────────────────────────────
var D=root.document,SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
var TX={
 ar:{t:"نبض الـ AI · آخر 24 ساعة",ty:"نبض الـ AI · البارح",hit:"صاب",miss:"غلط",pend:"مازال",live:"جاري",of:function(a,b){return a+" صحاح من "+b+" كملو"},
  strong:function(a,b){return "المرشحين القويين: "+a+" من "+b},none:"مازال حتى ماتش ما كمل. النتائج تبان هنا وحدها كي تكمل.",all:"السجل الكامل ←",
  ai:"الـ AI قال",now:"حاليا",with:"مع الـ AI",against:"ضد الـ AI",more:"شوف الكل",det:"التفاصيل: شكون صاب وشكون غلط ↓",hide:"خبّي التفاصيل ↑",less:"قلّل",women:"👩 النسائي",allS:"الكل",
  tHit:"🎯 صاب!",tMiss:"✗ غلط",kick:"يبدا",fair:"كل التوقعات مختومة قبل البداية. نوريو اللي صاب واللي غلط بجوج."},
 fr:{t:"Pouls de l'IA · dernières 24 h",ty:"Pouls de l'IA · hier",hit:"Juste",miss:"Faux",pend:"En attente",live:"En cours",of:function(a,b){return a+" justes sur "+b+" terminés"},
  strong:function(a,b){return "Grands favoris : "+a+" sur "+b},none:"Aucun match terminé pour l'instant. Les résultats s'affichent ici tout seuls.",all:"Bilan complet →",
  ai:"L'IA a dit",now:"Pour l'instant",with:"avec l'IA",against:"contre l'IA",more:"Tout voir",det:"Détails : justes et ratés ↓",hide:"Masquer les détails ↑",less:"Réduire",women:"👩 Féminin",allS:"Tous",
  tHit:"🎯 Juste !",tMiss:"✗ Raté",kick:"Début",fair:"Tous les pronostics sont scellés avant le coup d'envoi. On montre les justes et les faux."},
 en:{t:"AI live pulse · last 24h",ty:"AI pulse · yesterday",hit:"Right",miss:"Wrong",pend:"Pending",live:"Live",of:function(a,b){return a+" right out of "+b+" finished"},
  strong:function(a,b){return "Strong favourites: "+a+" of "+b},none:"No match has finished yet. Results appear here on their own.",all:"Full record →",
  ai:"AI said",now:"Right now",with:"with the AI",against:"against the AI",more:"See all",det:"Details: right and wrong picks ↓",hide:"Hide details ↑",less:"Show less",women:"👩 Women",allS:"All",
  tHit:"🎯 Right!",tMiss:"✗ Wrong",kick:"Starts",fair:"Every prediction is sealed before kick-off. We show the right ones and the wrong ones."}};
function cookie(n){var m=new RegExp("(?:^|;\\s*)"+n+"=([^;]+)").exec(D.cookie);return m?decodeURIComponent(m[1]):null}
function dz(o){return new Date(Date.now()+o*864e5).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"})}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function img(u){return u&&/^https:\/\//.test(u)?'<img src="'+esc(u)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'<i class="nl"></i>'}
var c0=cookie("hadaf_lang"),n0=(navigator.language||"").slice(0,2).toLowerCase(),L=c0==="fr"||c0==="en"||c0==="ar"?c0:n0==="fr"?"fr":n0==="en"?"en":"ar",day=dz(0),doff=0,rows=[],prev=null,prevDay=null,tab="hit",fs="",open=false,last=Date.now(),timer=null,busy=false;
var el=D.getElementById("sb");if(!el)return;
function T(){return TX[L]||TX.en}
function tm(iso){return new Date(iso).toLocaleTimeString(L==="en"?"en-GB":"fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"})}
function score(m){var h=m.sh==null?"–":m.sh,a=m.sa==null?"–":m.sa;return '<b class="sc" dir="ltr">'+esc(L==="ar"?a+" : "+h:h+" : "+a)+'</b>'}
function href(m){return "/match/"+encodeURIComponent(m.s+"-"+(m.sl||"all")+":"+m.e)}
// الصفحة الثابتة تاع الماتش (scripts/seo_pages.mjs، نفس slug تاع today.js): تتحل في لحظة بلا Worker، بلا Error 1102
function slug(x){return String(x||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)}
var SEO_SL={nba:1,wnba:1,nfl:1,nhl:1,mlb:1,ufc:1,"college-football":1,"mens-college-basketball":1};
function stat(m){if(m.s!=="soccer"&&!SEO_SL[m.sl])return null;var h=slug(m.h)||"home",a=slug(m.a)||"away",d=new Date(m.k).toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"});
 return L==="ar"?"/ar/m/tawaqqu-"+h+"-vs-"+a+"-"+d:L==="fr"?"/fr/m/pronostic-"+h+"-"+a+"-"+d:"/en/m/"+h+"-vs-"+a+"-prediction-"+d}
function row(m){var t=T(),s=state(m),pick=m.pk==="away"?m.a:m.h,pp=m.pp!=null?Math.round(+m.pp*100):null;
 var mark=s==="hit"?'<span class="res ok">✓ '+t.hit+'</span>':s==="miss"?'<span class="res no">✗ '+t.miss+'</span>':
  s==="live"?(function(){var o=onTrack(m);return '<span class="res lv"><span class="dot"></span>'+esc(m.c||t.live)+'</span>'+(o===null?"":'<span class="trk '+(o?"ok":"no")+'">'+t.now+": "+(o?t.with:t.against)+'</span>')})():
  '<span class="res wt">'+t.kick+' <bdi dir="ltr">'+tm(m.k)+'</bdi></span>';
 var mid=s==="wait"?'<b class="sc">vs</b>':score(m);
 var st=stat(m);return '<a class="sbr '+s+'" href="'+esc(st||href(m))+'"'+(st?' data-alt="'+href(m)+'"':'')+'><div class="sbl"><span>'+(ICON[m.s]||"🏅")+(m.w?" 👩":"")+'</span> '+esc(m.l||"")+'</div>'+
  '<div class="sbm"><span class="tn">'+img(m.hl)+'<span>'+esc(m.h)+'</span></span>'+mid+'<span class="tn">'+img(m.al)+'<span>'+esc(m.a)+'</span></span></div>'+
  '<div class="sbp">'+t.ai+': <b>'+esc(pick)+'</b>'+(pp?' <bdi dir="ltr">'+pp+'%</bdi>':"")+mark+'</div></a>'}
function filt(m){return !fs||(fs==="w"?!!m.w:m.s===fs)}
var exp=false;
function render(){var t=T();if(doff>0){el.hidden=true;return}el.hidden=false;
 var S=sum(rows,filt),all=sum(rows);
 var sp=Object.keys(all.by).sort(function(a,b){return all.by[b].n-all.by[a].n});
 var chip=function(k,lbl,o){return '<button class="sbc'+(fs===k?" on":"")+'" data-f="'+k+'">'+lbl+(o?' <bdi dir="ltr">'+o.hit+'/'+(o.hit+o.miss)+'</bdi>':"")+'</button>'};
 var head='<div class="sbh"><h2 id="sb-h">'+(doff<0?t.ty:t.t)+'</h2><a href="/ai">'+t.all+'</a></div>';
 // حلقة صغيرة (بلوبرنت المالك 2026-12-16): نصيب كل خانة من مجموع اليوم، SVG بلا مكتبة
 var ring=function(v){var c=2*Math.PI*14,f=S.n?Math.max(0,Math.min(1,v/S.n)):0;return '<svg class="rg" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14"/><circle class="fg" cx="18" cy="18" r="14" stroke-dasharray="'+(c*f).toFixed(1)+' '+c.toFixed(1)+'"/></svg>'};
 var big='<div class="sbn"><div class="k ok">'+ring(S.hit)+'<div><b dir="ltr">'+S.hit+'</b><span>✓ '+t.hit+'</span></div></div><div class="k no">'+ring(S.miss)+'<div><b dir="ltr">'+S.miss+'</b><span>✗ '+t.miss+'</span></div></div><div class="k wt">'+ring(S.live+S.wait)+'<div><b dir="ltr">'+(S.live+S.wait)+'</b><span>'+(S.live?'<span class="dot"></span>':"⏳ ")+t.pend+'</span></div></div></div>';
 var bar=S.n?'<div class="sbb" aria-hidden="true"><i class="ok" style="width:'+(S.hit*100/S.n)+'%"></i><i class="no" style="width:'+(S.miss*100/S.n)+'%"></i><i class="wt" style="width:'+((S.live+S.wait)*100/S.n)+'%"></i></div>':"";
 // صندوق النسبة + منحنى صغير (بلوبرنت): نسبة الصاب التراكمية حسب ترتيب النتائج (r = وقت الحسم). أرقام حقيقية برك.
 var spark=function(){var d=rows.filter(function(m){return filt(m)&&(m.hit===true||m.hit===false)}).sort(function(a,b){return Date.parse(a.r||a.k)-Date.parse(b.r||b.k)});
  if(d.length<6)return "";var h=0,pts=d.map(function(m,i){if(m.hit)h++;return h/(i+1)}),step=Math.max(1,Math.ceil(pts.length/40)),q=[];for(var i=0;i<pts.length;i+=step)q.push(pts[i]);q.push(pts[pts.length-1]);
  var mn=Math.min.apply(null,q),mx=Math.max.apply(null,q),rg=Math.max(.25,mx-mn),W=120,H=40,xy=q.map(function(v,i){return [(i*W/(q.length-1)).toFixed(1),(H-4-(v-mn)/rg*(H-10)).toFixed(1)]});
  var ln=xy.map(function(p){return p.join(",")}).join(" ");
  return '<svg class="spk" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,'+H+' '+ln+' '+W+','+H+'"/><polyline points="'+ln+'"/><circle cx="'+xy[xy.length-1][0]+'" cy="'+xy[xy.length-1][1]+'" r="3"/></svg>'};
 var line=S.done?'<div class="sbk"><div class="sbk1"><p class="sbs"><b class="pct" dir="ltr">'+S.pct+'%</b> '+esc(t.of(S.hit,S.done))+(S.strongN?' · '+esc(t.strong(S.strongHit,S.strongN)):"")+'</p>'+
  '<div class="sbk2" aria-hidden="true"><span><i style="width:'+S.pct+'%"></i></span>'+(S.strongN?'<span class="g"><i style="width:'+Math.round(S.strongHit*100/S.strongN)+'%"></i></span>':"")+'</div></div>'+spark()+'</div>':'<p class="sbs">'+t.none+'</p>';
 // نهار بلا حتى توقع مختوم مازال: سطر واحد برك، بلا خانات فارغة
 if(!all.n){el.innerHTML=head+'<p class="sbs">'+t.none+'</p>';return}
 var chips='<div class="sbf">'+chip("",t.allS,null)+sp.map(function(k){return chip(k,ICON[k]||"🏅",all.by[k])}).join("")+(all.women.n?chip("w",t.women,all.women):"")+'</div>';
 var tabs='<div class="sbt" role="tablist">'+[["hit","✓ "+t.hit,S.hit],["miss","✗ "+t.miss,S.miss],["pend",(S.live?"🔴 ":"⏳ ")+t.pend,S.live+S.wait]].map(function(x){
  return '<button role="tab" aria-selected="'+(tab===x[0])+'" class="'+(tab===x[0]?"on ":"")+x[0]+'" data-t="'+x[0]+'">'+x[1]+' <bdi dir="ltr">'+x[2]+'</bdi></button>'}).join("")+'</div>';
 var l=order(rows.filter(filt),tab),cut=open?l:l.slice(0,3);
 var list='<div class="sbl2">'+(cut.length?cut.map(row).join(""):'<p class="sbs">'+t.none+'</p>')+'</div>'+(l.length>3?'<button class="sbx" data-x="1">'+(open?t.less:t.more+' <bdi dir="ltr">('+l.length+')</bdi>')+'</button>':"");
 // V13-2: مضغوطة في الأول (الماتشات هوما اللي يبانو في أول شاشة)، والتفاصيل بضغطة
 el.classList.toggle("mini",!exp);
 if(!exp){el.innerHTML=head+big+bar+line+'<button class="sbx" data-d="1" aria-expanded="false">'+t.det+'</button>';tick3();return}
 el.innerHTML=head+big+bar+line+chips+tabs+list+'<button class="sbx" data-d="1" aria-expanded="true">'+t.hide+'</button><p class="sbq">🔒 '+t.fair+'</p>';tick3()}
// عدّاد يتحرك من الرقم القديم للجديد (فكرة NumberTicker تاع Magic UI، MIT): كي يكمل ماتش تشوف الرقم يطلع
var nums=[];function tick3(){var bs=el.querySelectorAll(".sbn b"),rm=root.matchMedia&&root.matchMedia("(prefers-reduced-motion: reduce)").matches;
 Array.prototype.forEach.call(bs,function(b,i){var to=+b.textContent||0,from=nums[i]==null?to:nums[i];nums[i]=to;if(from===to||rm||!root.requestAnimationFrame)return;
  var t0=0;function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/700),e=1-Math.pow(1-k,3);b.textContent=String(Math.round(from+(to-from)*e));if(k<1)root.requestAnimationFrame(f)}root.requestAnimationFrame(f)})}
// تنبيه صغير كي يكمل ماتش وانت في الصفحة (صاب ولا غلط، بجوج: ما نخبّيوش الغلط)
var queue=[],showing=false,box=null;
function toast(){if(showing||!queue.length)return;var m=queue.shift(),t=T(),ok=m.hit===true;showing=true;
 if(!box){box=D.createElement("div");box.className="sbtoast";box.setAttribute("role","status");box.setAttribute("aria-live","polite");D.body.appendChild(box)}
 box.className="sbtoast show "+(ok?"ok":"no");
 box.innerHTML='<b>'+(ok?t.tHit:t.tMiss)+'</b> <span>'+esc(m.h)+' '+score(m).replace('class="sc"','class="sc s"')+' '+esc(m.a)+'</span><small>'+t.ai+': '+esc(m.pk==="away"?m.a:m.h)+'</small>';
 setTimeout(function(){box.className="sbtoast "+(ok?"ok":"no");setTimeout(function(){showing=false;toast()},400)},6000)}
function load(){if(doff>0||busy)return Promise.resolve();busy=true;var me=day;
 return fetch(SUPA+"/rest/v1/rpc/hadaf_scoreboard",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},// اليوم = نافذة متدحرجة 24 ساعة (sql/051) باش ما تولّيش 0 / 0 بعد منتصف الليل؛ البارح = النهار كامل
  body:doff===0?"{}":JSON.stringify({p_date:day})})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(function(j){busy=false;if(me!==day)return;rows=Array.isArray(j)?j:[];if(prevDay!==day&&!rows.some(function(m){return m.hit===true||m.hit===false}))tab="pend";
   if(prevDay===day&&doff===0){var n=landed(prev,rows).slice(0,3);n.forEach(function(m){queue.push(m)});toast()}
   prev=snap(rows);prevDay=day;render()})
  .catch(function(){busy=false;if(!rows.length)el.hidden=true})}
function tick(){clearTimeout(timer);var hot=rows.some(function(m){return m.st==="in"||(m.hit==null&&Date.parse(m.k)<Date.now())});
 timer=setTimeout(function(){if(!D.hidden&&Date.now()-last<1200000)load().then(tick);else tick()},hot?60000:300000)}
// الصفحة الثابتة مازال ما تبناتش (ماتش جديد)؟ نروحو للصفحة الكاملة
el.addEventListener("click",function(e){var a=e.target.closest("a.sbr[data-alt]");if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();
 fetch(a.getAttribute("href"),{method:"HEAD"}).then(function(r){location.href=r.ok?a.getAttribute("href"):a.getAttribute("data-alt")}).catch(function(){location.href=a.getAttribute("data-alt")})});
el.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-t")){tab=b.getAttribute("data-t");open=false}else if(b.hasAttribute("data-f")){fs=b.getAttribute("data-f");open=false}else if(b.hasAttribute("data-x"))open=!open;else if(b.hasAttribute("data-d"))exp=!exp;render()});
["pointerdown","keydown","scroll","visibilitychange"].forEach(function(e){D.addEventListener(e,function(){last=Date.now()},{passive:true})});
D.addEventListener("visibilitychange",function(){if(!D.hidden)load()});
// today.js يقول اللغة والنهار (البارح/اليوم/غدوة)
D.addEventListener("hadaf:ctx",function(e){var d=e.detail||{};if(d.lang&&TX[d.lang])L=d.lang;var nd=typeof d.doff==="number"?d.doff:0;
 if(nd!==doff){doff=nd;day=dz(Math.min(doff,0));rows=[];prev=null;tab="hit";fs="";open=false;if(doff>0){render();return}el.innerHTML='<div class="sk" style="height:180px"></div>';load()}else render()});
var d0=new URLSearchParams(location.search).get("d");if(d0===dz(-1)){doff=-1;day=d0}else if(d0&&d0>dz(0)){doff=1}
if(doff>0)render();else load().then(tick);
})(this);
