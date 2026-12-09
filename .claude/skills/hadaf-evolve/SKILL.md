---
name: hadaf-evolve
description: The never-stop improvement engine for HADAF with pacing: how to measure how good the site is (a 0-100 health score), how fast to change it at each level, where new ideas come from (visitor wishes, reports, competitors), and the rules that keep self-improvement safe. Load in every autopilot run.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Evolve (tier 2): never stop, change at the right speed

## 1. Score the site every run (0-100)
| Part | Points | Source |
|---|---:|---|
| Everything green (tests, security, Workers build, smoke, ui390) | 25 | Actions runs |
| No user-visible error (health issues = 0, no 1102, no JS errors at 390 px) | 20 | `/api/health`, `ui390` |
| Model honest and improving (Brier vs market not worse over 30 days; value rule gate respected) | 20 | autopilot report, arena |
| Experience (V7 queue progress, pages at 390 px pass, page weight under budget) | 15 | V7 §6, probe |
| Growth and money (indexed pages up, wishes answered, plan/payment steps done) | 20 | `docs/GROWTH.md`, `wishes`, `hadaf-money` |

## 2. Pace by score (never zero)
- **< 70 (repair mode)**: fix only. Two PRs per day max, every one a fix or a test. No new features.
- **70–89 (build mode)**: one feature PR + one fix/quality PR per day, rotating tracks (`hadaf-autopilot`).
- **≥ 90 (refine mode)**: slow down: one small PR per day (polish, speed, a test, a doc), plus one idea spec. Never stop.

## 3. Where ideas come from (in this order)
1. Visitor wishes: `rpc/hadaf_wishes` (top topics of the last 30 days). The top wish with ≥ 10 votes becomes next week's main build.
2. Red or yellow signals in the nightly Autopilot report.
3. The V6/V7 queues and `docs/ideas/` (scored with `hadaf-idea-engine`).
4. Competitors' public pages (180score.ai and others): read for gaps, never copy text, art or code.

## 4. Safety rails for self-improvement
- Every change goes through a PR with green checks (`hadaf-ship`). No direct pushes to main, no disabled checks.
- Model changes only through `hadaf-model-lab` gates. Never optimise on the same data you report.
- Never collect personal data the feature doesn't need. Wishes are anonymous counts in public.
- If two runs in a row make the score drop, the next run reverts or fixes the cause before anything else.
- Log the score each run in `docs/AUTOPILOT_LOG.md` (`score NN`).
