---
name: hadaf-autopilot
description: The nightly self-driving loop for HADAF: read the state, fix what is broken, ship one queued item or one new idea end to end, log it, and leave the owner one short Darja note. Use for scheduled runs and whenever asked to keep working.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Autopilot (tier 2, the loop)

Run this loop once per session. Load `hadaf-core` first, then `hadaf-architect` (what to do today, decided by the guards and the funnel), then `hadaf-evolve` (score the site, pick the pace).

1. **Read state (10 min max)**: latest `main`; `docs/AUTOPILOT_LOG.md` last entry; open PRs (`gh api repos/nytkng/tikabro/pulls`); the newest `Autopilot report` and `Storage at` issues; last runs of `smoke`, `storage`, `autopilot`, `tests`.
2. **Triage**: red check on main or health issue → fix first. Owner-blocked items (SQL, secrets, merges) → don't redo; mention once.
3. **Pick one** (one PR, finishable in this session). **Before anything: the next open item of `docs/MASTER_PROMPT_V15_HONEST.md` §2 in order (P0 before P1…). Then: the next open item of `docs/MASTER_PROMPT_V14_TRACTION.md` §3 (items 1–7), every day, until they are done; name the metric it moves.** Then by track of the day (Algiers weekday):
   - Mon/Thu **build**: next open item in `MASTER_PROMPT_V13_PREMIUM.md` §3 (UI) or `MASTER_PROMPT_V12_PRO.md` §10, alternating; after a UI PR re-score V13 §0 (mark it done there with the PR number), else `MASTER_PROMPT_V6.md` §4, else the top idea from `hadaf-idea-engine`.
   - Tue/Fri **growth**: one item from `hadaf-growth` (new indexable page type, dataset sync, embed, proof card, README).
   - Wed/Sat **money**: next step of `hadaf-money` build order (never live payments without the owner's keys).
   - Sun **quality**: `hadaf-security` checklist on the newest code, tests for untested code, performance at 390 px.
   A red check or broken page always beats the track.
4. **Build and prove** with the matching tier-1 skill (`hadaf-model-lab`, `hadaf-design-mood`, `hadaf-data-sources`, `hadaf-free-infra`).
5. **Ship** with `hadaf-ship`.
6. **Invent**: write at least one new idea spec in `docs/ideas/` (even if not built).
7. **Log** a line in `docs/AUTOPILOT_LOG.md`; update V6 §1–§2 if state changed.
8. **Tell the owner** (Darja, ≤ 8 lines): what shipped for users, PR link + "Merge pull request → Confirm merge", at most one owner step, what's next.

Limits: never merge a red PR, never seal after kick-off, never spend money, never touch secrets' values, never delete data without two verified copies.
