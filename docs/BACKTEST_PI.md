# Backtest: Elo vs Pi-rating vs blend (Premier League)

Data: openfootball/football.json (CC0), EPL seasons 2015-16 to 2025-26.
Method: walk-forward. Each match is predicted only from earlier results.
Hyperparameters are tuned on 2018-07 to 2023-07 only. Scores are reported on 2023-07 onward (1,113 matches).
Metric: Ranked Probability Score (RPS, lower is better).

| Model | Test RPS |
|---|---|
| Historical frequencies (baseline) | 0.2342 |
| Elo (tuned K=30, HA=40, scale=2, draw threshold=0.6) | 0.2027 |
| Pi-rating (tuned lambda=0.12, cross gamma=0.7, scale=1.5, draw threshold=0.6) | 0.2031 |
| 50/50 Elo + Pi blend | 0.2024 |

Decision: the blend is only 0.0003 better than Elo on 1,113 matches. That is within noise, so the live model is not changed.
Pi-rating stays as a research script until a larger sample (more leagues) shows a clear gap.

Reproduce:
    DATA=<dir with EPL season json files> node scripts/backtest/backtest.mjs
    DATA=<same dir> node scripts/backtest/blend.mjs
