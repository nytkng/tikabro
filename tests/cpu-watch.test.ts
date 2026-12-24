// فكرة 045 (V21-2): cpu-watch يفرّق بين طيحة قصيرة (BLIP، أخضر) وطيحة صح (DOWN، أحمر)، وتقرير الليل يحسب الجوج.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const rd = (f: string) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const py = (code: string, ...args: string[]) => execFileSync("python3", ["-c", code, ...args], { encoding: "utf8", cwd: new URL("../scripts/", import.meta.url).pathname });

test("cpu_watch.py: OK / BLIP / DOWN وسطر HADAF-5XX فيه الكود والسبب", () => {
  const out = py(`import cpu_watch as c, json
ok={"code":200,"s":.2,"bad":False,"server":"cloudflare","why":""}; b={"code":503,"s":.06,"bad":True,"server":"cloudflare","why":"cf 1102"}
print(json.dumps([c.verdict([ok]*5,[]), c.verdict([ok,b],[ok]*3), c.verdict([b],[ok,b,ok]), c.verdict([b],[])]))
print(c.line("/rankings",[ok,b,ok],[ok]*3)[1])
print(json.dumps([c.why("x Error 1102 y"), c.why("<title>Bad gateway</title>"), c.bad(200,"exceeded resource limits"), c.bad(200,"<html>ok</html>")]))`).trim().split("\n");
  assert.deepEqual(JSON.parse(out[0]), ["OK", "BLIP", "DOWN", "DOWN"]);
  assert.ok(out[1].startsWith("HADAF-5XX "));
  const e = JSON.parse(out[1].slice(10));
  assert.deepEqual(e, { path: "/rankings", verdict: "BLIP", codes: [200, 503, 200], retry: [200, 200, 200], s: 0.06, server: "cloudflare", why: "cf 1102" });
  assert.deepEqual(JSON.parse(out[2]), ["cf 1102", "Bad gateway", true, false]);
});

test("cpu_watch.py: نظرة ثانية وحدة بعد 90 ث، DOWN برك يطيّح الـ run", () => {
  const s = rd("scripts/cpu_watch.py");
  assert.match(s, /time\.sleep\(90\)/); assert.equal(s.match(/time\.sleep\(/g)!.length, 1);
  assert.match(s, /sys\.exit\(1 if down else 0\)/);
  const y = rd(".github/workflows/cpu-watch.yml");
  assert.match(y, /python3 scripts\/cpu_watch\.py/); assert.match(y, /pip install -q requests/); assert.match(y, /timeout-minutes: 10/); assert.match(y, /permissions: \{contents: read\}/);
});

const src = rd("scripts/autopilot.py");
const fn = src.slice(src.indexOf("def cpu_lines"), src.indexOf("def cron_lines"));
const report = (raw: string) => execFileSync("python3", ["-c", `import json,sys\n${fn}\nprint("\\n".join(cpu_lines(sys.argv[1])))`, raw], { encoding: "utf8" });

test("تقرير: blips و outages محسوبين، DOWN اللول، والـ run الأحمر القديم مذكور", () => {
  const d = (o: object) => "2026-12-24T09:03:01.1Z HADAF-5XX " + JSON.stringify(o);
  const raw = ["RUN success", "RUN failure", "RUN failure", d({ path: "/rankings", verdict: "BLIP", codes: [503, 200], retry: [200, 200, 200], s: 0.06, server: "cloudflare" }),
    d({ path: "/ai", verdict: "DOWN", codes: [503], retry: [503, 503, 503], s: 0.07, why: "cf 1102" })].join("\n");
  const r = report(raw);
  assert.match(r, /3 runs · \*\*1 blips\*\* .* \*\*1 outages\*\*/);
  assert.ok(r.indexOf("⚠️ DOWN `/ai`") < r.indexOf("BLIP `/rankings`"));
  assert.match(r, /says «cf 1102»/);
  assert.match(r, /1 red run\(s\) without a DOWN line/);
  assert.match(report(""), /no cpu-watch run read/);
  assert.doesNotMatch(report("RUN success\nRUN success"), /red run/);
});

test("autopilot.yml: يقرا cpu-watch بـ actions: read برك، قبل Facts", () => {
  const y = rd(".github/workflows/autopilot.yml");
  assert.match(y, /permissions: \{contents: read, issues: write, models: read, actions: read\}/);
  assert.ok(y.indexOf("Site errors (cpu-watch)") < y.indexOf("name: Facts"));
  assert.match(y, /grep -F 'HADAF-5XX \{' >> cpu\.txt/);
  assert.match(src, /out \+= cpu_lines\(read\("cpu\.txt"\)\)/);
});
