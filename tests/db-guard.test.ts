// حارس القاعدة (20/12/2026): كي Supabase تتخنق، الصفحة ما تستناش 60 ثانية. مهلة + توقف قصير بعد 3 فشلات.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const G = await import("../lib/dbGuard.ts");

const ok = async () => new Response("[]", { status: 200 });
const st = (s: number) => async () => new Response("{}", { status: s });
const boom = async () => { throw new TypeError("network"); };

test("dbGuard: 3 فشلات متتابعة (5xx/شبكة) توقف الطلبات، و4xx ماشي خنقة", async () => {
  const g = G.newGuard();
  let calls = 0;
  const f500 = (async () => { calls++; return new Response("{}", { status: 500 }); }) as typeof fetch;
  assert.ok(await G.guardedFetch("u", {}, g, st(404) as typeof fetch));
  assert.ok(await G.guardedFetch("u", {}, g, st(409) as typeof fetch));
  assert.equal(G.isOpen(g), false, "4xx ما يوقفش");
  await G.guardedFetch("u", {}, g, f500);
  assert.equal(await G.guardedFetch("u", {}, g, boom as typeof fetch), null);
  await G.guardedFetch("u", {}, g, f500);
  assert.equal(G.isOpen(g), true);
  const before = calls;
  assert.equal(await G.guardedFetch("u", {}, g, f500), null, "موقوف → null بلا طلب");
  assert.equal(calls, before, "ما بعثناش للقاعدة");
});

test("dbGuard: أي نجاح يرجّع العدّاد للصفر", async () => {
  const g = G.newGuard();
  await G.guardedFetch("u", {}, g, st(503) as typeof fetch);
  await G.guardedFetch("u", {}, g, st(504) as typeof fetch);
  await G.guardedFetch("u", {}, g, ok as typeof fetch);
  await G.guardedFetch("u", {}, g, st(500) as typeof fetch);
  assert.equal(G.isOpen(g), false);
});

test("dbGuard: التوقف ينتهي بعد OPEN_MS", () => {
  const g = G.newGuard();
  const t0 = 1_000_000;
  for (let i = 0; i < G.TRIP_AFTER; i++) G.record(false, g, t0);
  assert.equal(G.isOpen(g, t0 + 1), true);
  assert.equal(G.isOpen(g, t0 + G.OPEN_MS + 1), false);
});

test("dbGuard: المهلة تقطع الطلب وترجع null (ما ترميش)", async () => {
  const g = G.newGuard();
  const hang = ((_u: string, i: RequestInit) => new Promise((_, rej) => {
    i.signal!.addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")));
  })) as unknown as typeof fetch;
  const ac = new AbortController();
  setTimeout(() => ac.abort(), 20); // نحاكيو المهلة بلا ما نستناو 8 ثواني
  const t = Date.now();
  assert.equal(await G.guardedFetch("u", { signal: ac.signal }, g, hang), null);
  assert.ok(Date.now() - t < 2000);
  assert.equal(g.fails, 1);
});

test("dbGuard: القراءة 8 ث، الكتابة 10 ث", () => {
  assert.equal(G.timeoutFor(), G.READ_MS);
  assert.equal(G.timeoutFor("head"), G.READ_MS);
  assert.equal(G.timeoutFor("POST"), G.WRITE_MS);
  assert.equal(G.timeoutFor("PATCH"), G.WRITE_MS);
});

test("lib/db.ts و lib/team.ts ما يعيطوش fetch مباشرة لـ PostgREST", () => {
  for (const f of ["lib/db.ts", "lib/team.ts"]) {
    const s = readFileSync(f, "utf8");
    assert.doesNotMatch(s, /await fetch\(`\$\{url\}\/rest\/v1/, f);
    assert.match(s, /guardedFetch/, f);
  }
});

test("sql/058: ما يحذف والو، الختم يبقى كل دقيقة، ويبطّئ غير الخدمات الخلفية", () => {
  const s = readFileSync("sql/058_io_relief.sql", "utf8");
  const code = s.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n");
  assert.doesNotMatch(code, /\b(delete|drop|truncate|unschedule)\b/i);
  assert.doesNotMatch(code, /'hadaf-parse'|'hadaf-push'/, "parse+seal و push ما يتمسوش");
  for (const j of ["hadaf-logo-fetch", "hadaf-logo-parse", "hadaf-tsdb-discover-step", "hadaf-tsdb-disc-parse", "hadaf-hist"])
    assert.match(code, new RegExp(`'${j}',\\s*'[^']*/(5|10|15) \\* \\* \\* \\*'`), j);
  assert.match(code, /alter function public\.hadaf_parse\(\)\s+set work_mem = '32MB'/);
});
