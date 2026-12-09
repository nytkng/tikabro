---
name: hadaf-model-lab
description: How to propose, test and promote any change to HADAF's predictions (calibration, market blend, priors, value rules): walk-forward protocol, gates, significance, shadow mode and the experiments log.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Model lab (tier 1)

## Protocol
- Data: open-data CSV (`/api/v1/predictions.csv`, fields m_*, mkt_*, p_*, outcome) via `.github/workflows/dump.yml`, or Supabase with the service key inside Actions.
- **Walk-forward by Algiers day**: fit on days < d, score day d, roll. Never fit on the day you score.
- Metrics: Brier (1X2 multi-class) and log-loss; for value rules, profit at market price with z = profit/√Σ o²p(1−p) under "market is right".
- **Gate to go live**: beats the live version out of sample, n ≥ 300 matches for probabilities (≥ 30 flags for value rules), and the gain is not noise (z ≥ 1.65 or a paired bootstrap 90% CI above zero).
- Otherwise: ship in **shadow** (compute and store, don't show), retry when data doubles.
- Watch leakage: calibration fitted on recent days must not score those same days (known issue: `/value` history uses today's calibration — fix by sealing `c_*`).

## Log
Append a row to `docs/EXPERIMENTS.md`: date | idea | data | result (numbers, n) | decision. Rejected ideas stay logged so nobody repeats them.

## Ideas worth testing (in order)
1. Historical priors (Elo with time decay + home edge per league) from schochastics/football-data and openfootball.
2. Market blend weight by league tier (needs ≥ 60 sealed with market per group).
3. Draw inflation for low-scoring leagues (Dixon–Coles rho per league).
4. Crowd weighting by each forecaster's proven calibration.
5. Rest days / congestion feature from fixture dates.
