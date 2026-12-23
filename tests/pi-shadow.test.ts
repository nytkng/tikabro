// pi-ratings في الخفا (sql/065): يتختم قبل الماتش، ما يمس المنشور، والتقرير يقول واش الـ gate.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const sql = rd("sql/065_pi_shadow.sql"), code = sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");

test("sql/065: ما يكتبش في predictions، بلا مسح، الختم قبل الكيك-أوف ومرة وحدة", () => {
  assert.doesNotMatch(code, /\b(update|insert into|delete from)\s+(public\.)?predictions\b/i);
  assert.doesNotMatch(code, /\b(drop|truncate|delete)\b/i);
  assert.match(code, /x\.kickoff between now\(\) \+ interval '10 minutes' and now\(\) \+ interval '45 minutes'/);
  assert.match(code, /on conflict do nothing/);
  assert.match(code, /s\.created_at <= x\.kickoff/); // التقرير يحسب غير اللي تختم قبل
  assert.match(code, /0\.035 \* psi/); assert.match(code, /0\.7 \* 0\.035 \* psi/); assert.match(code, /power\(10, abs\(r\) \/ 3\.0\) - 1/);
  assert.match(code, /th\.n < 5 or ta\.n < 5/);
  assert.match(code, /revoke all on table public\.team_pi, public\.pi_state, public\.shadow_preds from public, anon, authenticated;/);
  assert.match(code, /grant execute on function public\.hadaf_shadow_score\(int\) to service_role;/);
  assert.match(sql, /cron\.unschedule\('hadaf-pi'\)/);
});

const src = rd("scripts/autopilot.py");
const fn = src.slice(src.indexOf("def shadow_lines"), src.indexOf("today = dt.datetime.now("));
const run = (raw: string) => execFileSync("python3", ["-c", `import json,sys\n${fn}\nprint("\\n".join(shadow_lines(sys.argv[1])))`, raw], { encoding: "utf8" });
test("تقرير: الـ gate يفتح غير بـ ≥ 500 ماتش و Brier أقل بـ 0.003", () => {
  assert.match(run('{"code":"PGRST202"}'), /apply sql\/065/); assert.match(run("[]"), /no settled shadow/);
  const o = run(JSON.stringify([
    { model: "pi", n: 120, brier_shadow: 0.60, brier_live: 0.62, hit_shadow: 0.5, hit_live: 0.49 },
    { model: "pi_raw", n: 640, brier_shadow: 0.585, brier_live: 0.592, hit_shadow: 0.52, hit_live: 0.51 }]));
  assert.match(o, /\| pi \| 120 \| 0\.6000 \| 0\.6200 \| 50\.0% \| 49\.0% \| waiting for data \|/);
  assert.match(o, /\| pi_raw \| 640 \|.*PASS → open a promotion PR \|/);
  assert.match(run(JSON.stringify([{ model: "pi_raw", n: 900, brier_shadow: 0.59, brier_live: 0.591 }])), /not better/);
  assert.match(rd(".github/workflows/autopilot.yml"), /\$U\/hadaf_shadow_score/);
});
