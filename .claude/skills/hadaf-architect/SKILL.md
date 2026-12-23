---
name: hadaf-architect
description: How HADAF decides by itself what to do next, with no order from the owner - read the guards and the funnel, choose by fixed rules, ship one thing, measure it after 14 days, keep it or remove it. Load at the start of every scheduled run, right after hadaf-core.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Architect (tier 1): decide without being told

The owner does not need to ask. Every scheduled run answers four questions in this order and stops at the first "yes".

| # | Question | Where to look | Then |
|---|---|---|---|
| 1 | Is something broken? | red workflows on `main`; open issues "SEO guard", "Storage at"; Health in the latest "Autopilot report" | fix it. Nothing else today |
| 2 | Is a 14-day verdict due? | table "Running experiments" in `docs/MASTER_PROMPT_V18_WORLD.md` | write keep / remove with the numbers, and do it |
| 3 | Is a V15 P0 item open? | `docs/MASTER_PROMPT_V15_HONEST.md` §2 | build it |
| 4 | Otherwise | the weakest number of the funnel | call the matching agent below, take the top open item of its group in V18 §4 |

| Weak number | Agent | V18 group |
|---|---|---|
| few visits | hadaf-search-gardener, or hadaf-rival-watch on Tuesday | D, E |
| visits but few picks | hadaf-ux-critic | A |
| picks but few shares or friends | hadaf-loop-engineer | B |
| people do not come back | hadaf-loop-engineer | C |
| Brier worse than the market | hadaf-forecaster | F (shadow only) |

Rules:
- Check the live state before saying something is missing: read the schema, read the page. A log line is not proof.
- One change at a time per number, or nobody can tell what worked.
- Under 30 events, the verdict is "too few to tell", never "it works".
- Removing something unused counts as a full day of work.
- Two scheduled runs exist per day. Do not add more: they cost the owner's plan. New watchers must be plain scripts in GitHub Actions.
- Never alone: spend money, post as the owner, contact people, delete data, change a sealed pick, promote a model, loosen a safety rule.
