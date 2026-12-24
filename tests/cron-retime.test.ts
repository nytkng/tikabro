// sql/066: نبعدو hadaf-learn على hadaf-form (deadlock في 00 و 30) ونزيدو index على اسم الفرقة لـ hadaf_fill_records.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sql = readFileSync(new URL("../sql/066_cron_retime.sql", import.meta.url), "utf8");
const code = sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");

// الدقائق اللي تدور فيها خدمة (الخانة الأولى من cron برك: نجمة، نجمة/n، a-b/n، a,b).
function minutes(field: string): Set<number> {
  const out = new Set<number>();
  for (const part of field.split(",")) {
    const [range, stepS] = part.split("/"); const step = stepS ? Number(stepS) : 1;
    const [a, b] = range === "*" ? [0, 59] : range.includes("-") ? range.split("-").map(Number) : [Number(range), stepS ? 59 : Number(range)];
    for (let m = a; m <= b; m += step) out.add(m);
  }
  return out;
}
const sched = (job: string) => { const m = code.match(new RegExp(`alter_job\\(j\\.jobid, schedule := '([^']+)'\\)\\s+from cron\\.job j where j\\.jobname = '${job}'`)); assert.ok(m, job); return m![1]; };
const overlap = (a: Set<number>, b: Set<number>) => [...a].filter(x => b.has(x));

test("sql/066: ما يمسح حتى سطر وما يبدّلش الـ command", () => {
  assert.doesNotMatch(code, /\b(delete|truncate|drop|update|insert|cron\.schedule|cron\.unschedule)\b/i);
  assert.doesNotMatch(code, /command\s*:=/);
  assert.match(code, /create index if not exists matches_post_home_name on public\.matches \(sport, home, kickoff desc\) where state = 'post';/);
  assert.match(code, /create index if not exists matches_post_away_name on public\.matches \(sport, away, kickoff desc\) where state = 'post';/);
  assert.match(sql, /rollback/i); assert.match(sql, /'\*\/10 \* \* \* \*'/); assert.match(sql, /'\*\/30 \* \* \* \*'/);
});

test("الأوقات الجداد: learn و form ما يتلاقاوش، ولا مع الخدمات الأخرى اللي تكتب في matches", () => {
  const learn = minutes(sched("hadaf-learn").split(" ")[0]), form = minutes(sched("hadaf-form").split(" ")[0]);
  assert.deepEqual([...learn], [9, 19, 29, 39, 49, 59]); assert.deepEqual([...form], [5, 35]);
  assert.equal(learn.size, 6); // ما زال كل 10 دقايق
  assert.deepEqual(overlap(learn, form), []);
  // قبل: */10 و */30 يتلاقاو في 0 و 30، الساعة اللي جاو فيها الجوج deadlocks
  assert.deepEqual(overlap(minutes("*/10"), minutes("*/30")), [0, 30]);
  const writers = { "hadaf-logo-fetch": "*/15", "hadaf-fill-records": "3,13,23,33,43,53", "hadaf-tsdb-parse": "*/2", "hadaf-ind-parse": "*/2" };
  for (const [j, f] of Object.entries(writers)) {
    assert.deepEqual(overlap(learn, minutes(f)), [], `learn × ${j}`);
    assert.deepEqual(overlap(form, minutes(f)), [], `form × ${j}`);
  }
});
