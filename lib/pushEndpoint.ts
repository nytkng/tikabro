// شكون يقدر يكون «هاتف» عندنا: رابط Web Push حقيقي من خدمة إشعارات معروفة، ماشي أي رابط https.
// علاه: /api/push/send يبعث POST للرابط المسجّل. بلا هاد الباب، أي واحد يسجّل رابط موقع آخر
// وسيرفرنا يولّي يضرب فيه كل ما يدخل هدف (SSRF/تضخيم)، والروابط المزيّفة تاكل حصة الـ 40 هاتف في الدقيقة.
// القائمة = الخدمات اللي تعطيها المتصفحات فعلا (Chrome/Edge Android/Samsung/Opera = FCM، Firefox = Mozilla،
// Safari/iPhone = Apple، Edge ويندوز = WNS). رابط FCM مزيّف يرجّع 404/410 وpush/send ينحّيه وحدو.
const EXACT = new Set([
  "fcm.googleapis.com",
  "android.googleapis.com",
  "updates.push.services.mozilla.com",
  "web.push.apple.com",
]);
const SUFFIX = [".push.apple.com", ".notify.windows.com", ".push.services.mozilla.com"];
export const MAX_ENDPOINT = 900;

/** true غير إذا الرابط https لخدمة إشعارات معروفة، بلا منفذ، بلا اسم/كلمة سر، وطولو معقول. */
export function pushEndpointOk(ep: unknown): ep is string {
  if (typeof ep !== "string" || !ep || ep.length > MAX_ENDPOINT) return false;
  if (ep !== ep.trim() || /[\s\u0000-\u001f]/.test(ep)) return false;
  let u: URL;
  try { u = new URL(ep); } catch { return false; }
  if (u.protocol !== "https:" || u.port !== "" || u.username || u.password) return false;
  const h = u.hostname.toLowerCase();
  if (!/^[a-z0-9.-]+$/.test(h) || h.endsWith(".")) return false;
  return EXACT.has(h) || SUFFIX.some(s => h.endsWith(s) && h.length > s.length);
}

/** مفاتيح الاشتراك: base64url برك، مقصوصة. (الإشعار عندنا بلا محتوى، بصح ما نخزنوش زبل.) */
export const subKey = (v: unknown, max: number) => String(v ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, max);

/** رقم الماتش (eid) ومفتاح صفحتو «sport-league:eid» كيما يبعثهم FollowMatch. */
export const EID = /^\d{3,12}$/;
export function matchKeyOk(key: unknown, eid: string): key is string {
  return typeof key === "string" && /^[a-z0-9][a-z0-9._-]{1,60}:\d{3,12}$/i.test(key) && key.endsWith(":" + eid);
}
