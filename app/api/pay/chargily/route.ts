// Webhook تاع Chargily Pay V2 (وضع التجربة). يفتح الذهبية ولا الماسية للاعب كي يجي checkout.paid موقّع.
// - بلا CHARGILY_SECRET_KEY (سر في Cloudflare) = 503: ما كاين حتى دفع حتى يحط المالك المفتاح.
// - التوقيع يتحقق على الـ body الخام قبل أي قراءة. توقيع غالط = 403 وما نكتبو والو.
// - مرة وحدة لكل حدث (pay_events.event_id) ولكل checkout (subscriptions provider_ref)، حتى إذا Chargily عاود بعث.
// - الأحداث «الحية» تتسجل وتتهمل حتى PAYMENTS_LIVE=true (lib/plans). ما يمسح والو.
import { dbRaw, db } from "@/lib/db";
import { MAX_BODY, verifySignature, parseEvent, decide, periodEnd } from "@/lib/chargily";

export const dynamic = "force-dynamic";
const J = (b: object, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const key = process.env.CHARGILY_SECRET_KEY?.trim();
  if (!key) return J({ error: "not_configured" }, 503);

  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BODY) return J({ error: "too_large" }, 413);
  const body = await req.text();
  if (body.length > MAX_BODY) return J({ error: "too_large" }, 413);

  const sig = req.headers.get("signature");
  if (!sig) return J({ error: "no_signature" }, 400);
  if (!(await verifySignature(body, sig, key))) return J({ error: "bad_signature" }, 403);

  const ev = parseEvent(body);
  if (!ev) return J({ error: "bad_event" }, 400);

  // حدث شفناه من قبل = خلاص تعالج
  const seen = await db<{ event_id: string }[]>(`pay_events?select=event_id&event_id=eq.${encodeURIComponent(ev.id)}&limit=1`);
  if (seen === null) return J({ error: "db" }, 502);
  if (seen.length) return J({ ok: true, duplicate: true });

  const d = decide(ev);
  let playerForLog: string | null = null;
  if (d.kind === "activate") {
    const ref = encodeURIComponent(d.ref);
    const already = await db<{ id: string }[]>(`subscriptions?select=id&provider=eq.chargily&provider_ref=eq.${ref}&limit=1`);
    if (already === null) return J({ error: "db" }, 502);
    if (!already.length) {
      const nowIso = new Date().toISOString();
      const live = await db<{ current_period_end: string | null }[]>(
        `subscriptions?select=current_period_end&player_id=eq.${d.playerId}&plan=eq.${d.plan}&status=neq.canceled&current_period_end=gt.${encodeURIComponent(nowIso)}`,
      );
      if (live === null) return J({ error: "db" }, 502);
      const row = {
        player_id: d.playerId, plan: d.plan, status: "active", provider: "chargily", provider_ref: d.ref,
        current_period_end: periodEnd(ev.createdMs, live.map(x => x.current_period_end)),
      };
      const w = await dbRaw("subscriptions", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) });
      if (!w.ok) {
        // 409 = اللاعب ما كانش (FK) ولا نفس الـ checkout دخل في نفس اللحظة. نسجلو الحدث وما نعاودوش.
        if (w.status !== 409) return J({ error: "db" }, 502);
      } else playerForLog = d.playerId;
    } else playerForLog = d.playerId;
  }

  const kind = d.kind === "activate" ? ev.type : `${ev.type}:${d.reason}`;
  const logged = await dbRaw("pay_events", {
    method: "POST",
    headers: { Prefer: "return=minimal,resolution=ignore-duplicates" },
    body: JSON.stringify({ event_id: ev.id, provider: "chargily", kind: kind.slice(0, 60), player_id: playerForLog }),
  });
  if (!logged.ok && logged.status !== 409) return J({ error: "db" }, 502);
  return J({ ok: true, action: d.kind, ...(d.kind === "ignore" ? { reason: d.reason } : {}) });
}
