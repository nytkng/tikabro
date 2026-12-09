---
name: hadaf-idea-engine
description: How HADAF invents its own next features without being asked: where to look for signals, how to score ideas (impact x free x provable x legal), how to write a one-page spec in docs/ideas, and when to build.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Idea engine (tier 2)

## Signals to read every run
Visitor wishes first: `rpc/hadaf_wishes` (top topics, 30 days). Then:
`/api/health` issues; `storage.yml` summary; the nightly `autopilot` issue (GitHub Models report); error ledger and arena on `/ai`; open GitHub issues; what competitors ship (180score.ai and others — read, never copy assets); what the owner's audience does on TikTok lives.

## Score each idea 0–3 on
Impact on users · Zero cost · Provable (can we show the number?) · Legal (no betting) · Effort (inverse). Build only if total ≥ 11/15 and Legal = 3 and Zero cost = 3.

## Write it down
`docs/ideas/NNN-slug.md` (template in `docs/ideas/README.md`): problem, idea, user moment, data, free limits used, how we prove it, first PR scope, done-when. Add it to `MASTER_PROMPT_V6.md` §5 idea bank.

## Build
Take the top scored idea that fits one PR. Ship with `hadaf-ship`. If it touches predictions, it goes through `hadaf-model-lab` first.
