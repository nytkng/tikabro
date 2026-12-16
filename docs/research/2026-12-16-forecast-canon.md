# HADAF research canon: match prediction, forecasting craft and fan psychology

Purpose: a reading digest for the agents that build HADAF. Every principle below is written in our own words from abstracts, publisher pages, author pages, reviews and open-access papers that were actually opened (see Sources). No book was read in full; book entries rest on publisher pages, reviews and summaries, and say so. Claims that could not be checked against a source we opened are marked **(unverified)**.

Rule for using this file: anything in a "(a) model" line is a **hypothesis only**. It goes through `hadaf-model-lab` (walk-forward by Algiers day, beats live version out of sample, n ≥ 300 for probabilities / ≥ 30 flags for value rules, z ≥ 1.65 or paired-bootstrap 90% CI above zero, otherwise shadow). Nothing here is shipped directly.

---

## 0. What HADAF's model does today (read from the repo, 2026-12-16)

- `lib/model.ts` (`MODEL_VERSION = "v1-dc"`): soccer uses a Dixon–Coles score grid (0–9 goals each side) built from each team's **last 12 stored matches** (`lib/goals.ts`; null if fewer than 5). Attack/defence = goals for/against per game divided by a league average (default 1.35), shrunk toward the average with **K = 12 virtual matches**. **Fixed** home factor 1.15 and **fixed** rho = −0.1 for every league. Strengths are raw ratios, **not opponent-adjusted** (no joint maximum-likelihood fit as in Maher / Dixon–Coles). No time-decay weighting.
- Fallback v0 (W/D/L record) and a logistic two-way model for no-draw sports.
- A per-sport power calibration `p^a` is live (v3-cal, `docs/EXPERIMENTS.md`). Per-league calibration was rejected (too little data). ClubElo was blocked (timeout from Actions). Market blend (DraftKings de-vigged) is in shadow until ≥ 60 sealed matches per sport. A learned value rule ships behind a profit z-test gate.
- `docs/BACKTEST_PI.md`: on openfootball data, pi-rating beats tuned Elo in 4 of 5 big leagues by 0.0004–0.004 RPS; judged too small to swap.
- One rejection in the log used **hit rate** as the deciding KPI ("better Brier but hit rate −2.5 pts → rejected"). The literature below says hit rate is not a proper scoring rule; see B6 and experiment #6.

---

## Part A. Football and sports models

### A1. Maher (1982): independent Poisson with attack and defence
Citation: M. J. Maher, 1982, "Modelling association football scores", *Statistica Neerlandica* 36(3):109–118, doi:10.1111/j.1467-9574.1982.tb00782.x. https://ideas.repec.org/a/bla/stanee/v36y1982i3p109-118.html

Principles:
1. Each side's goals can be treated as a Poisson count whose mean is (own attack) × (opponent defence) × (home factor).
2. Strengths are estimated **jointly** from all results, so scoring three against a weak side counts for less than three against a strong side.
3. Choose the simplest model in a nested family that fits; Maher found small systematic misfits with pure independence.
4. A modest positive correlation between the two scores (he used a bivariate version) improved the fit over full independence.

How HADAF uses it:
- (a) Model: our strengths are not opponent-adjusted. Hypothesis: a joint Poisson fit (Maher-style, by maximum likelihood or iterative proportional fitting over the league's recent matches) beats the raw-ratio method. Experiment #3.
- (b) UI/copy: the "expected goals" line on a match card (`ext.xg`) should be labelled as the model's *expected* goals, not the past average, e.g. "Model expects about 1.6 – 0.9".
- (c) Agent: before adding features, check the base structure is right (opponent adjustment, home factor). Structure bugs cost more than missing features.

### A2. Dixon & Coles (1997): low-score correction, time decay, and the market
Citation: M. J. Dixon & S. G. Coles, 1997, "Modelling association football scores and inefficiencies in the football betting market", *JRSS Series C (Applied Statistics)* 46(2):265–280. https://eprints.lancs.ac.uk/id/eprint/19492

Principles:
1. Independent Poisson mis-prices the low scores (0-0, 1-0, 0-1, 1-1); a small dependence term fixes those four cells.
2. Team form drifts, so older matches should count less (an exponential down-weighting of past results; the decay rate is tuned for predictive score, not fit) **(the decay detail is from wide secondary knowledge; the abstract we read only says the model allows for changing performance over time)**.
3. Parameters are estimated by maximum likelihood over the whole league.
4. They tested the model against bookmaker odds and reported that a model-based strategy returned a profit in their 1995–96 sample. That was then; later work (A11, A12) finds modern closing prices very hard to beat.

How HADAF uses it:
- (a) Model: our rho is fixed at −0.1 and we use a hard 12-match window. Hypotheses: per-league rho fitted on historical openfootball data (experiment #8); exponential time weights instead of a hard window (experiment #4).
- (b) UI: the "how the model works" page can name Dixon–Coles honestly and explain in one line: "goals model with a small fix for low scores".
- (c) Agent: treat "profit vs the market" in old papers as history, not a promise. Our market comparison is a yardstick only (Law 18-05; HADAF is not a bookmaker).

### A3. Karlis & Ntzoufras (2003): bivariate Poisson and draws
Citation: D. Karlis & I. Ntzoufras, 2003, "Analysis of sports data by using bivariate Poisson models", *JRSS Series D (The Statistician)* 52(3):381–393, doi:10.2307/4128211. https://ftp.math.utah.edu/pub/tex/bib/idx/jrss-d-2000/52/3/381-393.html

Principles (abstract not available on the page we opened; content below is **(unverified)** beyond the bibliographic record, but is the standard reading of this paper):
1. Model the two scores with a shared component so they can be positively correlated.
2. Optionally inflate the diagonal (draw scores) to match the observed excess of draws.
3. Fit is compared against independent Poisson; gains are mostly in the draw probability.

How HADAF uses it:
- (a) Model: alternative to the DC tau correction for draws. Experiment #12 (low priority; compare draw calibration only).
- (b) UI: none directly.
- (c) Agent: when draws look under-predicted, compare the two known fixes (DC rho vs diagonal inflation) instead of inventing a new hack.

### A4. Elo, World Football Elo and ClubElo
Citations: World Football Elo Ratings (method summary), Wikipedia, https://en.wikipedia.org/wiki/World_Football_Elo_Ratings ; ClubElo data API via soccerdata docs, https://soccerdata.readthedocs.io/en/latest/datasources/ClubElo.html (clubelo.com itself could not be fetched; its method page is **unverified** here).

Principles:
1. One number per team; expected result is a logistic function of the rating gap (divisor 400 in the Elo convention).
2. After each match the rating moves by K × (actual − expected); the international version scales K by match importance (friendlies low, World Cup high) and by goal margin.
3. Home advantage is a fixed rating bonus (100 points in the international version).
4. Elo gives win expectancy, not a draw probability; a separate draw rule or an ordered model is needed for 1X2.

How HADAF uses it:
- (a) Model: an Elo prior blended into DC lambdas (experiment #2). ClubElo is still blocked from Actions; the repo already has its own tuned Elo backtest (K=30, HA=40).
- (b) UI: a "team strength" bar on team pages can show our rating with its history, labelled "HADAF rating", never as an official ranking.
- (c) Agent: margin-of-victory and match-importance weighting are cheap, testable knobs; test them before exotic features.

### A5. Hvattum & Arntzen (2010): Elo as a covariate
Citation: L. M. Hvattum & H. Arntzen, 2010, "Using ELO ratings for match result prediction in association football", *International Journal of Forecasting* 26(3):460–470. https://ideas.repec.org/a/eee/intfor/v26yi3p460-470.html

Principles:
1. Feed the Elo difference into an ordered-logit model to get home/draw/away probabilities.
2. Compare against several benchmarks with both statistical scores and betting-style returns.
3. They defined two variants: basic Elo and a goal-difference-aware version (later named ELOb and ELOg in follow-up work).
4. Ratings from past results are useful predictors, but bookmaker-derived forecasts remained strong benchmarks **(the "bookmakers still better" detail is from the follow-up literature, unverified in the abstract we read)**.

How HADAF uses it:
- (a) Model: the Elo difference is a natural single covariate for a calibration layer (ordered logit on Elo gap + DC probabilities). Part of experiment #2.
- (b) UI: none.
- (c) Agent: always include an Elo-only baseline in any backtest table; a new model that cannot beat Elo is not worth shipping.

### A6. Constantinou & Fenton: pi-ratings (2013) and the RPS paper (2012)
Citations:
- A. C. Constantinou & N. E. Fenton, 2013, "Determining the level of ability of football teams by dynamic ratings based on the relative discrepancies in scores between adversaries", *JQAS* 9(1):37–50, doi:10.1515/jqas-2012-0036. https://www.degruyterbrill.com/document/doi/10.1515/jqas-2012-0036/html
- A. C. Constantinou & N. E. Fenton, 2012, "Solving the problem of inadequate scoring rules for assessing probabilistic football forecast models", *JQAS* 8(1), doi:10.1515/1559-0410.1418. https://ideas.repec.org/a/bpj/jqsprt/v8y2012i1n12.html
- Related: A. C. Constantinou, 2019, "Dolores: a model that predicts football match outcomes from all over the world", *Machine Learning* 108:49–75. https://mlanthology.org/mlj/2019/constantinou2019mlj-dolores
- Counterpoint: E. Wheatcroft, 2019, "Evaluating probabilistic forecasts of football matches: the case against the Ranked Probability Score", arXiv:1908.08980. https://arxiv.org/abs/1908.08980

Principles:
1. Pi-rating keeps separate home and away ratings and updates them from goal-margin surprises (with diminishing weight for big margins); the authors report it beat two Elo variants and showed a profit against EPL odds 2007–2012.
2. A 1X2 outcome is ordered (home > draw > away), so a score that rewards "near misses" in that order (RPS) was proposed as the right yardstick.
3. Wheatcroft argues the opposite: only the probability on what actually happened should count (locality), and the log (ignorance) score beat both RPS and Brier in his simulations.
4. Dolores (dynamic ratings + Bayesian network) placed 2nd of the 2017 challenge, about 1% behind the winner: ratings plus a sound probabilistic layer are competitive with heavy ML.

How HADAF uses it:
- (a) Model: our own backtest already shows small, consistent pi gains in 4/5 leagues. Hypothesis: a pi+Elo prior inside DC beats either alone across more leagues (experiment #2). Use log loss as the primary selection metric, Brier as the public metric, RPS only for comparison with papers (experiment #6).
- (b) UI: the public scoreboard should show Brier (bounded, easy to explain) plus a "vs coin-flip / vs market" skill line; never show RPS to fans.
- (c) Agent: pick the scoring rule **before** running a test and write it in the EXPERIMENTS row. Switching metrics after seeing results is a form of p-hacking.

### A7. Baio & Blangiardo (2010): Bayesian hierarchical model
Citation: G. Baio & M. Blangiardo, 2010, "Bayesian hierarchical model for the prediction of football results", *Journal of Applied Statistics* 37(2):253–264, doi:10.1080/02664760802684177. https://econpapers.repec.org/RePEc:taf:japsta:v:37:y:2010:i:2:p:253-264

Principles:
1. Team attack/defence are drawn from a league-level distribution, so small samples borrow strength from the league (partial pooling).
2. Plain pooling can over-shrink: strong and weak teams get pulled too close to average.
3. Their fix was a mixture prior (roughly: top, middle and bottom groups), which fitted Serie A better.
4. The output is a full predictive distribution of scores, which gives every market from one model.

How HADAF uses it:
- (a) Model: our K = 12 shrinkage is a crude version of partial pooling. Hypothesis: tune K walk-forward per sport and test a tiered prior (e.g. by last season's table third) against fixed K (experiment #5). Watch for over-shrinkage on big favourites.
- (b) UI: early-season cards should say the forecast leans on last season and league averages ("few matches yet, so the model is cautious").
- (c) Agent: "few data" means "shrink more", not "skip the match" and not "trust the small sample".

### A8. Expected goals (xG) and shot-based inputs
Citations:
- J. Mead, A. O'Hare & P. McMenemy, 2023, "Expected goals in football: Improving model performance and demonstrating value", *PLoS ONE* 18(4):e0282295. https://pmc.ncbi.nlm.nih.gov/articles/PMC10075453/
- Y. Pitcan, 2026, "Does a structural model add anything to the closing price? …Italian Serie A", arXiv:2608.11505. https://arxiv.org/pdf/2608.11505

Principles:
1. xG is the probability a given shot becomes a goal; shot distance dominates every model, angle and body part follow.
2. xG and shot volumes are less noisy than goals, so they predict future scoring better than past goals do.
3. Pitcan found a model fitted on **shots on target** carried information the goals-only model lacked (it earned a 0.35 pooling weight against it).
4. Event data (Wyscout, StatsBomb) is often licensed; open releases exist but are limited in coverage **(coverage detail unverified)**.

How HADAF uses it:
- (a) Model: hypothesis: blending a shots-on-target rate into DC lambdas improves log loss where ESPN public match stats include shots (experiment #7). Licence check first (`hadaf-data-sources`).
- (b) UI: a post-match "the chances said X, the score said Y" line teaches fans that results contain luck (ties to D1/D2). Never call it "the real result".
- (c) Agent: prefer stable inputs (shots, xG) over noisy ones (goals, last result) when sample is small.

### A9. Home advantage and the empty-stadium natural experiment
Citations:
- F. Wunderlich, M. Weigelt, R. Rein & D. Memmert, 2021, "How does spectator presence affect football? Home advantage remains in European top-class football matches played without spectators during the COVID-19 pandemic", *PLoS ONE* 16(3):e0248590. https://pmc.ncbi.nlm.nih.gov/articles/PMC8011816
- M. Tilp & S. Thaller, 2020, "Covid-19 has turned home advantage into home disadvantage in the German Soccer Bundesliga", *Frontiers in Sports and Active Living* 2:593499. https://pmc.ncbi.nlm.nih.gov/articles/PMC7739793
- D. McCarrick, S. Wolfson et al., 2021, "Home advantage during the COVID-19 pandemic: Analyses of European football leagues", *Psychology of Sport and Exercise* (news release). https://www.leeds.ac.uk/news/article/4894/how_empty_stadiums_affected_football_during_pandemic

Principles:
1. Home advantage is real but not fixed: it fell without crowds (McCarrick: home points edge about 0.39 → 0.22 per game over 4,844 games; Wunderlich: shot dominance roughly halved).
2. A big part of the crowd effect runs through referees: without fans the card bias against away teams vanished or reversed.
3. It did not fully disappear in most leagues (Wunderlich: drops in goals/points not significant in their 2019/20 model), though one Bundesliga sample even flipped to a home disadvantage (Tilp & Thaller) — small samples swing.
4. So home advantage should be estimated, per league and over time, not hard-coded.

How HADAF uses it:
- (a) Model: we use one fixed 1.15 factor everywhere. Hypothesis: per-league home factor, shrunk to the sport mean and refitted monthly, improves log loss (experiment #1, highest value). Neutral-venue matches (cups, internationals) need home factor 1.0 (check the data has a venue flag).
- (b) UI: match card chip "Home edge in this league: small / normal / big", with a one-line why.
- (c) Agent: any constant in the model (1.15, −0.1, 12, 1.35) is a hypothesis waiting to be tested; list them in each audit.

### A10. Draws are hard to predict
Citations:
- (Authors as per journal record; Hvattum is listed as contributor) 2017, "Ordinal versus nominal regression models and the problem of correctly predicting draws in soccer", *International Journal of Computer Science in Sport* 16(1):50–64, doi:10.1515/ijcss-2017-0004. https://himolde.brage.unit.no/himolde-xmlui/handle/11250/3055985
- J.-L. Foulley, "More on verification of probability forecasts for football outcomes: score decompositions, reliability, and discrimination analyses", arXiv:2106.14345. https://arxiv.org/pdf/2106.14345

Principles:
1. Draw probability is squeezed into a narrow band (roughly a quarter of matches) and is rarely the single most likely outcome, so "predicting a draw" almost never wins on hit rate.
2. Ordered models assume each variable shifts all outcomes the same way, which in theory hides "draw signals" (two evenly matched, low-scoring teams), but in practice they predicted no worse than multinomial models.
3. In score decompositions, both models and bookmakers show very low skill and discrimination on draws; draws stand apart from home/away.
4. Draw quality is a calibration question, not a pick question.

How HADAF uses it:
- (a) Model: test draw calibration separately (reliability curve for P(draw)); experiment #8 (per-league rho) and #12 (diagonal inflation) target it.
- (b) UI: never headline "Draw" as a pick unless it is truly the max; instead show "Draw chance: 3 in 10" on every card. A "draw-likely" badge only when P(draw) is in the top decile of our own history, and say it is still under 4 in 10.
- (c) Agent: do not tune for "more draw picks" to look clever; hit rate on draws is a trap.

### A11. Bradley–Terry and paired comparisons
Citation: I. Hamilton, N. Tawn & D. Firth, "The many routes to the ubiquitous Bradley–Terry model", arXiv:2312.13619 (v2, 2025). https://arxiv.org/html/2312.13619v2

Principles:
1. P(i beats j) = strength_i / (strength_i + strength_j); on the log scale it is a difference of abilities, i.e. a logistic model.
2. It is a generalized linear model, so covariates (home, rest days, injuries) slot in naturally.
3. Elo is closely related: an online, one-step-at-a-time way of tracking BT-type abilities.
4. Ties and home effects are standard extensions (Davidson-type tie models) **(extensions for ties unverified in the part of the paper we read)**.

How HADAF uses it:
- (a) Model: our two-way sports (basketball, hockey without OT draws) already use a logistic on strength difference. Hypothesis: fit BT abilities jointly by maximum likelihood with time decay instead of the W/L-ratio `strength()` (experiment #10).
- (b) UI: head-to-head "duel" pages can explain the chance as "A's strength vs B's strength".
- (c) Agent: for every new sport, start with BT + home term + calibration; only then add sport-specific structure.

### A12. Market efficiency, de-vigging, favourite–longshot bias, ensembles
Citations:
- L. Kaunitz, S. Zhong & J. Kreiner, 2017, "Beating the bookies with their own numbers — and how the online sports betting market is rigged", arXiv:1710.02824. https://pdf.arxiv.org/pdf/1710.02824
- E. Štrumbelj, 2014, "On determining probability forecasts from betting odds", *International Journal of Forecasting* 30(4) (bibliographic record; abstract page blocked; finding reported via a 2022 *Annals of Operations Research* paper). https://link.springer.com/article/10.1007/s10479-022-04722-3
- T. Hegarty & K. Whelan, 2023, "Forecasting soccer matches with betting odds: a tale of two markets", CEPR DP17949 / VoxEU column. https://cepr.org/voxeu/columns/forecasting-soccer-matches-betting-odds-tale-two-markets
- E. Wheatcroft, 2020, "Profiting from overreaction in soccer betting odds", *JQAS* 16(3):193–209. https://econpapers.repec.org/RePEc:bpj:jqsprt:v:16:y:2020:i:3:p:193-209:n:1
- L. Egidi, F. Pauli & N. Torelli, 2018, "Combining historical data and bookmakers' odds in modelling football scores", *Statistical Modelling* 18(5–6):436–459, arXiv:1802.08848. https://arxiv.org/abs/1802.08848
- Y. Pitcan, 2026 (A8 above).
- S. B. U. D. Tahir, R. Macrì-Demartino, L. Egidi & N. Torelli, "Does recent match performance improve Bayesian football forecasts beyond Elo ratings?", arXiv:2612.16804. https://arxiv.org/pdf/2612.16804

Principles:
1. The average of many bookmakers' prices is a very good probability forecast; Kaunitz et al. used only that consensus to find mispriced outliers, made paper and real-money gains, and were then limited by bookmakers. The market is strong; the soft books are not equal to it.
2. Turning odds into probabilities is a choice. Simple normalization leaves a favourite–longshot bias (favourites under-, longshots over-stated); Shin's method corrects for it and, per Štrumbelj as reported, predicts better.
3. Hegarty & Whelan (252,690 bets, 2011–2022): 1X2 prices show a clear favourite–longshot bias, while Asian-handicap prices do not; the margin on longshots is larger than the headline overround implies.
4. Odds overreact to recent streaks (Wheatcroft), consistent with fans over-believing in "form".
5. Blending model and market helps when the model has independent information (Egidi et al. mix the two inside a Poisson model). But Pitcan found a Dixon–Coles model got **zero** weight against the de-vigged Serie A closing price, and Tahir et al. found recent form adds only small gains beyond Elo.

How HADAF uses it:
- (a) Model: (i) use Shin or power de-vigging for `mkt_*` before any comparison or blend (experiment #9); (ii) fit the blend weight in log-odds space (logarithmic pooling), per sport, walk-forward (already in shadow; experiment #11); (iii) expect the honest outcome that the market wins on big leagues and HADAF's edge, if any, is on leagues the market prices thinly.
- (b) UI: show "HADAF vs market" Brier side by side, both sealed. If the market is better, say so. That honesty is the brand. Never show odds as something to act on; label them "market estimate".
- (c) Agent: the market is the toughest baseline; never claim "we beat the bookies" without the z-test and n. Never use the word "value bet" in Arabic copy for Algeria; use "where the model and the market disagree".

---

## Part B. Forecasting craft

### B1. Tetlock & Gardner, *Superforecasting* (2015) and the Good Judgment Project
Citations: P. E. Tetlock & D. Gardner, 2015, *Superforecasting: The Art and Science of Prediction*, Crown. https://wikiwand.com/en/Superforecasting ; evidence summary: AI Impacts, "Evidence on good forecasting practices from the Good Judgment Project". https://aiimpacts.org/evidence-on-good-forecasting-practices-from-the-good-judgment-project/

Principles:
1. Forecasting skill is measurable (Brier) and fairly stable: about 70% of superforecasters kept their status the next year.
2. Start from the base rate (the "outside view"); forecasts tagged with a comparison class scored clearly better (Brier ~0.17 vs ~0.26 for the next tag).
3. Update often and in small steps; break a question into parts.
4. Granularity matters: rounding top forecasters to the nearest 10% cost accuracy.
5. Aggregation that weights proven forecasters and then pushes the average away from 50% ("extremizing") beat simple crowds by a wide margin; extremizing is still debated.

How HADAF uses it:
- (a) Model: crowd features — weight each user's pick by their track record (experiment #13), test extremizing of the crowd average (part of #13).
- (b) UI: "Forecaster score" on profiles uses Brier, not just wins; show percentiles to 1% (granularity) but explain in frequencies (see copy rules).
- (c) Agent: start every analysis with the base rate (home win share in this league), then adjust. Write the base rate in the PR description.

### B2. Nate Silver, *The Signal and the Noise* (2012)
Citation: N. Silver, 2012, *The Signal and the Noise: Why So Many Predictions Fail — but Some Don't*, Penguin Press. https://en.wikipedia.org/wiki/The_Signal_and_the_Noise

Principles:
1. Think in probabilities and update them as evidence arrives (Bayesian habit).
2. Weather forecasting shows calibration is achievable: when it says 30%, it should happen about 30% of the time.
3. Give ranges, not single points.
4. Most "patterns" in noisy data are noise; complex models overfit **(overfitting and the fox/hedgehog framing are commonly attributed to the book but not confirmed on the page we read: unverified)**.

How HADAF uses it:
- (a) Model: calibration first; a sharper but miscalibrated model loses.
- (b) UI: a public reliability chart ("when we said 70%, it happened X% of the time", with n).
- (c) Agent: be suspicious of any feature that improves the backtest only in one league or one month.

### B3. Kahneman, *Thinking, Fast and Slow* (2011)
Citation: D. Kahneman, 2011, *Thinking, Fast and Slow*, Farrar, Straus and Giroux. https://www.wikiwand.com/en/Thinking,_Fast_and_Slow ; A. Tversky & D. Kahneman, 1979, "Prospect theory: an analysis of decision under risk", *Econometrica* 47(2):263–292. https://www.econometricsociety.org/publications/econometrica/1979/03/01/prospect-theory-analysis-decision-under-risk

Principles:
1. Fast intuition ("System 1") jumps to stories; slow reasoning ("System 2") is lazy and must be invited.
2. Availability and anchoring: vivid recent events and the first number seen shape estimates.
3. We judge only from what is in front of us and ignore what is missing ("what you see is all there is").
4. Losses weigh more than equal gains; small probabilities are over-weighted (part of why longshots and lotteries attract).
5. Caveat: the priming chapter rests on weak, poorly replicated studies; Kahneman accepted this.

How HADAF uses it:
- (a) Model: none directly; it explains market biases (A12) we might measure.
- (b) UI: show the probability **before** any story; put the base rate next to it; do not show a giant first number that anchors (e.g. odds) above our probability.
- (c) Agent: when writing match previews, avoid vivid single anecdotes ("they always lose in Oran") unless backed by the numbers on the page.

### B4. Kahneman, Sibony & Sunstein, *Noise* (2021)
Citation: D. Kahneman, O. Sibony & C. R. Sunstein, 2021, *Noise: A Flaw in Human Judgment*, William Collins / Little, Brown. Review: https://blogs.lse.ac.uk/usappblog/2022/01/23/book-review-noise-a-flaw-in-human-judgment-by-daniel-kahneman-olivier-sibony-and-cass-r-sunstein

Principles:
1. Error = bias (systematic) + noise (random scatter); noise is as costly as bias and usually unseen.
2. The same judge varies over time, and different judges vary on the same case.
3. A "noise audit" (same cases to many judges) exposes it.
4. Simple rules and models often beat unaided judgment because they are consistent, though rigid rules make their own errors.

How HADAF uses it:
- (a) Model: no manual overrides of sealed numbers, ever; any adjustment is a rule, versioned and tested.
- (b) UI: if HADAF ever shows "expert" or LLM commentary, show it next to the model number, never instead of it.
- (c) Agent: run a noise audit on the LLM preview writer: same match, five runs, check the stated favourite and numbers never disagree with the sealed probabilities.

### B5. Spiegelhalter: *The Art of Statistics* (2019) and visualizing uncertainty
Citations: D. Spiegelhalter, 2019, *The Art of Statistics: Learning from Data*, Pelican. https://www.nature.com/articles/d41586-019-00898-0 ; D. Spiegelhalter, M. Pearson & I. Short, 2011, "Visualizing uncertainty about the future", *Science* 333:1393. https://www.stat.berkeley.edu/users/aldous/157/Papers/spiegelhalter_visualizing.pdf ; D. Spiegelhalter & M. Pearson, "Understanding uncertainty: 2845 ways to spin the risk", *Plus* magazine. https://plus.maths.org/issue50/risk ; LSE talk slides 2019. https://www.lse.ac.uk/asset-library/events/20190327-learning-from-data.pdf

Principles:
1. Assume a general audience has low numeracy; test designs on real users and iterate.
2. Use a fixed, labelled denominator ("out of 10" or "out of 100") and show both sides ("wins 6, does not win 4").
3. Icon arrays support part-to-whole judgment; avoid area/radius tricks and chart junk.
4. Relative changes sound bigger than absolute ones; report absolute.
5. Brier scores are the right way to judge probabilistic predictions; say honestly what a graphic leaves out.

How HADAF uses it:
- (a) Model: none.
- (b) UI: 10-dot icon array on every match card (filled dots = home win, hollow = draw, other colour = away). A "changed from 55% to 61%" line, never "+11% more likely".
- (c) Agent: every new probability widget gets a 5-person hallway test (owner's friends) with one question: "out of 10 matches like this, how many does the home team win?"

### B6. Proper scoring rules, calibration and sharpness
Citations: G. W. Brier, 1950, "Verification of forecasts expressed in terms of probability", *Monthly Weather Review* 78(1):1–3. https://en.wikipedia.org/wiki/Brier_score ; T. Gneiting & A. E. Raftery, 2007, "Strictly proper scoring rules, prediction, and estimation", *JASA* 102:359–378 (tech-report record). https://apps.dtic.mil/sti/html/tr/ADA459827/index.html ; T. Gneiting, F. Balabdaoui & A. E. Raftery, 2007, "Probabilistic forecasts, calibration and sharpness", *JRSS B* 69(2):243–268. https://ideas.repec.org/a/bla/jorssb/v69y2007i2p243-268.html ; plus Wheatcroft 2019 (A6) and Foulley (A10).

Principles:
1. A scoring rule is strictly proper if your best expected score comes only from reporting what you truly believe. Brier and log score are proper; **hit rate (accuracy) is not**, so optimizing it can reward distorted probabilities.
2. Goal: be as sharp (confident) as possible while staying calibrated.
3. Brier splits into reliability (calibration error), resolution (how much forecasts vary usefully), and uncertainty (how hard the events are). Multi-class Brier for 1X2 runs from 0 to 2.
4. A skill score compares against a reference (climatology, coin flip, market): 1 − score/reference.

How HADAF uses it:
- (a) Model: make the model-lab gate a proper score (log loss primary, Brier secondary) with hit rate as a **non-inferiority** check (e.g. not worse by more than 1 point), instead of hit rate as the decider (experiment #6). The 2026-12-07 rejection should be re-examined under this rule.
- (b) UI: public "Brier skill vs coin flip" and "vs market" lines; calibration chart with dots sized by n.
- (c) Agent: report reliability and resolution separately in EXPERIMENTS rows, so we know whether a gain is "more honest" or "more informative".

### B7. Surowiecki, *The Wisdom of Crowds* (2004)
Citation: J. Surowiecki, 2004, *The Wisdom of Crowds*, Doubleday. https://en.wikipedia.org/wiki/The_Wisdom_of_Crowds ; applied: M. Inácio et al., "Wisdom of the crowds forecasting the 2018 FIFA Men's World Cup", arXiv:2008.13005. https://arxiv.org/pdf/2008.13005

Principles:
1. Crowds are wise only with diversity, independence, decentralization and a good aggregation rule.
2. When people see each other's picks in sequence, cascades and herding destroy independence.
3. In the 2018 World Cup study, the best statistical models and aggregated bookmaker odds edged out the user crowd; simple per-match crowd averages were mid-table, and 64 matches could not separate the leaders.

How HADAF uses it:
- (a) Model: collect a user's pick **before** revealing HADAF's probability and the crowd split, otherwise the crowd copies the model and adds nothing (experiment #13 depends on this).
- (b) UI: "The crowd (n = 1,240) says 48% home" shown only after the user picks.
- (c) Agent: never seed the crowd with fake votes; show n always.

### B8. Gigerenzer: natural frequencies, and icon-array evidence
Citations: G. Gigerenzer & U. Hoffrage, 1995, "How to improve Bayesian reasoning without instruction: frequency formats", *Psychological Review* 102(4):684–704. https://pages.ucsd.edu/~scoulson/203/GG_How_1995.pdf ; R. Garcia-Retamero & M. Galesic, 2009, "Communicating treatment risk reduction to people with low numeracy skills: a cross-cultural comparison", *American Journal of Public Health* 99(12):2196–2202. https://pmc.ncbi.nlm.nih.gov/articles/PMC2775772

Principles:
1. People reason far better with counts ("7 of 10") than with single-event probabilities ("70%"): Bayesian answers rose to about half in frequency formats versus well under a third with probabilities.
2. Icon arrays sharply cut "denominator neglect" errors, most for low-numeracy readers (inaccurate answers fell from 74% to 42% in that group).
3. With pictures, the gap between countries with different numeracy narrowed.

How HADAF uses it:
- (a) Model: none.
- (b) UI: lead with "in 10 matches like this" plus a 10-dot array; percentage second. Same denominator everywhere on a page.
- (c) Agent: an A/B comprehension test (experiment #14) is worth more than any colour tweak.

---

## Part C. Football analytics books

### C1. Anderson & Sally, *The Numbers Game* (2013)
Citation: C. Anderson & D. Sally, 2013, *The Numbers Game: Why Everything You Know About Football Is Wrong*, Penguin. https://www.penguin.co.uk/books/187604/the-numbers-game/9780241963630.html ; review: https://tuck.dartmouth.edu/news/articles/book-seeks-truth-behind-the-statistics-in-soccer ; https://www.sportskeeda.com/football/the-numbers-game-why-everything-you-know-about-soccer-is-wrong

Principles:
1. Goals are rare (about 2.6 a game), so chance plays a big role; the authors put it near half of outcomes.
2. Favourites win less than half the time in football, far less than in US sports.
3. Football is a "weak-link" game: improving the worst player can matter more than buying a star; stopping goals can be worth more than scoring.
4. Corners, possession and managers are overrated as drivers of results.

How HADAF uses it:
- (a) Model: a "weakest-link" lineup feature (e.g. missing first-choice defenders) is a later hypothesis if free lineup data allows (`hadaf-lineups`); low priority.
- (b) UI: an evergreen explainer "Why even 70% favourites lose 3 times in 10" linked from every upset.
- (c) Agent: expect upsets; a bad week is not a model failure until the n-weighted scores say so.

### C2. Sumpter, *Soccermatics* (2016)
Citation: D. Sumpter, 2016, *Soccermatics: Mathematical Adventures in the Beautiful Game*, Bloomsbury Sigma. Review (IMA *Mathematics Today*, 2017): https://ima.org.uk/8996/8996/

Principles:
1. Goal counts are close to Poisson; random simulation of seasons reproduces league tables surprisingly well.
2. Passing networks and team-movement models describe style, which matters but is hard to turn into odds.
3. Bookmakers set prices carefully; an individual beating them is hard, which Sumpter tests on himself.

How HADAF uses it:
- (a) Model: season simulation (Monte Carlo of remaining fixtures from DC probabilities) for "title / relegation chances" pages; test calibration of those at season end.
- (b) UI: "Chance to finish top 4: 3 in 10" with a strip of 100 simulated finishes.
- (c) Agent: simulation is cheap on free infra (run in Actions nightly); cache results.

### C3. Kuper & Szymanski, *Soccernomics* (2009, later editions)
Citations: S. Kuper & S. Szymanski, *Soccernomics* (first ed. 2009 as *Why England Lose*; later editions) **(edition years unverified)**. Summary: https://lifeclub.org/books/soccernomics-simon-kuper-and-stefan-szymanski-review-summary ; S. Szymanski, 2014, "On the Ball", IMF *Finance & Development*. https://www.imf.org/external/pubs/ft/fandd/2014/03/pdf/szymanski.pdf

Principles:
1. Wage spending strongly predicts league position over seasons (a summary puts it near 90% of the variation in England; the IMF article says the correlation is strong and likely causal from wages to results).
2. Many "manager effects" are regression to the mean: clubs sack after bad runs, then results recover by themselves.
3. Transfer markets misprice some players (e.g. by age or position).

How HADAF uses it:
- (a) Model: a wage/market-value prior for early season (free source needed; Transfermarkt is not openly licensed, so check `hadaf-data-sources` first; likely blocked).
- (b) UI: after a coach sacking, a "new-coach bounce?" note that explains regression to the mean.
- (c) Agent: before attributing a result change to an event (new coach, new signing), check whether regression to the mean explains it.

### C4. Biermann, *Football Hackers* (2019)
Citation: C. Biermann, 2019, *Football Hackers: The Science and Art of a Data Revolution*, Blink Publishing. https://www.ipgbook.com/football-hackers-products-9781788702058.php ; review: https://tiagotvv.github.io/dataset-literario/2020/01/15/Football-Hackers-The-Science-and-Art-of-a-Data-Revolution.html

Principles:
1. Clubs are adopting data to judge players, luck and winning; outsiders and "nerds" drove much of it.
2. Separating a bad run from bad luck is a central question.
3. Football culture is conservative and gut-driven, so data adoption is slow and contested.
4. Specific metrics covered (e.g. xG, "packing") **(unverified on the pages we read)**.

How HADAF uses it:
- (a) Model: none directly.
- (b) UI: a "luck or form?" widget comparing results with chances created (needs A8 data).
- (c) Agent: explain new metrics in one fan-friendly sentence before showing them.

---

## Part D. Fan and bettor psychology relevant to a prediction product

HADAF's position: we study these biases to **protect** fans from them, never to exploit them. No streak rewards that mimic gambling, no near-miss animations, no loss-chasing prompts.

### D1. Recency bias and overreaction to form
Citations: Wheatcroft 2020 (A12); Harvard Sports Analysis Collective, 2015, "Team 'form', recency bias, and regression to the mean". https://harvardsportsanalysis.org/2015/08/team-form-recency-bias-and-regression-to-the-mean/
Principles: odds and fans overreact to the latest result; after an extreme over- or under-performance, teams tend to drift back toward expectation; the effect is strongest for the most recent game; reaction to bad runs is sharper than to good ones.
- (a) Model: test "regression after extreme surprise" as a shrink-toward-prior term (experiment #15).
- (b) UI: on a team in a streak: "5 wins in a row. Our number moved only a little, because streaks fade."
- (c) Agent: do not weight the last match heavily without walk-forward proof.

### D2. Hot hand and gambler's fallacy
Citations: J. B. Miller & A. Sanjurjo, 2018, "Surprised by the hot hand fallacy? A truth in the law of small numbers", *Econometrica* 86(6):2019–2047. https://econometricsociety.org/publications/econometrica/2018/11/01/surprised-hot-hand-fallacy-truth-law-small-numbers ; A. Tversky & D. Kahneman, 1971, "Belief in the law of small numbers", *Psychological Bulletin* (discussed at https://chance.amstat.org/?p=15364).
Principles: people expect small samples to look like the long run, so they think a result is "due" (gambler's fallacy) or a streak must continue (hot hand belief); Miller & Sanjurjo showed classic hot-hand tests had a selection bias, and after correcting it some real streakiness can appear, so neither "streaks are always real" nor "always illusion" is safe.
- (a) Model: streaks enter only via tested features.
- (b) UI: never say "they are due a win". Copy rule 6.
- (c) Agent: when a user asks "they lost 5, surely they win now?", answer with the model number and the base rate.

### D3. Overconfidence and the illusion of expertise
Citation: Y. Khazaal et al., 2012, "Effects of expertise on football betting", *Substance Abuse Treatment, Prevention, and Policy* 7:18. https://pmc.ncbi.nlm.nih.gov/articles/PMC3502081/
Principles: on 10 Euro 2008 matches, self-described experts did no better than laypeople (experts averaged 4.16 correct outcomes, laypeople 4.62); the authors read the belief that knowledge wins bets as an illusion of control (small, hypothetical sample).
- (a) Model: none.
- (b) UI: user leaderboards rank by calibrated score over enough picks (show n, require a minimum), never by one lucky weekend.
- (c) Agent: no copy that suggests reading HADAF makes you "win".

### D4. Desirability bias / confirmation bias in fans
Citation: C. Massey, J. P. Simmons & D. A. Armor, 2011, "Hope over experience: desirability and the persistence of optimism", *Psychological Science* 22(2), doi:10.1177/0956797610396223. https://www.psychologicalscience.org/journals/psychological-science/0956797610396223/
Principles: NFL fans stayed over-optimistic about their own team for a whole season despite money incentives and weekly feedback; wanting an outcome raised their confidence in it.
- (a) Model: if a user's team is known, measure their bias on their own team vs others; never feed fan picks of their own team into the crowd feature without correction (part of #13).
- (b) UI: a gentle personal stat: "On your own team you were 12 points too optimistic this season" (opt-in).
- (c) Agent: HADAF's tone toward every club is identical; no team-flattering copy in national leagues.

### D5. Favourite–longshot bias
Citations: Hegarty & Whelan 2023; Štrumbelj 2014 (A12); Tversky & Kahneman 1979 (B3).
Principles: people over-weight small chances, so longshots are over-priced in 1X2 markets; the house margin is effectively larger on longshots.
- (a) Model: de-vig with Shin/power (experiment #9).
- (b) UI: when a big underdog wins, the explainer shows it was "1 in 8, and 1 in 8 happens".
- (c) Agent: do not build features that spotlight longshot "tips".

### D6. Loss aversion
Citation: Tversky & Kahneman 1979 (B3).
Principles: losses hurt more than gains please; this drives chasing losses in gamblers.
- (b) UI: no "you lost X, win it back" framing anywhere, including in a game with points. Missed picks are shown neutrally ("missed") and grouped with the season record.
- (c) Agent: reject any growth idea that uses loss framing to drive return visits.

### D7. Near-miss effect (and why HADAF must NOT use it)
Citation: L. Clark, A. J. Lawrence, F. Astley-Jones & N. Gray, 2009, "Gambling near-misses enhance motivation to gamble and recruit win-related brain circuitry", *Neuron* 61(3):481–490. https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737
Principles: near-misses feel bad yet increase the urge to play again, mainly when the player feels in control; they light up the same reward areas as wins.
- (b) UI: no "so close!" messages, no slot-style reveals, no "1 goal from a perfect slip" banners, no animations that freeze on almost-right scores. Rewarded video ads (the owner's idea) must unlock **extra analysis** (e.g. the full score grid), never "the winner" or "the sure pick", and must not be shown right after a missed pick.
- (c) Agent: this is a hard rule; propose it for `hadaf-core` "Never break".

### D8. Showing uncertainty to ordinary fans
Citations: Gigerenzer & Hoffrage 1995; Garcia-Retamero & Galesic 2009; Spiegelhalter, Pearson & Short 2011 (B5, B8).
Principles: frequencies beat percentages; icon arrays fix denominator neglect; show both sides; keep one denominator; test with real users.
- (b) UI: see the 10 copy rules below.

---

## Part E. 15 testable experiments, ranked by expected value

EV = (likely gain in log loss/Brier × traffic it touches) ÷ (effort + data cost), all zero-cost. Every one follows `hadaf-model-lab`: walk-forward by Algiers day (or by match date on openfootball history), metric fixed in advance, gate n ≥ 300 and z ≥ 1.65 / bootstrap CI, else shadow. Log each in `docs/EXPERIMENTS.md`.

| # | Experiment | Hypothesis | Data (free) | Metric fixed in advance | Why this rank |
|---|---|---|---|---|---|
| 1 | Per-league home factor, shrunk to sport mean, refit monthly | Fixed 1.15 is wrong for many leagues; HA varies (A9) | openfootball history + our sealed record | log loss, Brier; home-win reliability | Touches every soccer match; one parameter; strong literature |
| 2 | Elo + pi prior blended into DC lambdas | Ratings add opponent-adjusted signal our raw ratio lacks (A4–A6, Tahir et al.) | openfootball 5+ leagues (scripts exist in `scripts/backtest`) | log loss primary, RPS for paper comparison | Code half exists; consistent small gains already seen |
| 3 | Opponent-adjusted Maher/DC strengths (joint ML fit) vs raw goals ratio | Raw ratios ignore schedule strength (A1) | same | log loss | Structural fix; affects all markets (BTTS, O/U) too |
| 4 | Exponential time-decay weights vs hard last-12 window | Smooth decay uses more data and tracks form better (A2) | same | log loss; tune half-life on train years only | Cheap; standard DC practice |
| 5 | Tune shrinkage K (and test a tiered prior) per sport | K=12 is a guess; over/under-shrinkage (A7) | same + sealed record | log loss; reliability on favourites | One constant, big early-season effect |
| 6 | Change the gate to proper scores with a hit-rate non-inferiority margin; re-run the 2026-12-07 "calibration + home shift" test | Hit rate is improper (B6); we may have rejected a real improvement | sealed record | log loss / Brier, hit-rate margin −1 pt | Governance change that improves every future test |
| 7 | Shots-on-target rate blended into lambdas | Shots carry information goals miss (A8, Pitcan) | ESPN public match stats if licence OK | log loss | Needs data check first; potentially large |
| 8 | Per-league DC rho (draw dependence) fitted on history | Fixed −0.1 misprices draws in low/high-scoring leagues (A2, A10) | openfootball | draw reliability, log loss | Already idea #3 in lab skill |
| 9 | Shin / power de-vig vs proportional for `mkt_*` | Proportional leaves favourite–longshot bias (A12, D5) | sealed `mkt_*` | market's own Brier/log loss | Makes the yardstick and the blend fair; tiny effort |
| 10 | Bradley–Terry joint fit with time decay for two-way sports | Better than W/L-ratio `strength()` (A11) | sealed record, ESPN results | log loss per sport | Basketball/hockey volume is high |
| 11 | Log-opinion-pool model+market blend per sport (vs linear blend in shadow) | Pooling in log-odds is the right combination; weight may be ~0 in big leagues (A12) | sealed `mkt_*` | log loss; weight CI | Honest finding either way; publish it |
| 12 | Diagonal-inflated bivariate Poisson vs DC tau | Better draw calibration (A3) | openfootball | draw reliability | Lower EV; only if #8 leaves draws miscalibrated |
| 13 | Crowd feature: picks collected blind, weighted by each user's past Brier, optionally extremized | Independent, skill-weighted crowds add signal (B1, B7, D4) | HADAF user picks | log loss of model+crowd vs model | Needs UI change (blind pick) and n; long horizon |
| 14 | UI comprehension A/B: "7 in 10" + 10-dot array vs "70%" | Frequencies improve understanding (B8) | on-site 1-question quiz, anonymous | % correct answers, n ≥ 300 per arm | Not a model change; cheap; directly improves trust |
| 15 | Regression-after-surprise term (shrink toward prior after extreme results) | Markets/fans overreact; model may too (D1, Wheatcroft) | sealed record + history | log loss; value-rule profit z | Speculative; mainly for the value page |

Also keep the existing lab items (rest days/congestion; market blend by league tier) in the queue.

---

## Part F. 10 copy rules for showing probabilities honestly (Darja / French / English)

Darja lines are written for Algerian readers in Arabic script; have a native speaker check before shipping.

1. **Lead with a count out of 10, then the percent.**
   - Darja: «من 10 ماتشات كيما هذي، الدار تربح فـ 7 تقريبا (70%)»
   - FR: « Sur 10 matchs comme celui-ci, l'équipe à domicile en gagne environ 7 (70 %). »
   - EN: "In 10 matches like this, the home team wins about 7 (70%)."
2. **Always show the other side too.**
   - Darja: «يعني فـ 3 من 10 ما يربحش: تعادل ولا خسارة»
   - FR: « Donc 3 fois sur 10, il ne gagne pas : nul ou défaite. »
   - EN: "So 3 times in 10 it doesn't win: a draw or a loss."
3. **Never use certainty words.** Banned: مضمون، أكيد، 100%، "sûr", "garanti", "lock", "sure thing". Use تقريبا / environ / about.
4. **Call it an estimate, sealed before kick-off.**
   - Darja: «هذا تقدير، تختم قبل ما يبدا الماتش، ماشي وعد»
   - FR: « C'est une estimation, scellée avant le coup d'envoi, pas une promesse. »
   - EN: "This is an estimate, sealed before kick-off, not a promise."
5. **Show the track record with n next to any claim.**
   - Darja: «صبنا فـ 58 من كل 100 (على 1,240 ماتش)»
   - FR: « Juste 58 fois sur 100 (sur 1 240 matchs). »
   - EN: "Right 58 times in 100 (over 1,240 matches)."
6. **No "due", no streak hype.**
   - Darja: «خسر 5 مرات تابعين؟ هذا ما يعنيش بلي "جات نوبتو" يربح»
   - FR: « 5 défaites de suite ne veulent pas dire qu'une victoire est "due". »
   - EN: "Five losses in a row doesn't make a win 'due'."
7. **When an underdog wins, explain it as a normal event, not a model failure or a miracle.**
   - Darja: «كان عندو 2 من 10، و 2 من 10 تصرا»
   - FR: « Il avait 2 chances sur 10, et 2 sur 10, ça arrive. »
   - EN: "It had 2 chances in 10, and 2 in 10 happens."
8. **Market numbers are a yardstick, never an invitation.** Label them "market estimate", no odds format by default, no links, no "bet".
   - Darja: «تقدير السوق للمقارنة برك. هدف ماشي موقع رهان»
   - FR: « Estimation du marché, pour comparaison seulement. HADAF n'est pas un site de paris. »
   - EN: "Market estimate, for comparison only. HADAF is not a betting site."
9. **Report changes in points, not relative percent.**
   - Darja: «طلعت من 5 لـ 6 من 10» (not «زادت بـ 20%»)
   - FR: « Passé de 5 à 6 sur 10 » (pas « +20 % »)
   - EN: "Moved from 5 to 6 in 10" (not "20% more likely").
10. **No near-miss or loss-chasing language anywhere, including ads and games.** Banned: "so close!", "قريب بزاف!", "presque !", "win it back", "عوّضها". A rewarded video unlocks extra analysis ("شوف شبكة النتائج كاملة" / "Voir toute la grille des scores" / "See the full score grid"), never "the winner".

---

## Part G. Suggested skill for the agents (outline, not written into the repo)

Name: `hadaf-forecast-canon` (tier 1, loaded with `hadaf-model-lab` and `hadaf-design-mood`). Sections: (1) the constants audit list (1.15, −0.1, K=12, 1.35, last-12) with their experiment numbers; (2) metric policy (log loss to select, Brier to publish, RPS for papers, hit rate as non-inferiority only); (3) market policy (Shin/power de-vig, log pooling, honest "market wins" reporting); (4) the 10 copy rules; (5) the anti-exploitation list (near-miss, loss framing, due/streak, ad-unlocks-the-winner) proposed for `hadaf-core` Never-break; (6) the reading list with one-line principles. Load it whenever a task touches `lib/model.ts`, calibration, `/value`, or any probability on screen.

---

## Sources actually opened

Football models and markets
- https://ideas.repec.org/a/bla/stanee/v36y1982i3p109-118.html (Maher 1982)
- https://eprints.lancs.ac.uk/id/eprint/19492 (Dixon & Coles 1997)
- https://ftp.math.utah.edu/pub/tex/bib/idx/jrss-d-2000/52/3/381-393.html (Karlis & Ntzoufras 2003, bibliographic record only)
- https://ideas.repec.org/a/bpj/jqsprt/v8y2012i1n12.html (Constantinou & Fenton 2012, RPS)
- https://www.degruyterbrill.com/document/doi/10.1515/jqas-2012-0036/html (Constantinou & Fenton 2013, pi-ratings)
- https://mlanthology.org/mlj/2019/constantinou2019mlj-dolores (Dolores 2019)
- https://link.springer.com/article/10.1007/s10994-018-5747-8 (Berrar, Lopes & Dubitzky 2019, 2017 Soccer Prediction Challenge)
- https://arxiv.org/abs/1908.08980 (Wheatcroft 2019, against RPS)
- https://ideas.repec.org/a/eee/intfor/v26yi3p460-470.html (Hvattum & Arntzen 2010)
- https://en.wikipedia.org/wiki/World_Football_Elo_Ratings (Elo method)
- https://soccerdata.readthedocs.io/en/latest/datasources/ClubElo.html (ClubElo API)
- https://econpapers.repec.org/RePEc:taf:japsta:v:37:y:2010:i:2:p:253-264 (Baio & Blangiardo 2010)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC10075453/ (Mead, O'Hare & McMenemy 2023, xG)
- https://arxiv.org/pdf/2608.11505 (Pitcan 2026, structural model vs closing price)
- https://arxiv.org/pdf/2612.16804 (Tahir et al., form beyond Elo)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC8011816 (Wunderlich et al. 2021, home advantage without spectators)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC7739793 (Tilp & Thaller 2020)
- https://www.leeds.ac.uk/news/article/4894/how_empty_stadiums_affected_football_during_pandemic (McCarrick, Wolfson et al. 2021)
- https://himolde.brage.unit.no/himolde-xmlui/handle/11250/3055985 (ordinal vs nominal, draws, 2017)
- https://arxiv.org/pdf/2106.14345 (Foulley, score decompositions)
- https://arxiv.org/html/2312.13619v2 (Hamilton, Tawn & Firth, Bradley–Terry)
- https://pdf.arxiv.org/pdf/1710.02824 (Kaunitz, Zhong & Kreiner 2017)
- https://link.springer.com/article/10.1007/s10479-022-04722-3 (Annals of OR 2022 paper reporting Štrumbelj 2014 and Shin vs normalization; its own title/authors not shown on the copy read)
- https://cepr.org/voxeu/columns/forecasting-soccer-matches-betting-odds-tale-two-markets (Hegarty & Whelan)
- https://econpapers.repec.org/RePEc:bpj:jqsprt:v:16:y:2020:i:3:p:193-209:n:1 (Wheatcroft 2020, overreaction)
- https://arxiv.org/abs/1802.08848 (Egidi, Pauli & Torelli 2018)
- https://arxiv.org/abs/1806.01930 (Gilch & Müller 2018, Elo-based World Cup models)
- https://arxiv.org/pdf/2008.13005 (Inácio et al., crowd forecasting 2018 World Cup)
- https://pypi.org/project/penaltyblog/0.8.1 (open-source MIT library: Poisson/DC/Bayesian models, de-vig, Elo/Massey/Colley)

Forecasting craft and communication
- https://aiimpacts.org/evidence-on-good-forecasting-practices-from-the-good-judgment-project/ (GJP evidence)
- https://wikiwand.com/en/Superforecasting (Tetlock & Gardner 2015)
- https://en.wikipedia.org/wiki/The_Signal_and_the_Noise (Silver 2012)
- https://www.wikiwand.com/en/Thinking,_Fast_and_Slow (Kahneman 2011)
- https://www.econometricsociety.org/publications/econometrica/1979/03/01/prospect-theory-analysis-decision-under-risk (Tversky & Kahneman 1979)
- https://blogs.lse.ac.uk/usappblog/2022/01/23/book-review-noise-a-flaw-in-human-judgment-by-daniel-kahneman-olivier-sibony-and-cass-r-sunstein (Noise review)
- https://www.nature.com/articles/d41586-019-00898-0 (Art of Statistics review)
- https://www.lse.ac.uk/asset-library/events/20190327-learning-from-data.pdf (Spiegelhalter LSE talk 2019)
- https://www.stat.berkeley.edu/users/aldous/157/Papers/spiegelhalter_visualizing.pdf (Spiegelhalter, Pearson & Short 2011)
- https://plus.maths.org/issue50/risk (Spiegelhalter & Pearson, spinning risk)
- https://en.wikipedia.org/wiki/The_Wisdom_of_Crowds (Surowiecki 2004)
- https://pages.ucsd.edu/~scoulson/203/GG_How_1995.pdf (Gigerenzer & Hoffrage 1995)
- https://causeweb.org/cause/node/7144 (Gigerenzer & Hoffrage record)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC2775772 (Garcia-Retamero & Galesic 2009, icon arrays)
- https://en.wikipedia.org/wiki/Brier_score (Brier 1950, decomposition)
- https://library.virginia.edu/data/articles/a-brief-on-brier-scores (Brier skill score)
- https://ideas.repec.org/a/bla/jorssb/v69y2007i2p243-268.html (Gneiting, Balabdaoui & Raftery 2007)
- https://apps.dtic.mil/sti/html/tr/ADA459827/index.html (Gneiting & Raftery, proper scoring rules report)

Football analytics books
- https://www.penguin.co.uk/books/187604/the-numbers-game/9780241963630.html (Anderson & Sally)
- https://tuck.dartmouth.edu/news/articles/book-seeks-truth-behind-the-statistics-in-soccer
- https://www.sportskeeda.com/football/the-numbers-game-why-everything-you-know-about-soccer-is-wrong
- https://ima.org.uk/8996/8996/ (Soccermatics review)
- https://lifeclub.org/books/soccernomics-simon-kuper-and-stefan-szymanski-review-summary (Soccernomics summary, secondary)
- https://www.imf.org/external/pubs/ft/fandd/2014/03/pdf/szymanski.pdf (Szymanski 2014)
- https://www.ipgbook.com/football-hackers-products-9781788702058.php (Football Hackers publisher page)
- https://tiagotvv.github.io/dataset-literario/2020/01/15/Football-Hackers-The-Science-and-Art-of-a-Data-Revolution.html (review)

Psychology
- https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737 (Clark et al. 2009, near-misses)
- https://econometricsociety.org/publications/econometrica/2018/11/01/surprised-hot-hand-fallacy-truth-law-small-numbers (Miller & Sanjurjo 2018)
- https://chance.amstat.org/?p=15364 (gambler's fallacy, Tversky & Kahneman 1971)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3502081/ (Khazaal et al. 2012, expertise and betting)
- https://www.psychologicalscience.org/journals/psychological-science/0956797610396223/ (Massey, Simmons & Armor 2011)
- https://www.psychologicalscience.org/news/were-only-human/irrational-optimism-on-any-given-sunday.html
- https://harvardsportsanalysis.org/2015/08/team-form-recency-bias-and-regression-to-the-mean/

Could not open: clubelo.com/System (robots unreachable), econbiz record for Štrumbelj 2014 (bot block), Springer review s11301-021-00254-5 (client error). Many fetches came from stored copies of the pages.
