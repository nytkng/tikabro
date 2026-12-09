// مولّد كود الـ widget: يبني الكود ويعاود المعاينة. بلا HTML نصّي من المدخلات (textContent و setAttribute برك).
(function(){
"use strict";
var SITE="https://tikabro.thenytkng.workers.dev";
var TAG='<script src="https://tikabro.thenytkng.workers.dev/w.js" async></'+'script>';
var LINK={ar:["/ar/m/","توقعات الماتشات بالذكاء الاصطناعي · هدف"],fr:["/fr/m/","Pronostics IA des matchs · HADAF"],en:["/en/m/","AI match predictions · HADAF"]};
function $(i){return document.getElementById(i)}
function val(i){return ($(i).value||"").trim()}
function attrs(){var a=[["data-lang",val("lang")]];["sport","league","team"].forEach(function(k){var v=val(k);if(v)a.push(["data-"+k,v.replace(/[<>"&]/g,"")])});
 a.push(["data-n",val("n")]);if(val("theme")!=="auto")a.push(["data-theme",val("theme")]);return a}
function render(){var a=attrs(),L=LINK[val("lang")]||LINK.en;
 var pv=$("pv"),d=document.createElement("div");d.className="hadaf-widget";a.forEach(function(x){d.setAttribute(x[0],x[1])});
 var ln=document.createElement("a");ln.href=SITE+L[0];ln.textContent=L[1];d.appendChild(ln);
 // الكود = نسخة العنصر قبل ما يتركّب (المتصفح يهرّب القيم وحدو)، وسطر السكريبت ثابت
 $("code").value=d.cloneNode(true).outerHTML+"\n"+TAG;pv.replaceChildren(d);
 if(window.HADAF_WIDGET_SCAN)window.HADAF_WIDGET_SCAN()}
var t=null;["lang","sport","league","n","theme"].forEach(function(i){$(i).addEventListener("change",render)});
$("team").addEventListener("input",function(){clearTimeout(t);t=setTimeout(render,500)});
$("copy").addEventListener("click",function(){var c=$("code");c.select();try{navigator.clipboard.writeText(c.value)}catch(e){document.execCommand("copy")}$("copy").textContent="Copied ✓";setTimeout(function(){$("copy").textContent="Copy code"},1500)});
render();
})();
