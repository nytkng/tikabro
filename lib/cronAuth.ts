// باب الـ cron: الـ routes اللي ينادوهم pg_cron و GitHub Actions (settle, push/send, alerts/run, verify/anchor).
// قبل كان كل route عندو نسختو تاع المقارنة؛ دركا وحدة برك، مجرّبة في tests/cron-auth.test.ts.
// - بلا CRON_SECRET = 503 (مسكّر، ماشي مفتوح).
// - السر يجي غير في header «Authorization: Bearer …»، أبدا في الرابط (الروابط يتسجلو في اللوغات).
// - المقارنة بوقت ثابت. السر ما يتطبع ما يرجع في حتى رد.

/** مقارنة بوقت ثابت: ما تبيّنش وين بدا الفرق. */
export function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** السر اللي جا في الطلب (بلا «Bearer »)، ولا "" */
export const bearerOf = (req: Request) => (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();

/** null = الطلب جاي من الـ cron ويقدر يكمل. وإلا Response جاهز (503 ولا 401) نرجعوه كيما هو. */
export function cronGuard(req: Request, secret: string | null | undefined = process.env.CRON_SECRET): Response | null {
  const s = (secret ?? "").trim();
  if (!s) return Response.json({ error: "CRON_SECRET not set" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const got = bearerOf(req);
  if (!got || !sameSecret(got, s)) return Response.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return null;
}
