// فلتر القيم المتعلّم (V4 §2.4 و §7.5).
// بدل ما نخمّنو "8 نقاط"، نختارو أقل فرق مع السوق (gap) وأكبر كوطة (odds cap) اللي يعطيو أكبر ربح،
// بطريقة walk-forward: كل نهار يتحكم بالقاعدة اللي اتعلمناها غير من الأيام اللي قبلو، ومن بعد نحسبو ربح ذاك النهار.
// القاعدة المتعلمة تتشعل غير إذا ربحت على القاعدة الثابتة (8 نقاط، بلا حد) خارج العيّنة، على 30 قيمة ولا أكثر،
// وربحها يفوت 1.65 خطأ معياري تحت فرضية "السوق صحيح" (باش ما نشعلوش قاعدة ربحت بالحظ).

export type Side = "home" | "draw" | "away";
export type Row = {
  kickoff: string;
  m: [number | null, number | null, number | null]; // النموذج بعد المعايرة
  mk: [number | null, number | null, number | null]; // السوق بلا هامش
  outcome?: string | null;
};
export type Rule = { gap: number; maxOdds: number | null };
export type Flag = { k: Side; g: number; m: number; mk: number };
// v = تباين الربح إذا كان السوق صحيح (الفرضية الصفرية): o²·p·(1-p) لكل قيمة. z = profit/√v.
export type Score = { n: number; won: number; profit: number; roi: number; v: number; z: number };
export type Learned = {
  rule: Rule; // القاعدة اللي نستعملوها دركا (المتعلّمة إذا نجحت، ولا الثابتة)
  active: boolean; // المتعلّمة مشعولة؟
  fitted: Rule; // آخر قاعدة متعلّمة على كل التاريخ
  oos: Score; // المتعلّمة خارج العيّنة
  base: Score; // الثابتة على نفس الأيام
  days: number; // كم نهار تحسب خارج العيّنة
};

export const BASE: Rule = { gap: 0.08, maxOdds: null };
export const GAPS = [0.04, 0.06, 0.08, 0.1, 0.12, 0.15];
export const CAPS: (number | null)[] = [2.5, 3, 4, 6, null];
export const MIN_TRAIN = 20; // أقل عدد قيم باش نثيقو في قاعدة على التدريب
export const MIN_OOS = 30; // أقل عدد قيم خارج العيّنة باش نشعلو القاعدة
export const WARMUP_DAYS = 5;
export const MIN_Z = 1.65; // الربح خارج العيّنة لازم يكون بعيد على الحظ (z ≥ 1.65، يعني حوالي 5% غلطة من جهة وحدة)

const SIDES: Side[] = ["home", "draw", "away"];

export function flag(r: Row, rule: Rule): Flag | null {
  let best: Flag | null = null;
  for (let i = 0; i < 3; i++) {
    const m = r.m[i], mk = r.mk[i];
    if (m == null || mk == null || mk <= 0) continue;
    if (rule.maxOdds != null && 1 / mk > rule.maxOdds) continue;
    const g = m - mk;
    if (g >= rule.gap && (!best || g > best.g)) best = { k: SIDES[i], g, m, mk };
  }
  return best;
}

export function score(rows: Row[], rule: Rule): Score {
  let n = 0, won = 0, profit = 0, v = 0;
  for (const r of rows) {
    if (!r.outcome) continue;
    const f = flag(r, rule);
    if (!f) continue;
    n++;
    const o = 1 / f.mk;
    v += o * o * f.mk * (1 - f.mk);
    if (r.outcome === f.k) { won++; profit += 1 / f.mk - 1; } else profit -= 1;
  }
  return { n, won, profit, roi: n ? profit / n : 0, v, z: v ? profit / Math.sqrt(v) : 0 };
}

export const ruleKey = (r: Rule) => `${r.gap}|${r.maxOdds ?? "inf"}`;

// أحسن قاعدة على التدريب: أكبر ربح بالوحدات، بشرط MIN_TRAIN قيمة. إذا تعادلو، الأقل مخاطرة (حد كوطة أصغر، فرق أكبر).
export function fit(rows: Row[]): Rule | null {
  let best: { r: Rule; s: Score } | null = null;
  for (const gap of GAPS) for (const maxOdds of CAPS) {
    const r = { gap, maxOdds }, s = score(rows, r);
    if (s.n < MIN_TRAIN) continue;
    if (!best || s.profit > best.s.profit + 1e-9) best = { r, s };
  }
  return best?.r ?? null;
}

const day = (iso: string) =>
  new Date(new Date(iso).getTime() + 3600e3).toISOString().slice(0, 10); // توقيت الجزائر (UTC+1)

export function learn(rows: Row[]): Learned {
  const done = rows.filter((r) => r.outcome).sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  const byDay = new Map<string, Row[]>();
  for (const r of done) {
    const d = day(r.kickoff);
    (byDay.get(d) || byDay.set(d, []).get(d)!).push(r);
  }
  const ds = [...byDay.keys()].sort();
  const z0 = (): Score => ({ n: 0, won: 0, profit: 0, roi: 0, v: 0, z: 0 });
  const oos = z0(), base = z0();
  let days = 0;
  const train: Row[] = [];
  for (let i = 0; i < ds.length; i++) {
    const test = byDay.get(ds[i])!;
    if (i >= WARMUP_DAYS) {
      const r = fit(train);
      if (r) {
        days++;
        const a = score(test, r), b = score(test, BASE);
        oos.n += a.n; oos.won += a.won; oos.profit += a.profit; oos.v += a.v;
        base.n += b.n; base.won += b.won; base.profit += b.profit; base.v += b.v;
      }
    }
    train.push(...test);
  }
  oos.roi = oos.n ? oos.profit / oos.n : 0;
  base.roi = base.n ? base.profit / base.n : 0;
  oos.z = oos.v ? oos.profit / Math.sqrt(oos.v) : 0;
  base.z = base.v ? base.profit / Math.sqrt(base.v) : 0;
  const fitted = fit(done) ?? BASE;
  const active = oos.n >= MIN_OOS && oos.profit > base.profit && oos.z >= MIN_Z && ruleKey(fitted) !== ruleKey(BASE);
  return { rule: active ? fitted : BASE, active, fitted, oos, base, days };
}
