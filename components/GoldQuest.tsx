// مشوار الذهبية (فكرة 005): قداش باقي باش يربح اللاعب الذهبية بلاش هذا الشهر. نفس عتبات القسم (10 توقعات، متوسط ≥ 1) من lib/plans.
import {GOLD_MIN_N,GOLD_MIN_MEAN,type GoldProgress} from "@/lib/plans";
import {t,type Lang} from "@/lib/i18n";
export default function GoldQuest({lang,gq}:{lang:Lang;gq:GoldProgress}){
  const T=(k:Parameters<typeof t>[1],v?:Record<string,string|number>)=>t(lang,k,v);
  return(
   <div className="mt-4 rounded-xl border border-[#FFB020]/30 bg-[#FFB020]/[0.06] p-4">
       <p className="text-sm font-semibold text-[#FFB020]">{T("me.gq_h")}</p>
       {gq.earned?<p className="text-sm text-white mt-2 leading-6">✨ {T("me.gq_done")} <a href="/pricing" className="underline underline-offset-4 text-[#FFB020]">{T("me.gq_more")}</a></p>:<>
        {([[T("me.gq_picks"),Math.min(1,gq.n/GOLD_MIN_N),`${Math.min(gq.n,GOLD_MIN_N)} / ${GOLD_MIN_N}`],[T("me.gq_mean"),Math.max(0,Math.min(1,(gq.mean??0)/GOLD_MIN_MEAN)),`${gq.mean===null?"—":gq.mean.toFixed(1)} / ${GOLD_MIN_MEAN.toFixed(1)}`]] as const).map(([lbl,f,txt])=>
         <div key={lbl} className="mt-3"><div className="flex justify-between text-xs text-mute"><span>{lbl}</span><bdi dir="ltr" className="tabular-nums text-white">{txt}</bdi></div>
          <div className="h-2 rounded-full bg-white/[0.06] mt-1.5 overflow-hidden"><i className="block h-full rounded-full bg-[#FFB020]" style={{width:`${Math.round(f*100)}%`}}/></div></div>)}
        <p className="text-xs text-[#E9D9B0] leading-6 mt-3">{gq.needN&&gq.needMean?T("me.gq_left",{n:gq.needN,p:gq.needMean.toFixed(1)}):gq.needN?T("me.gq_left_n",{n:gq.needN}):T("me.gq_left_p",{p:gq.needMean.toFixed(1)})}</p>
       </>}
      </div>);
}
