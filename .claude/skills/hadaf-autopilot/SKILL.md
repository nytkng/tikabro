---
name: hadaf-autopilot
description: The nightly self-driving loop for HADAF: read the state, fix what is broken, ship one queued item or one new idea end to end, log it, and leave the owner one short Darja note. Use for scheduled runs and whenever asked to keep working.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Autopilot (tier 2, the loop)

Run this loop once per session. Load `hadaf-core` first.

1. **Read state (10 min max)**: latest `main`; `docs/AUTOPILOT_LOG.md` last entry; open PRs (`gh api repos/nytkng/tikabro/pulls`); the newest `Autopilot report` and `Storage at` issues; last runs of `smoke`, `storage`, `autopilot`, `tests`.
2. **Triage**: red check on main or health issue → fix first. Owner-blocked items (SQL, secrets, merges) → don't redo; mention once.
3. **Pick one**: next item in `MASTER_PROMPT_V6.md` §4 not done; else the top idea from `hadaf-idea-engine`. One PR, finishable in this session.
4. **Build and prove** with the matching tier-1 skill (`hadaf-model-lab`, `hadaf-design-mood`, `hadaf-data-sources`, `hadaf-free-infra`).
5. **Ship** with `hadaf-ship`.
6. **Invent**: write at least one new idea spec in `docs/ideas/` (even if not built).
7. **Log** a line in `docs/AUTOPILOT_LOG.md`; update V6 §1–§2 if state changed.
8. **Tell the owner** (Darja, ≤ 8 lines): what shipped for users, PR link + "Merge pull request → Confirm merge", at most one owner step, what's next.

Limits: never merge a red PR, never seal after kick-off, never spend money, never touch secrets' values, never delete data without two verified copies.
