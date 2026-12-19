// فكرة 022 «سجلي مثبوت»: أي واحد يحط ملف CSV تاع لاعب ويشوف في ثانيتين واش HADAF صدّراتو وواش تبدّل.
// الحساب في المتصفح (components/ledger/RecordCheck)، السيرفر يشوف غير البصمة. ما نوريو حتى اسم: التوقعات تاع اللاعب، الملف هو اللي يحكي.
import {getLang} from "@/lib/lang";
import {dirOf} from "@/lib/i18n";
import RecordCheck,{type RecordCheckLabels} from "@/components/ledger/RecordCheck";

type Lg="ar"|"fr"|"en";
const T:Record<Lg,{title:string;intro:string;note:string;back:string;L:RecordCheckLabels}>={
  ar:{title:"تحقّق من سجل لاعب",
    intro:"عندك ملف CSV قالك صاحبو «هذا سجلي في HADAF»؟ حطّو هنا. البصمة تتحسب في التيليفون تاعك، الملف ما يطلعش. من بعد نقولولك واش HADAF هي اللي صدّراتو وواش تبدّل.",
    note:"هادي توقعات اللاعب، ماشي توقعات الـ AI. HADAF ما يوريش شكون صاحب الملف. توقعات الـ AI عندها الدليل تاعها:",
    back:"دليل توقعات الـ AI",
    L:{pick:"اختار الملف (.csv)",pickHint:"الملف اللي خرج من «سجلك الشخصي CSV» في صفحتك",working:"نحسبو البصمة…",
      ok:"هذا الملف خرج من HADAF نهار {date} (بتوقيت الجزائر)، وما تبدّل حتى حرف.",
      sum:"فيه {rows} توقع، من {from} حتى {to}: صاب {right} من {settled} محسومين، و {open} مازال ما تحسموش.",
      noSettled:"فيه {rows} توقع، مازال حتى واحد ما تحسم.",
      changed:"ما لقيناش هذا الملف عندنا. يا تبدّل بعد ما خرج (حتى حرف واحد، ولا تحلّ وتسجّل في Excel)، يا خرج قبل 19/12/2026 وقت ما بدا الإثبات.",
      tip:"للاعب: ابعث الملف كيما حمّلتو، بلا ما تحلّو وتسجّلو في Excel ولا Sheets.",
      down:"التحقق ماشي متوفر دركا. عاود من بعد شوية.",notCsv:"هذا ماشي ملف سجل من HADAF (الأعمدة ماشي هوما).",
      hash:"البصمة (sha256)",again:"جرّب ملف آخر"}},
  fr:{title:"Vérifier le bilan d'un joueur",
    intro:"Quelqu'un t'envoie un CSV en disant « voici mon bilan HADAF » ? Dépose-le ici. L'empreinte est calculée sur ton téléphone, le fichier ne part nulle part. On te dit ensuite si HADAF l'a bien exporté et s'il a été modifié.",
    note:"Ce sont les pronos du joueur, pas ceux de l'IA. HADAF n'affiche pas qui est le propriétaire. Les pronos de l'IA ont leur propre preuve :",
    back:"Preuve des pronos de l'IA",
    L:{pick:"Choisir le fichier (.csv)",pickHint:"Le fichier issu de « Ton bilan en CSV » sur ta page",working:"Calcul de l'empreinte…",
      ok:"Ce fichier a été exporté par HADAF le {date} (heure d'Alger) et n'a pas changé d'un caractère.",
      sum:"{rows} pronos, du {from} au {to} : {right} justes sur {settled} réglés, {open} encore ouverts.",
      noSettled:"{rows} pronos, aucun encore réglé.",
      changed:"Ce fichier est inconnu chez nous. Soit il a été modifié après l'export (un seul caractère, ou ouvert puis réenregistré dans Excel), soit il date d'avant le 19/12/2026, début de la preuve.",
      tip:"Pour le joueur : envoie le fichier tel que téléchargé, sans l'ouvrir et le réenregistrer dans Excel ou Sheets.",
      down:"Vérification indisponible pour l'instant. Réessaie dans un moment.",notCsv:"Ce n'est pas un bilan HADAF (les colonnes ne correspondent pas).",
      hash:"Empreinte (sha256)",again:"Essayer un autre fichier"}},
  en:{title:"Check a player's record",
    intro:"Someone sent you a CSV saying \"this is my HADAF record\"? Drop it here. The fingerprint is computed on your phone; the file goes nowhere. Then we tell you whether HADAF exported it and whether it was changed.",
    note:"These are the player's picks, not the AI's. HADAF does not show who owns the file. The AI's forecasts have their own proof:",
    back:"Proof of the AI's forecasts",
    L:{pick:"Choose the file (.csv)",pickHint:"The file from \"Your record as CSV\" on your page",working:"Computing the fingerprint…",
      ok:"This file was exported by HADAF on {date} (Algiers time) and not one character has changed.",
      sum:"{rows} picks, {from} to {to}: right {right} of {settled} settled, {open} still open.",
      noSettled:"{rows} picks, none settled yet.",
      changed:"We don't know this file. Either it was changed after export (one character, or opened and re-saved in Excel), or it was exported before 19/12/2026, when proofs started.",
      tip:"For the player: send the file exactly as downloaded, without opening and re-saving it in Excel or Sheets.",
      down:"Checking is not available right now. Try again in a moment.",notCsv:"This is not a HADAF record file (the columns don't match).",
      hash:"Fingerprint (sha256)",again:"Try another file"}},
};
const pick=(l:string):Lg=>l==="ar"||l==="fr"?l:"en";
export async function generateMetadata(){const v=T[pick(await getLang())];return {title:v.title,description:v.intro}}

export default async function VerifyRecord(){
  const l=await getLang();const v=T[pick(l)];
  return <main dir={dirOf(l)} className="mx-auto max-w-xl p-4 space-y-5">
    <h1 className="text-2xl font-bold">{v.title}</h1>
    <p className="text-sm text-mute leading-6">{v.intro}</p>
    <section className="panel p-4"><RecordCheck L={v.L}/></section>
    <p className="text-xs text-mute leading-6">{v.note} <a href="/verify" className="underline inline-flex min-h-[44px] items-center">{v.back}</a></p>
  </main>;
}
