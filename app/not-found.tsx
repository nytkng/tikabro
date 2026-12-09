// صفحة 404 بتصميم الموقع (بدل صفحة Next البيضاء)
import {getLang} from "@/lib/lang";
const T={ar:["الصفحة هذي ما كاينش","ممكن الرابط قديم ولا فيه غلطة.","رجوع للمباريات"],fr:["Page introuvable","Le lien est peut-être ancien ou erroné.","Retour aux matchs"],en:["Page not found","The link may be old or mistyped.","Back to matches"]};
export default async function NotFound(){
  const l=await getLang();const x=T[l as keyof typeof T]||T.ar;
  return <div className="min-h-[60vh] grid place-items-center text-center px-4">
    <div className="flex flex-col items-center gap-4">
      <b dir="ltr" className="font-display text-[88px] leading-none text-[#C6F432]">404</b>
      <h1 className="text-2xl font-bold text-white">{x[0]}</h1>
      <p className="text-mute">{x[1]}</p>
      <a href="/home" className="cta mt-2 px-6 h-12 inline-flex items-center rounded-full font-bold">{x[2]}</a>
    </div>
  </div>;
}
