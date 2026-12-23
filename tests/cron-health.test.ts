// حارس الـ cron (V15 P0-2): sql/062 قراءة برك وللخادم برك، وتقرير الليل يكتب الخدمات اللي طاحت ولا تعطّلت.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const sql = rd("sql/062_cron_health.sql"), code = sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");

test("sql/062: قراءة برك، بلا مسح ولا تبديل، وما يتناداش من anon", () => {
  assert.doesNotMatch(code, /\b(delete|truncate|drop|update|insert|alter|cron\.schedule|cron\.unschedule)\b/i);
  for (const f of ["hadaf_cron_health(int)", "hadaf_cron_size()"]) {
    assert.ok(code.includes(`revoke all on function public.${f} from public, anon, authenticated;`), f);
    assert.ok(code.includes(`grant execute on function public.${f} to service_role;`), f);
  }
  assert.match(code, /security definer set search_path = cron, pg_catalog, pg_temp/);
  // بلا index على start_time: لازم نقصّو بالـ runid (المفتاح) قبل الوقت، و p_hours محصور
  assert.match(code, /d\.runid > \(select max\(x\.runid\) from cron\.job_run_details x\) - 16000/);
  assert.match(code, /greatest\(1, least\(coalesce\(p_hours, 24\), 48\)\)/);
  // الغلطة: السطر الأول برك ومقصوص (بلا DETAIL فيها قيم)
  assert.match(code, /left\(split_part\(f\.return_message, E'\\n', 1\), 80\)/);
  assert.match(sql, /explain analyze/i);
});

test("autopilot.yml: المفتاح السري من secrets، ما يتطبعش، والتقرير يكمل بلاه", () => {
  const y = rd(".github/workflows/autopilot.yml");
  assert.match(y, /KEY: "\$\{\{ secrets\.SUPABASE_SERVICE_KEY \}\}"/);
  assert.doesNotMatch(y, /echo[^\n]*\$KEY/); assert.doesNotMatch(y, /set -x/);
  assert.match(y, /\$U\/hadaf_cron_health[\s\S]*\{"skip":"cron health fetch failed"\}/);
  assert.ok(y.indexOf("Cron health") < y.indexOf("name: Facts"));
});

const src = rd("scripts/autopilot.py");
const fn = src.slice(src.indexOf("def cron_lines"), src.indexOf("today = dt.datetime.now("));
const run = (raw: string, size = "") => execFileSync("python3", ["-c", `import json,sys\n${fn}\nprint("\\n".join(cron_lines(sys.argv[1], sys.argv[2])))`, raw, size], { encoding: "utf8" });
const job = (o: any) => ({ jobname: "j", schedule: "*/10 * * * *", active: true, runs: 144, failed: 0, slow: 0, avg_ms: 80, max_ms: 300, total_s: 11, last_error: null, ...o });

test("تقرير: مجموع الطايحين والبطاء، والجدول يبدا بيهم مع أول سطر من الغلطة", () => {
  const rows = [job({ jobname: "hadaf-parse", schedule: "* * * * *", runs: 1440, total_s: 260 }),
    job({ jobname: "hadaf-fill-records", slow: 4, max_ms: 11890, total_s: 252 }),
    job({ jobname: "hadaf-learn", failed: 1, last_error: "ERROR:  deadlock | detected" }),
    job({ jobname: "hadaf-tick", runs: 0, total_s: 0 }), job({ jobname: "off", active: false, failed: 9 })];
  const o = run(JSON.stringify(rows), JSON.stringify({ rows: 286739, bytes: 87031808, db_bytes: 195035136 }));
  assert.match(o, /4 active jobs, 1728 runs, \*\*1 failed, 4 slower than 5 s\*\*/);
  assert.match(o, /did not run at all: hadaf-tick/);
  assert.match(o, /about 286,739 rows, 83 MB of a 186 MB database/);
  assert.match(o, /\| ⚠️ hadaf-fill-records \| `\*\/10 \* \* \* \*` \| 144 \| 0 \| 4 \| 80 \| 11890 \| 252 \|  \|/);
  assert.match(o, /\| ⚠️ hadaf-learn \|.*\| ERROR:  deadlock \/ detected \|/);
  assert.ok(o.indexOf("hadaf-fill-records") < o.indexOf("| hadaf-parse"));
  assert.doesNotMatch(o, /\| off \|/);
});

test("تقرير: كل حالة تقول واش صرا بلا ما تطيح", () => {
  assert.match(run('{"code":"PGRST202","message":"x"}'), /not live yet: apply sql\/062/);
  assert.match(run('{"skip":"secret SUPABASE_SERVICE_KEY is missing"}'), /not checked: secret SUPABASE_SERVICE_KEY is missing/);
  assert.match(run('{"code":"42501","message":"permission denied"}'), /check failed: 42501/);
  assert.match(run("<html>"), /check failed: unreadable reply/);
  assert.match(run(JSON.stringify([job({})])), /\*\*0 failed, 0 slower than 5 s\*\*/);
});
