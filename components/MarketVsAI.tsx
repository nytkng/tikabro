// الـ AI ضد تقدير السوق لهذا الماتش (الاثنين مختومين قبل البداية). كي يخالف الـ AI السوق بـ 8 نقاط ولا أكثر: "خلاف واضح". السوق للمقارنة برك.
type Lang="ar"|"fr"|"en";
const T={
 ar:{t:"الـ AI ضد السوق",ai:"الـ AI",mk:"السوق",v:(o:React.ReactNode,d:React.ReactNode)=><>الـ AI يعطي لـ {o} {d} نقاط أكثر من تقدير السوق: خلاف واضح.</>,none:"الـ AI والسوق متفقين تقريبا.",note:"تقدير السوق للمقارنة برك، مختوم مع التوقع. الخلاف مرات يصيب فيه الـ AI ومرات يغلط: شوف ساحة النماذج في صفحة الذكاء الاصطناعي.",h:"المضيف",d:"تعادل",a:"الضيف"},
 fr:{t:"IA vs marché",ai:"IA",mk:"Marché",v:(o:React.ReactNode,d:React.ReactNode)=><>L'IA donne {d} points de plus que l'estimation du marché à {o} : désaccord net.</>,none:"L'IA et le marché sont presque d'accord.",note:"Estimation du marché, pour comparaison seulement, scellée avec le prono. Dans un désaccord, l'IA a parfois raison, parfois tort : voir l'arène des modèles.",h:"Domicile",d:"Nul",a:"Extérieur"},
 en:{t:"AI vs the market",ai:"AI",mk:"Market",v:(o:React.ReactNode,d:React.ReactNode)=><>The AI gives {o} {d} points more than the market estimate: a clear disagreement.</>,none:"The AI and the market roughly agree.",note:"Market estimate, for comparison only, sealed with the forecast. When they disagree the AI is sometimes right, sometimes wrong: see the model arena.",h:"Home",d:"Draw",a:"Away"}};
export default function MarketVsAI({lang,home,away,ai,mkt}:{lang:string;home:string;away:string;ai:[number,number,number];mkt:[number,number|null,number]}){
  const tx=T[(lang as Lang)]||T.ar;
  const rows:[string,number,number|null][]=[[home,ai[0],mkt[0]],...(mkt[1]!=null&&ai[1]>0?[[tx.d,ai[1],mkt[1]] as [string,number,number]]:[]),[away,ai[2],mkt[2]]];
  const gaps=rows.filter(r=>r[2]!=null).map(r=>({o:r[0],d:Math.round((r[1]-(r[2] as number))*100)})).sort((a,b)=>b.d-a.d);
  const val=gaps[0]&&gaps[0].d>=8?gaps[0]:null;
  return <section className="panel p-5 sm:p-6" aria-label={tx.t}>
    <h2 className="font-display text-xl text-white mb-4">{tx.t}</h2>
    <ul className="flex flex-col gap-3">{rows.map(([o,a,m])=>{const A=Math.round(a*100),M=m==null?null:Math.round(m*100);
      return <li key={o} className="text-sm"><div className="flex justify-between mb-1"><span className="truncate"><bdi>{o}</bdi></span>
        <span className="tabular-nums text-xs"><span className="text-[#C6F432]">{tx.ai} <bdi dir="ltr">{A}%</bdi></span><span className="text-mute"> · {tx.mk} <bdi dir="ltr">{M??"—"}%</bdi></span></span></div>
        <div className="relative h-2 rounded-full bg-white/5"><span className="absolute inset-y-0 start-0 rounded-full bg-[#C6F432]" style={{width:A+"%"}}/>
          {M!=null&&<span className="absolute -top-1 -bottom-1 w-0.5 bg-white" style={{insetInlineStart:M+"%"}} aria-hidden/>}</div></li>})}</ul>
    <p className={"mt-4 text-sm "+(val?"text-[#FFB020]":"text-mute")}>{val?tx.v(<b className="font-semibold"><bdi>{val.o}</bdi></b>,<bdi dir="ltr">{val.d}</bdi>):tx.none}</p>
    <p className="mt-2 text-[11px] text-mute leading-5">{tx.note}</p>
  </section>;
}
