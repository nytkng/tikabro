// «ذكّرني بالماتش» (idea 011): ملف تقويم .ics يتبنى في المتصفح (Blob)، بلا حساب، بلا سيرفر، بلا بيانات شخصية.
// الحدث: وقت البداية، تنبيه 15 دقيقة قبل، والوصف فيه سطر الـ AI ورابط الصفحة باش يرجع يشوف صاب ولا غلط.
// كل شي بـ textContent و DOM (بلا HTML نصّي). RFC 5545: CRLF، طيّ الأسطر عند 75 بايت، أوقات UTC، هروب \ ; , وسطر جديد.
(function(){
"use strict";
var HOST="tikabro.thenytkng.workers.dev";
function pad(n){return (n<10?"0":"")+n}
// 2026-12-20T17:30:00Z → 20261220T173000Z
function utc(ms){var d=new Date(ms);return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+"T"+pad(d.getUTCHours())+pad(d.getUTCMinutes())+pad(d.getUTCSeconds())+"Z"}
function esc(s){return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")}
function bytes(ch){var c=ch.codePointAt(0);return c<0x80?1:c<0x800?2:c<0x10000?3:4}
// طيّ: كل سطر ≤ 75 بايت UTF-8، الاستمرار يبدا بفراغ، وما نقسموش حرف عربي على جوج
function fold(line){var out=[],cur="",n=0,lim=75;
 Array.from(line).forEach(function(ch){var b=bytes(ch);if(n+b>lim){out.push(cur);cur=" ";n=1;lim=75}cur+=ch;n+=b});
 out.push(cur);return out.join("\r\n")}
// o = {id, start (ISO), mins, title, line, url, now?, alarm? (دقايق قبل، 15 إذا ما كاش)}
function ics(o){var s=Date.parse(o.start);if(!isFinite(s))return "";var mins=Math.max(30,Math.min(600,+o.mins||120));
 var desc=(o.line?o.line+"\n":"")+o.url;
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//HADAF//Kick-off reminder//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",
  "BEGIN:VEVENT","UID:"+esc(String(o.id).replace(/[^\w.:-]/g,""))+"@"+HOST,"DTSTAMP:"+utc(o.now||Date.now()),
  "DTSTART:"+utc(s),"DTEND:"+utc(s+mins*60000),"SUMMARY:"+esc(o.title+" · HADAF"),"DESCRIPTION:"+esc(desc),"URL:"+esc(o.url),
  "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+esc(o.title),"TRIGGER:-PT"+(o.alarm>0&&o.alarm<=1440?Math.round(o.alarm):15)+"M","END:VALARM",
  "END:VEVENT","END:VCALENDAR"].map(fold).join("\r\n")+"\r\n"}
// رابط Google Calendar (أندرويد): نفس الحدث، بلا ملف
function gcal(o){var s=Date.parse(o.start);if(!isFinite(s))return "";var mins=Math.max(30,Math.min(600,+o.mins||120));
 return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(o.title+" · HADAF")+
  "&dates="+utc(s)+"/"+utc(s+mins*60000)+"&details="+encodeURIComponent((o.line?o.line+"\n":"")+o.url)}
if(typeof module==="object"&&module&&module.exports){module.exports={ics:ics,gcal:gcal,fold:fold,esc:esc,utc:utc};return}
// ينزّل الملف (Blob). تستعملو صفحة الماتش و "/" (V14-3)
function dl(o,name){var txt=ics(o);if(!txt)return false;
 var href=URL.createObjectURL(new Blob([txt],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");
 a.href=href;a.download="hadaf-"+String(name).replace(/[^\w-]/g,"")+".ics";document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){URL.revokeObjectURL(href)},30000);return true}
window.HCAL={dl:dl,gcal:gcal};

var TX={
 en:{add:"📅 Remind me at kick-off",g:"Google Calendar",hint:"Alarm 15 min before. After the match, come back to see if the sealed pick was right."},
 fr:{add:"📅 Me rappeler le match",g:"Google Agenda",hint:"Alarme 15 min avant. Après le match, reviens voir si le prono scellé était juste."},
 ar:{add:"📅 ذكّرني بالماتش",g:"Google Calendar",hint:"تنبيه 15 دقيقة قبل البداية. من بعد الماتش ارجع شوف التوقع المختوم صاب ولا لا."},
 es:{add:"📅 Recuérdame el partido",g:"Google Calendar",hint:"Alarma 15 min antes. Después del partido, vuelve para ver si el pronóstico sellado acertó."},
 pt:{add:"📅 Lembrar-me do jogo",g:"Google Agenda",hint:"Alarme 15 min antes. Depois do jogo, volte para ver se o palpite selado acertou."},
 tr:{add:"📅 Maçı hatırlat",g:"Google Takvim",hint:"Başlamadan 15 dk önce alarm. Maçtan sonra mühürlü tahminin tutup tutmadığına bak."},
 id:{add:"📅 Ingatkan saya saat kick-off",g:"Google Kalender",hint:"Alarm 15 menit sebelumnya. Setelah laga, kembali untuk melihat apakah prediksi tersegel benar."}
};
var box=document.getElementById("cal");if(!box)return;
var d=box.dataset;if(!(Date.parse(d.k)>Date.now()))return; // بدا ولا كمل: ما نذكّروش
var T=TX[d.l]||TX.en,url=d.u+(d.u.indexOf("?")<0?"?":"&")+"r=cal";
var o={id:d.m,start:d.k,mins:+d.d||120,title:d.t,line:d.v,url:url};
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=String(txt);return e}
var row=el("div","calb"),b=el("button",null,T.add),g=el("a",null,T.g);b.type="button";
b.addEventListener("click",function(){dl(o,d.m)});
g.href=gcal(o);g.target="_blank";g.rel="noopener nofollow";
row.appendChild(b);row.appendChild(g);box.appendChild(row);box.appendChild(el("p","note",T.hint));box.hidden=false;
})();
