// فلترة بسيطة للتعليقات: روابط، أرقام، إيميلات، سب، رهان.
const norm=(s:string)=>s.toLowerCase().normalize("NFKC").replace(/[ً-ٟـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
const LINK=/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|me|dz|fr|xyz|ly|gg|co|app|link|bet|tk|ru)\b|t\.me|wa\.me|bit\.ly)/i;
const EMAIL=/[^\s@]+@[^\s@]+\.[^\s@]+/;
// رقم هاتف = 9 أرقام ولا كثر (0550 12 34 56، +213 ...). تاريخ كيما 09.12.2026 (8 أرقام) ماشي هاتف.
const PHONE=/\+?[0-9٠-٩][0-9٠-٩\s.\-]{7,}[0-9٠-٩]/g;
const isPhone=(s:string)=>(s.match(PHONE)??[]).some(m=>(m.match(/[0-9٠-٩]/g)??[]).length>=9);
// أسماء مواقع الرهان: نشوفوها حتى كي يفرّقوها بالفراغات ("1 x bet").
const BRANDS=["1xbet","melbet","betwinner","bet365","linebet"];
const BAD=["paris sportif","parieur","pari ","مراهنه","مراهنات","رهان","رهانات","بيت وينر",
 "fuck","shit","bitch","asshole","motherfucker","putain","salope","connard","encule","enculé","pute","merde","nique","ntm",
 "زمل","قحبه","كلب","حمار","نيك","زبي","طحان","شرموط","منيوك","خرا"];
// الكلمات العربية القصيرة نقبلوها كاملة ولا بسوابق التعريف والعطف ("الرهان"، "والرهان"، "بالرهان")، باش "قلب" و"كلبي" ما يتحبسوش.
const AR_PRE=["","ال","وال","بال","فال","لل","و"];
const AR=/[؀-ۿ]/;
import {t,type Lang} from "./i18n";
export function checkComment(raw:string,lang:Lang="ar"):string|null{
  const s=raw.trim();
  if(!s||s.length>280)return t(lang,"cm.len");
  if(LINK.test(s))return t(lang,"cm.link");
  if(EMAIL.test(s))return t(lang,"cm.email");
  if(isPhone(s))return t(lang,"cm.phone");
  const n=" "+norm(s).replace(/[^\p{L}\p{N}]+/gu," ")+" ";
  const squash=n.replace(/\s+/g,"");
  if(BRANDS.some(b=>squash.includes(b)))return t(lang,"cm.bad");
  if(BAD.some(w=>{const k=norm(w).trim();
    if(k.length>4)return n.includes(k);
    return (AR.test(k)?AR_PRE:[""]).some(p=>n.includes(" "+p+k+" "));
  }))return t(lang,"cm.bad");
  return null;
}
