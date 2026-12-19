// باب الإشعارات: نقبلو غير روابط Web Push حقيقية (FCM، Mozilla، Apple، WNS)، وكل route يكتب حاجة عندو حدّ طلبات.
// علاه: /api/push/send يبعث POST لكل رابط مسجّل، وقبل هاد الباب أي رابط https كان يتقبل بلا حد.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const { pushEndpointOk, subKey, matchKeyOk, EID } = await import("../lib/pushEndpoint.ts");

const FCM = "https://fcm.googleapis.com/fcm/send/dQw4w9WgXcQ:APA91bH-abc_DEF123";
const MOZ = "https://updates.push.services.mozilla.com/wpush/v2/gAAAAABk-xyz";
const APPLE = "https://web.push.apple.com/QGz0aB1cD2eF3gH4iJ5kL6mN7oP8qR9sT";
const WNS = "https://wns2-par02p.notify.windows.com/w/?token=BQYAAAB%2bAbC";

test("push: روابط الخدمات الحقيقية تتقبل", () => {
  for (const ep of [FCM, MOZ, APPLE, WNS, "https://android.googleapis.com/gcm/send/abc", "https://api.push.apple.com/3/device/x", "https://FCM.googleapis.com/fcm/send/x"])
    assert.equal(pushEndpointOk(ep), true, ep);
});

test("push: أي رابط آخر يترفض (موقع آخر، http، منفذ، اسم/سر، نطاق مزوّر، IP، زبل)", () => {
  for (const ep of [
    "https://evil.example/hook", "http://fcm.googleapis.com/fcm/send/x", "https://fcm.googleapis.com:8443/fcm/send/x",
    "https://user:pw@fcm.googleapis.com/fcm/send/x", "https://fcm.googleapis.com.evil.example/x", "https://evilfcm.googleapis.com/x",
    "https://notify.windows.com/x", "https://xnotify.windows.com/x", "https://push.apple.com.evil.example/x", "https://127.0.0.1/x",
    "https://[::1]/x", "https://fcm.googleapis.com./x", " " + FCM, FCM + "\n", "javascript:alert(1)", "", "fcm.googleapis.com/fcm/send/x",
    FCM + "a".repeat(900), 42, null, undefined, { endpoint: FCM },
  ]) assert.equal(pushEndpointOk(ep), false, String(ep).slice(0, 60));
});

test("push: مفاتيح الاشتراك base64url برك، ومفتاح الماتش لازم يطابق الرقم", () => {
  assert.equal(subKey("BNc-_x9<script>", 200), "BNc-_x9script");
  assert.equal(subKey("a".repeat(300), 200).length, 200);
  assert.equal(subKey(undefined, 10), "");
  assert.equal(EID.test("401925387"), true); assert.equal(EID.test("12"), false); assert.equal(EID.test("1e9"), false);
  assert.equal(matchKeyOk("soccer-eng.1:401925387", "401925387"), true);
  assert.equal(matchKeyOk("soccer-ts-5160:2345678", "2345678"), true);
  assert.equal(matchKeyOk("soccer-eng.1:401925387", "999"), false);
  assert.equal(matchKeyOk("../admin:401925387", "401925387"), false);
  assert.equal(matchKeyOk("x/y:401925387", "401925387"), false);
  assert.equal(matchKeyOk(null, "401925387"), false);
});

type Call = { url: string; method: string; body: any };
async function withFakeDb(fn: (calls: Call[], setRate: (v: boolean) => void) => Promise<void>, extra: Record<string, string> = {}) {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  const calls: Call[] = []; let rate = true;
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = String(url);
    if (u.includes("/rpc/hit_rate")) return Response.json(rate);
    calls.push({ url: u, method: init.method || "GET", body: init.body ? JSON.parse(String(init.body)) : null });
    if (u.includes("/rest/v1/push_queue?sent_at")) return Response.json([{ id: 7, endpoint: "https://evil.example/hook" }, { id: 8, endpoint: "http://10.0.0.1/x" }]);
    if (u.includes("/rest/v1/")) return u.includes("push_queue?endpoint") ? Response.json([]) : new Response(null, { status: 201 });
    return new Response("outside", { status: 200 });
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test";
    Object.assign(process.env, extra);
    await fn(calls, v => { rate = v; });
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY", ...Object.keys(extra)]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
}
const post = (body: unknown) => new Request("https://x/api", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", "cf-connecting-ip": "198.51.100.7" } });
const sub = (endpoint: string) => ({ endpoint, keys: { p256dh: "BNcRdreALRFX", auth: "tBHItJI5svbpez7KI4CCXg" } });

test("route /api/push/sub: رابط حقيقي يتسجل، رابط موقع آخر ما يوصلش للقاعدة، والحد يرجّع 429", async () => {
  await withFakeDb(async (calls, setRate) => {
    const { POST } = await import("../app/api/push/sub/route.ts");
    assert.equal((await POST(post({ sub: sub("https://evil.example/hook"), match: "401925387", key: "soccer-eng.1:401925387" }))).status, 400);
    assert.equal((await POST(post({ sub: sub(FCM), match: "abc", key: "soccer-eng.1:401925387" }))).status, 400);
    assert.equal((await POST(post({ sub: sub(FCM), match: "401925387", key: "soccer-eng.1:111" }))).status, 400);
    assert.equal((await POST(post({ sub: sub(FCM), match: "401925387", key: "javascript:alert(1)" }))).status, 400);
    assert.equal(calls.length, 0); // حتى كتابة قبل ما يتعدى الباب

    const r = await POST(post({ sub: sub(FCM), match: "401925387", key: "soccer-eng.1:401925387" }));
    assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true, on: true });
    assert.equal(calls[0].url.endsWith("/rest/v1/push_subs"), true); assert.equal(calls[0].body.endpoint, FCM);
    assert.equal(calls[1].url.endsWith("/rest/v1/push_follows"), true);
    assert.deepEqual(calls[1].body, { endpoint: FCM, match_id: "401925387", url: "/match/soccer-eng.1%3A401925387" });

    calls.length = 0;
    const off = await POST(post({ sub: sub(FCM), match: "401925387", off: true }));
    assert.equal(off.status, 200); assert.equal(calls.length, 1); assert.equal(calls[0].method, "DELETE");
    assert.match(calls[0].url, /push_follows\?endpoint=eq\.https%3A%2F%2Ffcm\.googleapis\.com.*&match_id=eq\.401925387$/);

    setRate(false); calls.length = 0;
    assert.equal((await POST(post({ sub: sub(FCM), match: "401925387", key: "soccer-eng.1:401925387" }))).status, 429);
    assert.equal(calls.length, 0);
  });
});

test("route /api/push/slip و /api/alerts: نفس الباب", async () => {
  await withFakeDb(async calls => {
    const slip = (await import("../app/api/push/slip/route.ts")).POST;
    const alerts = (await import("../app/api/alerts/route.ts")).POST;
    assert.equal((await slip(post({ sub: sub("https://evil.example/hook"), eids: ["401925387"] }))).status, 400);
    assert.equal((await alerts(post({ endpoint: "https://evil.example/hook", team: "Liverpool" }))).status, 400);
    assert.equal((await alerts(post({ endpoint: FCM, team: "<img>" }))).status, 400);
    assert.equal((await alerts(post({ endpoint: FCM, team: "x" }))).status, 400);
    assert.equal(calls.length, 0);
    assert.equal((await slip(post({ sub: sub(MOZ), eids: ["401925387", "bad", "401925388"] }))).status, 200);
    assert.deepEqual(calls.at(-1)?.body.map((x: any) => x.match_id), ["401925387", "401925388"]);
    const a = await alerts(post({ endpoint: APPLE, team: "  Real   Madrid ", min_pct: 200 }));
    assert.equal(a.status, 200); assert.deepEqual(calls.at(-1)?.body, { endpoint: APPLE, team: "Real Madrid", min_pct: 95 });
  });
});

test("route /api/push/pull: رابط ماشي خدمة إشعارات = قائمة فارغة بلا حتى طلب للقاعدة", async () => {
  await withFakeDb(async calls => {
    const { POST } = await import("../app/api/push/pull/route.ts");
    const r = await POST(post({ endpoint: "https://evil.example/hook" }));
    assert.deepEqual(await r.json(), { items: [] }); assert.equal(calls.length, 0);
    await POST(post({ endpoint: FCM })); assert.equal(calls.length, 1);
  });
});

test("route /api/push/send: الروابط القديمة الغريبة ما تتضربش وما تسدّش الطابور", async () => {
  await withFakeDb(async calls => {
    const { GET } = await import("../app/api/push/send/route.ts");
    const r = await GET(new Request("https://x/api/push/send", { headers: { authorization: "Bearer cron_test_secret_123456" } }));
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { sent: 0, gone: 0, endpoints: 0, skipped: 2 });
    assert.ok(calls.every(c => c.url.startsWith("https://abc.supabase.co/")), "ما خرجنا لحتى موقع آخر");
    const patch = calls.find(c => c.method === "PATCH");
    assert.match(patch!.url, /push_queue\?id=in\.\(7,8\)$/); assert.ok(patch!.body.sent_at);
  }, { CRON_SECRET: "cron_test_secret_123456", VAPID_PRIVATE: "not-a-real-key" });
});

// كل route يكتب (POST/PUT/PATCH/DELETE) لازم يحدّ الطلبات ولا يمر من cronGuard، إلا اللي مكتوب هنا علاش
const EXEMPT: Record<string, string> = {
  "app/api/logout/route.ts": "يمسح غير كوكيات صاحبو",
  "app/api/lang/route.ts": "يحط غير كوكي اللغة لصاحبو",
  "app/api/pay/chargily/route.ts": "webhook موقّع: التوقيع يتحقق قبل أي كتابة، ومرة وحدة لكل حدث",
  "app/api/push/pull/route.ts": "يقرا ويعلّم غير رسايل صاحب الرابط السري، والرابط لازم يكون خدمة إشعارات",
};
function routes(dir: string): string[] {
  return readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? routes(p) : n === "route.ts" ? [p] : []; });
}
test("api: كل route يكتب عندو حد طلبات ولا cronGuard (ولا سبب مكتوب)", () => {
  const writers = routes("app/api").filter(f => /export\s+(async\s+function|const)\s+(POST|PUT|PATCH|DELETE)\b/.test(readFileSync(f, "utf8")));
  assert.ok(writers.length >= 20, String(writers.length));
  for (const f of writers) {
    if (EXEMPT[f]) continue;
    const s = readFileSync(f, "utf8");
    assert.ok(/\blimit\(/.test(s) || /cronGuard\(req\)/.test(s), `${f}: زيد limit(...) ولا حطّو في EXEMPT مع السبب`);
  }
  for (const f of Object.keys(EXEMPT)) assert.ok(writers.includes(f), `${f} ما بقاش يكتب، نحّيه من EXEMPT`);
  // كل route يقبل endpoint تاع إشعار يمر من pushEndpointOk
  for (const f of routes("app/api")) {
    const s = readFileSync(f, "utf8");
    if (/endpoint:ep/.test(s) || /\bendpoint\b.*req\.json|j\?\.endpoint|s\?\.endpoint/.test(s)) assert.match(s, /pushEndpointOk\(ep\)/, f);
  }
});
