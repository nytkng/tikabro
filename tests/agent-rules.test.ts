// قواعد Antigravity (.agents/rules) لازم تبقى مطابقة للـ skills: كل skill عندو قاعدة، والقاعدة فيها frontmatter صحيح وتشير للـ SKILL.md.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readdirSync,readFileSync,existsSync} from "node:fs";
test("every skill has an Antigravity rule with valid frontmatter (run scripts/sync_agent_rules.sh)", ()=>{
  const skills=readdirSync(".claude/skills").filter(n=>existsSync(`.claude/skills/${n}/SKILL.md`));
  for(const n of skills){
    const p=`.agents/rules/${n}.md`;assert.ok(existsSync(p),`missing ${p}`);
    const r=readFileSync(p,"utf8");
    assert.match(r,/^---\ntrigger: (always_on|model_decision)\ndescription: ".+"\n---\n/,`${p} frontmatter`);
    assert.ok(r.includes(`@[${n}](../../.claude/skills/${n}/SKILL.md)`),`${p} include`);
  }
  assert.match(readFileSync(".agents/rules/hadaf-core.md","utf8"),/trigger: always_on/);
  assert.ok(Buffer.byteLength(readFileSync("GEMINI.md"))<24000,"GEMINI.md under Antigravity's 24 KB rule limit");
});
