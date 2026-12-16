// اختبارات خلق الـ checkout عند Chargily (خطوة 2b): من يقدر، واش نبعثو، واش نقبلو يرجع، والـ route كامل بـ fetch مزيّف.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
const { checkoutGate, checkoutBody, readCheckoutUrl, keyFitsMode, testersOf, apiBase, parseEvent } = await import("../lib/chargily.ts");
const { priceFor, PRICE_DZD, TEST_PRICE_DZD, PAYMENTS_LIVE } = await import("../lib/plans.ts");

const PID = "3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c";
const TK = "test_sk_0123456789abcdefghijklmnopqrstuvwxyz";
const base = { key: TK, live: false, playerId: PID, testers: new Set([PID]), plan: "gold", amount: 150 };

test("checkout: الأسعار الحية فارغة حتى يقرر المالك، والتجربة فيها مبالغ", () => {
  assert.equal(PAYMENTS_LIVE, false);
  assert.equal(PRICE_DZD.gold, null); assert.equal(PRICE_DZD.diamond, null);
  assert.equal(priceFor("gold", true), null); // حي بلا سعر = حتى checkout
  assert.equal(priceFor("gold", false), TEST_PRICE_DZD.gold);
  assert.ok(TEST_PRICE_DZD.gold >= 50 && TEST_PRICE_DZD.diamond > TEST_PRICE_DZD.gold);
});

test("checkout: مفتاح حي مرفوض قبل PAYMENTS_LIVE", () => {
  assert.equal(keyFitsMode("live_sk_abc", false), false);
  assert.equal(keyFitsMode(" LIVE_sk_abc", false), false);
  assert.equal(keyFitsMode("test_sk_abc", false), true);
  assert.equal(keyFitsMode("live_sk_abc", true), true);
  assert.equal(apiBase(false), "https://pay.chargily.net/test/api/v2");
  assert.equal(apiBase(true), "https://pay.chargily.net/api/v2");
});

test("checkout: الباب بالترتيب (مفتاح، وضع، دخول، مجرب، باقة، سعر)", () => {
  assert.deepEqual(checkoutGate(base), { ok: true });
  assert.equal((checkoutGate({ ...base, key: "" }) as any).error, "not_configured");
  assert.equal((checkoutGate({ ...base, key: "live_sk_x" }) as any).error, "live_key_refused");
  assert.equal((checkoutGate({ ...base, playerId: null }) as any).status, 401);
  assert.equal((checkoutGate({ ...base, testers: new Set() }) as any).error, "test_only");
  assert.equal((checkoutGate({ ...base, plan: "silver" }) as any).error, "bad_plan");
  assert.equal((checkoutGate({ ...base, plan: "platinum" }) as any).error, "bad_plan");
  assert.equal((checkoutGate({ ...base, amount: null }) as any).error, "no_price");
  assert.equal((checkoutGate({ ...base, amount: 10 }) as any).error, "no_price"); // أقل من 50 دج
  assert.equal((checkoutGate({ ...base, amount: 99.5 }) as any).error, "no_price");
  // حي: ماشي لازم يكون مجرّب، بصح لازم سعر
  assert.deepEqual(checkoutGate({ ...base, live: true, key: "live_sk_x", testers: new Set(), amount: 300 }), { ok: true });
  assert.equal((checkoutGate({ ...base, live: true, testers: new Set(), amount: null }) as any).error, "no_price");
});

test("checkout: PAY_TESTERS يقبل غير ids صحاح", () => {
  const t = testersOf(` ${PID.toUpperCase()}, nope ,; 123 `);
  assert.deepEqual([...t], [PID]);
  assert.equal(testersOf(undefined).size, 0);
});

test("checkout: الـ body فيه metadata اللي يقراها الـ webhook، والرابطات تاعنا", () => {
  const b = checkoutBody({ plan: "diamond", playerId: PID, amount: 450, lang: "fr", site: "https://hadaf.example/" });
  assert.equal(b.amount, 450); assert.equal(b.currency, "dzd"); assert.equal(b.locale, "fr");
  assert.equal(b.success_url, "https://hadaf.example/pricing?pay=ok");
  assert.equal(b.failure_url, "https://hadaf.example/pricing?pay=fail");
  assert.equal(b.webhook_endpoint, "https://hadaf.example/api/pay/chargily");
  assert.deepEqual(b.metadata, { player_id: PID, plan: "diamond" });
  assert.equal(checkoutBody({ plan: "gold", playerId: PID, amount: 150, lang: "xx", site: "https://h" }).locale, "ar");
  // رحلة كاملة: الحدث اللي يرجع بنفس الـ metadata يتقرا صحيح
  const ev = parseEvent(JSON.stringify({ id: "01evt", entity: "event", livemode: "false", type: "checkout.paid", created_at: 1,
    data: { id: "01chk", status: "paid", amount: 450, currency: "dzd", metadata: b.metadata } }));
  assert.equal(ev?.playerId, PID); assert.equal(ev?.plan, "diamond");
});

test("checkout: نقبلو غير صفحة خلاص https عند Chargily", () => {
  const ok = "https://pay.chargily.dz/test/checkouts/01hj5n7cqpaf0mt2d0xx85tgz8/pay";
  assert.equal(readCheckoutUrl({ checkout_url: ok }), ok);
  assert.equal(readCheckoutUrl({ checkout_url: "http://pay.chargily.dz/x" }), null);
  assert.equal(readCheckoutUrl({ checkout_url: "https://evil.example/pay" }), null);
  assert.equal(readCheckoutUrl({ checkout_url: "https://pay.chargily.dz.evil.example/pay" }), null);
  assert.equal(readCheckoutUrl({ checkout_url: "javascript:alert(1)" }), null);
  assert.equal(readCheckoutUrl({}), null); assert.equal(readCheckoutUrl(null), null);
});

test("route /api/pay/checkout: من الكوكي حتى رابط الخلاص، والمفتاح يروح غير لـ Chargily", async () => {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  const sent: { url: string; auth: string | null; body: any }[] = [];
  let reply: () => Response = () => Response.json({ checkout_url: "https://pay.chargily.dz/test/checkouts/01abc/pay" });
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = String(url);
    if (u.includes("/rpc/hit_rate")) return Response.json(true);
    sent.push({ url: u, auth: new Headers(init.headers).get("authorization"), body: JSON.parse(String(init.body)) });
    return reply();
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test"; process.env.PLAYER_SECRET = "ps_test";
    const { cookieValue, COOKIE } = await import("../lib/playerSig.ts");
    const { POST } = await import("../app/api/pay/checkout/route.ts");
    const ck = `${COOKIE}=${await cookieValue(PID)}`;
    const call = (body: unknown, h: Record<string, string> = {}) => POST(new Request("https://x/api/pay/checkout", {
      method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", cookie: ck, ...h } }));

    delete process.env.CHARGILY_SECRET_KEY;
    assert.equal((await call({ plan: "gold" })).status, 503);
    process.env.CHARGILY_SECRET_KEY = "live_sk_real";
    assert.equal((await call({ plan: "gold" })).status, 503); // مفتاح حي قبل الموافقة
    process.env.CHARGILY_SECRET_KEY = TK;
    process.env.PAY_TESTERS = "";
    assert.equal((await call({ plan: "gold" })).status, 403); // ماشي مجرّب
    process.env.PAY_TESTERS = PID;
    assert.equal((await call({ plan: "gold" }, { cookie: "" })).status, 401);
    assert.equal((await call({ plan: "gold" }, { cookie: `${COOKIE}=${PID}.bad` })).status, 401);
    assert.equal((await call({ plan: "gold" }, { "content-type": "text/plain" })).status, 415);
    assert.equal((await call({ plan: "gold" }, { "sec-fetch-site": "cross-site" })).status, 403);
    assert.equal((await call({ plan: "silver" })).status, 400);
    assert.equal(sent.length, 0); // ما كلّمنا Chargily حتى مرة قبل ما يتعدى الباب

    const r = await call({ plan: "gold", lang: "en", amount: 1 }); // amount من المتصفح يتهمل
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { ok: true, url: "https://pay.chargily.dz/test/checkouts/01abc/pay", test: true });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].url, "https://pay.chargily.net/test/api/v2/checkouts");
    assert.equal(sent[0].auth, `Bearer ${TK}`);
    assert.equal(sent[0].body.amount, TEST_PRICE_DZD.gold);
    assert.deepEqual(sent[0].body.metadata, { player_id: PID, plan: "gold" });
    assert.equal(sent[0].body.locale, "en");

    reply = () => Response.json({ checkout_url: "https://evil.example/pay" });
    assert.equal((await call({ plan: "gold" })).status, 502);
    reply = () => new Response("no", { status: 422 });
    const bad = await call({ plan: "gold" });
    assert.equal(bad.status, 502); assert.ok(!JSON.stringify(await bad.json()).includes(TK)); // المفتاح ما يخرجش
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY", "PLAYER_SECRET", "CHARGILY_SECRET_KEY", "PAY_TESTERS"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
});
