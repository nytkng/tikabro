// الباقات: تتبنى من lib/plans.ts (مصدر واحد للميزات). الدليل مجاني ديما، والدفع مازال مسكّر (PAYMENTS_LIVE=false).
import Link from "next/link";
import {getLang} from "@/lib/lang";
import {PLANS,featuresOf,PAYMENTS_LIVE,type Plan,type Feature} from "@/lib/plans";
import type {Lang} from "@/lib/i18n";

const COLOR:Record<Plan,string>={silver:"#9AA1B5",gold:"#FFB020",diamond:"#C6F432"};
type TX={t:string;s:string;free:string;name:Record<Plan,string>;price:Record<Plan,string>;all:Record<"gold"|"diamond",string>;
  f:Record<Feature,string>;start:string;soon:string;earn:string;earnLink:string;proof:string;legal:string};
const TX:Record<Lang,TX>={
 ar:{t:"الباقات",s:"الدليل مجاني ديما: كل توقع مختوم والسجل العمومي والبيانات المفتوحة لكل واحد. الباقات تزيد أدوات برك.",
  free:"مجانية للأبد",name:{silver:"فضية",gold:"ذهبية",diamond:"ماسية"},price:{silver:"0",gold:"السعر يتقرر قريبا",diamond:"السعر يتقرر قريبا"},
  all:{gold:"كل ما في الفضية",diamond:"كل ما في الذهبية"},
  f:{predictions:"توقعات الـ AI المختومة لكل الماتشات",record:"السجل العمومي: كم صاب وكم غلط",open_data:"البيانات المفتوحة (CSV، CC BY 4.0)",
   slips:"القسائم الذكية وتوقعاتك المختومة",rankings:"الترتيب والأقسام والأوسمة",go:"الصفحة السريعة للايف",
   value_push:"تنبيه في التليفون كي تبان قيمة",brief:"ملخص الصباح: فورمتك، أضعف سوق عندك، وأقوى قيمة اليوم",history:"كل تاريخ توقعاتك بلا حد",
   mirror:"مرآة المعايرة: كي تقول 70%، واش يصرى بصح",csv:"تصدير سجلك الشخصي CSV",
   api:"مفتاح API للتوقعات المختومة",early_seal:"إشعار كي يتختم التوقع",creator_tools:"أدوات اللايف للستريمرز",white_label:"ويدجت بلا علامة هدف"},
  start:"ابدأ بلاش",soon:"قريبا",earn:"الذهبية تقدر تربحها بلاش: وصّل للقسم الذهبي في صفحتك.",earnLink:"صفحتي",
  proof:"ما نبيعوش «تيكيات مضمونة». حتى باقة ما تضمن نتيجة.",legal:"هدف موقع توقعات وتحليل، ماشي مراهنة: لا رهان، لا جوائز بالدراهم، لا روابط بوكماكر."},
 fr:{t:"Offres",s:"La preuve reste gratuite : chaque prono scellé, le bilan public et les données ouvertes sont pour tous. Les offres ajoutent seulement des outils.",
  free:"Gratuit pour toujours",name:{silver:"Argent",gold:"Or",diamond:"Diamant"},price:{silver:"0",gold:"Prix bientôt",diamond:"Prix bientôt"},
  all:{gold:"Toute l'offre Argent",diamond:"Toute l'offre Or"},
  f:{predictions:"Pronos IA scellés pour tous les matchs",record:"Bilan public : réussites et erreurs",open_data:"Données ouvertes (CSV, CC BY 4.0)",
   slips:"Tickets intelligents et tes pronos scellés",rankings:"Classements, divisions et badges",go:"Page rapide pour les lives",
   value_push:"Alerte sur ton téléphone quand une value apparaît",brief:"Brief du matin : ta forme, ton marché le plus faible, la meilleure value du jour",history:"Tout l'historique de tes pronos",
   mirror:"Miroir de calibration : quand tu dis 70 %, que se passe-t-il vraiment",csv:"Export CSV de ton bilan",
   api:"Clé API des pronos scellés",early_seal:"Notification dès qu'un prono est scellé",creator_tools:"Outils live pour streamers",white_label:"Widget sans marque HADAF"},
  start:"Commencer gratuitement",soon:"Bientôt",earn:"L'offre Or peut se gagner gratuitement : atteins la division Or sur ton profil.",earnLink:"Mon profil",
  proof:"Nous ne vendons pas de « tickets garantis ». Aucune offre ne garantit un résultat.",legal:"HADAF est un site de pronostics et d'analyse, pas de paris : aucune mise, aucun gain en argent, aucun lien vers un bookmaker."},
 en:{t:"Plans",s:"Proof stays free: every sealed forecast, the public record and the open data are for everyone. Plans only add tools.",
  free:"Free forever",name:{silver:"Silver",gold:"Gold",diamond:"Diamond"},price:{silver:"0",gold:"Price coming soon",diamond:"Price coming soon"},
  all:{gold:"Everything in Silver",diamond:"Everything in Gold"},
  f:{predictions:"Sealed AI forecasts for every match",record:"Public record: hits and misses",open_data:"Open data (CSV, CC BY 4.0)",
   slips:"Smart slips and your sealed picks",rankings:"Leaderboards, divisions and badges",go:"Fast page for live streams",
   value_push:"Phone alert when a value appears",brief:"Morning brief: your form, your weakest market, today's strongest value",history:"Your full forecast history",
   mirror:"Calibration mirror: when you say 70%, what really happens",csv:"CSV export of your own record",
   api:"API key for sealed forecasts",early_seal:"Notification the moment a forecast is sealed",creator_tools:"Live tools for streamers",white_label:"Widget without HADAF branding"},
  start:"Start free",soon:"Soon",earn:"Gold can be earned for free: reach the Gold division on your profile.",earnLink:"My profile",
  proof:"We don't sell \"guaranteed tips\". No plan guarantees a result.",legal:"HADAF is a forecasting and analytics site, not betting: no stakes, no cash prizes, no bookmaker links."}};

export async function generateMetadata(){const l=await getLang();return {title:TX[l].t,description:TX[l].s};}

export default async function Pricing(){
  const l=await getLang(),T=TX[l];
  return(<>
   <h1 className="text-3xl font-bold text-white">{T.t}</h1>
   <p className="text-mute mt-2 mb-8 leading-7 max-w-xl">{T.s}</p>
   <div className="grid gap-5 md:grid-cols-3">{PLANS.map(p=>{const c=COLOR[p],paid=p!=="silver";
    return(<section key={p} className="rounded-2xl bg-card border p-6 flex flex-col" style={{borderColor:p==="gold"?c:"#1E2436"}}>
     <h2 className="text-xl font-semibold" style={{color:c}}>{T.name[p]}</h2>
     <div className="text-white my-3">{paid?<span className="text-lg font-semibold">{T.price[p]}</span>:<><span className="text-3xl font-bold"><bdi dir="ltr">0</bdi></span> <span className="text-mute text-sm">{T.free}</span></>}</div>
     <ul className="text-[15px] leading-7 text-[#C9CCE0] flex-1 list-disc ps-5 space-y-1">
      {paid&&<li className="text-mute">{T.all[p as "gold"|"diamond"]}</li>}
      {featuresOf(p).map(f=><li key={f}>{T.f[f]}</li>)}
     </ul>
     {p==="gold"&&<p className="mt-4 text-sm leading-6 text-[#E9D9B0]">{T.earn} <Link href="/me" className="underline underline-offset-4" style={{color:c}}>{T.earnLink}</Link></p>}
     {paid
      ?<button disabled={!PAYMENTS_LIVE} className="mt-5 h-12 rounded-xl font-semibold disabled:opacity-50" style={{background:c,color:"#0B0D14"}}>{T.soon}</button>
      :<Link href="/home" className="mt-5 h-12 rounded-xl font-semibold grid place-items-center" style={{background:c,color:"#0B0D14"}}>{T.start}</Link>}
    </section>)})}</div>
   <p className="text-mute text-sm mt-8 leading-6 max-w-xl">{T.proof} {T.legal}</p>
  </>);
}
