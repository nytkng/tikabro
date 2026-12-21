// «نحسبو بلا ما نتجسسو» (V14-2): أعداد مجمّعة، بلا هوية، طلب واحد في الزيارة، ونفس القائمة في المتصفح والسيرفر و SQL والتقرير.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const require = createRequire(import.meta.url);
const HC = require("../public/s/count.js");
const { cleanCounts, COUNT_KINDS, MAX, isBot } = await import("../lib/counts.ts");
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const at = (iso: string) => Date.parse(iso);
const MON = at("2026-12-21T10:00:00Z"), DAY = 864e5;

test("زيارة: مرة في النهار لكل جهاز، «رجع» من ثاني نهار، والـ ref مرة وغير من القائمة", () => {
  const s = HC.empty();
  HC.visit(s, MON, ""); HC.visit(s, MON + 3600e3, ""); assert.deepEqual(s.q, { visit: 1 });
  HC.visit(s, MON + 7200e3, "?r=duel"); HC.visit(s, MON + 7300e3, "?x=1&r=duel"); assert.deepEqual(s.q, { visit: 1, visit_ref_duel: 1 });
  s.q = {}; HC.visit(s, MON + DAY, "?r=tiktok"); assert.deepEqual(s.q, { visit: 1, visit_back: 1, visit_ref_tiktok: 1 });
  s.q = {}; HC.visit(s, MON + 2 * DAY, "?r=constructor"); assert.deepEqual(s.q, { visit: 1, visit_back: 1 });
});

test("النهار والسيمانة بتوقيت الجزائر، والسيمانة تبدا الاثنين", () => {
  assert.equal(HC.dayOf(at("2026-12-20T23:30:00Z")), "2026-12-21");
  assert.equal(HC.weekOf("2026-12-21"), "2026-12-21"); assert.equal(HC.weekOf("2026-12-27"), "2026-12-21"); assert.equal(HC.weekOf("2027-01-01"), "2026-12-28");
});

test("توقع: تبديل الاختيار ما يتحسبش، أول توقع في النهار وفي السيمانة مرة وحدة", () => {
  const s = HC.empty();
  HC.pick(s, MON, true); HC.pick(s, MON, false); HC.pick(s, MON, true);
  assert.deepEqual(s.q, { duel_pick: 2, duel_player: 1, duel_week: 1 });
  s.q = {}; HC.pick(s, MON + DAY, true); assert.deepEqual(s.q, { duel_pick: 1, duel_player: 1 });
  s.q = {}; HC.pick(s, MON + 7 * DAY, true); assert.equal(s.q.duel_week, 1);
});

// متصفح مزوّر: يحسب شحال من طلب خرج
function win(o: any = {}) {
  const d: Record<string, string> = o.store || {}, L: Record<string, any[]> = {}, sent: string[] = [];
  const on = (k: string, f: any) => (L[k] ||= []).push(f), fire = (k: string) => (L[k] || []).forEach(f => f());
  const document = { hidden: false, addEventListener: on };
  return { sent, d, document, fire, addEventListener: on, location: { search: o.search || "" },
    navigator: { sendBeacon: (_u: string, b: string) => { if (o.refuse) return false; sent.push(b); return true; }, ...o.nav },
    localStorage: o.blocked ? { getItem() { throw 0; }, setItem() { throw 0; } } : { getItem: (k: string) => d[k] ?? null, setItem: (k: string, v: string) => { d[k] = v; } } } as any;
}
const hide = (w: any) => { w.document.hidden = true; w.fire("visibilitychange"); w.fire("pagehide"); };

test("طلب واحد مجموع كي الصفحة تتخبّى، وزيارة ثانية في نفس النهار = صفر طلب", () => {
  const w = win({ search: "?r=duel" }), c = HC.start(w);
  assert.equal(w.sent.length, 0); c.pick(true); c.share(); hide(w);
  assert.equal(w.sent.length, 1);
  assert.deepEqual(JSON.parse(w.sent[0]), { k: { visit: 1, visit_ref_duel: 1, duel_pick: 1, duel_player: 1, duel_week: 1, duel_share: 1 } });
  const again = win({ store: w.d }); HC.start(again); hide(again); assert.equal(again.sent.length, 0);
  // المتصفح رفض الإرسال: يبقى محفوظ ويخرج في المرة الجاية
  const r = win({ refuse: true }); HC.start(r); hide(r); const r2 = win({ store: r.d }); HC.start(r2); hide(r2); assert.deepEqual(JSON.parse(r2.sent[0]), { k: { visit: 1 } });
});

test("Do Not Track، GPC، روبو، ولا تخزين مسدود = ما نحسبو والو والصفحة ما تطيحش", () => {
  for (const nav of [{ doNotTrack: "1" }, { globalPrivacyControl: true }, { webdriver: true }, { sendBeacon: undefined }]) { const w = win({ nav }); assert.equal(HC.start(w), null); hide(w); assert.equal(w.sent.length, 0); }
  const b = win({ blocked: true }), c = HC.start(b); c?.pick(true); hide(b); assert.equal(b.sent.length, 0);
});

test("السيرفر: غير الأنواع المعروفة، أعداد صحيحة، مقصوصة على الحد", () => {
  assert.deepEqual(cleanCounts({ k: { visit: 9, duel_pick: 999, duel_share: 2, evil: 1, visit_back: -1, duel_week: "1", duel_player: 1.5 } }), { visit: 1, duel_pick: 40, duel_share: 2 });
  for (const x of [null, 1, {}, { k: [] }, { k: {} }, { k: { evil: 1 } }, { k: "visit" }]) assert.equal(cleanCounts(x), null);
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), true); assert.equal(isBot(null), true);
  assert.equal(isBot("Mozilla/5.0 (Linux; Android 13; CUBOT NOTE 50) AppleWebKit/537.36 Chrome/120 Mobile"), false);
  assert.equal(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 musical_ly BytedanceWebview"), false);
});

test("route /api/count: يكتب مرة، بلا IP ولا هوية، ويرفض موقع آخر والزبل والحد", async () => {
  const real = globalThis.fetch, env = { ...process.env }, calls: { u: string; b: any }[] = []; let rate = true;
  globalThis.fetch = (async (u: string, i: RequestInit = {}) => { if (String(u).includes("hit_rate")) return Response.json(rate); calls.push({ u: String(u), b: JSON.parse(String(i.body)) }); return new Response(null, { status: 204 }); }) as typeof fetch;
  const req = (body: string, h: Record<string, string> = {}) => new Request("https://x/api/count", { method: "POST", body, headers: { "user-agent": "Mozilla/5.0 (iPhone)", "cf-connecting-ip": "198.51.100.7", "sec-fetch-site": "same-origin", ...h } });
  try {
    process.env.SUPABASE_URL = "https://abc.supabase.co"; process.env.SUPABASE_SERVICE_KEY = "sb_secret_test";
    const { POST } = await import("../app/api/count/route.ts"), ok = JSON.stringify({ k: { visit: 1, duel_pick: 2 }, id: "x" });
    assert.equal((await POST(req(ok, { "sec-fetch-site": "cross-site" }))).status, 403);
    assert.equal((await POST(req(ok, { "user-agent": "Googlebot/2.1" }))).status, 204);
    assert.equal((await POST(req("{bad"))).status, 400);
    assert.equal((await POST(req(JSON.stringify({ k: { visit: 1 }, pad: "a".repeat(700) })))).status, 400);
    assert.equal(calls.length, 0);
    assert.equal((await POST(req(ok))).status, 200);
    assert.equal(calls.length, 1); assert.match(calls[0].u, /\/rpc\/hadaf_count$/); assert.deepEqual(calls[0].b, { p: { visit: 1, duel_pick: 2 } });
    rate = false; assert.equal((await POST(req(ok))).status, 429); assert.equal(calls.length, 1);
  } finally { globalThis.fetch = real; for (const k of ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; } }
});

test("نفس القائمة في المتصفح، السيرفر، و sql/060؛ والكتابة مقفولة على anon", () => {
  const sql = rd("sql/060_count_reminders.sql"), lists = [...sql.matchAll(/kind in \(([^)]+)\)|e\.key in \(([^)]+)\)/g)].map(m => (m[1] || m[2]).match(/[a-z_]+/g)!.sort());
  assert.equal(lists.length, 2); for (const l of lists) assert.deepEqual(l, [...COUNT_KINDS].sort());
  const js = rd("public/s/count.js"); for (const k of COUNT_KINDS) assert.ok(js.includes(`"${k}"`), k);
  assert.ok(Math.max(...Object.values(MAX)) <= 40);
  assert.match(sql, /revoke all on function public\.hadaf_count\(jsonb\) from public, anon, authenticated;/);
  // الـ drop الوحيد المسموح: قيد القائمة (constraint) باش يتوسّع، ماشي جدول ولا سطر
  for (const f of [sql, rd("sql/059_daily_counts.sql")]) assert.doesNotMatch(f.replace(/^\s*--.*$/gm, "").replace("drop constraint if exists daily_counts_kind_check", ""), /\b(drop|delete|truncate)\b/i);
  assert.doesNotMatch(sql, /grant execute on function public\.hadaf_count\(jsonb\) to anon/);
});

test("الصفحة: count.js قبل today.js، والـ SW يحفظو", () => {
  const html = rd("public/index.html"), a = html.indexOf('src="/s/count.js"');
  assert.ok(a > 0 && a < html.indexOf('src="/s/today.js"')); assert.match(rd("public/sw.js"), /"\/s\/count\.js"/);
  assert.match(rd("public/s/today.js"), /if\(CT\)CT\.pick\(fresh\)/);
});

test("تقرير الليل: لاعبين السيمانة والجدول، ورسالة واضحة قبل ما يتطبق sql/059", () => {
  const src = rd("scripts/autopilot.py"), fn = src.slice(src.indexOf("def funnel_lines"), src.indexOf("today = dt.datetime.now("));
  const run = (raw: string) => execFileSync("python3", ["-c", `import json,sys,datetime as dt\n${fn}\nprint("\\n".join(funnel_lines(sys.argv[1], dt.date(2026,12,23))))`, raw], { encoding: "utf8" });
  assert.match(run('{"code":"PGRST202"}'), /apply sql\/059/); assert.match(run("[]"), /no visit counted yet/);
  const o = run(JSON.stringify([{ day: "2026-12-21", kind: "duel_week", n: 4 }, { day: "2026-12-20", kind: "duel_week", n: 3 }, { day: "2026-12-22", kind: "visit", n: 10 }, { day: "2026-12-22", kind: "duel_player", n: 2 }]));
  assert.match(o, /4 this week so far, 3 last week/); assert.match(o, /\| 2026-12-22 \| 10 \| 0 \| 0 \| 0 \| 2 \| 0 \| 0 \| 0 \| 0 \|/); assert.match(o, /2\/10 = 20\.0%/);
});
