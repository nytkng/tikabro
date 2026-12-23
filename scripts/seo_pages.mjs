// ماكينة الظهور 1: صفحة ثابتة لكل ماتش بـ 3 لغات، تتولّد قبل كل build (npm prebuild).
// المصدر: rpc/hadaf_seo بالمفتاح العمومي (بيانات مفتوحة). الملفات تروح لـ public/{en,fr,ar}/m/ وما تدخلش لـ git.
// ملفات ثابتة = Cloudflare يقدمها مجانا وبلا حد وبلا Worker، حتى لو Google يقرا آلاف الصفحات في النهار.
// إذا البيانات ما جاتش (Supabase طايح، الدالة مازال ما تطبقتش): نكتبو والو ونخرجو بـ 0، الـ build ما يطيحش.
// تجربة محلية: SEO_FIXTURE=/path/data.json node scripts/seo_pages.mjs
import {mkdirSync,writeFileSync,rmSync,readFileSync,existsSync} from "node:fs";
import {join} from "node:path";
import {verdict,VT} from "./verdict.mjs";

const SITE="https://tikabro.thenytkng.workers.dev";
const SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
export const LANGS=["en","fr","ar","es","pt","tr","id"];
const OUT="public",THREE={soccer:1,rugby:1,"rugby-league":1};
const TZ="Africa/Algiers";

// ── أدوات ───────────────────────────────────────────────────────────────
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
export function slugify(s){return String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
  .replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)}
const pc=x=>Math.round((+x||0)*100);
export function am(p,three){const h=+p[0]||0,d=three?+p[1]||0:-1,a=+p[2]||0;return h>=a&&h>=d?0:a>=d?2:1}
// صاب؟ نفس الحكم تاع صفحة الماتش: hit من القاعدة، ولا النتيجة الرسمية تساوي الاختيار الأعلى
export const isHit=m=>m.hit===true||(m.hit!==false&&!!m.o&&m.o===["home","draw","away"][am(m.pp||m.p||[],m.three)]);
// "صاب X من Y" لكل لغة (الأرقام معزولة الاتجاه)
const N2=x=>"\u2066"+x+"\u2069";
export const CARD={ar:(h,n)=>`الـ AI صاب ${N2(h)} من ${N2(n)} توقع مختوم`,en:(h,n)=>`AI right ${N2(h)} of ${N2(n)} sealed`,fr:(h,n)=>`IA juste ${N2(h)} sur ${N2(n)} scellés`,
  es:(h,n)=>`IA acertó ${N2(h)} de ${N2(n)} sellados`,pt:(h,n)=>`IA acertou ${N2(h)} de ${N2(n)} selados`,tr:(h,n)=>`YZ ${N2(n)} mühürlü tahminin ${N2(h)} tanesini bildi`,id:(h,n)=>`AI benar ${N2(h)} dari ${N2(n)} terkunci`};
function rec(s){if(!s||!/^\d+(-\d+){1,2}$/.test(s))return null;const a=s.split("-").map(Number);return a.length===3?{w:a[0],d:a[1],l:a[2]}:{w:a[0],d:0,l:a[1]}}
const str=r=>(r.w+0.4*r.d+2)/(r.w+r.d+r.l+4);
// نفس التوقع الأولي تاع "/" و lib/model.ts (قبل الختم، يتبدل)
export function prelim(m){const h=rec(m.hr),a=rec(m.ar);if(!h||!a)return null;
  if(THREE[m.s]){const df=str(h)+0.05-str(a),dr=Math.max(0.16,0.30-Math.abs(df)*0.35),rest=1-dr,hh=Math.min(Math.max(rest*(0.5+df*0.6),0.12),rest-0.12);return [hh,dr,rest-hh]}
  const z=2.6*(str(h)-str(a))+0.28,p=Math.min(0.92,Math.max(0.08,1/(1+Math.exp(-z))));return [p,0,1-p]}
const dayDZ=iso=>new Date(iso).toLocaleDateString("en-CA",{timeZone:TZ});
const okImg=u=>typeof u==="string"&&/^https:\/\/(a\.espncdn\.com|r2\.thesportsdb\.com|www\.thesportsdb\.com)\//.test(u);

// ── النصوص ──────────────────────────────────────────────────────────────
const LOC={en:"en-GB",fr:"fr-FR",ar:"ar-DZ-u-nu-latn",es:"es-ES",pt:"pt-BR",tr:"tr-TR",id:"id-ID"};
// حد ملفات Workers المجاني 20,000 (مع الملفات الأخرى): نخليو هامش ونقصّو الماتشات (الكبار أولا، كيما يرتبهم hadaf_seo)
const MAX_FILES=17000;
// صفحات "حصيلة الأسبوع" (فكرة 012): بلاصة محجوزة من الميزانية، أقصى عدد (دوري × أسبوع) لكل لغة
export const WEEK_MAX=80,WEEK_MIN=4;
// فيدات Atom (فكرة 013): all.xml + ملف لكل دوري فيه ≥ 4 توقعات مختومة، بالإنجليزية والعربية. بلاصة محجوزة من الميزانية
export const FEED_LANGS=["en","ar"],FEED_LEAGUES=60,FEED_MIN=4,FEED_ENTRIES=100;
const FEED_FILES=FEED_LANGS.length*(FEED_LEAGUES+1);
const BIG=new Set(["uefa.champions","uefa.europa","uefa.europa.conf","eng.1","esp.1","ita.1","ger.1","fra.1","alg.1","caf.champions","caf.confed","caf.nations","fifa.world","nba","nfl","ufc"]);
// ── بوابة الجودة (V18، 2026-12-23) ─────────────────────────────────────────
// Google يعاقب المواقع اللي تولّد آلاف الصفحات بنفس القالب باش تبان في البحث (scaled content abuse). كنا نبعثولو كلش (≈ 11,000 رابط).
// القاعدة دركا: الصفحة تتبنى ديما للزائر (روابط الموقع ما تتكسرش)، بصح ما تدخلش للبحث غير كي عندها حاجة ما كانش عند غيرنا:
//  ماتش  = دوري كبير والتوقع مختوم، ولا يبدا في 72 ساعة الجاية
//  أسبوع = 10 توقعات محسومة ولا أكثر (حصيلة حقيقية)   ·   فريق = 20 توقع محسوم ولا أكثر
// الباقي: noindex,follow وبرّا الـ sitemap (وبرّا IndexNow لأنه يقرا منها). باش نرجعو كيما قبل: SEO_GATE=off (متغير في الـ build)
export const GATE={hours:72,week:10,team:20};
const IDX_LG=new Set([...BIG,"ksa.1","nhl"]);
export const idxMatch=(m,now)=>(IDX_LG.has(m.sl)&&(m.sealed||(Date.parse(m.k)>now&&Date.parse(m.k)-now<=GATE.hours*36e5)));
export const idxWeek=x=>x.s>=GATE.week;
export const idxTeam=x=>x.n>=GATE.team;
// الأسبوع ISO من نهار الجزائر "YYYY-MM-DD": {y,w,mon,sun}
export function isoWeek(d){const t=new Date(d+"T00:00:00Z"),dw=(t.getUTCDay()+6)%7,mon=new Date(t.getTime()-dw*864e5),th=new Date(mon.getTime()+3*864e5);
  const y=th.getUTCFullYear(),w=1+Math.floor((th-Date.UTC(y,0,1))/864e5/7);
  return {y,w,mon:mon.toISOString().slice(0,10),sun:new Date(mon.getTime()+6*864e5).toISOString().slice(0,10)}}
// نصوص صفحات الأسبوع (7 لغات)
const W={
 en:{title:(l,w,y)=>`${l} AI predictions vs results · week ${w}, ${y} · HADAF`,h1:(l,w)=>`${l}, week ${w}: what the AI sealed and what happened`,
  desc:(l,r,n,h,s)=>`${l}, ${r}: ${n} AI predictions sealed before kick-off${s?`, ${h} of ${s} finished matches right`:""}. Every lock time is public. Prediction only, no betting.`,
  score:(h,s)=>`${h} of ${s} sealed picks right`,pend:n=>`${n} still to play`,none:"No match of this week has finished yet.",
  lock:"Every pick below was sealed before kick-off and can't be edited. ✓ / ✗ come from the official result.",
  thisWeek:l=>`This week in ${l}: sealed picks vs results`,recaps:"Weekly recaps by league",wk:"Week"},
 fr:{title:(l,w,y)=>`Pronostics IA ${l} et résultats · semaine ${w}, ${y} · HADAF`,h1:(l,w)=>`${l}, semaine ${w} : ce que l'IA a scellé et ce qui s'est passé`,
  desc:(l,r,n,h,s)=>`${l}, ${r} : ${n} pronostics de l'IA scellés avant le coup d'envoi${s?`, ${h} justes sur ${s} matchs terminés`:""}. Chaque heure de scellé est publique. Pronostic seulement, sans pari.`,
  score:(h,s)=>`${h} pronostics scellés justes sur ${s}`,pend:n=>`${n} encore à jouer`,none:"Aucun match de cette semaine n'est encore terminé.",
  lock:"Chaque pronostic ci-dessous a été scellé avant le coup d'envoi et ne peut pas être modifié. ✓ / ✗ viennent du résultat officiel.",
  thisWeek:l=>`Cette semaine en ${l} : pronostics scellés et résultats`,recaps:"Bilans de la semaine par ligue",wk:"Semaine"},
 ar:{title:(l,w,y)=>`توقعات ونتائج ${l} بالذكاء الاصطناعي · الأسبوع ${w}، ${y} · هدف`,h1:(l,w)=>`${l}، الأسبوع ${w}: واش ختم الـ AI وواش صرا`,
  desc:(l,r,n,h,s)=>`${l}، ${r}: ${n} توقعات تختمو قبل البداية${s?`، صاب ${h} من ${s} ماتش كمل`:""}. كل وقت ختم عمومي. للتوقع فقط، بلا مراهنة.`,
  score:(h,s)=>`صاب ${h} من ${s} توقع مختوم`,pend:n=>`${n} مازال ما تلعبوش`,none:"حتى ماتش من هاد الأسبوع مازال ما كمل.",
  lock:"كل توقع هنا تختم قبل البداية وما يقدرش يتبدل. ✓ / ✗ من النتيجة الرسمية.",
  thisWeek:l=>`هاد الأسبوع في ${l}: التوقعات المختومة والنتائج`,recaps:"حصيلة الأسبوع لكل دوري",wk:"الأسبوع"},
 es:{title:(l,w,y)=>`Pronósticos IA de ${l} y resultados · semana ${w}, ${y} · HADAF`,h1:(l,w)=>`${l}, semana ${w}: lo que la IA selló y lo que pasó`,
  desc:(l,r,n,h,s)=>`${l}, ${r}: ${n} pronósticos de la IA sellados antes del partido${s?`, ${h} aciertos de ${s} partidos terminados`:""}. Cada hora de sellado es pública. Solo pronósticos, sin apuestas.`,
  score:(h,s)=>`${h} de ${s} pronósticos sellados acertados`,pend:n=>`${n} por jugar`,none:"Ningún partido de esta semana ha terminado todavía.",
  lock:"Cada pronóstico se selló antes del partido y no se puede editar. ✓ / ✗ vienen del resultado oficial.",
  thisWeek:l=>`Esta semana en ${l}: pronósticos sellados y resultados`,recaps:"Balances semanales por liga",wk:"Semana"},
 pt:{title:(l,w,y)=>`Palpites da IA ${l} e resultados · semana ${w}, ${y} · HADAF`,h1:(l,w)=>`${l}, semana ${w}: o que a IA selou e o que aconteceu`,
  desc:(l,r,n,h,s)=>`${l}, ${r}: ${n} palpites da IA selados antes do jogo${s?`, ${h} acertos em ${s} jogos encerrados`:""}. Cada horário de selo é público. Só palpites, sem apostas.`,
  score:(h,s)=>`${h} de ${s} palpites selados certos`,pend:n=>`${n} ainda por jogar`,none:"Nenhum jogo desta semana terminou ainda.",
  lock:"Cada palpite foi selado antes do jogo e não pode ser editado. ✓ / ✗ vêm do resultado oficial.",
  thisWeek:l=>`Esta semana em ${l}: palpites selados e resultados`,recaps:"Balanços semanais por liga",wk:"Semana"},
 tr:{title:(l,w,y)=>`${l} yapay zeka tahminleri ve sonuçları · ${y} ${w}. hafta · HADAF`,h1:(l,w)=>`${l}, ${w}. hafta: yapay zekanın mühürledikleri ve sonuçlar`,
  desc:(l,r,n,h,s)=>`${l}, ${r}: maçtan önce mühürlenen ${n} yapay zeka tahmini${s?`, biten ${s} maçta ${h} doğru`:""}. Her mühür saati herkese açık. Sadece tahmin, bahis yok.`,
  score:(h,s)=>`${s} mühürlü tahminden ${h} doğru`,pend:n=>`${n} maç oynanacak`,none:"Bu haftanın hiçbir maçı henüz bitmedi.",
  lock:"Aşağıdaki her tahmin maçtan önce mühürlendi ve değiştirilemez. ✓ / ✗ resmi sonuçtan gelir.",
  thisWeek:l=>`Bu hafta ${l}: mühürlü tahminler ve sonuçlar`,recaps:"Lig lig haftalık karneler",wk:"Hafta"},
 id:{title:(l,w,y)=>`Prediksi AI ${l} dan hasil · minggu ${w}, ${y} · HADAF`,h1:(l,w)=>`${l}, minggu ${w}: yang dikunci AI dan hasilnya`,
  desc:(l,r,n,h,s)=>`${l}, ${r}: ${n} prediksi AI dikunci sebelum kick-off${s?`, ${h} benar dari ${s} pertandingan selesai`:""}. Setiap waktu kunci terbuka untuk publik. Hanya prediksi, tanpa taruhan.`,
  score:(h,s)=>`${h} dari ${s} prediksi yang dikunci benar`,pend:n=>`${n} belum dimainkan`,none:"Belum ada pertandingan minggu ini yang selesai.",
  lock:"Setiap prediksi di bawah dikunci sebelum kick-off dan tidak bisa diubah. ✓ / ✗ dari hasil resmi.",
  thisWeek:l=>`Minggu ini di ${l}: prediksi terkunci dan hasil`,recaps:"Rekap mingguan per liga",wk:"Minggu"}
};
const T={
 en:{dir:"ltr",title:(h,a,l,d)=>`${h} vs ${a} prediction · ${d} · ${l}`,h1:(h,a)=>`${h} vs ${a}: AI prediction`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} vs ${a} (${l}, ${d}): HADAF's AI sealed ${pk} at ${p}% before kick-off. It can't be changed and the result is checked publicly. Prediction only, no betting.`:`${h} vs ${a} (${l}, ${d}): preliminary AI estimate ${pk} ${p}%. The final prediction is sealed before kick-off and checked against the result. Prediction only, no betting.`,
  slug:(h,a,d)=>`${h}-vs-${a}-prediction-${d}`,draw:"Draw",ko:"Kick-off",tz:"Algeria time",sealed:"Sealed before kick-off",sealedAt:"sealed at",
  prelim:"Preliminary estimate (from current form). The final AI prediction is sealed before kick-off and can never be changed after that.",
  pick:"AI pick",win:"win",o25:"Over 2.5 goals",btts:"Both teams to score",form:"Form (W-D-L)",crowd:"Crowd",votes:"votes",
  result:"Final score",hit:"✓ The AI was right",miss:"✗ The AI was wrong",live:"Live now",brier:"Brier score (lower is better)",
  league:l=>`How the AI did in ${l} (last 10 days)`,rec:(w,n)=>`${w} correct out of ${n} sealed predictions`,noRec:"Not enough settled matches yet.",
  more:"More predictions on",cta:"Seal your own pick and challenge the AI →",verify:"Verify every seal",all:"All match predictions",
  faq1:(h,a)=>`Who will win ${h} vs ${a}?`,faq1a:(pk,p,s)=>`HADAF's AI ${s?"sealed":"currently estimates"} ${pk} at ${p}%. ${s?"This prediction was sealed before kick-off and cannot be edited.":"The final prediction is sealed shortly before kick-off."}`,
  faq2:"Is this a betting tip?",faq2a:"No. HADAF is a free prediction game with a public, verifiable record. No betting, no odds links, no stakes.",
  legal:"Prediction only, no betting. Not financial advice.",idx:"AI match predictions, sealed before kick-off",idxT:"AI match predictions today and this week · HADAF",
  idxD:"Free AI predictions for football and more, sealed before kick-off and checked against the result. No betting.",lang:"English"},
 fr:{dir:"ltr",title:(h,a,l,d)=>`Pronostic ${h} – ${a} · ${d} · ${l}`,h1:(h,a)=>`Pronostic ${h} – ${a} par l'IA`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} – ${a} (${l}, ${d}) : l'IA de HADAF a scellé ${pk} à ${p}% avant le coup d'envoi. Impossible à modifier, résultat vérifiable. Pronostic seulement, sans pari.`:`${h} – ${a} (${l}, ${d}) : estimation préliminaire de l'IA ${pk} ${p}%. Le pronostic final est scellé avant le match puis comparé au résultat. Sans pari.`,
  slug:(h,a,d)=>`pronostic-${h}-${a}-${d}`,draw:"Nul",ko:"Coup d'envoi",tz:"heure d'Algérie",sealed:"Scellé avant le match",sealedAt:"scellé à",
  prelim:"Estimation préliminaire (forme actuelle). Le pronostic final de l'IA est scellé avant le coup d'envoi et ne change plus ensuite.",
  pick:"Choix de l'IA",win:"victoire",o25:"Plus de 2,5 buts",btts:"Les deux équipes marquent",form:"Forme (V-N-D)",crowd:"Public",votes:"votes",
  result:"Score final",hit:"✓ L'IA avait raison",miss:"✗ L'IA s'est trompée",live:"En direct",brier:"Score de Brier (plus bas = mieux)",
  league:l=>`Bilan de l'IA en ${l} (10 derniers jours)`,rec:(w,n)=>`${w} justes sur ${n} pronostics scellés`,noRec:"Pas encore assez de matchs terminés.",
  more:"Autres pronostics",cta:"Scelle ton pronostic et défie l'IA →",verify:"Vérifier chaque scellé",all:"Tous les pronostics",
  faq1:(h,a)=>`Qui va gagner ${h} – ${a} ?`,faq1a:(pk,p,s)=>`L'IA de HADAF ${s?"a scellé":"estime pour l'instant"} ${pk} à ${p}%. ${s?"Ce pronostic a été scellé avant le coup d'envoi et ne peut pas être modifié.":"Le pronostic final est scellé peu avant le coup d'envoi."}`,
  faq2:"Est-ce un conseil de pari ?",faq2a:"Non. HADAF est un jeu de pronostics gratuit avec un historique public et vérifiable. Pas de pari, pas de cotes, pas de mise.",
  legal:"Pronostic seulement, sans pari. Pas un conseil financier.",idx:"Pronostics IA scellés avant le coup d'envoi",idxT:"Pronostics IA du jour et de la semaine · HADAF",
  idxD:"Pronostics IA gratuits, scellés avant le match et comparés au résultat. Sans pari.",lang:"Français"},
 ar:{dir:"rtl",title:(h,a,l,d)=>`توقع مباراة ${h} ضد ${a} · ${d} · ${l}`,h1:(h,a)=>`توقع الذكاء الاصطناعي: ${h} ضد ${a}`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} ضد ${a} (${l}، ${d}): ذكاء هدف الاصطناعي ختم ${pk} بـ ${p}% قبل البداية. ما يتبدلش، والنتيجة تتراجع علنا. للتوقع فقط، بلا مراهنة.`:`${h} ضد ${a} (${l}، ${d}): تقدير أولي ${pk} ${p}%. التوقع النهائي يتختم قبل البداية ويتقارن بالنتيجة. للتوقع فقط، بلا مراهنة.`,
  slug:(h,a,d)=>`tawaqqu-${h}-vs-${a}-${d}`,draw:"تعادل",ko:"البداية",tz:"بتوقيت الجزائر",sealed:"مختوم قبل البداية",sealedAt:"تختم على",
  prelim:"تقدير أولي (من الفورمة الحالية). التوقع النهائي يتختم قبل البداية ومن بعد ما يتبدل أبدا.",
  pick:"اختيار الـ AI",win:"فوز",o25:"أكثر من 2.5 أهداف",btts:"الفريقين يسجلو",form:"الفورمة (ف-ت-خ)",crowd:"الجمهور",votes:"صوت",
  result:"النتيجة النهائية",hit:"✓ الـ AI صاب",miss:"✗ الـ AI غلط",live:"مباشر دركا",brier:"مؤشر Brier (الأقل أحسن)",
  league:l=>`حصيلة الـ AI في ${l} (آخر 10 أيام)`,rec:(w,n)=>`صاب ${w} من ${n} توقع مختوم`,noRec:"مازال ماكانش ماتشات كافية كملت.",
  more:"توقعات أخرى",cta:"ختم توقعك وتحدّى الـ AI ←",verify:"تحقّق من كل ختم",all:"كل توقعات الماتشات",
  faq1:(h,a)=>`شكون يربح ${h} ضد ${a}؟`,faq1a:(pk,p,s)=>`ذكاء هدف الاصطناعي ${s?"ختم":"يقدّر دركا"} ${pk} بـ ${p}%. ${s?"هاد التوقع تختم قبل البداية وما يقدرش يتبدل.":"التوقع النهائي يتختم شوية قبل البداية."}`,
  faq2:"واش هادي نصيحة مراهنة؟",faq2a:"لا. هدف لعبة توقعات مجانية بسجل عمومي تقدر تتحقق منو. بلا مراهنة، بلا أسعار، بلا دراهم.",
  legal:"للتوقع فقط، بلا مراهنة. ماشي نصيحة مالية.",idx:"توقعات الذكاء الاصطناعي المختومة قبل البداية",idxT:"توقعات مباريات اليوم بالذكاء الاصطناعي، مختومة قبل البداية · هدف",
  idxD:"توقعات مباريات اليوم مجاناً بالذكاء الاصطناعي، مختومة قبل البداية، ونتيجة كل توقع تبان بعد الماتش: صاب ولا غلط. بلا مراهنة.",lang:"العربية"},
 es:{dir:"ltr",title:(h,a,l,d)=>`Pronóstico ${h} vs ${a} · ${d} · ${l}`,h1:(h,a)=>`${h} vs ${a}: pronóstico de la IA`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} vs ${a} (${l}, ${d}): la IA de HADAF selló ${pk} con ${p}% antes del partido. No se puede cambiar y el resultado se verifica en público. Solo pronósticos, sin apuestas.`:`${h} vs ${a} (${l}, ${d}): estimación preliminar de la IA, ${pk} ${p}%. El pronóstico final se sella antes del partido y se compara con el resultado. Sin apuestas.`,
  slug:(h,a,d)=>`pronostico-${h}-vs-${a}-${d}`,draw:"Empate",ko:"Inicio",tz:"hora de Argelia",sealed:"Sellado antes del partido",sealedAt:"sellado a las",
  prelim:"Estimación preliminar (según la forma actual). El pronóstico final de la IA se sella antes del partido y después no puede cambiar.",
  pick:"Elección de la IA",win:"victoria",o25:"Más de 2,5 goles",btts:"Ambos equipos marcan",form:"Forma (G-E-P)",crowd:"Público",votes:"votos",
  result:"Resultado final",hit:"✓ La IA acertó",miss:"✗ La IA falló",live:"En directo",brier:"Puntuación Brier (menos es mejor)",
  league:l=>`Balance de la IA en ${l} (últimos 10 días)`,rec:(w,n)=>`${w} aciertos de ${n} pronósticos sellados`,noRec:"Todavía no hay suficientes partidos terminados.",
  more:"Más pronósticos de",cta:"Sella tu pronóstico y reta a la IA →",verify:"Verifica cada sello",all:"Todos los pronósticos",
  faq1:(h,a)=>`¿Quién ganará ${h} vs ${a}?`,faq1a:(pk,p,s)=>s?`La IA de HADAF selló ${pk} con ${p}%. Este pronóstico se selló antes del partido y no se puede editar.`:`La IA de HADAF estima por ahora ${pk} con ${p}%. El pronóstico final se sella poco antes del partido.`,
  faq2:"¿Es un consejo de apuestas?",faq2a:"No. HADAF es un juego de pronósticos gratuito con un historial público y verificable. Sin apuestas, sin cuotas, sin dinero.",
  legal:"Solo pronósticos, sin apuestas. No es asesoramiento financiero.",idx:"Pronósticos de la IA sellados antes del partido",idxT:"Pronósticos de la IA para hoy y esta semana · HADAF",
  idxD:"Pronósticos gratuitos de la IA para fútbol y más, sellados antes del partido y comparados con el resultado. Sin apuestas.",lang:"Español"},
 pt:{dir:"ltr",title:(h,a,l,d)=>`Palpite ${h} x ${a} · ${d} · ${l}`,h1:(h,a)=>`${h} x ${a}: palpite da IA`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} x ${a} (${l}, ${d}): a IA do HADAF selou ${pk} com ${p}% antes do jogo. Não pode ser alterado e o resultado é conferido publicamente. Só palpites, sem apostas.`:`${h} x ${a} (${l}, ${d}): estimativa preliminar da IA, ${pk} ${p}%. O palpite final é selado antes do jogo e comparado com o resultado. Sem apostas.`,
  slug:(h,a,d)=>`palpite-${h}-x-${a}-${d}`,draw:"Empate",ko:"Início",tz:"horário da Argélia",sealed:"Selado antes do jogo",sealedAt:"selado às",
  prelim:"Estimativa preliminar (pela fase atual). O palpite final da IA é selado antes do jogo e depois não muda mais.",
  pick:"Escolha da IA",win:"vitória",o25:"Mais de 2,5 gols",btts:"Ambas marcam",form:"Forma (V-E-D)",crowd:"Torcida",votes:"votos",
  result:"Placar final",hit:"✓ A IA acertou",miss:"✗ A IA errou",live:"Ao vivo",brier:"Pontuação Brier (menor é melhor)",
  league:l=>`Desempenho da IA em ${l} (últimos 10 dias)`,rec:(w,n)=>`${w} acertos em ${n} palpites selados`,noRec:"Ainda não há jogos encerrados suficientes.",
  more:"Mais palpites de",cta:"Sele seu palpite e desafie a IA →",verify:"Confira cada selo",all:"Todos os palpites",
  faq1:(h,a)=>`Quem vai ganhar ${h} x ${a}?`,faq1a:(pk,p,s)=>s?`A IA do HADAF selou ${pk} com ${p}%. Este palpite foi selado antes do jogo e não pode ser editado.`:`A IA do HADAF estima por enquanto ${pk} com ${p}%. O palpite final é selado pouco antes do jogo.`,
  faq2:"Isto é dica de aposta?",faq2a:"Não. O HADAF é um jogo de palpites gratuito, com histórico público e verificável. Sem apostas, sem odds, sem dinheiro.",
  legal:"Só palpites, sem apostas. Não é aconselhamento financeiro.",idx:"Palpites da IA selados antes do jogo",idxT:"Palpites da IA para hoje e esta semana · HADAF",
  idxD:"Palpites gratuitos da IA para futebol e mais, selados antes do jogo e comparados com o resultado. Sem apostas.",lang:"Português"},
 tr:{dir:"ltr",title:(h,a,l,d)=>`${h} - ${a} maç tahmini · ${d} · ${l}`,h1:(h,a)=>`${h} - ${a}: yapay zeka tahmini`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} - ${a} (${l}, ${d}): HADAF yapay zekası maçtan önce ${pk} için %${p} tahminini mühürledi. Değiştirilemez, sonuç herkese açık kontrol edilir. Sadece tahmin, bahis yok.`:`${h} - ${a} (${l}, ${d}): yapay zekanın ön tahmini ${pk} %${p}. Nihai tahmin maçtan önce mühürlenir ve sonuçla karşılaştırılır. Bahis yok.`,
  slug:(h,a,d)=>`${h}-${a}-tahmin-${d}`,draw:"Beraberlik",ko:"Başlama",tz:"Cezayir saati",sealed:"Maçtan önce mühürlendi",sealedAt:"mühür saati",
  prelim:"Ön tahmin (güncel forma göre). Yapay zekanın nihai tahmini maçtan önce mühürlenir ve sonra değişmez.",
  pick:"Yapay zekanın seçimi",win:"galibiyet",o25:"2,5 üst",btts:"Karşılıklı gol",form:"Form (G-B-M)",crowd:"Taraftar",votes:"oy",
  result:"Maç sonucu",hit:"✓ Yapay zeka bildi",miss:"✗ Yapay zeka yanıldı",live:"Canlı",brier:"Brier skoru (düşük olan iyi)",
  league:l=>`${l} için yapay zeka karnesi (son 10 gün)`,rec:(w,n)=>`${n} mühürlü tahminden ${w} doğru`,noRec:"Henüz yeterli sayıda biten maç yok.",
  more:"Diğer tahminler:",cta:"Tahminini mühürle, yapay zekaya meydan oku →",verify:"Her mührü doğrula",all:"Tüm maç tahminleri",
  faq1:(h,a)=>`${h} - ${a} maçını kim kazanır?`,faq1a:(pk,p,s)=>s?`HADAF yapay zekası ${pk} için %${p} tahminini mühürledi. Bu tahmin maçtan önce mühürlendi ve düzenlenemez.`:`HADAF yapay zekası şimdilik ${pk} için %${p} öngörüyor. Nihai tahmin maçtan kısa süre önce mühürlenir.`,
  faq2:"Bu bir bahis tavsiyesi mi?",faq2a:"Hayır. HADAF, herkese açık ve doğrulanabilir geçmişi olan ücretsiz bir tahmin oyunudur. Bahis yok, oran yok, para yok.",
  legal:"Sadece tahmin, bahis yok. Yatırım tavsiyesi değildir.",idx:"Maçtan önce mühürlenen yapay zeka tahminleri",idxT:"Bugün ve bu haftanın yapay zeka maç tahminleri · HADAF",
  idxD:"Futbol ve diğer sporlar için ücretsiz yapay zeka tahminleri; maçtan önce mühürlenir, sonuçla karşılaştırılır. Bahis yok.",lang:"Türkçe"},
 id:{dir:"ltr",title:(h,a,l,d)=>`Prediksi ${h} vs ${a} · ${d} · ${l}`,h1:(h,a)=>`${h} vs ${a}: prediksi AI`,
  desc:(h,a,l,d,pk,p,s)=>s?`${h} vs ${a} (${l}, ${d}): AI HADAF mengunci ${pk} ${p}% sebelum kick-off. Tidak bisa diubah dan hasilnya diperiksa secara terbuka. Hanya prediksi, tanpa taruhan.`:`${h} vs ${a} (${l}, ${d}): perkiraan awal AI ${pk} ${p}%. Prediksi akhir dikunci sebelum kick-off lalu dibandingkan dengan hasilnya. Tanpa taruhan.`,
  slug:(h,a,d)=>`prediksi-${h}-vs-${a}-${d}`,draw:"Seri",ko:"Kick-off",tz:"waktu Aljazair",sealed:"Dikunci sebelum kick-off",sealedAt:"dikunci pukul",
  prelim:"Perkiraan awal (berdasarkan performa terkini). Prediksi akhir AI dikunci sebelum kick-off dan tidak bisa diubah setelahnya.",
  pick:"Pilihan AI",win:"menang",o25:"Lebih dari 2,5 gol",btts:"Kedua tim mencetak gol",form:"Performa (M-S-K)",crowd:"Penonton",votes:"suara",
  result:"Skor akhir",hit:"✓ AI benar",miss:"✗ AI salah",live:"Langsung",brier:"Skor Brier (lebih rendah lebih baik)",
  league:l=>`Rekor AI di ${l} (10 hari terakhir)`,rec:(w,n)=>`${w} benar dari ${n} prediksi yang dikunci`,noRec:"Belum cukup pertandingan yang selesai.",
  more:"Prediksi lain",cta:"Kunci prediksimu dan tantang AI →",verify:"Periksa setiap kunci",all:"Semua prediksi pertandingan",
  faq1:(h,a)=>`Siapa yang akan menang, ${h} atau ${a}?`,faq1a:(pk,p,s)=>s?`AI HADAF mengunci ${pk} dengan ${p}%. Prediksi ini dikunci sebelum kick-off dan tidak bisa diedit.`:`AI HADAF saat ini memperkirakan ${pk} dengan ${p}%. Prediksi akhir dikunci sesaat sebelum kick-off.`,
  faq2:"Apakah ini tips taruhan?",faq2a:"Bukan. HADAF adalah permainan prediksi gratis dengan rekam jejak publik yang bisa diperiksa. Tanpa taruhan, tanpa odds, tanpa uang.",
  legal:"Hanya prediksi, tanpa taruhan. Bukan nasihat keuangan.",idx:"Prediksi AI yang dikunci sebelum kick-off",idxT:"Prediksi pertandingan AI hari ini dan minggu ini · HADAF",
  idxD:"Prediksi AI gratis untuk sepak bola dan lainnya, dikunci sebelum kick-off dan dibandingkan dengan hasilnya. Tanpa taruhan.",lang:"Indonesia"}
};

const CSS=`:root{--bg:#0B0C09;--s1:#151618;--s2:#1C1D20;--ink:#F5F6F2;--mute:#A3A6A0;--lime:#C6F432;--gold:#FFB020;--live:#FF4D4D;--edge:rgba(255,255,255,.1)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "IBM Plex Sans Arabic","Cairo",system-ui,-apple-system,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
a{color:var(--lime)}.w{max-width:760px;margin:0 auto;padding:16px 16px 48px}
.top{display:flex;align-items:center;gap:10px;padding:8px 0 14px}.top a.b{color:var(--ink);text-decoration:none;font:800 22px/1 "Cairo",sans-serif}
.top{flex-wrap:wrap}.top .sp{flex:1}.top nav{flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px 12px}.top nav a{font-size:13px;color:var(--mute)}
.crumb{font-size:13px;color:var(--mute)}h1{font:800 26px/1.25 "Cairo",sans-serif;margin:6px 0 12px}
.c{border-radius:22px;padding:16px;margin:0 0 14px;background:linear-gradient(180deg,var(--s2),var(--s1));border:1px solid var(--edge)}
.vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;text-align:center}
.vs img{width:64px;height:64px;object-fit:contain;display:block;margin:0 auto 6px}.vs b{font-size:17px}
.mid b{display:block;font:800 30px/1 "Barlow Condensed","Cairo",sans-serif}.mid small{color:var(--mute);font-size:12px}
.badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(255,176,32,.14);color:var(--gold)}
.badge.pre{background:rgba(255,255,255,.07);color:var(--mute)}.badge.live{background:rgba(255,77,77,.16);color:#FFB3B3}
.bar{display:flex;height:12px;border-radius:999px;overflow:hidden;gap:2px;margin:12px 0 6px}.bar i{display:block}
.y{background:var(--lime)}.n{background:#5E625A}.lab{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:var(--mute)}.vd{margin:12px 0 2px}.vd b{display:block;font:800 21px/1.3 "Cairo",sans-serif}.vd.lime b{color:var(--lime)}.vd.amber b{color:var(--gold)}.vd p{margin:3px 0 0;font-size:14px;color:#C9CCC4}.vd p.note{font-size:12px;color:var(--mute)}
.pk{font-size:20px;margin:8px 0 0}.pk b{color:var(--lime)}.note{font-size:13px;color:var(--mute)}
table{width:100%;border-collapse:collapse;font-size:14px}td{padding:6px 0;border-bottom:1px solid var(--edge)}td:last-child{text-align:end}
.ok{color:#7BE495}.no{color:#FF8A8A}.cta{display:block;text-align:center;padding:14px;border-radius:16px;background:var(--lime);color:#0B0C09;font-weight:800;text-decoration:none;margin:16px 0}
ul.l{list-style:none;padding:0;margin:0}ul.l li{padding:8px 0;border-bottom:1px solid var(--edge)}ul.l a{color:var(--ink);text-decoration:none}ul.l small{color:var(--mute)}
h2{font:800 18px/1.3 "Cairo",sans-serif;margin:18px 0 8px}.qvb{display:flex;gap:8px;flex-wrap:wrap}.qvb button{flex:1 1 30%;min-height:44px;border-radius:12px;border:1px solid var(--edge);background:var(--s1);color:var(--ink);font:600 14px inherit;cursor:pointer;padding:6px}.qvb button.on{background:var(--lime);color:#0B0C09;border-color:var(--lime)}.qvrow{display:grid;grid-template-columns:minmax(0,1.2fr) 2fr auto;gap:8px;align-items:center;font-size:13px;margin-top:8px}.qvrow span:first-child{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.qvt{height:8px;border-radius:9px;background:rgba(255,255,255,.07);overflow:hidden;display:block}.qvt i{display:block;height:100%;background:#7A7E76}.qvt i.me{background:var(--lime)}#qv h2{margin-top:0}.calb{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.calb button{flex:1 1 60%;min-height:44px;border-radius:12px;border:1px solid var(--gold);background:rgba(255,176,32,.1);color:var(--ink);font-weight:700;font-size:15px;font-family:inherit;cursor:pointer;padding:8px 12px}.calb a{flex:1 1 30%;text-align:center;color:var(--mute);font-size:13px;padding:10px 6px}#cal .note{margin:8px 0 0}footer{font-size:12px;color:var(--mute);margin-top:24px}`;

// مدة الحدث في التقويم (idea 011): تقريبية حسب الرياضة، باش التذكير يغطي الماتش
function calMins(m){const x=m.sl||"";return m.s==="soccer"||m.s==="rugby"?120:x==="nfl"||x==="college-football"||x==="mlb"?210:x==="nhl"?165:x==="ufc"?240:150}
function shell(L,{title,desc,canon,alts,body,ld,noVote=false,feed=null,index=true}){const t=T[L];
  const hl=alts?LANGS.map(x=>`<link rel="alternate" hreflang="${x}" href="${esc(alts[x])}">`).join("")+`<link rel="alternate" hreflang="x-default" href="${esc(alts.en)}">`:"";
  return `<!doctype html><html lang="${L}" dir="${t.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; connect-src https://tyhlxkcyyysyabkyyxtb.supabase.co; img-src 'self' https://a.espncdn.com https://r2.thesportsdb.com https://www.thesportsdb.com; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
${index?"":`<meta name="robots" content="noindex,follow">\n`}<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canon)}">${hl}${feed?`<link rel="alternate" type="application/atom+xml" title="HADAF feed" href="${esc(feed)}">`:""}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canon)}">
<meta property="og:image" content="${SITE}/opengraph-image"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0B0C09"><link rel="icon" href="/icons/icon-192.png">
${ld?`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>`:""}<style>${CSS}</style>${ld&&!noVote?'<script src="/s/vote.js" defer></script>':""}</head><body><div class="w">
<header class="top"><a class="b" href="/">هدف · HADAF</a><span class="sp"></span><nav>${LANGS.filter(x=>x!==L).map(x=>`<a href="${esc(alts?alts[x]:`/${x}/m/`)}" hreflang="${x}">${T[x].lang}</a>`).join("")}</nav></header>
${body}<p class="note">📢 <a href="https://t.me/hadafbro">Telegram @hadafbro</a> · 🧩 <a href="/widget/">Widget</a></p><footer>${esc(t.legal)} · <a href="/verify">${esc(t.verify)}</a> · <a href="/data">Open data (CC BY 4.0)</a><br><span dir="ltr"><a href="https://www.thesportsdb.com" rel="noopener">Data: TheSportsDB.com</a> · <a href="https://www.espn.com" rel="noopener nofollow">ESPN</a></span></footer></div></body></html>`}

const side=(m,i,L)=>i===0?m.h:i===2?m.a:T[L].draw;
function fmt(iso,L,opt){return new Date(iso).toLocaleString(LOC[L],{timeZone:TZ,hourCycle:"h23",...opt})}

// ── فيدات Atom (فكرة 013) ────────────────────────────────────────────────
// غير التوقعات المختومة (التوقع الأولي ما يدخلش أبدا). id ثابت (tag: + رقم الماتش) باش القارئ ما يعاودش نفس الخبر.
// updated = وقت الختم، ومن بعد وقت النتيجة تقريبا (الانطلاق + 3 سوايع)؛ عمرو ما يكون قبل الختم.
// أسماء الفرق جاية من برا: تتنقى من الحروف الممنوعة في XML وتتهرّب.
const xmlT=s=>esc(String(s??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g,""));
const TAG="tag:tikabro.thenytkng.workers.dev,2026:",isoT=x=>new Date(x).toISOString();
const FT={
 en:{all:"HADAF · every sealed AI prediction and its result",lg:l=>`HADAF · ${l}: sealed AI predictions and results`,
  sub:"Each pick is sealed before kick-off and can't be edited. ✓ / ✗ come from the official result. Prediction only, no betting.",
  pre:(h,a,pk,p)=>`🔒 ${h} vs ${a}: AI sealed ${pk} ${p}%`,post:(ok,h,a,sc,pk,p)=>`${ok?"✓":"✗"} ${h} ${sc} ${a} · AI sealed ${pk} ${p}%`,
  sum:(l,ko,at)=>`${l} · kick-off ${ko} (Algiers time)${at?` · sealed at ${at}`:""}. Sealed before kick-off, can't be edited.`,
  wk:(l,w,h,s,n)=>`📅 ${l}, week ${w}: ${s?`${h} of ${s} sealed picks right`:`${n} sealed picks, none finished yet`}`,
  wks:"Weekly recap: every sealed pick of the week with its lock time and the official result."},
 ar:{all:"هدف · كل توقع مختوم بالذكاء الاصطناعي ونتيجتو",lg:l=>`هدف · ${l}: التوقعات المختومة والنتائج`,
  sub:"كل توقع يتختم قبل البداية وما يقدرش يتبدل. ✓ / ✗ من النتيجة الرسمية. للتوقع فقط، بلا مراهنة.",
  pre:(h,a,pk,p)=>`🔒 ${h} ضد ${a}: الـ AI ختم ${pk} ${p}%`,post:(ok,h,a,sc,pk,p)=>`${ok?"✓":"✗"} ${h} ${sc} ${a} · الـ AI ختم ${pk} ${p}%`,
  sum:(l,ko,at)=>`${l} · البداية ${ko} (توقيت الجزائر)${at?` · تختم على ${at}`:""}. مختوم قبل البداية وما يتبدلش.`,
  wk:(l,w,h,s,n)=>`📅 ${l}، الأسبوع ${w}: ${s?`صاب ${h} من ${s} توقع مختوم`:`${n} توقعات مختومة، حتى واحد مازال ما كمل`}`,
  wks:"حصيلة الأسبوع: كل توقع مختوم مع وقت الختم والنتيجة الرسمية."}};
const fUrl=(L,slug)=>`/feeds/${L==="en"?"":L+"/"}${slug}.xml`;
export function buildFeeds(ms,weeks,{now=Date.now()}={}){
  const hitOf=m=>m.hit===true||(m.hit==null&&m.o===["home","draw","away"][am(m.pp,m.three)]);
  const sealT=m=>{const a=Date.parse(m.at);return Number.isFinite(a)?a:Date.parse(m.k)};
  const sealed=ms.filter(m=>m.sealed&&m.u&&Number.isFinite(sealT(m))&&sealT(m)<=now);
  const cnt={};for(const m of sealed){const k=m.sl||m.l;cnt[k]=(cnt[k]||0)+1}
  const pick=Object.keys(cnt).filter(k=>cnt[k]>=FEED_MIN).sort((a,b)=>(BIG.has(b)-BIG.has(a))||cnt[b]-cnt[a]||a.localeCompare(b)).slice(0,FEED_LEAGUES);
  const slugs={},taken=new Set(["all"]);
  for(const k of pick){let s=slugify(k)||"league";if(taken.has(s))s="league-"+s;let n=2,b=s;while(taken.has(s))s=`${b}-${n++}`;taken.add(s);slugs[k]=s}
  const ent=(m,L)=>{const t=T[L],f=FT[L],i=am(m.pp,m.three),pk=i===1?t.draw:side(m,i,L),p=pc(m.pp[i]),s=sealT(m),done=!!m.o;
    const upd=done?Math.max(s,Math.min(now,Date.parse(m.k)+3*3600e3)):s;
    const sc=`${m.sh??"–"}-${m.sa??"–"}`;
    return {id:TAG+"match:"+encodeURIComponent(m.e)+(L==="en"?"":":"+L),upd,pub:s,href:SITE+m.u[L],cat:m.sl||m.l,catL:m.l||m.sl,
      title:done?f.post(hitOf(m),m.h,m.a,sc,pk,p):f.pre(m.h,m.a,pk,p),
      sum:f.sum(m.l||m.s||"",fmt(m.k,L,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}),m.at?fmt(m.at,L,{hour:"2-digit",minute:"2-digit"}):"")}};
  const went=(x,L)=>({id:TAG+"week:"+encodeURIComponent(x.sl)+":"+x.y+"-w"+x.w+(L==="en"?"":":"+L),upd:x.lm,pub:null,href:SITE+x.u[L],cat:x.sl,catL:x.l,
    title:FT[L].wk(x.l,x.w,x.h,x.s,x.n),sum:FT[L].wks});
  const atom=(L,{id,title,self,es})=>{es=es.sort((a,b)=>b.upd-a.upd||a.id.localeCompare(b.id)).slice(0,FEED_ENTRIES);
    const upd=es.length?Math.max(...es.map(e=>e.upd)):now;
    return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${L}">\n<id>${xmlT(id)}</id>\n<title>${xmlT(title)}</title>\n<subtitle>${xmlT(FT[L].sub)}</subtitle>\n<updated>${isoT(upd)}</updated>\n`+
      `<link rel="self" type="application/atom+xml" href="${xmlT(SITE+self)}"/>\n<link rel="alternate" type="text/html" href="${SITE}/${L}/m/"/>\n`+
      `<author><name>HADAF (هدف)</name><uri>${SITE}/</uri></author>\n<rights>CC BY 4.0 · attribution: HADAF (هدف) · ${SITE}/data</rights>\n<icon>${SITE}/icons/icon-192.png</icon>\n`+
      es.map(e=>`<entry><id>${xmlT(e.id)}</id><title>${xmlT(e.title)}</title><link rel="alternate" type="text/html" href="${xmlT(e.href)}"/>${e.pub!=null?`<published>${isoT(e.pub)}</published>`:""}<updated>${isoT(e.upd)}</updated><category term="${xmlT(e.cat)}" label="${xmlT(e.catL)}"/><summary type="text">${xmlT(e.sum)}</summary></entry>`).join("\n")+`\n</feed>\n`};
  const files={};
  for(const L of FEED_LANGS){
    const wAll=weeks.filter(x=>x.u),all=[...sealed.map(m=>ent(m,L)),...wAll.map(x=>went(x,L))];
    files[fUrl(L,"all").slice(1)]=atom(L,{id:TAG+"feed:all"+(L==="en"?"":":"+L),title:FT[L].all,self:fUrl(L,"all"),es:all});
    for(const k of pick){const es=[...sealed.filter(m=>(m.sl||m.l)===k).map(m=>ent(m,L)),...wAll.filter(x=>x.sl===k).map(x=>went(x,L))];
      const l=(sealed.find(m=>(m.sl||m.l)===k)||{}).l||k;
      files[fUrl(L,slugs[k]).slice(1)]=atom(L,{id:TAG+"feed:"+encodeURIComponent(k)+(L==="en"?"":":"+L),title:FT[L].lg(l),self:fUrl(L,slugs[k]),es})}}
  return {files,slugs};
}
// ── صفحات الفرق (فكرة 014): "قدّاش صاب هدف على هاد الفريق؟" ─────────────────
// المصدر: rpc/hadaf_teams (sql/054): غير المختوم قبل البداية واللي كمل، آخر 120 يوم، ≥ 5 توقعات. ما يجيش؟ بلا صفحات فرق، والباقي عادي.
export const TEAM_MAX=300,TEAM_MIN=5,TEAM_SMALL=30;
const TM={
 en:{h1:t=>`${t}: how often was the AI right?`,score:(w,n)=>`Right ${w} of ${n} sealed picks`,since:f=>`Every sealed pick since ${f}`,next:"Next match",last:"Latest sealed picks",
  all:t=>`All HADAF picks for ${t}`,teams:"Team records: how often the AI was right",small:"Small sample: with fewer than 30 matches, luck still counts for a lot.",
  title:(t,w,n)=>`${t} AI predictions record: right ${w} of ${n} · HADAF`,desc:(t,w,n,p,f)=>`How often HADAF's AI was right about ${t}: ${w} of ${n} sealed predictions (${p}%) since ${f}. Every pick is sealed before kick-off and checked against the official result. Prediction only, no betting.`},
 fr:{h1:t=>`${t} : l'IA a-t-elle vu juste ?`,score:(w,n)=>`${w} pronostics scellés justes sur ${n}`,since:f=>`Tous les pronostics scellés depuis le ${f}`,next:"Prochain match",last:"Derniers pronostics scellés",
  all:t=>`Tous les pronostics HADAF pour ${t}`,teams:"Bilan par équipe : combien de fois l'IA a vu juste",small:"Petit échantillon : sous 30 matchs, la chance pèse encore beaucoup.",
  title:(t,w,n)=>`Pronostics IA ${t} : ${w} justes sur ${n} · HADAF`,desc:(t,w,n,p,f)=>`Bilan de l'IA de HADAF sur ${t} : ${w} pronostics justes sur ${n} (${p}%) depuis le ${f}. Chaque pronostic est scellé avant le coup d'envoi et comparé au résultat officiel. Pronostic seulement, sans pari.`},
 ar:{h1:t=>`${t}: قدّاش صاب الـ AI؟`,score:(w,n)=>`صاب ${w} من ${n} توقع مختوم`,since:f=>`كل توقع مختوم من ${f}`,next:"الماتش الجاي",last:"آخر التوقعات المختومة",
  all:t=>`كل توقعات هدف على ${t}`,teams:"حصيلة كل فريق: قدّاش صاب الـ AI",small:"عيّنة صغيرة: تحت 30 ماتش، الزهر مازال يلعب بزاف.",
  title:(t,w,n)=>`توقعات ${t} بالذكاء الاصطناعي: صاب ${w} من ${n} · هدف`,desc:(t,w,n,p,f)=>`حصيلة ذكاء هدف الاصطناعي على ${t}: صاب ${w} من ${n} توقع مختوم (${p}%) من ${f}. كل توقع يتختم قبل البداية ويتقارن بالنتيجة الرسمية. للتوقع فقط، بلا مراهنة.`},
 es:{h1:t=>`${t}: ¿cuántas veces acertó la IA?`,score:(w,n)=>`${w} de ${n} pronósticos sellados acertados`,since:f=>`Todos los pronósticos sellados desde el ${f}`,next:"Próximo partido",last:"Últimos pronósticos sellados",
  all:t=>`Todos los pronósticos de HADAF para ${t}`,teams:"Balance por equipo: cuántas veces acertó la IA",small:"Muestra pequeña: con menos de 30 partidos, la suerte todavía pesa mucho.",
  title:(t,w,n)=>`Pronósticos IA de ${t}: ${w} aciertos de ${n} · HADAF`,desc:(t,w,n,p,f)=>`Balance de la IA de HADAF con ${t}: ${w} aciertos de ${n} pronósticos sellados (${p}%) desde el ${f}. Cada pronóstico se sella antes del partido y se compara con el resultado oficial. Solo pronósticos, sin apuestas.`},
 pt:{h1:t=>`${t}: quantas vezes a IA acertou?`,score:(w,n)=>`${w} de ${n} palpites selados certos`,since:f=>`Todos os palpites selados desde ${f}`,next:"Próximo jogo",last:"Últimos palpites selados",
  all:t=>`Todos os palpites do HADAF para ${t}`,teams:"Balanço por time: quantas vezes a IA acertou",small:"Amostra pequena: com menos de 30 jogos, a sorte ainda pesa muito.",
  title:(t,w,n)=>`Palpites da IA para ${t}: ${w} acertos em ${n} · HADAF`,desc:(t,w,n,p,f)=>`Balanço da IA do HADAF com ${t}: ${w} acertos em ${n} palpites selados (${p}%) desde ${f}. Cada palpite é selado antes do jogo e comparado com o resultado oficial. Só palpites, sem apostas.`},
 tr:{h1:t=>`${t}: yapay zeka kaç kez bildi?`,score:(w,n)=>`${n} mühürlü tahminden ${w} doğru`,since:f=>`${f} tarihinden bu yana tüm mühürlü tahminler`,next:"Sıradaki maç",last:"Son mühürlü tahminler",
  all:t=>`${t} için tüm HADAF tahminleri`,teams:"Takım karneleri: yapay zeka kaç kez bildi",small:"Küçük örneklem: 30 maçın altında şans hâlâ çok etkili.",
  title:(t,w,n)=>`${t} yapay zeka tahminleri: ${n} tahminde ${w} doğru · HADAF`,desc:(t,w,n,p,f)=>`HADAF yapay zekasının ${t} karnesi: ${f} tarihinden bu yana ${n} mühürlü tahminden ${w} doğru (%${p}). Her tahmin maçtan önce mühürlenir ve resmi sonuçla karşılaştırılır. Sadece tahmin, bahis yok.`},
 id:{h1:t=>`${t}: seberapa sering AI benar?`,score:(w,n)=>`${w} dari ${n} prediksi terkunci benar`,since:f=>`Semua prediksi terkunci sejak ${f}`,next:"Pertandingan berikutnya",last:"Prediksi terkunci terakhir",
  all:t=>`Semua prediksi HADAF untuk ${t}`,teams:"Rekor per tim: seberapa sering AI benar",small:"Sampel kecil: di bawah 30 pertandingan, keberuntungan masih sangat berpengaruh.",
  title:(t,w,n)=>`Prediksi AI ${t}: ${w} benar dari ${n} · HADAF`,desc:(t,w,n,p,f)=>`Rekor AI HADAF untuk ${t}: ${w} benar dari ${n} prediksi terkunci (${p}%) sejak ${f}. Setiap prediksi dikunci sebelum kick-off dan dibandingkan dengan hasil resmi. Hanya prediksi, tanpa taruhan.`}
};
// المفتاح = الرياضة + رقم الفريق (ماشي الاسم: "Liverpool" = الرجال، النساء والأوروغواي)
const teamKey=(s,id)=>s+"|"+id;
const inTeam=(m,x)=>m.hi!=null||m.ai!=null?String(m.hi)===x.id||String(m.ai)===x.id:false;
// تنقية صفوف hadaf_teams: نخليو غير التوقع المختوم قبل البداية اللي عندو نتيجة، ونعاودو نحسبو الحصيلة (ما نثقوش في رقم جاهز)
export function prepTeams(raw,{now=Date.now()}={}){
  if(!Array.isArray(raw))return [];
  const BIGL=BIG,out=[];
  for(const x0 of raw){if(!x0||typeof x0.t!=="string"||!x0.t.trim()||typeof x0.s!=="string"||x0.id==null||x0.id===""||!Array.isArray(x0.r))continue;
    const x={...x0,id:String(x0.id)},three=!!THREE[x.s];
    const r=x.r.filter(m=>m&&m.e&&m.h&&m.a&&m.k&&Array.isArray(m.p)&&m.o&&inTeam(m,x)
      &&Date.parse(m.k)<=now&&(!m.at||Date.parse(m.at)<=Date.parse(m.k)))
      .map(m=>({...m,pp:m.p.map(v=>+v||0),three})).sort((a,b)=>b.k.localeCompare(a.k));
    // الرقم الكلي جاي من الـ SQL على كامل النافذة (آخر 20 سطر برك يجيو). إذا جاو السطور كاملين (n ≤ 20)، نحسبو من السطور المنقّية
    // ونستعملو رقم الـ SQL غير إذا طابق؛ إذا ما طابقش (سطر مرفوض ولا رقم غالط) نخليو حساب السطور وننحّو Brier
    const sn=Math.max(0,+x.n||0),sw=Math.min(sn,Math.max(0,+x.w||0)),full=x.r.length>=sn;
    const rw=r.filter(m=>m.hit===true||(m.hit==null&&m.o===["home","draw","away"][am(m.pp,three)])).length;
    const ok=!full||(r.length===sn&&rw===sw),n=ok?Math.max(sn,r.length):r.length,w=ok?sw:rw;
    if(n<TEAM_MIN||r.length===0)continue;
    out.push({s:x.s,id:x.id,t:x.t,sl:x.sl||r[0].sl,l:x.l||r[0].l||x.sl||x.s,n,w,br:x.br!=null&&ok?+x.br:null,
      f:x.f&&Date.parse(x.f)<=Date.parse(r[r.length-1].k)?x.f:r[r.length-1].k,r:r.slice(0,20)})}
  const top=out.sort((a,b)=>(BIGL.has(b.sl)-BIGL.has(a.sl))||b.n-a.n||a.t.localeCompare(b.t)).slice(0,TEAM_MAX);
  // نفس الاسم لفرق مختلفة: الأول (الأكبر) يخلي اسمو، الباقي ياخذ اسم الدوري بين قوسين
  const seen=new Set();for(const x of top){x.dn=seen.has(x.t)?`${x.t} (${x.l})`:x.t;seen.add(x.t)}
  return top;
}
// رابط الفيد في <head> تاع الصفحة: العربية للعربية، الإنجليزية لباقي اللغات
const feedHref=(L,slug)=>slug?fUrl(FEED_LANGS.includes(L)?L:"en",slug):null;

export function build(rows,{out=OUT,now=Date.now(),tiers=null,teams=null,gate=true}={}){
  const iM=m=>!gate||idxMatch(m,now),iW=x=>!gate||idxWeek(x),iT=x=>!gate||idxTeam(x);
  for(const L of LANGS)for(const d of ["m","w","t"])rmSync(join(out,L,d),{recursive:true,force:true});
  const ms=rows.filter(m=>m&&m.e&&m.h&&m.a&&m.k).map(m=>{const three=!!THREE[m.s],sealed=!!m.p,p=sealed?m.p.map(x=>+x||0):prelim(m);return {...m,three,sealed,pp:p}})
    .filter(m=>m.pp); // ماكانش صفحة بلا رقم: ماشي محتوى فارغ
  rmSync(join(out,"feeds"),{recursive:true,force:true});
  const cap=Math.floor((MAX_FILES-LANGS.length-FEED_FILES)/LANGS.length)-WEEK_MAX-TEAM_MAX;
  if(ms.length>cap){const big=BIG;
    const keep=new Set([...ms].sort((a,b)=>(big.has(b.sl)-big.has(a.sl))||(b.sealed-a.sealed)||b.k.localeCompare(a.k)).slice(0,cap));
    for(let i=ms.length-1;i>=0;i--)if(!keep.has(ms[i]))ms.splice(i,1)}
  // حصيلة الدوري الصادقة (آخر 10 أيام) من نفس البيانات
  const lg={};for(const m of ms)if(m.sealed&&m.o){const k=m.sl||m.l;lg[k]??={w:0,n:0};lg[k].n++;if(m.hit===true||(m.hit==null&&m.o===["home","draw","away"][am(m.pp,m.three)]))lg[k].w++}
  const used=new Set(),urls=[];
  for(const m of ms){const d=dayDZ(m.k),hs=slugify(m.h)||"home",as=slugify(m.a)||"away";m.d=d;m.u={};m.ix=iM(m);
    for(const L of LANGS){let s=T[L].slug(hs,as,d);if(used.has(L+s))s+="-"+slugify(m.e);used.add(L+s);m.u[L]=`/${L}/m/${s}`}}
  const byLeague={};for(const m of ms)(byLeague[m.sl||m.l]??=[]).push(m);
  // صفحات الفرق: رابط ثابت /{L}/t/{slug}؛ اسم مكرر في رياضة أخرى ياخذ لاحقة الرياضة
  const tms=prepTeams(teams,{now}),tUsed=new Set(),tBy={};
  for(const x of tms){let s=slugify(x.t)||"team";if(tUsed.has(s))s=`${s}-${slugify(x.l)||slugify(x.s)}`;let n=2,b=s;while(tUsed.has(s))s=`${b}-${n++}`;tUsed.add(s);
    x.u=Object.fromEntries(LANGS.map(L=>[L,`/${L}/t/${s}`]));tBy[teamKey(x.s,x.id)]=x;
    const last=Math.max(...x.r.map(m=>Date.parse(m.k)+3*3600e3).filter(Number.isFinite));x.lm=Math.min(now,Number.isFinite(last)?last:now)}
  const byE={};for(const m of ms)byE[m.e]=m;
  // ── حصيلة الأسبوع (فكرة 012): دوري × أسبوع ISO بتوقيت الجزائر، غير التوقعات المختومة ──
  // أسبوع ناقص البيانات (بدا قبل نافذة hadaf_seo تاع 10 أيام) ما نكتبوهش: نص أسبوع = رقم كذاب
  const first=dayDZ(new Date(now-10*864e5).toISOString()),hitOf=m=>m.hit===true||(m.hit==null&&m.o===["home","draw","away"][am(m.pp,m.three)]);
  const wk={};for(const m of ms){if(!m.sealed)continue;const I=isoWeek(m.d);if(I.mon<=first)continue;const key=(m.sl||m.l)+"|"+I.y+"-"+I.w;(wk[key]??={...I,sl:m.sl||m.l,l:m.l||m.sl,sp:m.s,ms:[]}).ms.push(m)}
  const weeks=Object.values(wk).filter(x=>x.ms.length>=WEEK_MIN)
    .sort((a,b)=>(BIG.has(b.sl)-BIG.has(a.sl))||b.mon.localeCompare(a.mon)||b.ms.length-a.ms.length).slice(0,WEEK_MAX);
  const wUsed=new Set();
  for(const x of weeks){let s=`${slugify(x.l)||slugify(x.sl)||"league"}-${x.y}-w${String(x.w).padStart(2,"0")}`;if(wUsed.has(s))s=`${slugify(x.l)}-${slugify(x.sl)}-${x.y}-w${String(x.w).padStart(2,"0")}`;wUsed.add(s);
    x.u=Object.fromEntries(LANGS.map(L=>[L,`/${L}/w/${s}`]));x.ms.sort((a,b)=>a.k.localeCompare(b.k));
    const st=x.ms.filter(m=>m.o);x.n=x.ms.length;x.s=st.length;x.h=st.filter(hitOf).length;const bs=st.filter(m=>m.br!=null);x.br=bs.length?bs.reduce((a,m)=>a+(+m.br),0)/bs.length:null;
    const fin=st.map(m=>Date.parse(m.k)+3*3600e3).filter(Number.isFinite);const seal=x.ms.map(m=>Date.parse(m.at)).filter(Number.isFinite);
    x.lm=Math.min(now,fin.length?Math.max(...fin):seal.length?Math.max(...seal):now);
    }
  for(const m of ms){const I=isoWeek(m.d),x=wk[(m.sl||m.l)+"|"+I.y+"-"+I.w];if(x&&x.u)m.wu=x.u}
  const FD=buildFeeds(ms,weeks,{now});
  let files=0;
  for(const m of ms){const alts=Object.fromEntries(LANGS.map(L=>[L,SITE+m.u[L]]));
    for(const L of LANGS){const t=T[L],i=am(m.pp,m.three),pk=i===1?t.draw:side(m,i,L),p=pc(m.pp[i]);
      const dl=fmt(m.k,L,{day:"numeric",month:"long",year:"numeric"}),tl=fmt(m.k,L,{hour:"2-digit",minute:"2-digit"});
      const live=m.st==="in",post=m.st==="post"||(m.o&&m.sh!=null);
      const bars=[[m.pp[0],0],...(m.three?[[m.pp[1],1]]:[]),[m.pp[2],2]];
      // الحكم (V9): سطر واحد يقول شكون المرشح وقدّاش الـ AI متأكد، ومن بعد الرقم والسجل الحقيقي
      const V=verdict(m.pp,m.three,m.h,m.a,L,tiers),VL=VT[L]||VT.en;
      const barP=V.tier==="strong"||!m.three?pc(m.pp[V.tier==="strong"?V.pick:V.fav]):V.dcP;
      const kr=rec(m.hr),ka=rec(m.ar);
      const lr=lg[m.sl||m.l];
      const others=(byLeague[m.sl||m.l]||[]).filter(x=>x!==m).sort((a,b)=>Math.abs(Date.parse(a.k)-Date.parse(m.k))-Math.abs(Date.parse(b.k)-Date.parse(m.k))).slice(0,8);
      const res=post&&m.sealed&&m.o?`<p class="${(m.hit===true||m.o===["home","draw","away"][i])?"ok":"no"}"><b>${(m.hit===true||m.o===["home","draw","away"][i])?t.hit:t.miss}</b>${m.br!=null?` · ${t.brier}: <bdi dir="ltr">${(+m.br).toFixed(3)}</bdi>`:""}<br><span class="note">${esc((VT[L]||VT.en).was[verdict(m.pp,m.three,m.h,m.a,L).tier])}</span></p>`:"";
      const score=post||live?`<b dir="ltr">${esc(m.sh??"–")} - ${esc(m.sa??"–")}</b><small>${live?t.live:t.result}</small>`:`<b dir="ltr">${esc(tl)}</b><small>${esc(t.tz)}</small>`;
      const img=(u)=>okImg(u)?`<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" width="64" height="64">`:"";
      const body=`<div class="crumb"><a href="/${L}/m/">${esc(t.all)}</a> › ${esc(m.l||"")}</div>
<h1>${esc(t.h1(m.h,m.a))}</h1>
<section class="c"><p style="margin:0 0 10px">${live?`<span class="badge live">● ${esc(t.live)}</span>`:m.sealed?`<span class="badge">🔒 ${esc(t.sealed)}</span> <span class="note">${esc(t.sealedAt)} <bdi dir="ltr">${esc(m.at?fmt(m.at,L,{hour:"2-digit",minute:"2-digit"}):"")}</bdi></span>`:`<span class="badge pre">${esc(VL.pre)}</span>`} <span class="note">${esc(m.l||"")} · ${esc(dl)}</span></p>
<div class="vs"><div>${img(m.hl)}<b>${esc(m.h)}</b></div><div class="mid">${score}</div><div>${img(m.al)}<b>${esc(m.a)}</b></div></div>
<div class="vd ${V.tone}"><b>${esc(V.head)}</b><p>${esc(V.sub)}</p>${V.rec?`<p class="note">${esc(V.rec)}</p>`:""}</div>
<div class="bar"><i class="y" style="width:${barP}%"></i><i class="n" style="width:${100-barP}%"></i></div>
<div class="lab"><span>${esc(VL.details)}:</span>${bars.map(([v,k])=>`<span>${esc(k===1?t.draw:k===0?m.h:m.a)} <bdi dir="ltr">${pc(v)}%</bdi></span>`).join("")}</div>
${m.sealed?"":`<p class="note">${esc(t.prelim)}</p>`}${res}</section>
<section class="c" id="qv" data-m="${esc(m.e)}" data-k="${esc(m.k)}" data-l="${L}" data-three="${m.three?1:0}" data-h="${esc(m.h)}" data-a="${esc(m.a)}" data-dr="${esc(t.draw)}" data-play="/match/${encodeURIComponent(`${m.s}-${m.sl||"all"}:${m.e}`)}"></section>
${!live&&!post&&Date.parse(m.k)>now?`<section class="c" id="cal" hidden data-m="${esc(m.e)}" data-k="${esc(m.k)}" data-l="${L}" data-d="${calMins(m)}" data-t="${esc(`${m.h} × ${m.a}`)}" data-v="${esc(`${V.head}${m.sealed?" · 🔒 "+t.sealed:""}`)}" data-u="${esc(alts[L])}"></section><script src="/s/cal.js" defer></script>`:""}
<section class="c"><table>
<tr><td>${esc(t.ko)}</td><td>${esc(dl)} · <bdi dir="ltr">${esc(tl)}</bdi> (${esc(t.tz)})</td></tr>
${kr&&ka?`<tr><td>${esc(t.form)}</td><td><bdi>${esc(m.h)}</bdi>: <bdi dir="ltr">${esc(m.hr)}</bdi><br><bdi>${esc(m.a)}</bdi>: <bdi dir="ltr">${esc(m.ar)}</bdi></td></tr>`:""}
${m.o25!=null?`<tr><td>${esc(t.o25)}</td><td><bdi dir="ltr">${pc(m.o25)}%</bdi></td></tr>`:""}
${m.bt!=null?`<tr><td>${esc(t.btts)}</td><td><bdi dir="ltr">${pc(m.bt)}%</bdi></td></tr>`:""}
${m.cr&&m.cn>=3?`<tr><td>${esc(t.crowd)} (<bdi dir="ltr">${+m.cn}</bdi> ${esc(t.votes)})</td><td>${esc(side(m,am(m.cr,m.three),L))} <bdi dir="ltr">${pc(m.cr[am(m.cr,m.three)])}%</bdi></td></tr>`:""}
</table></section>
<a class="cta" href="/match/${encodeURIComponent(`${m.s}-${m.sl||"all"}:${m.e}`)}">${esc(t.cta)}</a>
<h2>${esc(t.league(m.l||""))}</h2><p>${lr&&lr.n>=5?esc(t.rec(lr.w,lr.n))+` (<bdi dir="ltr">${Math.round(lr.w*100/lr.n)}%</bdi>)`:esc(t.noRec)}</p>${m.wu?`<p>📅 <a href="${esc(m.wu[L])}">${esc(W[L].thisWeek(m.l||""))}</a></p>`:""}${[m.hi,m.ai].filter(v=>v!=null&&v!=="").map(v=>tBy[teamKey(m.s,String(v))]).filter(Boolean).map(x=>`<p>🛡️ <a href="${esc(x.u[L])}">${esc(TM[L].all(x.dn))}</a> <small>(<bdi dir="ltr">${x.w}/${x.n}</bdi> ✓)</small></p>`).join("")}
<h2>${esc(t.faq1(m.h,m.a))}</h2><p>${esc(t.faq1a(pk,p,m.sealed))}</p>
<h2>${esc(t.faq2)}</h2><p>${esc(t.faq2a)}</p>
${others.length?`<h2>${esc(t.more)} ${esc(m.l||"")}</h2><ul class="l">${others.map(x=>`<li><a href="${esc(x.u[L])}">${esc(x.h)} – ${esc(x.a)}</a> <small><bdi dir="ltr">${esc(x.d)}</bdi></small></li>`).join("")}</ul>`:""}`;
      const ld=[{"@context":"https://schema.org","@type":"SportsEvent",name:`${m.h} vs ${m.a}`,startDate:m.k,sport:m.s,
        eventStatus:"https://schema.org/EventScheduled",superEvent:{"@type":"SportsEvent",name:m.l||m.s},
        homeTeam:{"@type":"SportsTeam",name:m.h},awayTeam:{"@type":"SportsTeam",name:m.a},url:alts[L]},
        {"@context":"https://schema.org","@type":"FAQPage",mainEntity:[{"@type":"Question",name:t.faq1(m.h,m.a),acceptedAnswer:{"@type":"Answer",text:t.faq1a(pk,p,m.sealed)}},
          {"@type":"Question",name:t.faq2,acceptedAnswer:{"@type":"Answer",text:t.faq2a}}]}];
      const f=join(out,m.u[L].slice(1)+".html");mkdirSync(join(f,".."),{recursive:true});
      writeFileSync(f,shell(L,{title:t.title(m.h,m.a,m.l||"",dl),desc:t.desc(m.h,m.a,m.l||"",dl,pk,p,m.sealed),canon:alts[L],alts,body,ld,index:m.ix,feed:feedHref(L,FD.slugs[m.sl||m.l])}));files++}
    // lastmod صادق: ماتش كمل = وقت النتيجة تقريبا (الانطلاق + 3 سوايع)، غير هكا = وقت هاد الـ build (الصفحة تبدلت)
    const done=m.st==="post"||(m.o&&m.sh!=null),ko=Date.parse(m.k);
    if(m.ix)urls.push({u:m.u,k:m.k,lm:done&&Number.isFinite(ko)?Math.min(now,ko+3*3600e3):now})}
  // صفحات الأسبوع: جدول كل ماتش مختوم، وقت الختم، النتيجة، ✓/✗/⏳ (التوقع الأولي ما يتحسبش أبدا)
  for(const x of weeks){const alts=Object.fromEntries(LANGS.map(L=>[L,SITE+x.u[L]]));
    for(const L of LANGS){const t=T[L],w=W[L],dm={day:"numeric",month:"short"};
      const r=`${fmt(x.mon+"T12:00:00Z",L,dm)} – ${fmt(x.sun+"T12:00:00Z",L,{...dm,year:"numeric"})}`;
      const rows=x.ms.map(m=>{const i=am(m.pp,m.three),pk=i===1?t.draw:side(m,i,L),done=!!m.o,ok=done&&hitOf(m);
        const sc=m.sh!=null&&(done||m.st==="in"||m.st==="post")?` · <bdi dir="ltr">${esc(m.sh)} - ${esc(m.sa??"–")}</bdi>`:"";
        return `<li><a href="${esc(m.u[L])}">${esc(m.h)} – ${esc(m.a)}</a> <b class="${done?(ok?"ok":"no"):""}">${done?(ok?"✓":"✗"):"⏳"}</b><br><small><bdi>${esc(fmt(m.k,L,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</bdi> · 🔒 ${esc(pk)} <bdi dir="ltr">${pc(m.pp[i])}%</bdi>${m.at?` · ${esc(t.sealedAt)} <bdi dir="ltr">${esc(fmt(m.at,L,{hour:"2-digit",minute:"2-digit"}))}</bdi>`:""}${sc}</small></li>`}).join("");
      const more=weeks.filter(y=>y!==x&&(y.sl===x.sl||y.mon===x.mon)).slice(0,10);
      const body=`<div class="crumb"><a href="/${L}/m/">${esc(t.all)}</a> › ${esc(x.l)} › ${esc(w.wk)} <bdi dir="ltr">${x.w}</bdi></div>
<h1>${esc(w.h1(x.l,x.w))}</h1>
<section class="c"><p class="note" style="margin:0 0 6px"><span class="badge">🔒 ${esc(t.sealed)}</span> <bdi>${esc(r)}</bdi> (${esc(t.tz)})</p>
${x.s?`<p class="pk"><b>${esc(w.score(x.h,x.s))}</b> (<bdi dir="ltr">${Math.round(x.h*100/x.s)}%</bdi>)</p>`:`<p class="pk">${esc(w.none)}</p>`}
<p class="note">${x.n>x.s?esc(w.pend(x.n-x.s))+" · ":""}${x.br!=null?`${esc(t.brier)}: <bdi dir="ltr">${x.br.toFixed(3)}</bdi>`:""}</p>
<p class="note">${esc(w.lock)}</p></section>
<section class="c"><ul class="l">${rows}</ul></section>
<a class="cta" href="/">${esc(t.cta)}</a>
${more.length?`<h2>${esc(w.recaps)}</h2><ul class="l">${more.map(y=>`<li><a href="${esc(y.u[L])}">${esc(y.l)} · ${esc(w.wk)} <bdi dir="ltr">${y.w}</bdi></a> <small>${y.s?`<bdi dir="ltr">${y.h}/${y.s}</bdi> ✓`:"⏳"}</small></li>`).join("")}</ul>`:""}
<h2>${esc(t.faq2)}</h2><p>${esc(t.faq2a)}</p>`;
      const ld={"@context":"https://schema.org","@type":"ItemList",name:w.h1(x.l,x.w),url:alts[L],numberOfItems:x.n,
        itemListElement:x.ms.map((m,j)=>({"@type":"ListItem",position:j+1,item:{"@type":"SportsEvent",name:`${m.h} vs ${m.a}`,startDate:m.k,sport:m.s,url:SITE+m.u[L],
          homeTeam:{"@type":"SportsTeam",name:m.h},awayTeam:{"@type":"SportsTeam",name:m.a},superEvent:{"@type":"SportsEvent",name:m.l||m.s}}}))};
      const f=join(out,x.u[L].slice(1)+".html");mkdirSync(join(f,".."),{recursive:true});
      writeFileSync(f,shell(L,{title:w.title(x.l,x.w,x.y),desc:w.desc(x.l,r,x.n,x.h,x.s),canon:alts[L],alts,body,ld,noVote:true,index:iW(x),feed:feedHref(L,FD.slugs[x.sl])}));files++}}
  // صفحات الفرق: الحصيلة الصادقة (n ظاهر)، الماتش الجاي (مختوم ولا أولي، مكتوب)، آخر 20 توقع مختوم مع وقت الختم و ✓/✗
  for(const x of tms){const alts=Object.fromEntries(LANGS.map(L=>[L,SITE+x.u[L]]));
    const nx=ms.filter(m=>m.s===x.s&&inTeam(m,x)&&!m.o&&m.st!=="post"&&Date.parse(m.k)>now).sort((a,b)=>a.k.localeCompare(b.k))[0];
    const pct=Math.round(x.w*100/x.n);
    for(const L of LANGS){const t=T[L],tm=TM[L],dm={day:"numeric",month:"short",year:"numeric"},f=fmt(x.f,L,dm);
      const rows=x.r.map(m=>{const i=am(m.pp,m.three),pk=i===1?t.draw:side(m,i,L),ok=m.hit===true||(m.hit==null&&m.o===["home","draw","away"][i]),pg=byE[m.e];
        const nm=`${esc(m.h)} – ${esc(m.a)}`;
        return `<li>${pg?`<a href="${esc(pg.u[L])}">${nm}</a>`:nm} <b class="${ok?"ok":"no"}">${ok?"✓":"✗"}</b><br><small><bdi>${esc(fmt(m.k,L,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</bdi>${m.sh!=null?` · <bdi dir="ltr">${esc(m.sh)} - ${esc(m.sa??"–")}</bdi>`:""} · 🔒 ${esc(pk)} <bdi dir="ltr">${pc(m.pp[i])}%</bdi>${m.at?` · ${esc(t.sealedAt)} <bdi>${esc(fmt(m.at,L,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</bdi>`:""}${m.l&&m.l!==x.l?` · <bdi>${esc(m.l)}</bdi>`:""}</small></li>`}).join("");
      let nxt="";if(nx){const i=am(nx.pp,nx.three),pk=i===1?t.draw:side(nx,i,L);
        nxt=`<h2>${esc(tm.next)}</h2><section class="c"><p style="margin:0"><a href="${esc(nx.u[L])}"><b>${esc(nx.h)} – ${esc(nx.a)}</b></a><br><span class="note"><bdi>${esc(fmt(nx.k,L,{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}))}</bdi> (${esc(t.tz)}) · ${esc(nx.l||"")}</span></p>
<p style="margin:8px 0 0">${nx.sealed?`<span class="badge">🔒 ${esc(t.sealed)}</span>`:`<span class="badge pre">${esc((VT[L]||VT.en).pre)}</span>`} ${esc(pk)} <bdi dir="ltr">${pc(nx.pp[i])}%</bdi></p>${nx.sealed?"":`<p class="note">${esc(t.prelim)}</p>`}</section>`}
      const others=tms.filter(y=>y!==x&&y.sl===x.sl).slice(0,12);
      const body=`<div class="crumb"><a href="/${L}/m/">${esc(t.all)}</a> › ${esc(x.l)}</div>
<h1>${esc(tm.h1(x.dn))}</h1>
<section class="c"><p class="note" style="margin:0 0 6px"><span class="badge">🔒 ${esc(t.sealed)}</span> ${esc(tm.since(f))}</p>
<p class="pk"><b>${esc(tm.score(x.w,x.n))}</b> (<bdi dir="ltr">${pct}%</bdi>)</p>
<div class="bar"><i class="y" style="width:${pct}%"></i><i class="n" style="width:${100-pct}%"></i></div>
<p class="note">${x.br!=null?`${esc(t.brier)}: <bdi dir="ltr">${x.br.toFixed(3)}</bdi>`:""}${x.n<TEAM_SMALL?`${x.br!=null?" · ":""}${esc(tm.small)}`:""}</p>
<p class="note">${esc(W[L].lock)}</p></section>
${nxt}
<h2>${esc(tm.last)}</h2><section class="c"><ul class="l">${rows}</ul></section>
<a class="cta" href="/">${esc(t.cta)}</a>
${others.length?`<h2>${esc(tm.teams)} · <bdi>${esc(x.l)}</bdi></h2><ul class="l">${others.map(y=>`<li><a href="${esc(y.u[L])}">${esc(y.dn)}</a> <small><bdi dir="ltr">${y.w}/${y.n}</bdi> ✓</small></li>`).join("")}</ul>`:""}
<h2>${esc(t.faq2)}</h2><p>${esc(t.faq2a)}</p>`;
      const ld={"@context":"https://schema.org","@type":"SportsTeam",name:x.t,alternateName:x.dn!==x.t?x.dn:undefined,sport:x.s,url:alts[L],memberOf:{"@type":"SportsOrganization",name:x.l}};
      const fp=join(out,x.u[L].slice(1)+".html");mkdirSync(join(fp,".."),{recursive:true});
      writeFileSync(fp,shell(L,{title:tm.title(x.dn,x.w,x.n),desc:tm.desc(x.dn,x.w,x.n,pct,f),canon:alts[L],alts,body,ld,noVote:true,index:iT(x),feed:feedHref(L,FD.slugs[x.sl])}));files++}}
  // صفحة الفهرس لكل لغة: اليوم أولا، ثم الأيام الجاية، ثم اللي فاتو.
  // حصيلة كل نهار فات (المختوم برك، بعد النتيجة): "صاب X من Y" + ✓/✗ على كل سطر = محتوى تاعنا يتجدد كل نهار (V18 §3، ماشي قالب)
  const today=dayDZ(new Date(now).toISOString());
  for(const L of LANGS){const t=T[L],days={};for(const m of ms)(days[m.d]??=[]).push(m);
    const CD=CARD[L]||CARD.en;
    const card=d=>{if(d>=today)return"";const st=days[d].filter(m=>m.sealed&&m.o);if(!st.length)return"";const h=st.filter(isHit).length;
      return ` <small class="${h*2>=st.length?"ok":"no"}">${esc(CD(h,st.length))}</small>`};
    const order=Object.keys(days).sort((a,b)=>(a<today)-(b<today)||(a<today?b.localeCompare(a):a.localeCompare(b)));
    const wl=weeks.slice(0,16),tl=tms.slice(0,24);
    const body=`<h1>${esc(t.idx)}</h1>`+(wl.length?`<h2>📅 ${esc(W[L].recaps)}</h2><ul class="l">${wl.map(y=>`<li><a href="${esc(y.u[L])}">${esc(y.l)} · ${esc(W[L].wk)} <bdi dir="ltr">${y.w}</bdi></a> <small>${y.s?`<bdi dir="ltr">${y.h}/${y.s}</bdi> ✓`:"⏳"}</small></li>`).join("")}</ul>`:"")+
      (tl.length?`<h2>🛡️ ${esc(TM[L].teams)}</h2><ul class="l">${tl.map(y=>`<li><a href="${esc(y.u[L])}">${esc(y.dn)}</a> <small>${esc(y.l)} · <bdi dir="ltr">${y.w}/${y.n}</bdi> ✓</small></li>`).join("")}</ul>`:"")+order.map(d=>`<h2><bdi dir="ltr">${esc(d)}</bdi>${card(d)}</h2><ul class="l">${days[d].sort((a,b)=>a.k.localeCompare(b.k)).map(m=>{const i=am(m.pp,m.three);
      return `<li><a href="${esc(m.u[L])}">${esc(m.h)} – ${esc(m.a)}</a> <small>${esc(m.l||"")} · ${m.sealed&&m.o?(isHit(m)?"✓":"✗"):m.sealed?"🔒":"⏳"} ${esc(i===1?t.draw:side(m,i,L))} <bdi dir="ltr">${pc(m.pp[i])}%</bdi></small></li>`}).join("")}</ul>`).join("");
    const alts=Object.fromEntries(LANGS.map(x=>[x,`${SITE}/${x}/m/`]));
    mkdirSync(join(out,L,"m"),{recursive:true});writeFileSync(join(out,L,"m","index.html"),shell(L,{title:t.idxT,desc:t.idxD,canon:alts[L],alts,body,feed:feedHref(L,"all")}));files++}
  // فيدات Atom: ملفات ثابتة تحت public/feeds/ (ما تدخلش لـ git)
  for(const [f,xml] of Object.entries(FD.files)){const p=join(out,f);mkdirSync(join(p,".."),{recursive:true});writeFileSync(p,xml)}
  // sitemap خاصة بالصفحات (مع hreflang)
  // الأجدد أولا: أي قارئ يحبس عند حد (IndexNow 10,000) ياخذ اللي تبدل قبل
  const x=[...LANGS.map(L=>({loc:`${SITE}/${L}/m/`,alts:Object.fromEntries(LANGS.map(y=>[y,`${SITE}/${y}/m/`])),lm:now})),
    ...[...urls,...weeks.filter(iW),...tms.filter(iT)].sort((a,b)=>b.lm-a.lm).flatMap(r=>LANGS.map(L=>({loc:SITE+r.u[L],alts:Object.fromEntries(LANGS.map(y=>[y,SITE+r.u[y]])),lm:r.lm})))];
  writeFileSync(join(out,"sitemap-m.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`+
    x.map(e=>`<url><loc>${esc(e.loc)}</loc><lastmod>${new Date(e.lm).toISOString()}</lastmod>${LANGS.map(y=>`<xhtml:link rel="alternate" hreflang="${y}" href="${esc(e.alts[y])}"/>`).join("")}</url>`).join("\n")+`\n</urlset>\n`);
  return {matches:ms.length,indexed:x.length,files,weeks:weeks.length,teams:tms.length,feeds:Object.keys(FD.files).length};
}

async function main(){
  let rows;
  try{
    if(process.env.SEO_FIXTURE&&existsSync(process.env.SEO_FIXTURE))rows=JSON.parse(readFileSync(process.env.SEO_FIXTURE,"utf8"));
    else{const r=await fetch(SUPA+"/rest/v1/rpc/hadaf_seo",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(30000)});
      if(!r.ok)throw new Error("HTTP "+r.status);rows=await r.json()}
  }catch(e){console.warn("[seo] no data, skipping pages:",e.message);return}
  if(!Array.isArray(rows)){console.warn("[seo] unexpected payload, skipping");return}
  // السجل الحقيقي حسب نوع الحكم (sql/046). إذا ما جاش، الصفحات تخرج بلا سطر السجل
  let tiers=null;try{const t=await fetch(SUPA+"/rest/v1/rpc/hadaf_tiers",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(20000)});if(t.ok)tiers=await t.json()}catch(e){}
  // حصيلة الفرق (sql/054). إذا الدالة مازال ما تطبقتش: بلا صفحات فرق، والباقي يتبنى عادي
  let teams=null;try{const t=await fetch(SUPA+"/rest/v1/rpc/hadaf_teams",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(30000)});if(t.ok)teams=await t.json()}catch(e){}
  if(process.env.SEO_TEAMS_FIXTURE&&existsSync(process.env.SEO_TEAMS_FIXTURE))teams=JSON.parse(readFileSync(process.env.SEO_TEAMS_FIXTURE,"utf8"));
  const r=build(rows,{tiers,teams,gate:process.env.SEO_GATE!=="off"});console.log(`[seo] ${r.matches} matches + ${r.weeks} week recaps + ${r.teams} teams + ${r.feeds} feeds → ${r.files} files, ${r.indexed} in the sitemap${tiers?" (with tier records)":""}`);
}
if(import.meta.url===`file://${process.argv[1]}`)main().catch(e=>{console.warn("[seo] failed:",e.message)});
