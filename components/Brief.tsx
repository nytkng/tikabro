// ملخص الصباح (V6 §4.5): ثلاث جمل. الأولى للجميع، والجوج الأخرين للذهبية (تتربح بلاش في مشوار الذهبية).
import {t,type Lang} from "@/lib/i18n";
import {leagueName} from "@/lib/leagueName";
import type {Form,Weak} from "@/lib/brief";
export type TopValue={home:string;away:string;pick:string;ai:number;mk:number;href:string}|null;
export default function Brief({lang,form,weak,top,gold}:{lang:Lang;form:Form;weak:Weak;top:TopValue;gold:boolean}){
  const T=(k:Parameters<typeof t>[1],v?:Record<string,string|number>)=>t(lang,k,v);
  const pc=(x:number)=>Math.round(x*100);
  const s1=form.n<3?T("br.form_few"):T(form.overall!==null&&form.hits/form.n>=form.overall?"br.form_up":"br.form_down",{h:form.hits,n:form.n,o:form.overall===null?"—":pc(form.overall)});
  const s2=weak?T("br.weak",{l:leagueName(weak.league),h:weak.hits,n:weak.n}):T("br.weak_none");
  return <section className="panel p-5">
    <h2 className="font-display text-xl text-white mb-3 flex items-center gap-2"><i aria-hidden className="w-1.5 h-5 rounded-full bg-[#FFB020]"/>{T("br.h")}</h2>
    <ol className="flex flex-col gap-2.5 text-[15px] leading-7 text-[#C9CCE0] list-decimal ps-5">
      <li>{s1}</li>
      {gold?<>
        <li>{s2}</li>
        <li>{top?<>{T("br.value",{m:`${top.home} – ${top.away}`,p:top.pick})} <bdi dir="ltr">{pc(top.ai)}%</bdi> {T("br.vs_mk")} <bdi dir="ltr">{pc(top.mk)}%</bdi>. <a href={top.href} className="underline underline-offset-4 text-[#C6F432]">{T("br.open")}</a></>:T("br.value_none")}</li>
      </>:<li className="list-none -ms-5 mt-1 rounded-xl border border-[#FFB020]/30 bg-[#FFB020]/[0.06] p-3 text-sm text-[#E9D9B0]">🔒 {T("br.locked")}</li>}
    </ol>
    <p className="text-[11px] text-mute mt-3 leading-5">{T("br.note")}</p>
  </section>;
}
