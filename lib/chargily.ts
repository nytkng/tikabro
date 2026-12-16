// Chargily Pay V2 (الدفع في الجزائر بالدينار: EDAHABIA و CIB). خطوة 2 من ترتيب البناء تاع hadaf-money: وضع التجربة برك.
// ملف صافي بلا قاعدة بيانات: التحقق من التوقيع، قراءة الحدث، والقرار. الـ route (app/api/pay/chargily) هو اللي يكتب.
// التوقيع حسب https://dev.chargily.com/pay-v2/webhooks : header «signature» = HMAC-SHA256 (hex) تاع الـ body الخام بالمفتاح السري.
// الأمان: ما نقبلو حتى حدث «حي» (livemode) قبل ما PAYMENTS_LIVE=true (المالك يحط مفاتيحو ويوافق على الأسعار).
// ما نخزنو حتى معلومة بطاقة: Chargily ما يبعثهاش أصلا، وحنا ناخذو غير id، النوع، الباقة واللاعب.

import { isPlan, PAYMENTS_LIVE } from "./plans";

/** حد أعلى لحجم الحدث (مثال Chargily ≈ 1.5 KB). أكبر من هكا = نرفضو قبل ما نحسبو HMAC. */
export const MAX_BODY = 64 * 1024;
/** مدة الاشتراك الشهري (ذهبية ولا ماسية) */
export const PERIOD_MS = 30 * 24 * 3600 * 1000;

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");

export async function hmacHex(body: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(body)));
}

/** مقارنة بوقت ثابت (ما تبيّنش وين بدا الفرق) */
export function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** صحيح غير إذا التوقيع جا من Chargily بهذا المفتاح على هذا الـ body بالضبط */
export async function verifySignature(body: string, sig: string | null | undefined, key: string | null | undefined): Promise<boolean> {
  const s = (sig ?? "").trim().toLowerCase(), k = (key ?? "").trim();
  if (!k || !/^[0-9a-f]{64}$/.test(s)) return false;
  return sameHex(await hmacHex(body, k), s);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ID = /^[A-Za-z0-9_-]{1,64}$/;

export type ChargilyEvent = {
  id: string;
  type: string;
  livemode: boolean;
  createdMs: number;
  checkoutId: string;
  status: string;
  amount: number;
  currency: string;
  playerId: string | null;
  plan: "gold" | "diamond" | null;
};

/** Chargily يبعث livemode كـ "false" (نص) في المثال تاعو. نقبلو الجوج، وأي حاجة ماشي false واضحة = حي (الأحوط). */
const isLive = (x: unknown) => !(x === false || x === "false" || x === 0 || x === "0");

/** metadata اللي حطيناها كي خلقنا الـ checkout: {player_id, plan}. Chargily يقدر يرجّعها object ولا array فيه object. */
function meta(m: unknown): { player_id?: unknown; plan?: unknown } {
  if (Array.isArray(m)) m = m.find(x => x && typeof x === "object");
  return m && typeof m === "object" ? (m as Record<string, unknown>) : {};
}

/** يقرا الحدث. null = ماشي حدث Chargily صالح. */
export function parseEvent(body: string): ChargilyEvent | null {
  let j: any;
  try { j = JSON.parse(body); } catch { return null; }
  if (!j || typeof j !== "object" || j.entity !== "event") return null;
  const d = j.data;
  if (typeof j.id !== "string" || !ID.test(j.id) || typeof j.type !== "string" || !/^[a-z_.]{3,40}$/.test(j.type)) return null;
  if (!d || typeof d !== "object" || typeof d.id !== "string" || !ID.test(d.id)) return null;
  const m = meta(d.metadata);
  const pid = typeof m.player_id === "string" && UUID.test(m.player_id) ? m.player_id.toLowerCase() : null;
  const plan = isPlan(m.plan) && m.plan !== "silver" ? m.plan : null;
  const created = Number(j.created_at);
  return {
    id: j.id,
    type: j.type,
    livemode: isLive(j.livemode),
    createdMs: Number.isFinite(created) && created > 0 ? created * 1000 : NaN,
    checkoutId: d.id,
    status: typeof d.status === "string" ? d.status : "",
    amount: Number(d.amount),
    currency: typeof d.currency === "string" ? d.currency.toLowerCase() : "",
    playerId: pid,
    plan,
  };
}

export type Decision =
  | { kind: "activate"; playerId: string; plan: "gold" | "diamond"; ref: string }
  | { kind: "ignore"; reason: "live_refused" | "not_paid" | "no_player" | "no_plan" | "bad_amount" };

/** واش نديرو بالحدث. غير checkout.paid في وضع التجربة (ولا حي بعد موافقة المالك) يفتح باقة. */
export function decide(ev: ChargilyEvent, paymentsLive: boolean = PAYMENTS_LIVE): Decision {
  if (ev.livemode && !paymentsLive) return { kind: "ignore", reason: "live_refused" };
  if (ev.type !== "checkout.paid" || ev.status !== "paid") return { kind: "ignore", reason: "not_paid" };
  if (!ev.playerId) return { kind: "ignore", reason: "no_player" };
  if (!ev.plan) return { kind: "ignore", reason: "no_plan" };
  if (!(Number.isFinite(ev.amount) && ev.amount > 0) || ev.currency !== "dzd") return { kind: "ignore", reason: "bad_amount" };
  return { kind: "activate", playerId: ev.playerId, plan: ev.plan, ref: ev.checkoutId };
}

/**
 * نهاية الفترة الجديدة: 30 يوم من بعد الخلاص، ولا من بعد آخر نهاية حية لنفس الباقة إذا خلّص بكري
 * (ما يخسرش الأيام اللي خلّصهم). التواريخ الخاطئة تتهمل.
 */
export function periodEnd(paidMs: number, existingEnds: (string | null)[], now: number = Date.now()): string {
  let base = Number.isFinite(paidMs) ? Math.min(paidMs, now) : now;
  for (const e of existingEnds) {
    const t = e ? Date.parse(e) : NaN;
    if (Number.isFinite(t) && t > base) base = t;
  }
  return new Date(base + PERIOD_MS).toISOString();
}

// ───────────── خلق الـ checkout (خطوة 2b): اللاعب يضغط «اشترك» → نخلقو checkout عند Chargily → نبعثوه لصفحة الخلاص ─────────────
// المرجع: https://dev.chargily.com/pay-v2/api-reference/checkouts/create (POST /checkouts، Bearer بالمفتاح السري، الرد فيه checkout_url).

/** عنوان الـ API: التجربة تحت /test، الحي بلاه. */
export const apiBase = (live: boolean) => live ? "https://pay.chargily.net/api/v2" : "https://pay.chargily.net/test/api/v2";

/** صفحات الخلاص اللي نقبلو نبعثو ليها اللاعب (ما نتبعوش أي رابط يرجع من برا). */
const PAY_HOSTS = new Set(["pay.chargily.dz", "pay.chargily.net", "pay.chargily.com"]);

/** المفتاح يلبق للوضع؟ قبل PAYMENTS_LIVE نرفضو أي مفتاح حي (live_…) باش ما يتخلص حتى دينار بالغلط. */
export const keyFitsMode = (key: string, live: boolean) => live || !/^live_/i.test(key.trim());

/** قائمة اللاعبين اللي يقدرو يجربو الدفع في وضع التجربة (PAY_TESTERS = ids مفرّقين بفاصلة). ماشي سر. */
export function testersOf(raw: string | null | undefined): Set<string> {
  return new Set((raw ?? "").split(/[\s,]+/).map(s => s.trim().toLowerCase()).filter(s => UUID.test(s)));
}

export type Gate =
  | { ok: true }
  | { ok: false; status: number; error: "not_configured" | "live_key_refused" | "signed_out" | "test_only" | "bad_plan" | "no_price" };

/** شكون يقدر يخلق checkout، بالترتيب. صافي باش يتجرّب. */
export function checkoutGate(o: { key: string | null | undefined; live: boolean; playerId: string | null; testers: Set<string>; plan: unknown; amount: number | null }): Gate {
  const key = (o.key ?? "").trim();
  if (!key) return { ok: false, status: 503, error: "not_configured" };
  if (!keyFitsMode(key, o.live)) return { ok: false, status: 503, error: "live_key_refused" };
  if (!o.playerId) return { ok: false, status: 401, error: "signed_out" };
  // في التجربة غير المجربين: وإلا أي واحد يدّي الذهبية بكارطة تجربة
  if (!o.live && !o.testers.has(o.playerId)) return { ok: false, status: 403, error: "test_only" };
  if (o.plan !== "gold" && o.plan !== "diamond") return { ok: false, status: 400, error: "bad_plan" };
  if (!(Number.isInteger(o.amount) && (o.amount as number) >= 50)) return { ok: false, status: 503, error: "no_price" };
  return { ok: true };
}

const LOCALES = new Set(["ar", "fr", "en"]);

/** الـ body اللي نبعثوه لـ Chargily. الـ metadata هي اللي يقراها الـ webhook (parseEvent) باش يعرف اللاعب والباقة. */
export function checkoutBody(o: { plan: "gold" | "diamond"; playerId: string; amount: number; lang: string; site: string }) {
  const site = o.site.replace(/\/$/, "");
  return {
    amount: o.amount,
    currency: "dzd",
    success_url: `${site}/pricing?pay=ok`,
    failure_url: `${site}/pricing?pay=fail`,
    webhook_endpoint: `${site}/api/pay/chargily`,
    description: `HADAF ${o.plan === "gold" ? "Gold" : "Diamond"} · 30 days`,
    locale: LOCALES.has(o.lang) ? o.lang : "ar",
    chargily_pay_fees_allocation: "merchant",
    metadata: { player_id: o.playerId, plan: o.plan },
  };
}

/** رابط صفحة الخلاص من رد Chargily. null إذا ماشي https عند Chargily. */
export function readCheckoutUrl(j: unknown): string | null {
  const u = j && typeof j === "object" ? (j as { checkout_url?: unknown }).checkout_url : null;
  if (typeof u !== "string" || u.length > 500) return null;
  try {
    const x = new URL(u);
    return x.protocol === "https:" && PAY_HOSTS.has(x.hostname) ? x.href : null;
  } catch { return null; }
}
