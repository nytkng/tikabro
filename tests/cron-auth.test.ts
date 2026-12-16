// باب الـ cron (lib/cronAuth): سر ناقص = 503، سر غالط ولا ناقص = 401، والـ routes الأربعة كاملين يستعملوه.
// + الـ checkout ما يطيحش بـ 500 كي يجي كوكي مكسور.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const { cronGuard, sameSecret, bearerOf } = await import("../lib/cronAuth.ts");

const S = "cron_secret_0123456789";
const req = (h: Record<string, string> = {}, url = "https://x/api/settle") => new Request(url, { headers: h });

test("cron: المقارنة", () => {
  assert.equal(sameSecret(S, S), true);
  assert.equal(sameSecret(S, S + "x"), false);
  assert.equal(sameSecret(S, S.slice(0, -1) + "Y"), false);
  assert.equal(sameSecret("", ""), true); // الحالة هذي يحبسها cronGuard قبل (سر فارغ = 503)
  assert.equal(bearerOf(req({ authorization: `Bearer  ${S} ` })), S);
  assert.equal(bearerOf(req({ authorization: `bearer ${S}` })), S);
  assert.equal(bearerOf(req()), "");
});

test("cron: بلا سر في السيرفر = 503 مسكّر، حتى لو الطلب فيه Bearer", async () => {
  for (const s of [undefined, null, "", "   "]) {
    const r = cronGuard(req({ authorization: "Bearer " }), s);
    assert.equal(r?.status, 503);
    assert.deepEqual(await r!.json(), { error: "CRON_SECRET not set" });
  }
});

test("cron: سر غالط، ناقص، ولا في الرابط = 401 والسر ما يرجعش في الرد", async () => {
  const bad = [req(), req({ authorization: "Bearer nope" }), req({ authorization: "Basic " + S }), req({ authorization: S + " Bearer" }),
    req({}, `https://x/api/settle?key=${S}`), req({ authorization: `Bearer ${S}x` })];
  for (const q of bad) {
    const r = cronGuard(q, S);
    assert.equal(r?.status, 401);
    const t = await r!.text();
    assert.ok(!t.includes(S));
    assert.equal(r!.headers.get("cache-control"), "no-store");
  }
});

test("cron: السر الصحيح يعدّي (null)، حتى بفراغات حواليه في السيرفر", () => {
  assert.equal(cronGuard(req({ authorization: `Bearer ${S}` }), S), null);
  assert.equal(cronGuard(req({ authorization: `Bearer ${S}` }), ` ${S}\n`), null);
});

// كل route محمي بـ CRON_SECRET لازم يمر من cronGuard، وحتى route ما يعاود يكتب مقارنتو وحدو
function routes(dir: string): string[] {
  return readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? routes(p) : n === "route.ts" ? [p] : []; });
}
test("cron: الـ routes تاع الـ cron كاملين يستعملو cronGuard", () => {
  const all = routes("app/api");
  const cron = all.filter(f => /CRON_SECRET/.test(readFileSync(f, "utf8")));
  for (const need of ["app/api/settle/route.ts", "app/api/push/send/route.ts", "app/api/alerts/run/route.ts", "app/api/verify/anchor/route.ts"])
    assert.ok(cron.includes(need), need);
  for (const f of cron) {
    const s = readFileSync(f, "utf8");
    assert.match(s, /const denied=cronGuard\(req\);if\(denied\)return denied;/, f);
    assert.doesNotMatch(s, /process\.env\.CRON_SECRET/, f); // السر يتقرا في lib/cronAuth برك
    assert.doesNotMatch(s, /(const|function) same\b/, f);
  }
});

test("route /api/pay/checkout: كوكي مكسور (%E0) = 401 ماشي 500", async () => {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  globalThis.fetch = (async () => Response.json(true)) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test";
    process.env.PLAYER_SECRET = "ps_test"; process.env.CHARGILY_SECRET_KEY = "test_sk_0123456789abcdef";
    const { POST } = await import("../app/api/pay/checkout/route.ts");
    const r = await POST(new Request("https://x/api/pay/checkout", {
      method: "POST", headers: { "content-type": "application/json", cookie: "a=1; hadaf_p=%E0%A4%A; b=2" }, body: JSON.stringify({ plan: "gold" }),
    }));
    assert.equal(r.status, 401);
    assert.equal((await r.json()).error, "signed_out");
  } finally { globalThis.fetch = realFetch; process.env = env; }
});
