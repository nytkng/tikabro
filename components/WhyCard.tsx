// بطاقة «علاش؟»: تشرح توقع الـ AI في جمل بسيطة، من نفس الأرقام اللي يستعملها النموذج.
import {db} from "@/lib/db";
import {teamIds} from "@/lib/feed";
import type {Match} from "@/lib/types";
import {t,type Lang} from "@/lib/i18n";
import {whyLines} from "@/lib/matchView";
// الأسطر من lib/matchView (whyLines): نفس النسب اللي في البطاقة الذهبية، لأن الصفحة تعطينا m بعد applySeal.
export default async function WhyCard({m,sportPath,eid,lang="ar"}:{m:Match;sportPath:string;eid:string;lang?:Lang}){
  const p=m.probs;if(!p)return null;
  const ids=await teamIds(eid).catch(()=>null);
  let eh:number|null=null,ea:number|null=null,nh=0,na=0;
  if(ids){const r=await db<{key:string;elo:number;n:number}[]>(`team_ratings?key=in.(${encodeURIComponent(`"${sportPath}:${ids.h}","${sportPath}:${ids.a}"`)})&select=key,elo,n`);
    for(const x of r||[]){if(x.key.endsWith(":"+ids.h)){eh=x.elo;nh=x.n}else{ea=x.elo;na=x.n}}}
  const lines=whyLines(m,{eh,ea,nh,na},lang);
  return(<section className="panel invite p-5">
    <h2 className="font-display text-xl text-white mb-4 flex items-center gap-2"><i aria-hidden className="w-1.5 h-5 rounded-full bg-draw"/>{t(lang,"w.title")}</h2>
    <ol className="steps flex flex-col gap-4 text-sm text-[#C9CCE0] leading-7">{lines.slice(0,4).map((t,i)=><li key={i}><b>{i+1}</b><span className="pt-0.5">{t}</span></li>)}</ol>
    <p className="text-xs text-mute mt-3">{t(lang,"w.note")}</p>
  </section>);
}
