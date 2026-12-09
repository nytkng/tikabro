// ويدجات "النوتش" (V7 #6، الصورة 4): كروت سودة بلسان فوق، أرقام كبار رقيقة، وشريط نيون يحمل المعلومة.
// قبل الماتش: العد التنازلي + ثقة الـ AI. وقت الماتش: الدقيقة والنتيجة. خادم برك، والعد التنازلي مكون Countdown الموجود.
import Countdown from "@/components/ui/Countdown";
import type {Lang} from "@/lib/i18n";
function Notch({label,children,strip,stripColor="#C6F432"}:{label:string;children:React.ReactNode;strip:React.ReactNode;stripColor?:string}){
  return <div className="notch-w flex-1 min-w-0">
    <div className="notch-tab"><span>{label}</span></div>
    <div className="notch-body">
      {children}
      <div className="notch-strip" style={{background:stripColor}}>{strip}</div>
    </div>
  </div>;
}
export default function NotchWidgets({lang,kickoff,state,clock,score,pct,pick,sealed}:{lang:Lang;kickoff:string;state:string;clock?:string|null;score?:[number,number]|null;pct:number;pick:string;sealed:boolean}){
  const L3=(ar:string,fr:string,en:string)=>lang==="fr"?fr:lang==="en"?en:ar;
  const live=state==="live",post=state==="post";
  const t=new Date(kickoff).toLocaleTimeString(lang==="en"?"en-GB":"fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Algiers"});
  const conf=pct>=60?L3("ثقة عالية","Confiance forte","High confidence"):pct>=45?L3("ثقة متوسطة","Confiance moyenne","Medium confidence"):L3("ماتش مفتوح","Match ouvert","Open match");
  return <section className="flex gap-2.5" aria-label={L3("ملخص سريع","Résumé rapide","Quick summary")}>
    {live||post?<Notch label={live?L3("مباشر","En direct","Live"):L3("النهاية","Terminé","Full time")} stripColor={live?"#FF4D4D":"#F5F6F2"}
        strip={<span className="flex items-center gap-2">{live&&<i className="live-dot w-2 h-2 rounded-full bg-[#0B0C09] inline-block"/>}{live?(clock||L3("جاري","En cours","In play")):L3("النتيجة النهائية","Score final","Final score")}</span>}>
        <b dir="ltr" className="notch-num">{score?`${score[0]}:${score[1]}`:"–"}</b>
      </Notch>
     :<Notch label={L3("البداية","Coup d'envoi","Kick-off")} strip={<span className="flex items-center justify-between gap-2 w-full"><span>{sealed?L3("مختوم 🔒","Scellé 🔒","Sealed 🔒"):L3("يتختم قبل البداية","Scellé avant le match","Sealed before kick-off")}</span><b dir="ltr">{t}</b></span>}>
        <Countdown lang={lang} to={kickoff} className="notch-num block"/>
      </Notch>}
    <Notch label={L3("ثقة الـ AI","Confiance IA","AI confidence")} stripColor="#B9F0FF" strip={<span className="truncate"><bdi>{pick}</bdi> · {conf}</span>}>
      <b dir="ltr" className="notch-num">{pct}<small className="text-[0.45em] align-top ms-0.5 text-mute">%</small></b>
      <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden"><i className="block h-full rounded-full bg-[#B9F0FF]" style={{width:`${Math.min(100,Math.max(0,pct))}%`}}/></div>
    </Notch>
  </section>;
}
