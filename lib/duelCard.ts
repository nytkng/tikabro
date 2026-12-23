// بطاقة «أنا ضد الـ AI» (V14-4): الحساب الصافي، بلا شبكة، باش يتجرّب في التستات.
// الاختيارات تجي من تيليفون الزائر في الرابط (?p=soccer:123:h,...). السيرفر ما يتيقش فيها في حاجة غير «شكون اختار»:
// النتيجة من التسوية الرسمية (ولا السكور النهائي)، وتوقع الـ AI غير اللي تختم قبل البداية. ماتش بلا توقع مختوم ولا بلا نتيجة = ما يبانش في البطاقة.
// الصدق مكتوب في البطاقة: «اختياراتي محفوظة في تيليفوني» (ماشي مختومة عندنا)، وتوقعات الـ AI علنية في /verify.
export type K = "home" | "draw" | "away";
export type Pk = { s: string; e: string; k: K };
export type MRow = { eid: string; sport: string; home: string; away: string; kickoff: string; state: string | null; score_h: number | null; score_a: number | null };
export type PRow = { match_id: string; p_home: number | null; p_draw: number | null; p_away: number | null; outcome: string | null; created_at: string };
export type Line = { s: string; e: string; h: string; a: string; k: string; sh: number | null; sa: number | null; me: K; ai: K; o: K; meOk: boolean; aiOk: boolean };

export const MAX = 5;
const THREE = new Set(["soccer", "rugby", "rugby-league"]);
const KS: Record<string, K> = { h: "home", d: "draw", a: "away" };
const SAFE = /^[A-Za-z0-9_-]{1,24}$/;

// ?p=sport:eid:h|d|a مفصولين بفاصلة. أي حاجة ماشي صحيحة تتنحّى، بلا تكرار، 5 بالكثير (باش البطاقة تبقى مقروءة)
export function parsePicks(q: string | null | undefined, max = MAX): Pk[] {
  const out: Pk[] = [], seen = new Set<string>();
  for (const it of String(q || "").slice(0, 600).split(",")) {
    const [s, e, k] = it.split(":");
    if (!s || !e || !SAFE.test(s) || !SAFE.test(e) || !(k in KS) || seen.has(e)) continue;
    if (k === "d" && !THREE.has(s)) continue;
    seen.add(e); out.push({ s, e, k: KS[k] });
    if (out.length >= max) break;
  }
  return out;
}

// رابط التحدّي (?c=، فكرة 029): نفس شكل HD.pack في public/s/duel.js. بطاقة الدعوة تورّي الماتشات برك، عمرها ما تورّي اختيارات المرسل
export function unpackCode(c: string | null | undefined): Pk[] {
  if (!c || !/^[A-Za-z0-9_-]{8,320}$/.test(c)) return [];
  try { return parsePicks(atob(c.replace(/-/g, "+").replace(/_/g, "/"))); } catch { return []; }
}
export const INV: Record<Lang, { title: string; sub: string; cta: string }> = {
  ar: { title: "تقدر تغلبني؟", sub: "جاوب نتا الأول، ومن بعد تشوف واش اخترت أنا", cta: "شكون يربح؟ بلا تسجيل" },
  fr: { title: "Tu peux me battre ?", sub: "Réponds d'abord, tu verras mes choix après", cta: "Qui gagne ? Sans inscription" },
  en: { title: "Can you beat me?", sub: "Answer first, then you'll see my picks", cta: "Who wins? No sign-up" },
};
// نفس argmax تاع public/s/duel.js: التعادل غير في الرياضات بثلاث نتائج
export function aiPick(p: PRow, sport: string): K | null {
  if (p.p_home == null || p.p_away == null) return null;
  const h = +p.p_home, a = +p.p_away, d = THREE.has(sport) ? +(p.p_draw ?? 0) : -1;
  return h >= a && h >= d ? "home" : a >= d ? "away" : "draw";
}
export function outcomeOf(m: MRow, p: PRow | undefined): K | null {
  const o = p?.outcome;
  if (o === "home" || o === "draw" || o === "away") return o;
  if (m.state !== "post" || m.score_h == null || m.score_a == null) return null;
  return m.score_h > m.score_a ? "home" : m.score_a > m.score_h ? "away" : "draw";
}

export function judge(picks: Pk[], rows: MRow[], preds: PRow[]) {
  const M = new Map(rows.map(r => [String(r.eid), r])), P = new Map(preds.map(p => [String(p.match_id), p]));
  const lines: Line[] = [];
  for (const pk of picks) {
    const m = M.get(pk.e), p = P.get(pk.e);
    if (!m || !p || m.sport !== pk.s) continue;
    const kt = Date.parse(m.kickoff), ct = Date.parse(p.created_at);
    if (!isFinite(kt) || !isFinite(ct) || ct > kt) continue; // مختوم قبل البداية برك
    const ai = aiPick(p, m.sport), o = outcomeOf(m, p);
    if (!ai || !o) continue;
    lines.push({ s: m.sport, e: pk.e, h: m.home, a: m.away, k: m.kickoff, sh: m.score_h, sa: m.score_a, me: pk.k, ai, o, meOk: pk.k === o, aiOk: ai === o });
  }
  lines.sort((x, y) => Date.parse(x.k) - Date.parse(y.k));
  return { lines, n: lines.length, me: lines.filter(l => l.meOk).length, ai: lines.filter(l => l.aiOk).length };
}

export type Lang = "ar" | "fr" | "en";
export const lang = (l: string | null | undefined): Lang => (l === "ar" || l === "fr" ? l : "en");
// الكلام: بلا «كنت قريب» وبلا «عاود باش تعوّض» (hadaf-core 9)
export const TX: Record<Lang, { title: string; me: string; ai: string; draw: string; won: string; tie: string; lost: string; none: string; on: (n: number) => string; honest: string; cta: string }> = {
  ar: { title: "أنا ضد الـ AI", me: "أنا", ai: "الـ AI", draw: "تعادل", won: "غلبت الـ AI", tie: "متعادلين مع الـ AI", lost: "الـ AI كان قدّامي", none: "النتيجة تبان كي يكملو الماتشات",
    on: n => `على ${n} ماتشات مختومة`, honest: "توقعات الـ AI مختومة قبل البداية وعلنية · اختياراتي محفوظة في تيليفوني", cta: "جرّب تغلبو، بلا تسجيل" },
  fr: { title: "Moi contre l'IA", me: "Moi", ai: "IA", draw: "Nul", won: "J'ai battu l'IA", tie: "Égalité avec l'IA", lost: "L'IA a fait mieux", none: "Le score s'affiche quand les matchs finissent",
    on: n => `sur ${n} matchs scellés`, honest: "Choix de l'IA scellés avant le coup d'envoi, publics · mes choix gardés sur mon téléphone", cta: "Essaie de la battre, sans inscription" },
  en: { title: "Me vs the AI", me: "Me", ai: "AI", draw: "Draw", won: "I beat the AI", tie: "Level with the AI", lost: "The AI did better", none: "The score shows when the matches finish",
    on: n => `on ${n} sealed matches`, honest: "AI picks sealed before kick-off, public record · my picks saved on my phone", cta: "Try to beat it, no sign-up" },
};
export function verdict(r: { n: number; me: number; ai: number }, l: Lang) {
  const X = TX[l]; return !r.n ? X.none : r.me > r.ai ? X.won : r.me === r.ai ? X.tie : X.lost;
}
