// تصويت الزوار بضغطة وحدة في صفحات الماتشات الثابتة (بلا حساب). يقرا ويكتب عبر rpc/hadaf_vote و hadaf_votes (sql/045).
// منفصل على النموذج: ما يأثرش على التوقع. بلا تصويت بعد البداية (القاعدة في SQL زادة).
// كل شي بـ textContent (بلا HTML نصّي). معرّف الجهاز عشوائي في localStorage، ماشي بيانات شخصية.
(function(){
"use strict";
var PUBLIC_MIN=30;
var SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
var TX={
 en:{q:"Who wins? Vote in one tap",vis:"Visitors",votes:"votes",ok:"Saved. You can change it until kick-off.",closed:"Voting closed at kick-off.",cta:"Want points and a rank? Seal your pick →",err:"Couldn't save, try again."},
 fr:{q:"Qui gagne ? Vote en un clic",vis:"Visiteurs",votes:"votes",ok:"Enregistré. Tu peux changer jusqu'au coup d'envoi.",closed:"Vote fermé au coup d'envoi.",cta:"Des points et un classement ? Scelle ton prono →",err:"Échec, réessaie."},
 ar:{q:"شكون يربح؟ صوّت بضغطة وحدة",vis:"الزوار",votes:"صوت",ok:"تسجّل. تقدر تبدّلو حتى البداية.",closed:"التصويت تسكّر مع البداية.",cta:"تحب نقاط وترتيب؟ ختم توقعك ←",err:"ما تسجّلش، عاود."},
 es:{q:"¿Quién gana? Vota con un toque",vis:"Visitantes",votes:"votos",ok:"Guardado. Puedes cambiarlo hasta el inicio.",closed:"Votación cerrada al inicio.",cta:"¿Quieres puntos y ranking? Sella tu pronóstico →",err:"No se guardó, inténtalo de nuevo."},
 pt:{q:"Quem vence? Vote com um toque",vis:"Visitantes",votes:"votos",ok:"Salvo. Você pode mudar até o início.",closed:"Votação encerrada no início.",cta:"Quer pontos e ranking? Sele seu palpite →",err:"Não salvou, tente de novo."},
 tr:{q:"Kim kazanır? Tek dokunuşla oy ver",vis:"Ziyaretçiler",votes:"oy",ok:"Kaydedildi. Başlama saatine kadar değiştirebilirsin.",closed:"Oylama maç başında kapandı.",cta:"Puan ve sıralama ister misin? Tahminini mühürle →",err:"Kaydedilemedi, tekrar dene."},
 id:{q:"Siapa menang? Pilih dengan sekali ketuk",vis:"Pengunjung",votes:"suara",ok:"Tersimpan. Bisa diubah sampai kick-off.",closed:"Voting ditutup saat kick-off.",cta:"Mau poin dan peringkat? Kunci prediksimu →",err:"Gagal menyimpan, coba lagi."}
};
var box=document.getElementById("qv");if(!box)return;
var d=box.dataset,L=TX[d.l]?d.l:"en",T=TX[L],three=d.three==="1",open=Date.parse(d.k)>Date.now();
var sides=three?[["home",d.h],["draw",d.dr],["away",d.a]]:[["home",d.h],["away",d.a]];
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=String(txt);return e}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function voter(){var v=store("hadaf_voter");if(!v||!/^[0-9a-f]{32}$/.test(v)){var a=new Uint8Array(16);crypto.getRandomValues(a);v=Array.prototype.map.call(a,function(x){return ("0"+x.toString(16)).slice(-2)}).join("");store("hadaf_voter",v)}return v}
function rpc(fn,body){return fetch(SUPA+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
var mine=store("hadaf_qv_"+d.m);
var title=el("h2",null,open?T.q:T.vis),btns=el("div","qvb"),res=el("div","qvr"),note=el("p","note");
box.appendChild(title);if(open)box.appendChild(btns);box.appendChild(res);box.appendChild(note);
function show(c){res.replaceChildren();if(!c||!c.n){return}
 var n=+c.n||0,val={home:+c.h||0,draw:+c.d||0,away:+c.a||0};
 sides.forEach(function(s){var p=n?Math.round(val[s[0]]*100/n):0,row=el("div","qvrow");
  row.appendChild(el("span",null,s[1]));var bar=el("i");bar.style.width=p+"%";if(s[0]===mine)bar.className="me";
  var tr=el("span","qvt");tr.appendChild(bar);row.appendChild(tr);var b=el("b");b.appendChild(el("bdi",null,p+"%"));row.appendChild(b);res.appendChild(row)});
 // العدد يبان غير من PUBLIC_MIN (lib/social.ts)؛ النسب تبقى
 if(n>=PUBLIC_MIN){var cnt=el("p","note");cnt.appendChild(el("bdi",null,String(n)));cnt.appendChild(document.createTextNode(" "+T.votes));res.appendChild(cnt)}}
function paint(){btns.replaceChildren();sides.forEach(function(s){var b=el("button",s[0]===mine?"on":null,s[1]);b.type="button";
 b.addEventListener("click",function(){vote(s[0])});btns.appendChild(b)})}
function vote(p){if(!open)return;var prev=mine;mine=p;paint();note.textContent="…";
 rpc("hadaf_vote",{p_match:d.m,p_pick:p,p_voter:voter()}).then(function(c){if(c&&c.error){mine=prev;paint();note.textContent=c.error==="closed"?T.closed:T.err;return}
  store("hadaf_qv_"+d.m,p);note.textContent=T.ok;show(c);
  if(!document.getElementById("qvcta")){var a=el("a","cta",T.cta);a.id="qvcta";a.href=box.getAttribute("data-play")||"/";box.appendChild(a)}
 }).catch(function(){mine=prev;paint();note.textContent=T.err})}
if(open)paint();else note.textContent=T.closed;
if(mine||!open)rpc("hadaf_votes",{p_match:d.m}).then(show).catch(function(){});
})();
