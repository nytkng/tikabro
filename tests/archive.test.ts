// الأرشيف الدائم (scripts/archive.py): ملفات ثابتة البصمة، العمومي والخاص مفرّقين، والتحقق يطيح كي النسخة تتبدل.
import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,existsSync,copyFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {gunzipSync} from "node:zlib";
const py=(...a:string[])=>execFileSync("python3",["-I","scripts/archive.py",...a],{encoding:"utf8"});
const D="2026-12-09";
function fixture(){
  const t=mkdtempSync(join(tmpdir(),"arch-")),raw=join(t,"raw");mkdirSync(raw);
  // صفحتين، ومرتبين بالعكس: الملف لازم يخرج مرتّب
  writeFileSync(join(raw,`ph-${D}-0.json`),JSON.stringify([{match_id:"soccer:2",at:"2026-12-09T10:00:00+00:00",ph:0.5,pd:0.3,pa:0.2}]));
  writeFileSync(join(raw,`ph-${D}-1.json`),JSON.stringify([{match_id:"soccer:1",at:"2026-12-09T09:00:00+00:00",ph:0.4,pd:null,pa:0.6}]));
  writeFileSync(join(raw,`m-${D}-0.json`),JSON.stringify([{id:"soccer:1",eid:"1",sport:"soccer",home:"A, \"B\"",away:"C",score_h:1,score_a:0}]));
  writeFileSync(join(raw,`pred-${D}.csv`),"# license: CC BY 4.0; attribution: HADAF\nmatch_id,league\nsoccer:1,X\nsoccer:2,Y\n");
  return {t,raw,out:join(t,"out")};
}

test("archive build: public vs private, sorted, rows counted, CSV-escaped", ()=>{
  const {raw,out}=fixture();py("build",D,raw,out);
  const man=readFileSync(join(out,"manifest.jsonl"),"utf8").trim().split("\n").map(l=>JSON.parse(l));
  const by=Object.fromEntries(man.map(e=>[e.path.split("/")[0],e]));
  assert.equal(by.prob_history.visibility,"public");assert.equal(by.prob_history.rows,2);
  assert.equal(by.predictions.visibility,"public");assert.equal(by.predictions.rows,2);
  assert.equal(by.matches.visibility,"private");assert.equal(by.matches.rows,1);
  assert.ok(existsSync(join(out,"priv/matches/2026/12",`${D}.csv.gz`)));
  assert.ok(!existsSync(join(out,"pub/matches")),"ESPN facts never in the public folder");
  const ph=gunzipSync(readFileSync(join(out,"pub/prob_history/2026/12",`${D}.csv.gz`))).toString();
  assert.equal(ph,"match_id,at,ph,pd,pa\nsoccer:1,2026-12-09T09:00:00+00:00,0.4,,0.6\nsoccer:2,2026-12-09T10:00:00+00:00,0.5,0.3,0.2\n");
  assert.match(gunzipSync(readFileSync(join(out,"priv/matches/2026/12",`${D}.csv.gz`))).toString(),/"A, ""B"""/);
});

test("archive build: same data → same sha256 (any copy can be checked)", ()=>{
  const a=fixture(),b=fixture();py("build",D,a.raw,a.out);py("build",D,b.raw,b.out);
  assert.equal(readFileSync(join(a.out,"manifest.jsonl"),"utf8"),readFileSync(join(b.out,"manifest.jsonl"),"utf8"));
});

test("archive verify: passes on exact copies, fails on a changed or missing copy", ()=>{
  const {t,raw,out}=fixture();py("build",D,raw,out);
  const chk=join(t,"check");mkdirSync(chk);
  copyFileSync(join(out,"pub/prob_history/2026/12",`${D}.csv.gz`),join(chk,`prob_history-${D}.csv.gz`));
  copyFileSync(join(out,"pub/predictions/2026/12",`${D}.csv.gz`),join(chk,`predictions-${D}.csv.gz`));
  assert.match(py("verify",out,chk),/verified 2, mismatched 0/);
  writeFileSync(join(chk,`predictions-${D}.csv.gz`),"tampered");
  assert.throws(()=>py("verify",out,chk));
});

test("archive: refuses a day the API marked as failed, and ranges over 200 days", ()=>{
  const {raw,out}=fixture();writeFileSync(join(raw,`pred-${D}.csv`),"# license\nmatch_id\n# error: data unavailable from 2026-12-09\n");
  assert.throws(()=>py("build",D,raw,out));
  assert.equal(py("days","2026-11-27","2026-11-29").trim().split("\n").length,3);
  assert.throws(()=>py("days","2026-01-01","2026-12-31"));
});
