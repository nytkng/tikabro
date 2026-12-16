// حلقة نسبة الصح (V13-6): SVG خالص، تتعبّى مرة وحدة (تتطفى مع reduced-motion و lite).
import {ringDash} from "@/lib/ledger";
export default function LedgerRing({value,label,sub,size=156,aria}:{value:number;label:string;sub:string;size?:number;aria:string}){
  const r=62,{dash}=ringDash(value,r);
  return <div className="relative shrink-0" style={{width:size,height:size}} role="img" aria-label={aria}>
    <svg viewBox="0 0 160 160" className="block w-full h-full" aria-hidden="true">
      <defs><linearGradient id="ldg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E5F99A"/><stop offset="1" stopColor="#C6F432"/></linearGradient></defs>
      <circle cx="80" cy="80" r={r} fill="none" stroke="#FF4D4D" strokeOpacity=".22" strokeWidth="12"/>
      <circle className="ldg-ring" cx="80" cy="80" r={r} fill="none" stroke="url(#ldg-g)" strokeWidth="12" strokeLinecap="round" strokeDasharray={dash} transform="rotate(-90 80 80)"/>
    </svg>
    <div className="absolute inset-0 grid place-items-center text-center">
      <span><b className="block font-display text-[44px] leading-none text-white tabular-nums"><bdi dir="ltr">{Math.round(value*100)}%</bdi></b>
        <span className="block text-[11px] text-[#C6F432] font-semibold mt-1">{label}</span>
        <span className="block text-[10px] text-mute mt-0.5 leading-4"><bdi dir="ltr">{sub}</bdi></span></span>
    </div>
  </div>;
}
