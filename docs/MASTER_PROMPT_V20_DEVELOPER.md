# HADAF V20: what the developer wants to do next, in order

Written 2026-12-23 (morning, Algiers) after the owner asked: *"Do me a big prompt: what do you want to do more?"*
This is the developer's own ordered queue for the next 30 days, written after one long night of work (PRs #209 → #220). **It does not add a new direction.** It puts the open items of V15 (the only queue), V19 (self-improvement, faces) and V18 (the 100-idea menu) in one order, with a number and a gate for each. Where they disagree, V15 P0 wins, then this file.

---

## 0. Where we really are (23/12, numbers read tonight)

| Thing | State |
|---|---|
| Site health | main green; cron guard live (`sql/062`): 35 jobs, 1 failed run (deadlock, hadaf-learn) and 4 runs > 5 s (hadaf-fill-records) in 24 h |
| Database | 186 MB of 500 MB; **83 MB of it is cron run history** (idea 032) |
| Players | `players_wd` live: 22,896 players, 12,043 with an Arabic name, 10,386 with a free Commons photo, credited; faces live on line-ups |
| Model | published numbers already market-led where a price exists; the market is still better than our own model; **pi-ratings ensemble beat the current soccer model on 1,662 OOS matches (−0.0054 Brier)** |
| Waiting for the owner | `sql/064` (pooled market decision) and `sql/065` (pi shadow): Supabase asks a confirmation question in the Claude app; it timed out unanswered once |
| Audience | counting started 22/12; too few days to read weekly players |
| Process | **two Claude sessions worked in parallel tonight** (#210/#212/#214 vs #209/#211/#215–#220): one plan number collided (V18), two merge conflicts. Needs a rule (section 6) |

---

## 1. This week: finish, don't start (V15 P0)

1. **Apply `sql/064` + `sql/065`** (owner taps "allow" on Supabase's question). Then prove: `select * from model_arena` shows nfl / college-football active; `pi_state.last_kickoff` reaches today within 40 minutes; first `shadow_preds` rows before the next soccer kick-offs. Number: shadow rows per day ≈ soccer matches sealed per day.
2. **Cron diet (idea 032)**, needs the owner's explicit yes because it deletes log rows: keep 7 days of `cron.job_run_details`, batched delete by `runid`, daily job. Number: run history 83 MB → < 15 MB; database 186 MB → ~110 MB after vacuum reuse.
3. **Re-time the two noisy jobs** (`sql/066`): move `hadaf-learn` off minute :00 (the 20:00 deadlock happened when ~10 jobs start together); check `hadaf_fill_records()` with `explain analyze` and add the missing index or slow it to every 20 min. Number: failed + slow runs per day → 0 (V15 §3).
4. **Clean the PR list (V15 P0-3)**: close #154 (superseded by sql/058) and #159 (hand-off docs, stale) with a one-line comment each; test the dependabot PRs (#2, #4, #5, #190) in one branch, merge the green ones, close the rest with the failing check named. Number: open PRs → only ones that need the owner.
5. **Nightly analyst fallback (V15 P0-4)**: when GitHub Models fails, write the "Anomalies / Tonight's pick" section from the same numbers with a template. Number: analysis section present 7 nights of 7.

## 2. The model: one experiment per night, in shadow first (V19 Loop A)

Order chosen by expected gain × data we already have. Every line is a walk-forward run on our own sealed data; nothing is published until the gate in the nightly report says PASS (≥ 500 new matches, Brier lower by ≥ 0.003).

| # | Experiment | Why it can work | First check |
|---|---|---|---|
| M1 | **pi ensemble gate** (live since sql/065) | already +0.0054 Brier offline | report table "Shadow models" |
| M2 | **One soccer sealer**: today soccer is sealed by two paths (`v2-learning.1` from sql/003 and `v3` from sql/034). Merge into one registry (`model_version` = list of steps), so every improvement reaches every match | today a gain in one path misses half the matches | count of matches per path per day |
| M3 | **Draw model**: Dixon-Coles low-score correction or a league-tier draw rate (V15 P2-10) | the 3-way link fitted tonight put almost all draw signal in one constant | Brier on draws only |
| M4 | **Cups and low tiers** get their own home advantage and are shrunk toward 1/3 when the rating gap is small (V15 P1-8 "uncertain league") | Coupe de France 34 %, England L1 40 % last week | Brier for those leagues |
| M5 | **Hockey Elo shadow** | 0.4615 → 0.4518 on 308 no-market matches | wait for ≥ 500 |
| M6 | **Basketball margin ratings** (point-difference Elo or Massey with home court) | basketball raw model is far behind the market (0.39 vs 0.32) | Brier on no-market games |
| M7 | **Time decay** in ratings (recent matches weigh more) | standard in the literature (Dixon-Coles ξ) | log-loss |
| M8 | **Reliability per band** published on `/ai` (when we say 70 %, how often it happens) — not a model change, a trust feature | Gneiting & Raftery: honest probabilities are the product | reliability chart drawn from sealed data |

Rules that never move: seal before kick-off; no edit after; the market is shown as better whenever it is; every experiment lands in `docs/EXPERIMENTS.md`, wins and losses.

## 3. A professional site: show the method, not just the picks

1. **`/ai/model` (model card)** in Arabic, French, English: what the model is (ratings + calibration + market when a price exists), which version sealed each match, the data sources with licences, the last 30 days by league with n, what we don't know. Number: time on `/ai`, citations.
2. **Changelog of model versions** generated from `docs/EXPERIMENTS.md`: date, what changed, the proof, the gate. Nobody in Arabic sports media shows this.
3. **RPS next to Brier** (the football papers' metric) in the report and on `/ai`.
4. **Reproducible scores**: a small notebook on the Hugging Face dataset that recomputes our Brier from the open CSV. Anyone can check us.
5. **Methodology page in Darja/Arabic**, short, with natural frequencies ("about 7 in 10") instead of decimals (hadaf-forecast-canon).

## 4. Players and teams: the knowledge layer (V19 §2 next steps)

1. **Player sheet** (tap a face): Arabic name, position, nationality, age, photo credit; from Wikidata only.
2. **Arabic names in goals, cards and the live rail** (same `players_wd`, athlete id is in ESPN key events).
3. **Arabic team and league names** (idea 021, Wikidata CC0), so an Algerian fan reads his league in Arabic.
4. **DOB tier** for ESPN players not in Reep, with a review list (nothing guessed silently).
5. **Algerian national team page**: squad in Arabic, faces where free, all-time scorers from martj42 (CC0).
6. **Give back**: verified ESPN ids added to Wikidata P3681 from the owner's own account (growth + reputation).

## 5. Fans: one loop that works before more features (V15 P1, V18 A–C)

1. Read the funnel every night; touch only the weakest step (visit → first pick → share → friend picks).
2. **"Know the face"** (idea 033): a 10-second daily quiz from free photos of tomorrow's players.
3. **Uncertain-league label** (V15 P1-8) so a miss in a cup is not shown as a "clear pick".
4. **TikTok live kit** (V14-7) when the share loop shows numbers.
5. Kill rule: 0 use for 30 days after counting → hide or slow it.

## 6. How the developer works (new rules learned tonight)

1. **One session at a time per item.** Before starting, read open PRs and the last 3 lines of `docs/AUTOPILOT_LOG.md`; if another session's branch touches the same files, pick another item. Write the plan number only after `ls docs/MASTER_PROMPT_V*`.
2. **Live schema before SQL**: check the live database right before writing or applying any `sql/NNN` (lesson of 23/12: 060 over 061, 062 already applied).
3. **Supabase asks the owner in the app**: when an apply is needed, tell the owner first so he is ready to tap "allow"; never retry in the same turn after a timeout.
4. **Every PR names its number and the value before**; every model PR carries its walk-forward table.
5. **Darja to the owner, one step per message, one link.**

## 7. What the developer will not do

- No betting links, stakes or odds as advice (Law 18-05). Odds stay a yardstick.
- No paid service, API, font or library without the owner's yes.
- No claim that we beat the market until the public record shows it.
- No deletion of data (even logs) without the owner's yes.
- No player photo outside free Commons files with no restriction, always credited; no AI faces of real people.
- No new plan file after this one until V15 §3 is done; new ideas go to `docs/ideas/`.

## 8. Owner steps, in order (at most one per day)

1. Tap **allow** on Supabase's question when the developer applies `sql/064` and `sql/065`.
2. Say **yes or no** to idea 032 (delete cron run history older than 7 days).
3. Open one big match's line-up tab on the phone and send a screenshot (faces check).
4. Later: share one score card in a WhatsApp group (the share loop needs a first real share).

## 9. Done when (30 days)
- 0 failed and 0 slow cron runs for 14 days; database < 150 MB.
- At least one shadow model promoted through the gate, or a written reason why none won.
- `/ai/model` live in three languages with the reliability chart.
- Arabic names in goals and on team pages; player sheet live.
- Weekly players up two weeks in a row.
