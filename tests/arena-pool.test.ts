// الساحة المجمّعة (sql/064): تفعّل سعر السوق غير للمجموعات اللي ما قرّرتش وحدها، بالدليل، وبلا ما تمس المختوم.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sql = readFileSync(new URL("../sql/064_arena_pool.sql", import.meta.url), "utf8");
const code = sql.split("\n").filter(l => !l.trim().startsWith("--")).join("\n");
test("sql/064: ما يكتبش في predictions، ما يمسح حتى جدول دائم، والقرار تاع المجموعة يبقى", () => {
  assert.doesNotMatch(code, /\b(update|insert into|delete from)\s+(public\.)?predictions\b/i);
  assert.doesNotMatch(code, /\b(drop|truncate)\s+table\s+(?!_ap)/i);
  assert.match(code, /delete from _ap/); // جدول مؤقت برك
  assert.match(code, /where not model_arena\.mkt_active;/);
  assert.match(code, /if nn < 200 then return 0; end if;/);
  assert.match(code, /if bw = 0 or best >= b0 - 0\.003 then return 0; end if;/);
  assert.match(code, /not like 'v2-learning%'/);
  assert.match(code, /p\.kickoff > now\(\) - interval '45 days'/);
  assert.match(code, /revoke all on function public\.hadaf_arena_pool\(\) from public, anon, authenticated;/);
  assert.match(code, /command := 'select public\.hadaf_arena\(\); select public\.hadaf_arena_pool\(\);'/);
  assert.match(sql, /'select public\.hadaf_arena\(\)'/); // الرجوع مكتوب
});
