---
name: hadaf-forecast-canon
description: What the forecasting literature (Maher, Dixon-Coles, Elo, pi-ratings, proper scoring rules, home advantage, market efficiency, Superforecasting, Noise, natural frequencies, fan psychology) means for HADAF, as rules for the model, the metrics, the copy and the agent's own thinking. Load for anything touching lib/model.ts, calibration, /value, /ai or any probability shown to fans.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Forecast canon (tier 1): think like a forecaster, talk like an honest one

Full notes, citations and sources: `docs/research/2026-12-16-forecast-canon.md` (33 items in our own words, read 2026-12-16). This file is the working summary. Load with `hadaf-model-lab` (model work) or `hadaf-design-mood` (anything on screen).

## 1. What the literature says, in one line each
- **Goals are close to Poisson** (Maher 1982); team strength = attack × defence, **fitted jointly against opponents**, not raw ratios.
- **Dixon–Coles (1997)**: correct the low scores (rho) and **down-weight old matches** (time decay).
- **Draws are hard** for models and bookmakers alike (bivariate Poisson, Karlis–Ntzoufras): treat a draw as a calibration problem, never as a headline pick.
- **Ratings (Elo, ClubElo, pi-ratings)** add opponent-adjusted signal; in our own backtest pi beat Elo by a little (`docs/BACKTEST_PI.md`). On live sealed matches (23/12) a 50/50 pi + current-model ensemble beat the current model by 0.0054 Brier on 1,662 OOS soccer matches; it runs in shadow (`sql/065`) until it wins on ≥ 500 new ones.
- **Home advantage is not a constant**: it shrank without crowds (the COVID natural experiment), mostly through referee bias. It varies by league.
- **Score with proper rules**: log loss and Brier reward honest probabilities; **hit rate does not** (Gneiting & Raftery). RPS is the football papers' choice (Constantinou & Fenton 2012).
- **Markets are very efficient in big leagues**; a model pooled with the de-vigged closing price can get zero weight there. Our edge is likelier in thinly covered leagues. Simple de-vig leaves a favourite–longshot bias: use Shin or power de-vig for the yardstick.
- **Superforecasting (Tetlock)**: start from the base rate, update in small steps, keep fine-grained numbers, keep score, weight people by proven skill.
- **Noise (Kahneman et al.)**: inconsistency is as costly as bias; rules and averages beat gut calls.
- **Natural frequencies (Gigerenzer, Spiegelhalter)**: "7 in 10" and a 10-dot icon array are understood better than "70%".
- **Fans** overreact to recent form and streaks, are over-optimistic about their own team, and self-called experts do no better than laypeople. **Near-misses push people to keep gambling** (Clark et al. 2009).

## 2. Model rules (every item is a hypothesis for `hadaf-model-lab`, shadow until proven)
Today's fixed guesses in `lib/model.ts` to test, in this order: per-league **home factor 1.15** (shrunk to the sport mean) → Elo/pi prior inside Dixon–Coles → opponent-adjusted strengths instead of raw ratios over the **last 12** → time-decay weights → **K = 12** shrinkage → per-league **rho −0.1** → Shin de-vig → Bradley–Terry for two-way sports. The full ranked list of 15 is in Part E of the notes.

## 3. Metric policy
- **Select** a model change on **log loss** (fixed in advance), **publish Brier** (and n), report **RPS** when comparing with papers.
- **Hit rate is only a non-inferiority check**: a change may not lose more than 1 point of hit rate; it never decides alone. (The 2026-12-07 rejection was decided on hit rate: re-run it under this rule.)
- Always show a **baseline** next to our score (random, "always home", the market) so the number means something.

## 4. Copy rules for any probability on screen (AR Darja / FR / EN)
1. Count out of 10 first, then the percent: «من 10 ماتشات كيما هذي، يربح فـ 7 تقريبا (70%)».
2. Always show the other side: «يعني فـ 3 من 10 ما يربحش».
3. No certainty words: مضمون، أكيد، 100%، sûr, garanti, lock.
4. Call it an estimate sealed before kick-off, not a promise.
5. n next to every claim: «صبنا فـ 58 من كل 100 (على 1,240 ماتش)».
6. No "his win is due", no streak hype.
7. An upset is a normal event: «كان عندو 2 من 10، و 2 من 10 تصرا».
8. Market numbers = «تقدير السوق للمقارنة برك»; no odds format, no links, no "bet".
9. Changes in points ("from 5 to 6 in 10"), never relative percent ("+20%").
10. **No near-miss or loss-chasing words anywhere**, ads included: no «قريب بزاف!», «عوّضها», "so close", "win it back".
A native Darja speaker (the owner) checks new Darja lines.

## 5. Never exploit the fan (add to every review)
- No near-miss animations or copy after a ✗.
- An ad or payment never unlocks **the winner**; it may unlock extra depth (score grid, player duels).
- No ad, upsell or streak nudge right after a miss or during a live match of a followed team.
- No "hot streak" badges that imply the next pick is safer.

## 6. How the agent itself should think
Base rate first, then adjust; write the number before looking at the market; prefer averages of methods to one clever idea; keep score of your own proposals in `docs/EXPERIMENTS.md`; say "the market wins here" when it does, and publish it.
