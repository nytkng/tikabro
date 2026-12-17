"use client";
// خيط التوقعات المختومة (V13-6): بطاقات ✓/✗/⏳ مع فلاتر وبحث في المتصفح على السطور المحمّلة برك (بلا طلبات جديدة).
// النصوص والتواريخ تتحضّر في الخادم؛ هنا غير الفلترة والعرض.
import {useMemo,useState} from "react";
import {filterFeed,sportsIn,type Filter,type FeedItem} from "@/lib/ledger";
export type FeedRow=FeedItem&{league:string;when:string;home:string;away:string;sh:number|null;sa:number|null;said:string;pp:number;sealed:string;hash:string|null};
export type FeedTx={title:string;note:string;all:string;strong:string;right:string;wrong:string;pending:string;search:string;shown:string;empty:string;more:string;said:string;sealed:string;verify:string;sports:Record<string,string>};
const STEP=20;
export default function LedgerFeed({rows,tx}:{rows:FeedRow[];tx:FeedTx}){
  const [f,setF]=useState<Filter>("all");const [q,setQ]=useState("");const [lim,setLim]=useState(STEP);
  const sports=useMemo(()=>sportsIn(rows),[rows]);
  const list=useMemo(()=>filterFeed(rows,f,q),[rows,f,q]);
  const chips:[Filter,string][]=[["all",tx.all],...(sports.length>1?sports.map(s=>[`sport:${s.sport}`,tx.sports[s.sport]||s.sport] as [Filter,string]):[]),["strong",tx.strong],["right","✓ "+tx.right],["wrong","✗ "+tx.wrong]];
  const pick=(k:Filter)=>{setF(k);setLim(STEP)};
  const stamp=(s:FeedRow["status"])=>s==="right"?<span className="ldg-stamp text-[#C6F432]">✓ {tx.right}</span>:s==="wrong"?<span className="ldg-stamp text-[#FF4D4D]">✗ {tx.wrong}</span>:<span className="ldg-stamp text-[#FFB020]" style={{transform:"none"}}>⏳ {tx.pending}</span>;
  return <section className="panel p-5" aria-labelledby="feed-h" id="feed">
    <h2 id="feed-h" className="text-lg font-semibold text-white mb-1">{tx.title}</h2>
    <p className="text-sm text-mute leading-7 mb-4">{tx.note}</p>
    <div className="flex gap-2 overflow-x-auto scroll-x -mx-1 px-1 pb-1" role="group" aria-label={tx.title}>
      {chips.map(([k,l])=><button key={k} type="button" className="ldg-filter" aria-pressed={f===k} onClick={()=>pick(k)}>{l}</button>)}
    </div>
    <label className="block mt-3"><span className="sr-only">{tx.search}</span>
      <input type="search" value={q} onChange={e=>{setQ(e.target.value);setLim(STEP)}} placeholder={tx.search} autoComplete="off"
        className="w-full h-11 rounded-2xl bg-white/5 border border-white/10 px-4 text-sm text-white placeholder:text-mute focus:border-[#C6F432]/60 outline-none"/></label>
    <p className="text-xs text-mute mt-2" aria-live="polite">{tx.shown.replace("{n}",String(list.length)).replace("{m}",String(rows.length))}</p>
    {list.length===0?<p className="text-sm text-mute mt-4">{tx.empty}</p>:
    <ul className="flex flex-col gap-3 mt-3">{list.slice(0,lim).map(r=><li key={r.id} className={"ldg-card p-4 "+r.status}>
      <div className="flex items-center gap-2 text-[11px] text-mute"><span className="truncate"><bdi>{r.league}</bdi> · {r.when}</span><span className="ms-auto shrink-0">{stamp(r.status)}</span></div>
      <div className="flex items-center gap-2 mt-2.5 font-semibold text-[15px] text-white min-w-0">
        <bdi className="flex-1 min-w-0 truncate text-start">{r.home}</bdi>
        <span className="flex items-center gap-1.5 font-display text-2xl tabular-nums shrink-0">{r.sh!=null&&r.sa!=null?<><b>{r.sh}</b><span className="text-mute text-base">-</span><b>{r.sa}</b></>:<span className="text-mute text-base">vs</span>}</span>
        <bdi className="flex-1 min-w-0 truncate text-end">{r.away}</bdi>
      </div>
      <p className="text-sm text-[#E9EAE6] mt-2">{tx.said} <b className={r.status==="right"?"text-[#C6F432]":"text-white"}><bdi>{r.said}</bdi> <bdi dir="ltr">{r.pp}%</bdi></b></p>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
        <span className="text-[11px] text-mute leading-5 min-w-0">🔒 {tx.sealed} {r.sealed}{r.hash&&<><br/><code dir="ltr" className="text-[#FFD27A]/80">{r.hash}</code></>}</span>
        <a href={`/verify?q=${encodeURIComponent(r.id)}`} className="ldg-verify ms-auto">{tx.verify}</a>
      </div>
    </li>)}</ul>}
    {list.length>lim&&<button type="button" onClick={()=>setLim(lim+STEP)} className="mt-4 w-full h-11 rounded-2xl border border-white/10 text-sm text-white">{tx.more}</button>}
  </section>;
}
