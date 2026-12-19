"use client";
// فكرة 022: التحقق من ملف سجل لاعب (CSV ذهبي) في المتصفح. البصمة تتحسب هنا، الملف ما يطلعش؛ نبعثو غير البصمة لـ /api/verify/record.
import { useState } from "react";
import { sha256Hex, summarizeRecord, type RecordSummary } from "@/lib/recordProof";

export type RecordCheckLabels = {
  pick: string; pickHint: string; working: string; ok: string; sum: string; noSettled: string;
  changed: string; tip: string; down: string; notCsv: string; hash: string; again: string;
};
type S = { k: "idle" } | { k: "work" } | { k: "ok"; at: string; s: RecordSummary | null; h: string }
  | { k: "changed"; h: string } | { k: "down"; h: string } | { k: "notcsv" };

// YYYY-MM-DD → DD/MM/YYYY معزول (LRI…PDI) باش ما يتقلبش وسط الجملة العربية
const day = (d: string | null) => d ? `\u2066${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}\u2069` : "";
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export default function RecordCheck({ L }: { L: RecordCheckLabels }) {
  const [st, setSt] = useState<S>({ k: "idle" });
  async function onFile(f: File | undefined) {
    if (!f) return;
    if (f.size > 5_000_000) { setSt({ k: "notcsv" }); return; }
    setSt({ k: "work" });
    const buf = await f.arrayBuffer();
    const h = await sha256Hex(buf);
    const s = summarizeRecord(new TextDecoder().decode(buf));
    try {
      const r = await fetch(`/api/verify/record?h=${h}`, { cache: "no-store" });
      if (!r.ok) { setSt({ k: "down", h }); return; }
      const j = await r.json() as { issued: boolean; at?: string };
      if (j.issued && j.at) setSt({ k: "ok", at: j.at, s, h });
      else setSt(s ? { k: "changed", h } : { k: "notcsv" });
    } catch { setSt({ k: "down", h }); }
  }
  // وقت الجزائر "DD/MM/YYYY HH:MM" مبني باليد (بلا علامات RLM تاع ar-DZ اللي تكسّر السطر)، مسافة ما تتقطعش بين التاريخ والساعة
  const when = (iso: string) => { const t = new Date(iso).toLocaleString("sv-SE", { timeZone: "Africa/Algiers" }); return day(t.slice(0, 10)).replace("\u2069", "\u00A0" + t.slice(11, 16) + "\u2069"); };
  const hashBox = (h: string) => <details className="text-xs text-mute"><summary className="cursor-pointer min-h-[44px] flex items-center">{L.hash}</summary><code dir="ltr" className="block break-all">{h}</code></details>;

  return <div className="space-y-3" data-record-check>
    <label className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-white/20 bg-white/[0.03] p-6 text-center cursor-pointer min-h-[120px] focus-within:border-[#FFC857]">
      <span className="text-3xl" aria-hidden>📄</span>
      <span className="font-bold text-white">{st.k === "idle" || st.k === "work" ? L.pick : L.again}</span>
      <span className="text-xs text-mute leading-5">{L.pickHint}</span>
      <input type="file" accept=".csv,text/csv" className="sr-only" onChange={e => onFile(e.target.files?.[0])} />
    </label>
    {st.k === "work" && <p className="text-sm text-mute" role="status">{L.working}</p>}
    {st.k === "ok" && <div className="rounded-2xl bg-[#C6F432]/10 border border-[#C6F432]/40 p-4 space-y-2" role="status">
      <p className="font-bold text-[#C6F432] leading-7">✅ {fill(L.ok, { date: when(st.at) })}</p>
      {st.s && <p className="text-white leading-7">{st.s.right + st.s.wrong > 0
        ? fill(L.sum, { rows: st.s.rows, right: st.s.right, settled: st.s.right + st.s.wrong, open: st.s.open, from: day(st.s.first), to: day(st.s.last) })
        : fill(L.noSettled, { rows: st.s.rows })}</p>}
      {hashBox(st.h)}
    </div>}
    {st.k === "changed" && <div className="rounded-2xl bg-loss/10 border border-loss/40 p-4 space-y-2" role="status">
      <p className="font-bold text-loss leading-7">❌ {L.changed}</p>
      <p className="text-xs text-mute leading-5">{L.tip}</p>
      {hashBox(st.h)}
    </div>}
    {st.k === "down" && <p className="rounded-2xl border border-white/10 p-4 text-sm text-mute" role="status">{L.down}</p>}
    {st.k === "notcsv" && <p className="rounded-2xl border border-white/10 p-4 text-sm text-mute" role="status">{L.notCsv}</p>}
  </div>;
}
