// الأعداد المجمّعة (V14-2): واش نقبلو من /api/count، وبأي حد. نفس القائمة في public/s/count.js و sql/061.
// خالص (بلا Next، بلا env) باش يتختبر وحدو.
export const MAX: Record<string, number> = {
  visit: 1, visit_back: 1, visit_ref_duel: 1, visit_ref_tiktok: 1, visit_ref_cal: 1, // مرة في النهار لكل جهاز
  duel_player: 1, duel_week: 1,                                     // أول توقع في النهار / في السيمانة
  duel_pick: 40, duel_share: 5, duel_remind: 3,
  duel_save: 3, duel_saved: 3,                                      // V14-5 «احفظ سجلّي»: ضغطة / ختم ناجح
};
export const COUNT_KINDS = Object.keys(MAX);

/** يرجّع غير الأنواع المعروفة، أعداد صحيحة موجبة، مقصوصة على الحد. null = ما كاش حاجة تتحسب. */
export function cleanCounts(j: unknown): Record<string, number> | null {
  const k = (j as { k?: unknown } | null)?.k;
  if (!k || typeof k !== "object" || Array.isArray(k)) return null;
  const out: Record<string, number> = {};
  for (const kind of COUNT_KINDS) {
    if (!Object.hasOwn(k, kind)) continue;
    const n = (k as Record<string, unknown>)[kind];
    if (typeof n === "number" && Number.isInteger(n) && n > 0) out[kind] = Math.min(n, MAX[kind]);
  }
  return Object.keys(out).length ? out : null;
}

/** روبوتات البحث والفحص ينفّذو JavaScript بذاكرة فارغة كل مرة: بلا هاد الفلتر كل زيارة تاعهم «زاير جديد». (Cubot ماركة تيليفونات، ماشي روبو) */
export const isBot = (ua: string | null): boolean => !ua || /(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|preview|curl|wget|python/i.test(ua);
