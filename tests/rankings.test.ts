// /rankings: قراءة واحدة صغيرة (sql/067) بدل 4,500 ماتش في الـ Worker، ونفس الفرز رجال/سيدات/جامعات.
import "./_load.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { kindOf, pickTab } = await import("../lib/rankings.ts");
const sql = readFileSync(new URL("../sql/067_rankings_read.sql", import.meta.url), "utf8");
const code = sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");
const page = readFileSync(new URL("../app/rankings/page.tsx", import.meta.url), "utf8");

test("الفرز من أسماء الدوريات: سيدات، جامعات، شباب، رجال", () => {
  assert.equal(kindOf("eng.w.1 English Women's Super League"), "women");
  assert.equal(kindOf("usa.nwsl NWSL"), "women");
  assert.equal(kindOf("mens-college-basketball NCAA Men's Basketball"), "college");
  assert.equal(kindOf("fifa.u20 FIFA U-20 World Cup"), "youth");
  assert.equal(kindOf("uefa.u21 UEFA U21"), "youth");
  assert.equal(kindOf("eng.1 English Premier League | uefa.champions Champions League"), "men");
  assert.equal(kindOf(null), "men"); assert.equal(kindOf(""), "men");
});

test("التبويب: all = الكل، غير هكا نفس النوع، أول 100", () => {
  const rows = Array.from({ length: 250 }, (_, i) => ({ key: "soccer:" + i, tags: i % 2 ? "eng.w.1 Women" : "eng.1 Premier League" }));
  assert.equal(pickTab(rows, "all").length, 100);
  const w = pickTab(rows, "women"); assert.equal(w.length, 100); assert.ok(w.every(r => r.tags.includes("Women")));
  assert.deepEqual(pickTab(rows, "college"), []);
  assert.equal(pickTab(rows, "men")[0].key, "soccer:0");
});

test("sql/067: قراءة برك، service_role برك، يستعمل الـ index وحد أقصى 300 فرقة", () => {
  assert.doesNotMatch(code, /\b(delete|truncate|drop|update|insert|alter|cron\.)\b/i);
  assert.match(code, /stable security definer/);
  assert.match(code, /revoke all on function public\.hadaf_rankings\(text\) from public, anon, authenticated;/);
  assert.match(code, /grant execute on function public\.hadaf_rankings\(text\) to service_role;/);
  assert.match(code, /limit 300/); assert.match(code, /m\.state = 'post' and m\.home_id = r\.id/); assert.match(code, /m\.state = 'post' and m\.away_id = r\.id/);
  assert.match(sql, /rollback/i);
});

test("الصفحة تقرا الدالة أولا، والطريقة القديمة غير احتياط (وبلا includes على 300 في كل سطر)", () => {
  assert.match(page, /\(await rankingsRpc\(s\)\)\?\?await legacy\(s\)/);
  assert.doesNotMatch(page, /ids\.includes\(/);
});
