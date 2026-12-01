// ويدجت مضمّن (iframe): توقع الـ AI لمباراة واحدة. بلا كوكيز ولا بيانات مستخدمين.
export const dynamic="force-dynamic";
import {matchFromDB} from "@/lib/feed";
import {t,isLang,type Lang} from "@/lib/i18n";

export default async function Embed({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{lang?:string}>}){
  const {id}=await params;const sp=await searchParams;
  const lang:Lang=isLang(sp.lang)?sp.lang:"en";
  const m=/^[\w.:-]{1,40}$/.test(id)?await matchFromDB(id).catch(()=>null):null;
  const link=`https://tikabro.thenytkng.workers.dev/match/${encodeURIComponent(id)}`;
  const p=m?.probs;
  const rows:[string,number][]=p?[[m!.home,p.h],[t(lang,"ai.out.draw"),p.d],[m!.away,p.a]]:[];
  return(<div dir={lang==="ar"?"rtl":"ltr"} className="bg-[#0B0D14] text-white font-sans p-4 min-h-screen box-border">
    <p className="text-xs text-[#9AA1B5]">{t(lang,"emb.ai")}</p>
    {m?<>
      <a href={link} target="_blank" rel="noopener" className="block font-semibold mt-1 hover:underline">{m.home} – {m.away}</a>
      <div className="mt-3 flex flex-col gap-2">{rows.map(([k,v])=><div key={k} className="text-sm">
        <div className="flex justify-between text-[#C9CCE0]"><span>{k}</span><b dir="ltr" className="tabular-nums text-white">{v}%</b></div>
        <div className="h-2 rounded-full bg-[#1E2436] mt-1 overflow-hidden"><i className="block h-full bg-[#8B7CFF]" style={{width:`${v}%`}}/></div></div>)}</div>
    </>:<p className="text-sm text-[#9AA1B5] mt-2">—</p>}
    <a href="https://tikabro.thenytkng.workers.dev" target="_blank" rel="noopener" className="block text-xs text-[#9AA1B5] mt-4 underline">{t(lang,"emb.powered")}</a>
  </div>);
}
