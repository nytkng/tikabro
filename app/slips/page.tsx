// قسائمي: القسائم المحفوظة في هذا الجهاز، مع تقييم كل اختيار ومقارنة بالذكاء الاصطناعي.
import {getLang} from "@/lib/lang";
import MySlips from "@/components/MySlips";
import type {Lang} from "@/lib/i18n";
const TITLE:Record<string,string>={ar:"قسائمي",fr:"Mes tickets",en:"My slips"};
export async function generateMetadata(){const l=await getLang();return {title:TITLE[l]||TITLE.ar}}
export default async function Slips(){
  const lang=await getLang() as Lang;
  return <div className="max-w-[900px] mx-auto">
    <h1 className="font-display text-[34px] sm:text-[44px] leading-none text-white mb-3">{TITLE[lang]||TITLE.ar}</h1>
    <MySlips lang={lang}/>
  </div>;
}
