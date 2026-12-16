// الترحيب في 3 خطوات (V13-7): شوف توقع النهار المختوم ← تبّع ماتش مباشر ← تحقق من أول ختم.
// بلا نقاط، بلا رصيد، بلا جوائز: غير طريق قصير باش الزائر الجديد يفهم الدليل. التقدّم محفوظ في الجهاز برك.
import type {Lang} from "./i18n";

export const WELCOME_KEY="hadaf_welcome_v1";
export type StepId="motd"|"live"|"verify";
export const WELCOME_STEPS:{id:StepId;href:string;icon:string}[]=[
  {id:"motd",href:"/#motd",icon:"⭐"},
  {id:"live",href:"/?live=1",icon:"⚡"},
  {id:"verify",href:"/verify",icon:"🔒"},
];

type WT={hi:string;hiNick:string;sub:string;h:string;steps:Record<StepId,{t:string;s:string}>;done:string;of:(n:number)=>string;allDone:string};
export const WELCOME_TX:Record<Lang,WT>={
 ar:{hi:"مرحبا بيك في هدف!",hiNick:"مرحبا بيك في هدف، {n}!",sub:"هنا الـ AI يختم توقعو قبل البداية وما يقدرش يبدّلو. ثلاث خطوات صغار باش تشوف كيفاش.",
  h:"الترحيب في 3 خطوات",
  steps:{motd:{t:"شوف توقع النهار المختوم",s:"ماتش النهار وتوقع الـ AI اللي تختم قبل البداية"},
   live:{t:"تبّع ماتش مباشر",s:"النتيجة والدقيقة يتجددو وحدهم"},
   verify:{t:"تحقق من أول ختم",s:"تأكد بيدك بلي التوقع ما تبدلش من بعد"}},
  done:"تمّت",of:n=>`${n} من 3`,allDone:"كمّلت الخطوات الثلاثة. دركا راك تعرف كيفاش يخدم الدليل."},
 fr:{hi:"Bienvenue sur HADAF !",hiNick:"Bienvenue sur HADAF, {n} !",sub:"Ici, l'IA scelle son prono avant le coup d'envoi et ne peut plus le changer. Trois petites étapes pour le voir.",
  h:"Bienvenue en 3 étapes",
  steps:{motd:{t:"Voir le prono scellé du jour",s:"Le match du jour et le prono de l'IA scellé avant le coup d'envoi"},
   live:{t:"Suivre un match en direct",s:"Score et minute se mettent à jour seuls"},
   verify:{t:"Vérifier ton premier sceau",s:"Constate toi-même que le prono n'a pas changé après coup"}},
  done:"Fait",of:n=>`${n} sur 3`,allDone:"Les trois étapes sont faites. Tu sais maintenant comment fonctionne la preuve."},
 en:{hi:"Welcome to HADAF!",hiNick:"Welcome to HADAF, {n}!",sub:"Here the AI seals its forecast before kick-off and can't change it. Three small steps to see how.",
  h:"Your 3-step welcome",
  steps:{motd:{t:"See today's sealed forecast",s:"The match of the day and the AI forecast sealed before kick-off"},
   live:{t:"Follow a live match",s:"Score and minute update by themselves"},
   verify:{t:"Verify your first seal",s:"Check for yourself that the forecast never changed afterwards"}},
  done:"Done",of:n=>`${n} of 3`,allDone:"All three steps done. Now you know how the proof works."},
};

/** يقرا التقدّم من نص localStorage (ولا null). أي حاجة غريبة = ما كاين والو. */
export function parseDone(raw:string|null):StepId[]{
  try{const a=JSON.parse(raw||"[]");return Array.isArray(a)?WELCOME_STEPS.map(s=>s.id).filter(id=>a.includes(id)):[]}catch{return []}
}
