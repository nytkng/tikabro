// قراءات خفيفة لصفحتي الرادار (/insights) و"علاش غلط" (/learn).
// السبب: الخطة المجانية تاع Cloudflare تعطي 10 ms معالج للطلب؛ الصفحتين كانو يفكّو آلاف السطور
// (3 أيام كاملين، أو 1000 توقع) باش يبيّنو 8–12 بطاقة → Error 1102 (smoke أحمر 24/12 و25/12).
// هنا: قاعدة البيانات تصفّي، والـ Worker يستقبل غير واش يبيّن.
const DAY = 864e5;
const enc = encodeURIComponent;

// حدود الأيام بتوقيت الجزائر (UTC+1 طول العام)
export function window3(today: string) {
  const t0 = Date.parse(today + "T00:00:00+01:00");
  const iso = (x: number) => new Date(x).toISOString();
  return { yStart: iso(t0 - DAY), tStart: iso(t0), tEnd: iso(t0 + DAY), end: iso(t0 + 2 * DAY) };
}

// شروط PostgREST للرادار: الجاية (اليوم + غدوة، قبل البداية، عندها سجل باش يكون فيها احتمال)،
// البارح (خلصت، بالنتيجة والسجل)، والمباشر (الرياضة برك، للعدّ).
export function insightFilters(today: string, nowIso: string) {
  const w = window3(today);
  return {
    upcoming: `kickoff=gt.${enc(nowIso)}&kickoff=lt.${enc(w.end)}&state=eq.pre&home_rec=not.is.null&away_rec=not.is.null`,
    yesterday: `kickoff=gte.${enc(w.yStart)}&kickoff=lt.${enc(w.tStart)}&state=eq.post&home_rec=not.is.null&away_rec=not.is.null&score_h=not.is.null&score_a=not.is.null`,
    live: `matches?kickoff=gte.${enc(w.tStart)}&kickoff=lt.${enc(w.tEnd)}&state=eq.in&select=sport&limit=1000`,
  };
}

export type K = "home" | "draw" | "away";
const SIDES: K[] = ["home", "draw", "away"];
const BASE = "predictions?settled_at=not.is.null&void=eq.false&outcome=not.is.null";

// أكبر الأخطاء: توقّع واثق (≥ 55%) وما صابش. سؤال لكل جهة، مرتّب في القاعدة بالثقة، n سطر برك.
// قبل: 1000 سطر (الحد تاع PostgREST) = آخر 4 أيام فقط من 14، والعدد الكلي كان يبان 1000.
export function missPaths(sinceIso: string, sel: string, n = 12) {
  return SIDES.map(k => `${BASE}&kickoff=gte.${enc(sinceIso)}&pick=eq.${k}&p_${k}=gte.0.55&outcome=neq.${k}&select=${sel}&order=p_${k}.desc,kickoff.desc&limit=${n}`);
}
// العدد الكلي الصحيح (Content-Range، بلا ما نجيبو السطور)
export const settledCountPath = (sinceIso: string) => `${BASE}&kickoff=gte.${enc(sinceIso)}&select=match_id`;

type MissRow = { match_id: string; pick: K | null; p_home: number; p_draw: number | null; p_away: number; kickoff: string };
const sc = (x: number | null) => (x == null ? 0 : x > 1 ? x / 100 : x);
// يجمع الأجوبة الثلاثة: الأعلى ثقة أولا، وبلا تكرار
export function topMisses<T extends MissRow>(parts: (T[] | null)[], n = 12): { r: T; k: K; pm: number }[] {
  const seen = new Set<string>(), out: { r: T; k: K; pm: number }[] = [];
  for (const rows of parts) for (const r of rows || []) {
    if (!r.pick || seen.has(r.match_id)) continue;
    seen.add(r.match_id);
    const pm = sc(r.pick === "home" ? r.p_home : r.pick === "away" ? r.p_away : r.p_draw);
    if (pm >= 0.55) out.push({ r, k: r.pick, pm });
  }
  return out.sort((a, b) => b.pm - a.pm || b.r.kickoff.localeCompare(a.r.kickoff)).slice(0, n);
}
