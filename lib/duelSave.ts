// «احفظ سجلّي» (V14-5): اختيارات التيليفون (تحدّى الـ AI) تولّي توقعات مختومة في الحساب، بضغطة.
// الصدق: غير الماتشات اللي مازال ما بداتش (state=pre، والبداية بعد دقيقة على الأقل) تتختم في السيرفر.
// اللي بدا ولا كمل يبقى في التيليفون بالعلامة «محفوظ في تيليفوني»، ما يتزادش للحساب أبدا (ما نختموش من بعد البداية: hadaf-core 1).
// الوقت والحالة والبطولة ناخذوهم من القاعدة (matches)، ماشي من التيليفون. خالص (بلا شبكة) باش يتختبر وحدو.
import { parsePicks, type K } from "./duelCard";

export const SAVE_MAX = 20;
export const MARGIN_MS = 60_000; // دقيقة قبل البداية: الطلب ما يوصلش متأخر
export type SRow = { eid: string; sport: string; slug: string | null; league_id: string | null; kickoff: string; state: string | null };
export type Seal = { s: string; e: string; league: string; kickoff: string; pick: K };

/** q = «sport:eid:h|d|a» مفصولين بفاصلة (نفس شكل البطاقة). يرجّع واش يتختم، وشحال يبقى في التيليفون. */
export function planSave(q: string | null | undefined, rows: SRow[], now: number) {
  const picks = parsePicks(String(q || "").slice(0, 1200), SAVE_MAX);
  const M = new Map(rows.map(r => [`${r.sport}:${r.eid}`, r]));
  const seal: Seal[] = [];
  let late = 0;
  for (const pk of picks) {
    const m = M.get(`${pk.s}:${pk.e}`), kt = m ? Date.parse(m.kickoff) : NaN;
    const league = m?.slug || m?.league_id || "";
    if (!m || m.state !== "pre" || !isFinite(kt) || kt - now < MARGIN_MS || !league) { late++; continue }
    seal.push({ s: pk.s, e: pk.e, league, kickoff: m.kickoff, pick: pk.k });
  }
  return { n: picks.length, seal, late };
}
