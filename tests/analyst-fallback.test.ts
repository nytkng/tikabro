// المحلّل الاحتياطي (V15 P0-4): GitHub Models يرجّع HTTP 200 بلا جواب كل ليلة (17→23/12).
// جوج محاولات في الـ workflow، ومن بعد قالب ثابت من نفس الأرقام: قسم التحليل يكون 7 ليالي على 7، بلا ما نخترعو والو.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const src = rd("scripts/autopilot.py");
const fn = src.slice(src.indexOf("def ai_reply"), src.indexOf("today = dt.datetime.now("));
const py = (body: string, ...args: string[]) =>
  execFileSync("python3", ["-c", `import json,sys,datetime as dt\n${fn}\n${body}`, ...args], { encoding: "utf8" });
const reply = (raw: string) => JSON.parse(py("print(json.dumps(ai_reply(sys.argv[1])))", raw));

test("ai_reply: الجواب الصالح برك يتقبل، والسبب يقول الشكل ماشي المحتوى", () => {
  assert.deepEqual(reply('{"choices":[{"message":{"content":"  ok  "}}]}'), ["ok", "ok"]);
  assert.deepEqual(reply('{"choices":[{"message":{"content":null},"finish_reason":"content_filter"}]}'), [null, "empty answer (finish_reason content_filter)"]);
  assert.deepEqual(reply('{"error":{"code":"RateLimitReached","message":"secret detail"}}'), [null, "error RateLimitReached"]);
  assert.deepEqual(reply('{"choices":[]}'), [null, "no choices in reply"]);
  assert.deepEqual(reply("<html>"), [null, "reply is not JSON"]);
  assert.deepEqual(reply(""), [null, "no reply"]);
  assert.deepEqual(reply("[1]"), [null, "unexpected reply"]);
});

const V15 = "# V15\n## 2. Work order\n### P0: safe\n1. ✅ **done one**\n2. 🟡 **Health guard for cron jobs** (idea 025): x\n### P1: loop\n5. **Challenge link**\n## 3. Done\n9. **not this**";
test("next_v15: أوّل بند مفتوح في §2 مع مستواه، ✅ يتفوّت", () => {
  assert.equal(py("print(next_v15(sys.argv[1]))", V15).trim(), "P0 item 2: Health guard for cron jobs (in progress)");
  assert.equal(py("print(next_v15(sys.argv[1]))", V15.replace("2. 🟡", "2. ✅")).trim(), "P1 item 5: Challenge link");
  assert.equal(py("print(next_v15(sys.argv[1]))", "nothing").trim(), "None");
  // الملف الحقيقي يعطي بند (V15 هو الطابور الوحيد)
  assert.match(py("print(next_v15(sys.argv[1]))", rd("docs/MASTER_PROMPT_V15_HONEST.md")), /^P\d item \d+: /);
});

const F = { health_issues: [], health_error: null, n: 1944, hit: 0.644, brier: 0.4299,
  leagues: [["fra.coupe_de_france", 32, 0.34, 0.673], ["nhl", 53, 0.51, 0.518], ["ts-5109", 19, 0.42, 0.554]],
  cron: { failed: 1, slow: 11, names: ["hadaf-parse", "hadaf-learn"] }, funnel: { visits: 2, players: 0, weekly: 0 },
  market: { n: 785, ai: 0.4328, mkt: 0.4259 } };
const tpl = (f: object) => py("print(analyst_template(json.loads(sys.argv[1]), sys.argv[2], 'no choices in reply'))", JSON.stringify(f), V15);

test("القالب: نفس الأقسام تاع الموديل، من الأرقام برك، ويقول بلّي ماشي LLM", () => {
  const o = tpl(F);
  assert.match(o, /Template, no LLM tonight \(no choices in reply\)/);
  assert.match(o, /1 failed and 11 slower than 5 s in 24 h \(hadaf-parse, hadaf-learn\)/);
  assert.match(o, /2 visits in 7 days and nobody played \(weekly players 0\)/);
  assert.match(o, /fra\.coupe_de_france 0\.673 on 32, ts-5109 0\.554 on 19/);
  assert.doesNotMatch(o, /nhl 0\.518/);
  assert.match(o, /AI Brier 0\.4328 vs market 0\.4259 on 785 matches \(gap 0\.0069\)/);
  assert.match(o, /\*\*Ideas\*\*\n- skipped: the template does not invent ideas/);
  assert.match(o, /\*\*Tonight's pick\*\*\n- P0 item 2: Health guard for cron jobs \(in progress\)/);
  // ما يزيدش "Anomalies" أكثر من 4، وما فيهش كلمات رهان
  assert.ok((o.match(/^\d\. /gm) || []).length <= 4);
  assert.doesNotMatch(o, /\b(bet|stake|wager)\b/i);
});

test("القالب: ليلة هادية تقول هادي، وما يطيحش كي ناقصين أرقام", () => {
  const o = tpl({ n: 10, leagues: [], cron: { failed: 0, slow: 0, names: [] }, funnel: null, market: { n: 5, ai: 0.4, mkt: 0.45 } });
  assert.match(o, /nothing above the thresholds tonight/);
  assert.match(tpl({}), /no settled match in the last 7 days/);
});

test("autopilot.yml: جوج محاولات بموديلين، check قبل القالب، وما يطبعش المحتوى", () => {
  const y = rd(".github/workflows/autopilot.yml");
  assert.match(y, /for M in openai\/gpt-4o-mini openai\/gpt-4\.1-mini; do/);
  assert.match(y, /if python3 scripts\/autopilot\.py check; then break; fi/);
  assert.match(y, /sleep 60/);
  assert.doesNotMatch(y, /cat ai\.json|echo[^\n]*GITHUB_TOKEN/);
  assert.ok(y.indexOf("autopilot.py check") < y.indexOf("autopilot.py final"));
  assert.match(src, /analyst_template\(FF, read\("docs\/MASTER_PROMPT_V15_HONEST\.md"\), why\)/);
  assert.match(src, /json\.dump\(F, open\("facts\.json", "w"\)\)/);
});
