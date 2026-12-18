// الباقة الحقيقية تاع اللاعب + أول ميزة ذهبية تخدم بصح: تصدير سجلك الشخصي CSV (hadaf-money، بعد خطوة 2b).
// دوال نقية برك (بلا قاعدة بيانات، بلا Next) باش تتجرّب بالـ node --test. الجلب يصرى في lib/myPlan.ts.
// القاعدة: الدليل مجاني ديما. الـ CSV هذا هو سجلك انت (توقعاتك)، ماشي توقعات الـ AI: هادوك في /api/v1 للجميع.
import { divisionOf } from "./badges";
import { earnsGold } from "./plans";

/** الشهر الحالي بتوقيت الجزائر "YYYY-MM" (نفس الحساب تاع /me) */
export const monthDZ = (now: Date = new Date()) => now.toLocaleDateString("sv-SE", { timeZone: "Africa/Algiers" }).slice(0, 7);

export type Settled = { match_id: string; kickoff: string; hit: boolean };
export type CrowdRow = { match_id: string; hit: boolean | null; void: boolean | null };

/**
 * Peer score لكل توقع محسوم: صبت (1/0) ناقص نسبة الجمهور اللي صابو في نفس الماتش، بالنقاط المئوية.
 * ماتش فيه أقل من جوج لاعبين محسومين ما يتحسبش (نفس /me). مرتّبة من الأقدم للأحدث.
 */
export function peerScores(settled: Settled[], crowdRows: CrowdRow[]): { match_id: string; kickoff: string; v: number }[] {
  const crowd = new Map<string, { sum: number; n: number }>();
  for (const r of crowdRows) {
    if (r.void || r.hit === null) continue;
    const g = crowd.get(r.match_id) ?? { sum: 0, n: 0 };
    g.sum += r.hit ? 1 : 0; g.n++; crowd.set(r.match_id, g);
  }
  return settled
    .filter(c => (crowd.get(c.match_id)?.n ?? 0) >= 2)
    .sort((a, b) => (a.kickoff < b.kickoff ? -1 : a.kickoff > b.kickoff ? 1 : 0))
    .map(c => { const g = crowd.get(c.match_id)!; return { match_id: c.match_id, kickoff: c.kickoff, v: ((c.hit ? 1 : 0) - g.sum / g.n) * 100 }; });
}

/** الذهبية بالمجهود: القسم الذهبي ولا أكثر في الشهر هذا (توقيت الجزائر) */
export function earnedGoldThisMonth(peer: { kickoff: string; v: number }[], now: Date = new Date()): boolean {
  return earnsGold(divisionOf(monthPeerVals(peer, now)));
}

/** قيم الـ peer score تاع الشهر هذا برك (الدرجة شهرية) */
export function monthPeerVals(peer: { kickoff: string; v: number }[], now: Date = new Date()): number[] {
  const m = monthDZ(now);
  // kickoff مخزّن UTC: نحولوه لتوقيت الجزائر قبل ما نقارنو الشهر (ماتش 23:30 UTC يوم 31 = الشهر الجاي في الجزائر)
  return peer.filter(p => { const d = new Date(p.kickoff); return !Number.isNaN(d.getTime()) && monthDZ(d) === m; }).map(p => p.v);
}

/** سطر من picks (جدول اللاعب) كيما نجيبوه للتصدير */
export type PickRow = {
  match_id: string; league: string | null; kickoff: string; pick: string; created_at: string | null;
  confidence: number | null; reason: string | null; hit: boolean | null; points: number | null; settled_at: string | null;
};
export type MatchRow = { eid: string; home: string | null; away: string | null; score_h: number | null; score_a: number | null };

export const RECORD_FIELDS = [
  "match_id", "kickoff_utc", "league", "home", "away", "your_pick", "picked_at_utc", "your_confidence",
  "result", "score", "points", "your_note", "match_url",
] as const;

/**
 * خانة CSV آمنة: نقيّس الفواصل والسطور، ونحبسو "حقن الصيغ" في Excel/Sheets:
 * نص يبدا بـ = + - @ ولا tab/CR يولّي يبدا بـ ' باش ما يتنفذش كصيغة (OWASP CSV injection).
 * الأرقام الحقيقية (number) تبقى كيما هي، حتى السالبة.
 */
export function csvSafe(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
  if (typeof v === "boolean") return v ? "true" : "false";
  // بلا حروف تحكم (ما عدا السطر، يتقيّس تحت)
  let t = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

const resultOf = (p: PickRow) => (p.settled_at == null || p.hit == null ? "open" : p.hit ? "right" : "wrong");

/**
 * سجلك الشخصي كـ CSV (UTF-8 مع BOM باش Excel يقرا العربية صحيح، سطور CRLF كيما RFC 4180).
 * الترتيب كيما جا (الأحدث أولا). الماتش اللي ما لقيناهش يبقى بلا أسماء، ما نخترعو والو.
 */
export function recordCsv(picks: PickRow[], matches: MatchRow[], site: string): string {
  const mm = new Map(matches.map(m => [m.eid, m]));
  const base = site.replace(/\/+$/, "");
  const lines = [RECORD_FIELDS.join(",")];
  for (const p of picks) {
    const m = mm.get(p.match_id);
    const score = m && m.score_h != null && m.score_a != null && p.settled_at != null ? `${m.score_h}-${m.score_a}` : "";
    const row: unknown[] = [
      p.match_id, p.kickoff, p.league, m?.home ?? "", m?.away ?? "", p.pick, p.created_at, p.confidence,
      resultOf(p), score, p.settled_at != null ? p.points : null, p.reason,
      /^\d{3,12}$/.test(p.match_id) ? `${base}/match/${p.match_id}` : "",
    ];
    lines.push(row.map(csvSafe).join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

/** اسم الملف: hadaf-my-record-YYYY-MM-DD.csv (تاريخ الجزائر) */
export const recordFileName = (now: Date = new Date()) =>
  `hadaf-my-record-${now.toLocaleDateString("sv-SE", { timeZone: "Africa/Algiers" })}.csv`;
