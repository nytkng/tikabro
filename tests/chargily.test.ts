// اختبارات Chargily (وضع التجربة): التوقيع، قراءة الحدث، القرار، ونهاية الفترة.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
const { verifySignature, hmacHex, sameHex, parseEvent, decide, periodEnd, PERIOD_MS, MAX_BODY } = await import("../lib/chargily.ts");

const KEY = "test_sk_0123456789abcdefghijklmnopqrstuvwxyz";
const PID = "3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c";
// شكل المثال الرسمي (dev.chargily.com/pay-v2/webhooks) مع metadata تاعنا
const ev = (o: Record<string, unknown> = {}, d: Record<string, unknown> = {}) => JSON.stringify({
  id: "01hjjjzf7wbc454te45mwx35fe", entity: "event", livemode: "false", type: "checkout.paid",
  data: { id: "01hjjj9aymmrwe664nbzrv84sg", entity: "checkout", fees: 1250, amount: 50000, currency: "dzd", locale: "ar", status: "paid",
    metadata: { player_id: PID, plan: "gold" }, customer_id: "01hjjjzf07chnbkcjax2vs58fv", ...d },
  created_at: 1703578418, updated_at: 1703578418, ...o,
});

test("chargily: نفس HMAC اللي يحسبو Node (مثال Chargily: createHmac sha256 hex)", async () => {
  const body = ev();
  assert.equal(await hmacHex(body, KEY), createHmac("sha256", KEY).update(body).digest("hex"));
});

test("chargily: توقيع صحيح يتقبل، وأي تبديل في الـ body ولا المفتاح يترفض", async () => {
  const body = ev(), sig = createHmac("sha256", KEY).update(body).digest("hex");
  assert.ok(await verifySignature(body, sig, KEY));
  assert.ok(await verifySignature(body, sig.toUpperCase(), KEY)); // hex بحروف كبار
  assert.ok(!(await verifySignature(body.replace("50000", "5"), sig, KEY)));
  assert.ok(!(await verifySignature(body, sig, KEY + "x")));
  assert.ok(!(await verifySignature(body, "", KEY)));
  assert.ok(!(await verifySignature(body, null, KEY)));
  assert.ok(!(await verifySignature(body, sig, "")));
  assert.ok(!(await verifySignature(body, sig.slice(0, 63), KEY)));
  assert.ok(!(await verifySignature(body, "z".repeat(64), KEY)));
});

test("chargily: sameHex", () => {
  assert.ok(sameHex("ab", "ab")); assert.ok(!sameHex("ab", "ac")); assert.ok(!sameHex("ab", "abc"));
});

test("parseEvent: المثال الرسمي يتقرا، livemode \"false\" = تجربة", () => {
  const e = parseEvent(ev());
  assert.ok(e);
  assert.equal(e.type, "checkout.paid"); assert.equal(e.livemode, false);
  assert.equal(e.checkoutId, "01hjjj9aymmrwe664nbzrv84sg"); assert.equal(e.playerId, PID); assert.equal(e.plan, "gold");
  assert.equal(e.createdMs, 1703578418000); assert.equal(e.currency, "dzd");
});

test("parseEvent: metadata في array، ولا livemode غامض = حي (الأحوط)", () => {
  assert.equal(parseEvent(ev({}, { metadata: [{ player_id: PID, plan: "diamond" }] }))?.plan, "diamond");
  for (const lm of [true, "true", undefined, null, "yes"]) assert.equal(parseEvent(ev({ livemode: lm }))?.livemode, true, String(lm));
  for (const lm of [false, "false", 0]) assert.equal(parseEvent(ev({ livemode: lm }))?.livemode, false, String(lm));
});

test("parseEvent: حاجة ماشي حدث = null", () => {
  assert.equal(parseEvent("not json"), null);
  assert.equal(parseEvent(ev({ entity: "checkout" })), null);
  assert.equal(parseEvent(ev({ id: "../../etc" })), null);
  assert.equal(parseEvent(ev({ type: "checkout.paid; drop" })), null);
  assert.equal(parseEvent(ev({ data: null })), null);
  assert.equal(parseEvent(ev({}, { id: "a&b=c" })), null);
});

test("parseEvent: لاعب ولا باقة غالطين ما يتقراوش", () => {
  assert.equal(parseEvent(ev({}, { metadata: { player_id: "1 or 1=1", plan: "gold" } }))?.playerId, null);
  assert.equal(parseEvent(ev({}, { metadata: { player_id: PID, plan: "silver" } }))?.plan, null);
  assert.equal(parseEvent(ev({}, { metadata: { player_id: PID, plan: "platinum" } }))?.plan, null);
  assert.equal(parseEvent(ev({}, { metadata: null }))?.playerId, null);
});

test("decide: checkout.paid تجربة يفتح الباقة", () => {
  assert.deepEqual(decide(parseEvent(ev())!, false), { kind: "activate", playerId: PID, plan: "gold", ref: "01hjjj9aymmrwe664nbzrv84sg" });
});

test("decide: حدث حي يتهمل حتى يوافق المالك (PAYMENTS_LIVE)", () => {
  const live = parseEvent(ev({ livemode: true }))!;
  assert.deepEqual(decide(live, false), { kind: "ignore", reason: "live_refused" });
  assert.equal(decide(live, true).kind, "activate");
  assert.deepEqual(decide(live), { kind: "ignore", reason: "live_refused" }); // الافتراضي = PAYMENTS_LIVE=false
});

test("decide: فشل، إلغاء، بلا لاعب، بلا باقة، مبلغ غالط = يتهمل", () => {
  assert.equal((decide(parseEvent(ev({ type: "checkout.failed" }, { status: "failed" }))!, false) as any).reason, "not_paid");
  assert.equal((decide(parseEvent(ev({ type: "checkout.canceled" }, { status: "canceled" }))!, false) as any).reason, "not_paid");
  assert.equal((decide(parseEvent(ev({}, { status: "pending" }))!, false) as any).reason, "not_paid");
  assert.equal((decide(parseEvent(ev({}, { metadata: { plan: "gold" } }))!, false) as any).reason, "no_player");
  assert.equal((decide(parseEvent(ev({}, { metadata: { player_id: PID } }))!, false) as any).reason, "no_plan");
  assert.equal((decide(parseEvent(ev({}, { amount: 0 }))!, false) as any).reason, "bad_amount");
  assert.equal((decide(parseEvent(ev({}, { currency: "usd" }))!, false) as any).reason, "bad_amount");
});

test("periodEnd: 30 يوم من الخلاص، ويتزاد على الفترة الحية إذا خلّص بكري", () => {
  const now = Date.parse("2026-12-15T12:00:00Z"), day = 24 * 3600 * 1000;
  assert.equal(PERIOD_MS, 30 * day);
  assert.equal(periodEnd(now, [], now), new Date(now + 30 * day).toISOString());
  const left = new Date(now + 5 * day).toISOString();
  assert.equal(periodEnd(now, [left, null, "garbage"], now), new Date(now + 35 * day).toISOString());
  // خلاص قديم (Chargily عاود بعث بعد يومين): يتحسب من وقت الخلاص، ماشي من دركا
  assert.equal(periodEnd(now - 2 * day, [], now), new Date(now + 28 * day).toISOString());
  // وقت خلاص في المستقبل ولا غالط: من دركا
  assert.equal(periodEnd(now + 9 * day, [], now), new Date(now + 30 * day).toISOString());
  assert.equal(periodEnd(NaN, [], now), new Date(now + 30 * day).toISOString());
});

test("chargily: حد الحجم معقول", () => { assert.ok(MAX_BODY >= 16 * 1024 && MAX_BODY <= 1024 * 1024); });

// الـ webhook كامل مع PostgREST مزيّف: مرة وحدة لكل حدث، 403 للتوقيع الغالط، 503 بلا مفتاح.
test("webhook /api/pay/chargily: من التوقيع حتى الاشتراك، ومرة وحدة برك", async () => {
  const realFetch = globalThis.fetch;
  const env = { ...process.env };
  const events = new Set<string>(); const subs: any[] = []; const calls: string[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(String(url)), m = init.method || "GET", t = u.pathname.split("/").pop();
    calls.push(`${m} ${t}`);
    const res = (j: unknown, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { "content-type": "application/json" } });
    if (t === "pay_events" && m === "GET") return res(events.has(u.searchParams.get("event_id")!.slice(3)) ? [{ event_id: "x" }] : []);
    if (t === "pay_events" && m === "POST") { events.add(JSON.parse(String(init.body)).event_id); return new Response(null, { status: 201 }); }
    if (t === "subscriptions" && m === "GET") {
      if (u.searchParams.get("provider_ref")) return res(subs.filter(s => "eq." + s.provider_ref === u.searchParams.get("provider_ref")));
      return res(subs.map(s => ({ current_period_end: s.current_period_end })));
    }
    if (t === "subscriptions" && m === "POST") { subs.push(JSON.parse(String(init.body))); return new Response(null, { status: 201 }); }
    return res({ error: "unexpected" }, 500);
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test";
    const { POST } = await import("../app/api/pay/chargily/route.ts");
    const call = (body: string, sig: string | null) => POST(new Request("https://x/api/pay/chargily", { method: "POST", body, headers: sig ? { signature: sig } : {} }));
    const body = ev(), sig = createHmac("sha256", KEY).update(body).digest("hex");

    delete process.env.CHARGILY_SECRET_KEY;
    assert.equal((await call(body, sig)).status, 503);
    process.env.CHARGILY_SECRET_KEY = KEY;
    assert.equal((await call(body, null)).status, 400);
    assert.equal((await call(body, "0".repeat(64))).status, 403);
    assert.equal(subs.length, 0); assert.equal(calls.length, 0); // ما مسّينا القاعدة قبل التوقيع

    const r1 = await call(body, sig); assert.equal(r1.status, 200); assert.equal((await r1.json()).action, "activate");
    assert.equal(subs.length, 1); assert.equal(subs[0].plan, "gold"); assert.equal(subs[0].provider, "chargily"); assert.equal(subs[0].player_id, PID);
    const r2 = await call(body, sig); assert.equal((await r2.json()).duplicate, true); assert.equal(subs.length, 1);

    // حدث حي: يتسجل ويتهمل
    const lb = ev({ id: "01live0000000000000000000a", livemode: true }, { id: "01livecheckout00000000000a" });
    const r3 = await call(lb, createHmac("sha256", KEY).update(lb).digest("hex"));
    assert.deepEqual(await r3.json(), { ok: true, action: "ignore", reason: "live_refused" });
    assert.equal(subs.length, 1); assert.ok(events.has("01live0000000000000000000a"));

    // body كبير بزاف
    assert.equal((await call("x".repeat(MAX_BODY + 1), sig)).status, 413);
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY", "CHARGILY_SECRET_KEY"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
});
