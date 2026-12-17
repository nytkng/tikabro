// مخطط الموثوقية (V13-6): كل نقطة = خانة احتمال. x = واش قال الـ AI، y = واش صرا فعلا. القطر = معايرة كاملة.
// حجم النقطة مع عدد الماتشات (n). SVG خالص، و"شوف كجدول" بـ <details> بلا JavaScript.
import {reliabilityPoints,calibrationGap,type RawBin} from "@/lib/ledger";
type Tx={title:string;note:string;said:string;happened:string;table:string;range:string;n:string;gap:string;small:string;aria:string};
export default function Reliability({bins,tx}:{bins:RawBin[]|null|undefined;tx:Tx}){
  const pts=reliabilityPoints(bins);if(!pts.length)return null;
  const gap=calibrationGap(pts);
  const L=34,T=10,S=220,W=L+S+12,H=T+S+30;
  const X=(v:number)=>L+v*S,Y=(v:number)=>T+(1-v)*S;
  const ticks=[0,.25,.5,.75,1];
  const P=(v:number)=><bdi dir="ltr">{Math.round(v*100)}%</bdi>;
  return <section className="panel p-5" aria-labelledby="rel-h">
    <h2 id="rel-h" className="text-lg font-semibold text-white mb-1">{tx.title}</h2>
    <p className="text-sm text-mute leading-7 mb-4">{tx.note}</p>
    <figure dir="ltr" className="mx-auto max-w-[340px]">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto" role="img" aria-label={tx.aria}>
        <rect x={L} y={T} width={S} height={S} rx="6" fill="#FFFFFF05" stroke="#FFFFFF10"/>
        {ticks.map(v=><g key={v}>
          <line x1={L} x2={L+S} y1={Y(v)} y2={Y(v)} stroke="#FFFFFF0D"/><line y1={T} y2={T+S} x1={X(v)} x2={X(v)} stroke="#FFFFFF0D"/>
          <text x={L-6} y={Y(v)+3} fontSize="9" fill="#A3A6A0" textAnchor="end">{v*100}</text>
          <text x={X(v)} y={T+S+13} fontSize="9" fill="#A3A6A0" textAnchor="middle">{v*100}</text></g>)}
        <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(1)} stroke="#FFB020" strokeOpacity=".7" strokeDasharray="4 4"/>
        <polyline points={pts.map(p=>`${X(p.said).toFixed(1)},${Y(p.happened).toFixed(1)}`).join(" ")} fill="none" stroke="#C6F432" strokeOpacity=".35" strokeWidth="1.5"/>
        {pts.map(p=><circle key={p.i} cx={X(p.said)} cy={Y(p.happened)} r={p.r} fill={p.n<20?"none":"#C6F432"} fillOpacity=".85" stroke="#C6F432" strokeWidth="1.5">
          <title>{`${p.i*10}–${p.i*10+10}%: ${Math.round(p.said*100)}% → ${Math.round(p.happened*100)}% (n=${p.n})`}</title></circle>)}
        <text x={L+S/2} y={H-2} fontSize="10" fill="#C9CBC5" textAnchor="middle">{tx.said}</text>
        <text x={10} y={T+S/2} fontSize="10" fill="#C9CBC5" textAnchor="middle" transform={`rotate(-90 10 ${T+S/2})`}>{tx.happened}</text>
      </svg>
    </figure>
    <p className="text-xs text-mute leading-6 mt-3">{gap!=null&&<>{tx.gap} <b className="text-white"><bdi dir="ltr">{gap.toFixed(1)}</bdi></b> · </>}{tx.small}</p>
    <details className="mt-3 group">
      <summary className="cursor-pointer text-sm text-[#C6F432] underline underline-offset-4 min-h-[44px] flex items-center">{tx.table}</summary>
      <div className="overflow-x-auto mt-2"><table className="w-full text-sm tabular-nums">
        <thead><tr className="text-xs text-mute"><th className="text-start font-normal pb-2">{tx.range}</th><th className="font-normal pb-2">{tx.said}</th><th className="font-normal pb-2">{tx.happened}</th><th className="font-normal pb-2">{tx.n}</th></tr></thead>
        <tbody>{pts.map(p=><tr key={p.i} className="border-t border-line"><td className="py-2"><bdi dir="ltr">{p.i*10}–{p.i*10+10}%</bdi></td>
          <td className="py-2 text-center">{P(p.said)}</td><td className="py-2 text-center text-white">{P(p.happened)}</td><td className="py-2 text-center text-mute"><bdi dir="ltr">{p.n.toLocaleString("en-US")}</bdi></td></tr>)}</tbody>
      </table></div>
    </details>
  </section>;
}
