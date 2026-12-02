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

## Five leagues (same protocol, test from 2023-07)

| League | Test matches | Baseline | Elo | Pi |
|---|---|---|---|---|
| Premier League (en.1) | 1113 | 0.2342 | 0.2027 | 0.2031 |
| La Liga (es.1) | 1115 | 0.2263 | 0.1963 | 0.1953 |
| Bundesliga (de.1) | 906 | 0.2334 | 0.2040 | 0.2000 |
| Serie A (it.1) | 1094 | 0.2312 | 0.1966 | 0.1954 |
| Ligue 1 (fr.1) | 894 | 0.2351 | 0.2148 | 0.2143 |

Pi-rating beats tuned Elo in four of five leagues. The margins are small (0.0004 to 0.004 RPS).
Decision: the consistent edge is real but small. Pi-rating is not wired into the live model now.
The live model uses Dixon-Coles goal modelling, which is a different structure. Swapping it needs live
validation on production data first. Reproduce: DATA=<dir with <league>.<season>.json> LEAGUES=en.1,es.1,de.1,it.1,fr.1 node scripts/backtest/multi-league.mjs
