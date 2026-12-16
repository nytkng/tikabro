// نصوص صفحة الباقات (V13-7، «نادي VIP» تاع المالك). ملف صافي بلا next باش يتجرّب بالـ node --test.
// القاعدة: كل سطر ميزة يجي من FEATURES في lib/plans.ts، والدليل (توقعات مختومة، سجل، بيانات مفتوحة) في الفضية مجاني ديما.
// ممنوع هنا: «picks بلا حد»، «super-locks 90%»، «مضاعف النقاط»، توقعات مخبية. التوقع ما يتقفلش أبدا.
import {FEATURES,ALWAYS_FREE,featuresOf,type Feature,type Plan} from "./plans";
import type {Lang} from "./i18n";

export type TierTX={t:string;s:string;free:string;name:Record<Plan,string>;tag:Record<Plan,string>;price:Record<Plan,string>;
  all:Record<"gold"|"diamond",string>;f:Record<Feature,string>;rule:string;now:string;always:string;
  start:string;soon:string;earn:string;earnLink:string;paidLater:string;proof:string;legal:string;foot:string;
  buy:string;dzd:string;test:string;ok:string;okTest:string;fail:string;popular:string;proofTag:string};

export const TIER_TX:Record<Lang,TierTX>={
 ar:{t:"نادي هدف",s:"الدليل مجاني ديما: كل توقع مختوم والسجل العمومي والبيانات المفتوحة لكل واحد. الباقات تزيد أدوات برك.",
  free:"مجاني للأبد",name:{silver:"الفضية",gold:"الذهبية",diamond:"الماسية"},
  tag:{silver:"كل واحد يبدا هنا",gold:"تتربح بالمهارة",diamond:"للصنّاع والمطورين"},
  price:{silver:"0",gold:"السعر يتقرر قريبا",diamond:"السعر يتقرر قريبا"},
  all:{gold:"كل ما في الفضية",diamond:"كل ما في الذهبية"},
  f:{predictions:"توقعات الـ AI المختومة لكل الماتشات",record:"السجل العمومي: كم صاب وكم غلط",open_data:"البيانات المفتوحة (CSV، CC BY 4.0)",
   slips:"قوائم توقعاتك وتوقعاتك المختومة",rankings:"الترتيب والأقسام والأوسمة",go:"الصفحة السريعة للايف",
   value_push:"تنبيه في التليفون كي يخالف الـ AI السوق بزاف",brief:"ملخص الصباح: فورمتك، أضعف سوق عندك، وأكبر خلاف اليوم بين الـ AI والسوق",history:"كل تاريخ توقعاتك بلا حد",
   mirror:"مرآة المعايرة: كي تقول 70%، واش يصرى بصح",csv:"تصدير سجلك الشخصي CSV",
   api:"مفتاح API للتوقعات المختومة",early_seal:"إشعار كي يتختم التوقع",creator_tools:"أدوات اللايف للستريمرز",white_label:"ويدجت بلا علامة هدف"},
  rule:"🔒 التوقعات المختومة، السجل والبيانات المفتوحة: مجانية للأبد في الفضية، وما يتقفلو في حتى باقة.",
  now:"باقتك دركا",always:"عندك هادي ديما",
  start:"ابدا بلاش",soon:"قريبا",earn:"تربحها بلاش بالمهارة: وصّل للقسم الذهبي هذا الشهر.",earnLink:"شوف وين راك",
  paidLater:"ومن بعد تقدر تتخلص زادة (السعر مازال ما تقررش).",popular:"الأكثر طلبا",proofTag:"الدليل",
  proof:"ما نبيعوش «تيكيات مضمونة». حتى باقة ما تضمن نتيجة.",legal:"هدف موقع توقعات وتحليل، ماشي مراهنة: لا رهان، لا جوائز بالدراهم، لا روابط لمواقع المراهنة.",
  foot:"توقعات رياضية برك · بلا مراهنة",
  buy:"اشترك",dzd:"دج / شهر",test:"جرّب الخلاص (وضع التجربة، بلا دراهم حقيقية)",ok:"✅ الخلاص وصل. الباقة تتفتح في دقيقة، تشوفها في صفحتك.",okTest:"✅ خلاص تجربة كمل (ما تنحّى حتى دينار). الباقة تتفتح في دقيقة.",fail:"الخلاص ما كملش وما تنحّى حتى دينار. تقدر تعاود وقتما حبيت."},
 fr:{t:"Le club HADAF",s:"La preuve reste gratuite : chaque prono scellé, le bilan public et les données ouvertes sont pour tous. Les offres ajoutent seulement des outils.",
  free:"Gratuit pour toujours",name:{silver:"Argent",gold:"Or",diamond:"Diamant"},
  tag:{silver:"Tout le monde commence ici",gold:"Se gagne au talent",diamond:"Pour créateurs et devs"},
  price:{silver:"0",gold:"Prix bientôt",diamond:"Prix bientôt"},
  all:{gold:"Toute l'offre Argent",diamond:"Toute l'offre Or"},
  f:{predictions:"Pronos IA scellés pour tous les matchs",record:"Bilan public : réussites et erreurs",open_data:"Données ouvertes (CSV, CC BY 4.0)",
   slips:"Tes listes de pronos et tes pronos scellés",rankings:"Classements, divisions et badges",go:"Page rapide pour les lives",
   value_push:"Alerte sur ton téléphone quand l'IA est en fort désaccord avec le marché",brief:"Brief du matin : ta forme, ton marché le plus faible, le plus grand désaccord IA–marché du jour",history:"Tout l'historique de tes pronos",
   mirror:"Miroir de calibration : quand tu dis 70 %, que se passe-t-il vraiment",csv:"Export CSV de ton bilan",
   api:"Clé API des pronos scellés",early_seal:"Notification dès qu'un prono est scellé",creator_tools:"Outils live pour streamers",white_label:"Widget sans marque HADAF"},
  rule:"🔒 Pronos scellés, bilan et données ouvertes : gratuits pour toujours en Argent, jamais réservés à une offre.",
  now:"Ton offre actuelle",always:"À toi pour toujours",
  start:"Commencer gratuitement",soon:"Bientôt",earn:"Gagne-la gratuitement au talent : atteins la division Or ce mois-ci.",earnLink:"Voir où j'en suis",
  paidLater:"Plus tard, elle sera aussi payante (prix pas encore fixé).",popular:"La plus demandée",proofTag:"Preuve",
  proof:"Nous ne vendons pas de « tickets garantis ». Aucune offre ne garantit un résultat.",legal:"HADAF est un site de pronostics et d'analyse, pas de paris : aucune mise, aucun gain en argent, aucun lien vers un site de paris.",
  foot:"Pronostics sportifs uniquement · sans paris",
  buy:"S'abonner",dzd:"DA / mois",test:"Tester le paiement (mode test, sans argent réel)",ok:"✅ Paiement reçu. Ton offre s'active dans une minute, visible sur ton profil.",okTest:"✅ Paiement de test terminé (aucun dinar débité). L'offre s'active dans une minute.",fail:"Le paiement n'a pas abouti et rien n'a été débité. Tu peux réessayer quand tu veux."},
 en:{t:"The HADAF club",s:"Proof stays free: every sealed forecast, the public record and the open data are for everyone. Plans only add tools.",
  free:"Free forever",name:{silver:"Silver",gold:"Gold",diamond:"Diamond"},
  tag:{silver:"Everyone starts here",gold:"Earned by skill",diamond:"For creators and developers"},
  price:{silver:"0",gold:"Price coming soon",diamond:"Price coming soon"},
  all:{gold:"Everything in Silver",diamond:"Everything in Gold"},
  f:{predictions:"Sealed AI forecasts for every match",record:"Public record: hits and misses",open_data:"Open data (CSV, CC BY 4.0)",
   slips:"Your pick lists and sealed picks",rankings:"Leaderboards, divisions and badges",go:"Fast page for live streams",
   value_push:"Phone alert when the AI strongly disagrees with the market",brief:"Morning brief: your form, your weakest market, today's biggest AI–market disagreement",history:"Your full forecast history",
   mirror:"Calibration mirror: when you say 70%, what really happens",csv:"CSV export of your own record",
   api:"API key for sealed forecasts",early_seal:"Notification the moment a forecast is sealed",creator_tools:"Live tools for streamers",white_label:"Widget without HADAF branding"},
  rule:"🔒 Sealed forecasts, the record and the open data: free forever in Silver, never locked behind a plan.",
  now:"Your current tier",always:"Always yours",
  start:"Start free",soon:"Soon",earn:"Earn it free by skill: reach the Gold division this month.",earnLink:"See my progress",
  paidLater:"Later it can also be paid for (price not decided yet).",popular:"Most wanted",proofTag:"Proof",
  proof:"We don't sell \"guaranteed tips\". No plan guarantees a result.",legal:"HADAF is a forecasting and analytics site, not betting: no stakes, no cash prizes, no links to betting sites.",
  foot:"Sports forecasts only · no betting",
  buy:"Subscribe",dzd:"DZD / month",test:"Try checkout (test mode, no real money)",ok:"✅ Payment received. Your plan turns on within a minute; see it on your profile.",okTest:"✅ Test payment done (no dinar charged). The plan turns on within a minute.",fail:"The payment didn't go through and nothing was charged. You can try again any time."}};

/** سطور الكارتة: ميزات الباقة من FEATURES برك. في الفضية، الدليل (ALWAYS_FREE) يجي الأول ومعلّم. */
export function tierLines(plan:Plan):{f:Feature;proof:boolean}[]{
  const fs=featuresOf(plan);
  const first=fs.filter(f=>ALWAYS_FREE.includes(f)),rest=fs.filter(f=>!ALWAYS_FREE.includes(f));
  return [...first,...rest].map(f=>({f,proof:ALWAYS_FREE.includes(f)&&FEATURES[f]==="silver"}));
}
