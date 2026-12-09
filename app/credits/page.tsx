// صفحة الحقوق (V7 #7): كل مصدر صور أو بيانات، الرخصة تاعو، ووين يتستعمل. القائمة من lib/assetHosts.ts.
import {ASSET_HOSTS,OUR_ART} from "@/lib/assetHosts";
import {getLang} from "@/lib/lang";
const TX={ar:{t:"الحقوق والمصادر",d:"هدف ما يستعمل حتى صورة بلا رخصة واضحة. هذي كل المصادر، وشنو ناخذو منها، وبأي رخصة.",img:"مصادر الصور",art:"شغلنا والخطوط والبيانات",faces:"ما نستعملوش صور وجوه اللاعبين: عندهم حقوق على صورتهم. في التشكيلات نرسمو قمصان بألوان الفرق.",contact:"عندك ملاحظة على صورة؟ ابعث لـ"},
 fr:{t:"Crédits et sources",d:"HADAF n'utilise aucune image sans licence claire. Voici chaque source, ce qu'on en prend et sous quelle licence.",img:"Sources d'images",art:"Nos créations, polices et données",faces:"Nous n'utilisons pas de photos de joueurs : leur image est protégée. Les compositions utilisent des maillots dessinés aux couleurs des clubs.",contact:"Une remarque sur une image ? Écris à"},
 en:{t:"Credits and sources",d:"HADAF uses no image without a clear licence. Here is every source, what we take from it and under which licence.",img:"Image sources",art:"Our own art, fonts and data",faces:"We do not use photos of players: their image is protected. Line-ups use jerseys drawn in each club's colours.",contact:"A concern about an image? Write to"}};
export async function generateMetadata(){const l=await getLang();return {title:(TX[l as keyof typeof TX]||TX.ar).t}}
export default async function Credits(){
  const l=await getLang();const L=(l in TX?l:"ar") as keyof typeof TX;const tx=TX[L];
  return <div className="flex flex-col gap-5" dir={L==="ar"?"rtl":"ltr"}>
    <header className="panel p-5"><h1 className="font-display text-3xl text-white">{tx.t}</h1><p className="text-mute text-sm mt-2 leading-6">{tx.d}</p><p className="text-sm text-white mt-3 leading-6">{tx.faces}</p></header>
    <section className="panel p-5"><h2 className="text-lg font-semibold text-white mb-3">{tx.img}</h2>
      <ul className="flex flex-col gap-3">{ASSET_HOSTS.map(h=><li key={h.host} className="text-sm leading-6"><b dir="ltr" className="text-[#C6F432]">{h.host}</b><div className="text-white">{h.what}</div><div className="text-mute text-xs">{h.licence} · <a className="underline" href={h.link} rel="noopener nofollow">{h.link.replace("https://","")}</a></div></li>)}</ul></section>
    <section className="panel p-5"><h2 className="text-lg font-semibold text-white mb-3">{tx.art}</h2>
      <ul className="flex flex-col gap-2 text-sm text-white leading-6" dir="ltr">{OUR_ART.map(x=><li key={x}>{x}</li>)}</ul></section>
    <p className="text-xs text-mute">{tx.contact} <a className="underline" href="mailto:thenytkng@gmail.com">thenytkng@gmail.com</a></p>
  </div>;
}
