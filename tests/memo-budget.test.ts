// lib/memo.ts: الذاكرة تنسى اللي فات وقتو وما تتعدّاش ميزانية السطور (idea 048، 1102 من الذاكرة).
import "./_load.ts";
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
const { memo, memoStats, memoClear, weigh, MEMO_MAX_KEYS, MEMO_MAX_WEIGHT } = await import("../lib/memo.ts");
const rows = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i }));
const realNow = Date.now;
beforeEach(() => { memoClear(); Date.now = realNow; });

test("نفس المفتاح في المدّة: الدالة تخدم مرة وحدة، حتى للطلبات المتزامنة", async () => {
  let calls = 0;
  const f = async () => { calls++; return rows(3); };
  const [a, b] = await Promise.all([memo("k", 60e3, f), memo("k", 60e3, f)]);
  await memo("k", 60e3, f);
  assert.equal(calls, 1);
  assert.equal(a, b);
  assert.deepEqual(memoStats(), { keys: 1, rows: 3 });
});

test("الغلطة ما تتخزنش", async () => {
  await assert.rejects(memo("bad", 60e3, async () => { throw new Error("x"); }));
  assert.deepEqual(memoStats(), { keys: 0, rows: 0 });
  assert.deepEqual(await memo("bad", 60e3, async () => [1]), [1]);
});

test("اللي فاتت مدّتو ينمسح كي يتخزّن واحد جديد (قبل كان يبقى حتى 200 مفتاح)", async () => {
  let t = 1_000_000; Date.now = () => t;
  await memo("getDay:2026-11-01", 45e3, async () => rows(1500));
  t += 46e3;
  await memo("getDay:2026-11-02", 45e3, async () => rows(1500));
  assert.deepEqual(memoStats(), { keys: 1, rows: 1500 });
});

test("روبو يمشي على 60 نهار في دقيقة وحدة: الذاكرة تبقى تحت الميزانية", async () => {
  for (let d = 1; d <= 60; d++) await memo(`getDay:2026-10-${String(d).padStart(2, "0")}`, 45e3, async () => rows(1500));
  const s = memoStats();
  assert.ok(s.rows <= MEMO_MAX_WEIGHT, `rows ${s.rows}`);
  assert.ok(s.keys <= MEMO_MAX_KEYS);
  // قبل: 60 × 1,500 = 90,000 سطر في نفس الـ isolate (و200 نهار = 300,000)
  assert.ok(s.rows < 60 * 1500 / 3);
});

test("يمسح الأقدم استعمالاً، ماشي الأقدم تخزيناً", async () => {
  const big = Math.floor(MEMO_MAX_WEIGHT / 3);
  await memo("hot", 60e3, async () => rows(big));
  await memo("cold", 60e3, async () => rows(big));
  await memo("hot", 60e3, async () => rows(1)); // من الذاكرة، ويرجع جديد
  await memo("new1", 60e3, async () => rows(big));
  await memo("new2", 60e3, async () => rows(big));
  let hot = 0, cold = 0;
  await memo("hot", 60e3, async () => { hot++; return rows(1); });
  await memo("cold", 60e3, async () => { cold++; return rows(1); });
  assert.equal(hot, 0, "hot was evicted");
  assert.equal(cold, 1, "cold should have been evicted first");
});

test("عدد المفاتيح محدود حتى بالقيم الصغار (vs:<nick> بلا حد)", async () => {
  for (let i = 0; i < 400; i++) await memo(`vs:n${i}`, 10 * 60e3, async () => ({ a: 1 }));
  assert.ok(memoStats().keys <= MEMO_MAX_KEYS);
});

test("قيمة أكبر من الميزانية كاملة: ترجع للطالب وما تتخزنش", async () => {
  const v = await memo("huge", 60e3, async () => rows(MEMO_MAX_WEIGHT + 1));
  assert.equal(v.length, MEMO_MAX_WEIGHT + 1);
  assert.deepEqual(memoStats(), { keys: 0, rows: 0 });
});

test("الوزن: سطور المصفوفة، والمصفوفات داخل كائن", () => {
  assert.equal(weigh(rows(7)), 7);
  assert.equal(weigh({ ps: rows(80), ms: rows(80), ls: rows(5) }), 166);
  assert.equal(weigh(null), 1);
  assert.equal(weigh(3), 1);
  assert.equal(weigh([]), 1);
});
