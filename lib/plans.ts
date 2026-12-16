// الباقات (فضية / ذهبية / ماسية) وشكون يقدر يستعمل واش. ملف صافي بلا قاعدة بيانات باش يتجرّب بالـ node --test.
// القاعدة الذهبية: الدليل يبقى مجاني ديما. كل توقع مختوم والسجل العمومي والـ open data في الفضية، وما يتقفلوش أبدا.
// ما كاين حتى دفع دركا: PAYMENTS_LIVE=false. الذهبية تتربح بالمجهود (قسم ذهبي في /me) ولا تتخلص من بعد (Chargily).

import type { Division } from "./badges";

export type Plan = "silver" | "gold" | "diamond";
export const PLANS: Plan[] = ["silver", "gold", "diamond"];
const RANK: Record<Plan, number> = { silver: 0, gold: 1, diamond: 2 };

/** كل ميزة وأدنى باقة تفتحها */
export const FEATURES = {
  // فضية: الدليل والأساس، مجاني للأبد
  predictions: "silver",
  record: "silver",
  open_data: "silver",
  slips: "silver",
  rankings: "silver",
  go: "silver",
  // ذهبية
  value_push: "gold",
  brief: "gold",
  history: "gold",
  mirror: "gold",
  csv: "gold",
  // ماسية
  api: "diamond",
  early_seal: "diamond",
  creator_tools: "diamond",
  white_label: "diamond",
} as const satisfies Record<string, Plan>;
export type Feature = keyof typeof FEATURES;

/** الميزات اللي ما يتقفلوش أبدا (الدليل). الاختبارات تتأكد بلي راهم في الفضية. */
export const ALWAYS_FREE: Feature[] = ["predictions", "record", "open_data"];

/** الدفع مازال مسكّر: حتى زر شراء ما يخدم قبل ما المالك يحط مفاتيح Chargily ويوافق على الأسعار. */
export const PAYMENTS_LIVE = false;

/**
 * الأسعار الحقيقية بالدينار في الشهر. null = المالك مازال ما قررش: حتى خلاص حي ما يتخلق.
 * القاعدة (hadaf-money): الذهبية أقل من سعر قهوة في الأسبوع.
 */
export const PRICE_DZD: Record<"gold" | "diamond", number | null> = { gold: null, diamond: null };
/** مبالغ وضع التجربة برك (Chargily test: ما كاين حتى دينار حقيقي). */
export const TEST_PRICE_DZD: Record<"gold" | "diamond", number> = { gold: 150, diamond: 450 };
/** المبلغ اللي نطلبوه: في التجربة مبلغ التجربة، في الحي السعر اللي قررو المالك (ولا null). */
export const priceFor = (plan: "gold" | "diamond", live: boolean = PAYMENTS_LIVE): number | null =>
  live ? PRICE_DZD[plan] : TEST_PRICE_DZD[plan];

export const can = (plan: Plan, f: Feature) => RANK[plan] >= RANK[FEATURES[f]];
export const featuresOf = (plan: Plan) => (Object.keys(FEATURES) as Feature[]).filter(f => FEATURES[f] === plan);
export const isPlan = (x: unknown): x is Plan => x === "silver" || x === "gold" || x === "diamond";

/** سطر من جدول subscriptions (sql/037) */
export type Sub = {
  plan: "gold" | "diamond";
  status: "active" | "past_due" | "canceled";
  provider: "chargily" | "manual" | "earned";
  current_period_end: string | null; // null = بلا نهاية (manual)
};

/** مهلة بعد نهاية الفترة إذا الخلاص تعطّل (past_due) باش ما نقطعوش على واحد بسبب تأخير في البنك */
export const GRACE_MS = 3 * 24 * 3600 * 1000;

function live(s: Sub, now: number): boolean {
  if (s.status === "canceled") {
    // الإلغاء يخلي الباقة حتى لآخر الفترة اللي تخلصت
    return s.current_period_end != null && Date.parse(s.current_period_end) > now;
  }
  if (s.current_period_end == null) return s.provider === "manual";
  const end = Date.parse(s.current_period_end);
  if (Number.isNaN(end)) return false;
  return s.status === "active" ? end > now : end + GRACE_MS > now;
}

/** الباقة الفعلية: أعلى اشتراك حي، والذهبية المكسوبة بالمجهود، وإلا الفضية */
export function planOf(subs: Sub[] | null | undefined, now: Date = new Date(), earnedGold = false): Plan {
  let best: Plan = earnedGold ? "gold" : "silver";
  for (const s of subs ?? []) {
    if (!isPlan(s.plan) || !live(s, now.getTime())) continue;
    if (RANK[s.plan] > RANK[best]) best = s.plan;
  }
  return best;
}

/** الذهبية بالمجهود: قسم ذهبي ولا أكثر هذا الشهر في /me (divisionOf من lib/badges، 10 توقعات على الأقل، peer score ≥ 1 في المتوسط) */
export const earnsGold = (division: Division | null | undefined) =>
  division === "gold" || division === "platinum" || division === "diamond";

/** مشوار الذهبية (فكرة 005): قداش باقي باش تدخل القسم الذهبي هذا الشهر. نفس عتبات divisionOf في lib/badges. */
export const GOLD_MIN_N = 10, GOLD_MIN_MEAN = 1;
export type GoldProgress = { n: number; needN: number; mean: number | null; needMean: number; earned: boolean };
export function goldProgress(vals: number[]): GoldProgress {
  const n = vals.length, mean = n ? vals.reduce((a, b) => a + b, 0) / n : null;
  const needN = Math.max(0, GOLD_MIN_N - n);
  // كم نقطة في المتوسط باقية (0 إذا وصلت). بلا توقعات = العتبة كاملة.
  const needMean = mean === null ? GOLD_MIN_MEAN : Math.max(0, GOLD_MIN_MEAN - mean);
  return { n, needN, mean, needMean, earned: needN === 0 && needMean === 0 };
}
