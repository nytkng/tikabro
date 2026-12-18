// أول ميزة ذهبية (hadaf-money): سجلك الشخصي CSV. الباقة تتحسب صح، الـ CSV آمن، والـ route ما يعطي سجل حتى واحد لغير صاحبو.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
const { csvSafe, recordCsv, peerScores, earnedGoldThisMonth, monthPeerVals, monthDZ, recordFileName, RECORD_FIELDS } = await import("../lib/entitlement.ts");

const PID = "3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c";
const OTHER = "11111111-2222-4333-8444-555555555555";
const now = new Date("2026-12-18T12:00:00Z");

test("csv: خانات آمنة (فواصل، سطور، حقن صيغ Excel، حروف تحكم)", () => {
  assert.equal(csvSafe(null), ""); assert.equal(csvSafe(undefined), "");
  assert.equal(csvSafe(3), "3"); assert.equal(csvSafe(-2), "-2"); assert.equal(csvSafe(NaN), "");
  assert.equal(csvSafe(true), "true");
  assert.equal(csvSafe("a,b"), '"a,b"');
  assert.equal(csvSafe('he said "x"'), '"he said ""x"""');
  assert.equal(csvSafe("l1\nl2"), '"l1\nl2"');
  for (const bad of ["=HYPERLINK(\"http://e\")", "+1", "-1+2", "@SUM(A1)", "\tx"]) assert.ok(csvSafe(bad).replace(/^"/, "").startsWith("'"), bad);
  assert.equal(csvSafe("a\u0000b\u0007c"), "abc");
  assert.equal(csvSafe("الجزائر"), "الجزائر");
});

test("peer: نفس حساب /me (ماتش بأقل من 2 محسومين ما يتحسبش، void يتهمل)", () => {
  const settled = [
    { match_id: "100", kickoff: "2026-12-02T18:00:00Z", hit: true },
    { match_id: "101", kickoff: "2026-12-01T18:00:00Z", hit: false },
    { match_id: "102", kickoff: "2026-12-03T18:00:00Z", hit: true },
  ];
  const crowd = [
    { match_id: "100", hit: true, void: false }, { match_id: "100", hit: false, void: false }, { match_id: "100", hit: false, void: false }, { match_id: "100", hit: true, void: true },
    { match_id: "101", hit: true, void: false }, { match_id: "101", hit: false, void: false },
    { match_id: "102", hit: true, void: false }, { match_id: "102", hit: null, void: false },
  ];
  const p = peerScores(settled, crowd);
  assert.deepEqual(p.map(x => x.match_id), ["101", "100"]); // مرتبة، و102 فيه محسوم واحد برك
  assert.equal(p[0].v, -50); assert.ok(Math.abs(p[1].v - 66.667) < 0.01);
});

test("الذهبية بالمجهود: 10 محسومين هذا الشهر بمتوسط ≥ 1، والشهر بتوقيت الجزائر", () => {
  const mk = (n: number, v: number, k = "2026-12-05T18:00:00Z") => Array.from({ length: n }, () => ({ kickoff: k, v }));
  assert.equal(earnedGoldThisMonth(mk(10, 1.5), now), true);
  assert.equal(earnedGoldThisMonth(mk(9, 50), now), false);       // أقل من 10
  assert.equal(earnedGoldThisMonth(mk(10, 0.5), now), false);     // فضي
  assert.equal(earnedGoldThisMonth(mk(10, 5, "2026-11-20T18:00:00Z"), now), false); // الشهر اللي فات ما يحسبش
  // 30/11 على 23:30 UTC = 1 ديسمبر 00:30 في الجزائر → يحسب في ديسمبر
  assert.equal(monthPeerVals([{ kickoff: "2026-11-30T23:30:00Z", v: 1 }], now).length, 1);
  assert.equal(monthPeerVals([{ kickoff: "nope", v: 1 }], now).length, 0);
  assert.equal(monthDZ(new Date("2026-12-31T23:30:00Z")), "2027-01");
  assert.equal(recordFileName(now), "hadaf-my-record-2026-12-18.csv");
});

test("recordCsv: BOM + CRLF، الأعمدة، النتيجة والنقاط غير بعد التسوية، ما نخترعوش أسماء", () => {
  const picks = [
    { match_id: "401925387", league: "eng.1", kickoff: "2026-12-14T15:00:00Z", pick: "home", created_at: "2026-12-14T10:00:00Z", confidence: 70, reason: "=cmd|' /C calc'!A0", hit: true, points: 3, settled_at: "2026-12-14T17:10:00Z" },
    { match_id: "401925388", league: "esp.1", kickoff: "2026-12-20T20:00:00Z", pick: "draw", created_at: "2026-12-18T09:00:00Z", confidence: null, reason: null, hit: null, points: 0, settled_at: null },
    { match_id: "x-ufc", league: null, kickoff: "2026-12-10T02:00:00Z", pick: "away", created_at: null, confidence: null, reason: "سطر\nثاني, و\"اقتباس\"", hit: false, points: 0, settled_at: "2026-12-10T05:00:00Z" },
  ];
  const matches = [
    { eid: "401925387", home: "Arsenal", away: "Chelsea", score_h: 2, score_a: 1 },
    { eid: "401925388", home: "Real Madrid", away: "Barcelona", score_h: 0, score_a: 0 },
  ];
  const out = recordCsv(picks, matches, "https://hadaf.example/");
  assert.ok(out.startsWith("\uFEFF")); assert.ok(out.endsWith("\r\n"));
  const body = out.slice(1);
  const head = body.split("\r\n")[0];
  assert.equal(head, RECORD_FIELDS.join(","));
  const l1 = body.split("\r\n")[1].split(",");
  assert.equal(l1[0], "401925387"); assert.equal(l1[3], "Arsenal"); assert.equal(l1[8], "right"); assert.equal(l1[9], "2-1"); assert.equal(l1[10], "3");
  assert.ok(l1[11].startsWith("'=")); // الملاحظة اللي فيها صيغة ما تتنفذش
  assert.equal(l1[12], "https://hadaf.example/match/401925387");
  const l2 = body.split("\r\n")[2].split(",");
  assert.equal(l2[8], "open"); assert.equal(l2[9], ""); assert.equal(l2[10], ""); // 0-0 قبل البداية ماشي نتيجة
  assert.ok(body.includes('"سطر\nثاني, و""اقتباس"""'));
  assert.ok(body.includes("x-ufc,2026-12-10T02:00:00Z,,,,away,,,wrong,,0,")); // بلا ماتش = بلا أسماء، بلا رابط
});

test("route /api/me/record.csv: داخل + ذهبي برك، سجلك انت برك، وما يتخبّاش", async () => {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  const asked: string[] = [];
  let subs: unknown[] = [];
  globalThis.fetch = (async (url: string) => {
    const u = decodeURIComponent(String(url)); asked.push(u);
    if (u.includes("/rpc/hit_rate")) return Response.json(true);
    if (u.includes("/subscriptions?")) return Response.json(subs);
    if (u.includes("/picks?player_id=eq.") && u.includes("settled_at=not.is.null")) return Response.json([]); // ما ربحش الذهبية بالمجهود
    if (u.includes("/picks?player_id=eq.")) return Response.json([
      { match_id: "401925387", league: "eng.1", kickoff: "2026-12-14T15:00:00Z", pick: "home", created_at: "2026-12-14T10:00:00Z", confidence: 70, reason: null, hit: true, points: 3, settled_at: "2026-12-14T17:10:00Z" },
    ]);
    if (u.includes("/matches?eid=in.")) return Response.json([{ eid: "401925387", home: "Arsenal", away: "Chelsea", score_h: 2, score_a: 1 }]);
    return new Response("[]", { status: 404 });
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test"; process.env.PLAYER_SECRET = "ps_test";
    const { cookieValue, COOKIE } = await import("../lib/playerSig.ts");
    const { GET } = await import("../app/api/me/record.csv/route.ts");
    const call = (h: Record<string, string>) => GET(new Request("https://x/api/me/record.csv", { headers: h }));
    const ck = { cookie: `${COOKIE}=${await cookieValue(PID)}` };

    assert.equal((await call({})).status, 401);
    assert.equal((await call({ cookie: `${COOKIE}=${PID}.bad` })).status, 401);
    assert.equal((await call({ cookie: `${COOKIE}=%E0%A4%A` })).status, 401); // كوكي مكسور = 401 ماشي 500
    assert.equal((await call({ ...ck, "sec-fetch-site": "cross-site" })).status, 403);

    const silver = await call(ck);
    assert.equal(silver.status, 403);
    assert.deepEqual(await silver.json(), { error: "gold_only", plan: "silver", earn: "/me#gold" });
    assert.ok(!asked.some(u => u.includes("select=match_id,league,kickoff,pick,created_at")), "فضية: ما نجيبوش السجل أصلا");

    subs = [{ plan: "gold", status: "active", provider: "chargily", current_period_end: "2026-11-01T00:00:00Z" }]; // انتهى
    assert.equal((await call(ck)).status, 403);

    subs = [{ plan: "gold", status: "active", provider: "chargily", current_period_end: new Date(Date.now() + 5 * 864e5).toISOString() }];
    const r = await call(ck);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("content-type"), "text/csv; charset=utf-8");
    assert.match(r.headers.get("content-disposition") ?? "", /^attachment; filename="hadaf-my-record-\d{4}-\d{2}-\d{2}\.csv"$/);
    assert.equal(r.headers.get("cache-control"), "private, no-store");
    const text = await r.text();
    assert.ok(text.includes("401925387,2026-12-14T15:00:00Z,eng.1,Arsenal,Chelsea,home"));
    // كل طلب على picks/subscriptions فيه الـ id تاع صاحب الكوكي برك
    for (const u of asked.filter(u => u.includes("player_id=eq."))) { assert.ok(u.includes(PID)); assert.ok(!u.includes(OTHER)); }
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY", "PLAYER_SECRET"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
});

test("myPlan: الذهبية المكسوبة تفتح الـ CSV بلا خلاص، والقاعدة الطايحة = فضية", async () => {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  let down = false;
  const ids = Array.from({ length: 10 }, (_, i) => String(500 + i));
  globalThis.fetch = (async (url: string) => {
    const u = decodeURIComponent(String(url));
    if (down) return new Response("x", { status: 500 });
    if (u.includes("/subscriptions?")) return Response.json([]);
    if (u.includes("/picks?player_id=eq.")) return Response.json(ids.map((m, i) => ({ match_id: m, kickoff: `2026-12-${String(i + 1).padStart(2, "0")}T18:00:00Z`, hit: true })));
    // الجمهور: 1 صاب من 4 في كل ماتش → peer = +75 لكل توقع
    if (u.includes("/picks?match_id=in.")) return Response.json(ids.flatMap(m => [{ match_id: m, hit: true, void: false }, ...[1, 2, 3].map(() => ({ match_id: m, hit: false, void: false }))]));
    return new Response("[]", { status: 404 });
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test";
    const { planForPlayer, earnedGold } = await import("../lib/myPlan.ts");
    assert.equal(await earnedGold(PID, now), true);
    assert.equal(await planForPlayer(PID, now), "gold");
    assert.equal(await planForPlayer("not-a-uuid", now), "silver");
    down = true;
    assert.equal(await planForPlayer(PID, now), "silver");
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
});
