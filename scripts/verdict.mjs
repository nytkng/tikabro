// الحكم (Verdict): مصدر واحد لكل واجهة تبيّن توقع. MASTER_PROMPT_V9_CLARITY §3.
// العتبات مقاسة على 90 يوم (كرة القدم): قوي صاب 68%، يميل 55%، متقارب 44% (و "الأقرب ولا تعادل" 70%).
// نفس العتبات في sql/046 (hadaf_tiers) وفي النسخة المختصرة داخل public/s/today.js (اختبار يتأكد).
export const STRONG_TOP=0.60,STRONG_GAP=0.20,LEAN_TOP=0.45,LEAN_GAP=0.08;
const pc=x=>Math.round((+x||0)*100);
const N=x=>"\u2066"+x+"\u2069"; // عزل اتجاه الرقم

export function tierOf(p,three){
  const v=[+p[0]||0,three?+p[1]||0:0,+p[2]||0],top=Math.max(...v),s=[...v].sort((a,b)=>b-a),gap=top-s[1];
  return top>=STRONG_TOP&&gap>=STRONG_GAP?"strong":top>=LEAN_TOP&&gap>=LEAN_GAP?"lean":"tossup";
}

// الكلمات: بلا "tip" بلا "bet" بلا "sure". السطر الأول = الحكم، السطر الثاني = الرقم والسجل.
export const VT={
 ar:{strong:t=>`✅ مرشح قوي: ${t}`,lean:t=>`↗️ يميل لـ ${t}`,tossup:"⚖️ متقارب، ما كاش مرشح واضح",dc:(t,p)=>`الأقرب: ${t} ولا تعادل ${N(p+"%")}`,ai:p=>`الـ AI ${N(p+"%")}`,
  rec:(h,n)=>`في هاد النوع صاب ${N(h+"%")} (${N(n)} ماتش)`,recDc:(h,n)=>`"فريق ولا تعادل" صاب ${N(h+"%")} (${N(n)} ماتش)`,pre:"⏳ أولي، يتبدل حتى الختم",was:{strong:"كان مرشح قوي",lean:"كان يميل",tossup:"كان متقارب، كيما قلنا"},
  home:"فوز",draw:"تعادل",away:"فوز",details:"التفاصيل"},
 en:{strong:t=>`✅ Strong favourite: ${t}`,lean:t=>`↗️ Leans to ${t}`,tossup:"⚖️ Too close to call",dc:(t,p)=>`Most likely: ${t} or draw ${N(p+"%")}`,ai:p=>`AI ${N(p+"%")}`,
  rec:(h,n)=>`right ${N(h+"%")} of the time on calls like this (${N(n)} matches)`,recDc:(h,n)=>`"team or draw" right ${N(h+"%")} (${N(n)} matches)`,pre:"⏳ Preliminary, changes until sealed",was:{strong:"was a strong call",lean:"was a lean",tossup:"was a toss-up, as flagged"},
  home:"win",draw:"Draw",away:"win",details:"Details"},
 fr:{strong:t=>`✅ Grand favori : ${t}`,lean:t=>`↗️ Penche pour ${t}`,tossup:"⚖️ Match serré, pas de favori clair",dc:(t,p)=>`Le plus probable : ${t} ou nul ${N(p+"%")}`,ai:p=>`IA ${N(p+"%")}`,
  rec:(h,n)=>`juste ${N(h+"%")} du temps sur ce type d'avis (${N(n)} matchs)`,recDc:(h,n)=>`« équipe ou nul » juste ${N(h+"%")} (${N(n)} matchs)`,pre:"⏳ Préliminaire, change jusqu'au scellé",was:{strong:"avis fort",lean:"avis léger",tossup:"match serré, comme annoncé"},
  home:"victoire",draw:"Nul",away:"victoire",details:"Détails"},
 es:{strong:t=>`✅ Gran favorito: ${t}`,lean:t=>`↗️ Se inclina por ${t}`,tossup:"⚖️ Muy parejo, sin favorito claro",dc:(t,p)=>`Lo más probable: ${t} o empate ${N(p+"%")}`,ai:p=>`IA ${N(p+"%")}`,
  rec:(h,n)=>`acierta el ${N(h+"%")} en casos así (${N(n)} partidos)`,recDc:(h,n)=>`«equipo o empate» acierta el ${N(h+"%")} (${N(n)} partidos)`,pre:"⏳ Preliminar, cambia hasta el sellado",was:{strong:"era favorito claro",lean:"era una inclinación",tossup:"era parejo, como avisamos"},
  home:"victoria",draw:"Empate",away:"victoria",details:"Detalles"},
 pt:{strong:t=>`✅ Grande favorito: ${t}`,lean:t=>`↗️ Tende para ${t}`,tossup:"⚖️ Jogo equilibrado, sem favorito claro",dc:(t,p)=>`Mais provável: ${t} ou empate ${N(p+"%")}`,ai:p=>`IA ${N(p+"%")}`,
  rec:(h,n)=>`acerta ${N(h+"%")} em casos assim (${N(n)} jogos)`,recDc:(h,n)=>`"time ou empate" acerta ${N(h+"%")} (${N(n)} jogos)`,pre:"⏳ Preliminar, muda até ser selado",was:{strong:"era favorito claro",lean:"era uma tendência",tossup:"era equilibrado, como avisado"},
  home:"vitória",draw:"Empate",away:"vitória",details:"Detalhes"},
 tr:{strong:t=>`✅ Güçlü favori: ${t}`,lean:t=>`↗️ ${t} tarafına eğilimli`,tossup:"⚖️ Çok yakın, net favori yok",dc:(t,p)=>`En olası: ${t} veya beraberlik ${N("%"+p)}`,ai:p=>`Yapay zeka ${N("%"+p)}`,
  rec:(h,n)=>`bu tür tahminlerde isabet ${N("%"+h)} (${N(n)} maç)`,recDc:(h,n)=>`"takım veya beraberlik" isabet ${N("%"+h)} (${N(n)} maç)`,pre:"⏳ Ön tahmin, mühürlenene kadar değişir",was:{strong:"güçlü tahmindi",lean:"eğilimdi",tossup:"söylediğimiz gibi çok yakındı"},
  home:"galibiyet",draw:"Beraberlik",away:"galibiyet",details:"Ayrıntılar"},
 id:{strong:t=>`✅ Favorit kuat: ${t}`,lean:t=>`↗️ Condong ke ${t}`,tossup:"⚖️ Sangat ketat, tanpa favorit jelas",dc:(t,p)=>`Paling mungkin: ${t} atau seri ${N(p+"%")}`,ai:p=>`AI ${N(p+"%")}`,
  rec:(h,n)=>`benar ${N(h+"%")} untuk prediksi seperti ini (${N(n)} laga)`,recDc:(h,n)=>`"tim atau seri" benar ${N(h+"%")} (${N(n)} laga)`,pre:"⏳ Awal, berubah sampai dikunci",was:{strong:"favorit kuat",lean:"condong",tossup:"memang ketat, seperti diperingatkan"},
  home:"menang",draw:"Seri",away:"menang",details:"Rincian"}
};

// tiers = نتيجة hadaf_tiers() (اختياري): {"three:strong":{n,hit,dc},...}
export function verdict(p,three,h,a,L="en",tiers=null){
  const T=VT[L]||VT.en,v=[+p[0]||0,three?+p[1]||0:0,+p[2]||0];
  const tier=tierOf(v,three),pick=v[0]>=v[2]?(three&&v[1]>Math.max(v[0],v[2])?1:0):(three&&v[1]>v[2]?1:2);
  const team=i=>i===0?h:i===2?a:T.draw;
  const fav=v[0]>=v[2]?0:2,dcP=three?pc(v[fav]+v[1]):null;
  let head,sub;
  if(tier==="tossup"||pick===1){head=T.tossup;sub=three?T.dc(team(fav),dcP):T.ai(pc(Math.max(v[0],v[2])))+" · "+team(fav)}
  else if(tier==="lean"){head=T.lean(team(pick));sub=three?T.dc(team(pick),dcP):T.ai(pc(v[pick]))}
  else{head=T.strong(team(pick));sub=T.ai(pc(v[pick]))}
  const st=tiers&&tiers[(three?"three":"two")+":"+tier];
  let rec=null;if(st&&st.n>=50)rec=(tier==="strong"||!three||st.dc==null)?T.rec(st.hit,st.n):T.recDc(st.dc,st.n);
  return {tier,pick,fav,dcP,head,sub,rec,tone:tier==="strong"?"lime":tier==="lean"?"amber":"grey"};
}
