#!/usr/bin/env bash
# يعاود يولّد .agents/rules/*.md (قواعد Google Antigravity) من .claude/skills/*/SKILL.md.
# المصدر الوحيد = الـ skill. بعد ما تزيد ولا تبدل skill: bash scripts/sync_agent_rules.sh
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .agents/rules
for f in .claude/skills/*/SKILL.md; do
  n=$(basename "$(dirname "$f")")
  d=$(grep -m1 '^description:' "$f" | cut -c14- | sed 's/"/\\"/g')
  trig=model_decision; [ "$n" = hadaf-core ] && trig=always_on
  printf -- '---\ntrigger: %s\ndescription: "%s"\n---\n\n<!-- Generated from .claude/skills/%s/SKILL.md (single source of truth: edit the skill, not this file). -->\n@[%s](../../.claude/skills/%s/SKILL.md)\n' "$trig" "$d" "$n" "$n" "$n" > ".agents/rules/$n.md"
done
echo "synced $(ls .agents/rules | wc -l) rules"
