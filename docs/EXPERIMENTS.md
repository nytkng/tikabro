# Experiments log (walk-forward, gated)

Every idea is tested by training on days < t and scoring day t, on HADAF's own sealed predictions (open data). Ships only if it beats the current version.

| Date | Idea | Data | Result | Decision |
|---|---|---|---|---|
| 2026-12-07 | Power calibration p^a per sport | 30 days, 2,932 settled | College basketball log-loss 0.582 → 0.560, Brier 0.395 → 0.378, picks unchanged. Soccer and hockey worse. | Shipped (v3-cal), gated nightly by `hadaf_arena` |
| 2026-12-07 | Calibration + home shift per sport | same | Better Brier for basketball but hit rate −2.5 pts | Rejected (hit rate is the public KPI) |
| 2026-12-08 | Per-league calibration shrunk to the sport (K=30/100/300) | 13 days, excl. v2-learning | Basketball 0.5485 (sport) vs 0.5495–0.5504 (league); soccer 1.076 vs 1.0754–1.0759; hockey 0.6776 vs 0.674–0.677 | Rejected: no consistent gain, too little data per league. Retry at 60 days |
| 2026-12-08 | ClubElo as a second rating for European soccer | api.clubelo.com/Fixtures | Request timed out from GitHub Actions (134 s, no response) | Blocked: source unreachable from free infrastructure. Retry from Supabase pg_net later |
| 2026-12-08 | Learned value filter on /value (min gap × odds cap, `lib/valueRule.ts`) | Simulation (200 runs × 20 days × 40 matches); live: up to 90 days of sealed `mkt_*` | Gate = walk-forward profit beats the fixed 8-pt rule on the same days, ≥30 flags, and z ≥ 1.65 under "market is right". No-edge model: switched on wrongly 1/200 runs (56/200 without the z test). Model with a small real edge: switched on 138/200 | Shipped behind the gate; the page shows which rule is live and both walk-forward records |
| 2026-12-07 | Market blend (model + DraftKings, de-vigged) | sealed `mkt_*` since 2026-12-07 | Collecting; arena activates at ≥60 sealed matches per sport if Brier improves ≥0.003 | In shadow |

Lesson: on 2026-12-07 the first /value flags (raw model vs market) lost 11 of 12; the raw model over-rated underdogs. Value now uses the calibrated model, and value is judged by profit over ≥30 flags, never hit rate.
