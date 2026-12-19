// فكرة 022 «سجلي مثبوت»: البصمة تتسجل مع كل CSV ذهبي، و /api/verify/record يقول "خرج من HADAF" ولا "ما نعرفوهش"، بلا ما يكشف صاحب الملف.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
const { sha256Hex, cleanHash, summarizeRecord, parseCsv, exportRow } = await import("../lib/recordProof.ts");
const { recordCsv } = await import("../lib/entitlement.ts");

const PID = "3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c";
const picks = [
  { match_id: "401925387", league: "eng.1", kickoff: "2026-12-14T15:00:00Z", pick: "home", created_at: "2026-12-14T10:00:00Z", confidence: 70, reason: "قلبي, \"يقول\"\nهكا", hit: true, points: 3, settled_at: "2026-12-14T17:10:00Z" },
  { match_id: "401925390", league: "eng.1", kickoff: "2026-12-12T15:00:00Z", pick: "away", created_at: "2026-12-12T10:00:00Z", confidence: null, reason: null, hit: false, points: 0, settled_at: "2026-12-12T17:10:00Z" },
  { match_id: "401925388", league: "esp.1", kickoff: "2026-12-20T20:00:00Z", pick: "draw", created_at: "2026-12-18T09:00:00Z", confidence: null, reason: null, hit: null, points: 0, settled_at: null },
];
const matches = [{ eid: "401925387", home: "Arsenal", away: "Chelsea", score_h: 2, score_a: 1 }];

test("sha256Hex: نفس البصمة من النص ومن البايتات (BOM داخل)، وحرف واحد يبدّلها", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"); // FIPS 180-2
  const csv = recordCsv(picks, matches, "https://hadaf.example");
  const bytes = new TextEncoder().encode(csv);
  assert.equal(await sha256Hex(csv), await sha256Hex(bytes));
  assert.equal(await sha256Hex(csv), await sha256Hex(bytes.buffer));
  assert.notEqual(await sha256Hex(csv), await sha256Hex(csv.replace(",right,", ",wrong,")));
  assert.notEqual(await sha256Hex(csv), await sha256Hex(csv.replace(/\r\n/g, "\n"))); // Excel يعاود يسجّل = ملف آخر
});

test("cleanHash: 64 hex برك، حروف صغيرة", () => {
  const h = "a".repeat(64);
  assert.equal(cleanHash(h), h);
  assert.equal(cleanHash(" " + "A".repeat(64) + " "), h);
  for (const bad of [null, undefined, "", "a".repeat(63), "g".repeat(64), "a".repeat(64) + "&player_id=eq.x", "*"]) assert.equal(cleanHash(bad as string), null, String(bad));
});

test("summarizeRecord: يعدّ صح من الملف الحقيقي (فواصل وسطور داخل الملاحظة)، وملف غريب = null", () => {
  const s = summarizeRecord(recordCsv(picks, matches, "https://hadaf.example"));
  assert.deepEqual(s, { rows: 3, right: 1, wrong: 1, open: 1, first: "2026-12-12", last: "2026-12-20" });
  assert.deepEqual(summarizeRecord(recordCsv([], [], "https://x")), { rows: 0, right: 0, wrong: 0, open: 0, first: null, last: null });
  assert.equal(summarizeRecord("name,score\r\nali,3\r\n"), null);
  assert.equal(summarizeRecord(""), null);
  assert.deepEqual(parseCsv('a,"b,c","d""e"\r\n"x\ny",z'), [["a", "b,c", 'd"e'], ["x\ny", "z"]]);
  assert.deepEqual(exportRow(PID, "f".repeat(64), 3), { sha256: "f".repeat(64), player_id: PID, rows: 3 });
});

test("route /api/me/record.csv: البصمة تتسجل (بلا محتوى) وتطابق الملف اللي خرج؛ تسجيل فاشل = الملف يخرج والإثبات off", async () => {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  const posted: { body: any; prefer: string }[] = [];
  let failWrite = false;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const u = decodeURIComponent(String(url));
    if (u.includes("/rpc/hit_rate")) return Response.json(true);
    if (u.endsWith("/rest/v1/record_exports") && init?.method === "POST") {
      posted.push({ body: JSON.parse(String(init.body)), prefer: String((init.headers as Record<string, string>).Prefer) });
      return failWrite ? new Response('{"code":"42P01"}', { status: 404 }) : new Response(null, { status: 201 });
    }
    if (u.includes("/subscriptions?")) return Response.json([{ plan: "gold", status: "active", provider: "chargily", current_period_end: new Date(Date.now() + 5 * 864e5).toISOString() }]);
    if (u.includes("/picks?player_id=eq.")) return Response.json(picks);
    if (u.includes("/matches?eid=in.")) return Response.json(matches);
    return new Response("[]", { status: 404 });
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test"; process.env.PLAYER_SECRET = "ps_test";
    const { cookieValue, COOKIE } = await import("../lib/playerSig.ts");
    const { GET } = await import("../app/api/me/record.csv/route.ts");
    const call = async () => GET(new Request("https://x/api/me/record.csv", { headers: { cookie: `${COOKIE}=${await cookieValue(PID)}` } }));

    const r = await call();
    assert.equal(r.status, 200);
    const bytes = new Uint8Array(await r.arrayBuffer());
    const sha = await sha256Hex(bytes);
    assert.equal(r.headers.get("x-record-sha256"), sha);
    assert.equal(r.headers.get("x-record-proof"), "on");
    assert.equal(posted.length, 1);
    assert.deepEqual(posted[0].body, { sha256: sha, player_id: PID, rows: 3 }); // بلا محتوى، بلا ملاحظات
    assert.match(posted[0].prefer, /resolution=ignore-duplicates/);

    failWrite = true;
    const r2 = await call();
    assert.equal(r2.status, 200);
    assert.equal(r2.headers.get("x-record-proof"), "off");
    assert.ok((await r2.text()).includes("Arsenal"));
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY", "PLAYER_SECRET"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
});

test("route /api/verify/record: خرج / ما نعرفوهش / بصمة خايبة / القاعدة طايحة — وأبدا player_id", async () => {
  const realFetch = globalThis.fetch; const env = { ...process.env };
  const KNOWN = "b".repeat(64);
  const asked: string[] = [];
  let down = false;
  globalThis.fetch = (async (url: string) => {
    const u = decodeURIComponent(String(url)); asked.push(u);
    if (u.includes("/rpc/hit_rate")) return Response.json(true);
    if (down) return new Response("x", { status: 500 });
    if (u.includes("/record_exports?sha256=eq.")) {
      return Response.json(u.includes(`eq.${KNOWN}`) ? [{ created_at: "2026-12-19T13:02:00Z", rows: 40 }] : []);
    }
    return new Response("[]", { status: 404 });
  }) as typeof fetch;
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test";
    const { GET } = await import("../app/api/verify/record/route.ts");
    const call = (q: string) => GET(new Request(`https://x/api/verify/record${q}`));

    const ok = await call(`?h=${KNOWN.toUpperCase()}`);
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { issued: true, at: "2026-12-19T13:02:00Z", rows: 40 });
    assert.equal(ok.headers.get("cache-control"), "no-store");
    assert.deepEqual(await (await call(`?h=${"c".repeat(64)}`)).json(), { issued: false });
    for (const q of ["", "?h=", "?h=abc", `?h=${KNOWN}%26select=player_id`]) assert.equal((await call(q)).status, 400, q);
    assert.ok(asked.filter(u => u.includes("record_exports")).every(u => u.includes("select=created_at,rows") && !u.includes("player_id")));
    down = true;
    assert.equal((await call(`?h=${KNOWN}`)).status, 503); // طايحة ماشي "تبدّل"
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  }
});
