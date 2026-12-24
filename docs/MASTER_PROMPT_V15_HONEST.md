# HADAF V15: Honest repair. Fix the base, prove one loop, then grow

Written 2026-12-22 (evening) after the owner asked: *"What do we honestly need to improve and fix? Do a big detailed prompt."*
Every number below comes from read-only queries on the live Supabase project and its edge logs at 19:00 UTC that day. This file now comes **before** every other plan (V6 to V14). V14 §3 items that are still open continue, but inside the order below.

---

## 0. The honest truth

| What | Number (22/12/2026) | What it means |
|---|---|---|
| Real human visitors, last 24 h | **about 6** (5 Algerian networks + 1 Poland), seen in Supabase edge logs | The site has almost no audience. Everything else is secondary. |
| People on the site "right now" (last 30 min) | **1** (an Algerian mobile network, probably the owner) | |
| Link-preview fetches by Meta (WhatsApp/Facebook) | **13 different servers in 24 h** | Someone *is* sharing links. Until tonight, the preview was the generic site image. |
| Fan picks with an account, ever / last 7 days | **27 / 0**; last one on 11/12 | Accounts are not the way in. The no-sign-up duel (V14-1) is the way. |
| Groups | **0** | Friends rooms (V14-6) have no users to fill them yet. |
| Visitor counter (`daily_counts`) | **live since 22/12 17:51 UTC** (corrected 23/12) | First numbers are only starting to come in. |
| `hadaf_trust` cache | **live since 22/12 17:51 UTC** (corrected 23/12) | Refreshed every 3 h by pg_cron instead of computed on every visit. |
| AI, last 7 days | 2,104 sealed, 1,912 settled, **64.0 % right** | The machine works and is honest. |
| AI vs bookmakers (732 matches, report of 21/12) | AI Brier **0.4565** vs market **0.4480** | The market is still better. Saying "our AI is better" would be false. |
| Worst leagues, 7 days | Coupe de France 34 %, England L1 40 %, NHL 45 % (Brier 0.52–0.67) | Cups and low tiers drag the record down and are shown with the same confidence as the Premier League. |
| Nightly AI analyst (GitHub Models) | **failed / rate-limited** on 21/12 | The report has numbers, but no written analysis. |
| pg_cron jobs | **35** | Too many background jobs for a free database. One of them choking caused the 20/12 outage. |
| Database size | 186 MB of 500 MB free | OK for now. Watch it. |
| Open PRs | 6, mostly stale (dependabot from November, #154 superseded by sql/058, #159 hand-off docs) | Noise that hides what really needs the owner. |
| Plans in `docs/` | **V6, V7, V8, V10, V11, V12, V13, V14** | Too many plans. Each night picks from a different list. Nothing is finished end to end. |

### Diagnosis in one paragraph
HADAF has a strong engine (sealing, open data, 64 % on 1,900 matches a week, 248 tests) and almost no people. The last three nights built the right loop (pick in 1 tap → come back tomorrow → share the result), but **measuring only started on 22/12**, and **it is not seen** because nobody arrives. The base is fragile too: one outage in December, a 1.5 s function on every visit and 35 cron jobs on a free plan. So the honest priority is: **(1) make the base safe and measured, (2) make the share loop carry the brand by itself, (3) only then add features or money.**

---

## 1. Rules of V15 (on top of `hadaf-core` and V14 §1)

1. **One plan.** This file is the queue. Older plans are references, not queues. Do not start an item from V12/V13 unless it appears below.
2. **No new feature while P0 is open.** P0 = things that can take the site down or leave us blind.
3. **Every PR names its number** (metric) and the value before. If the number cannot be read yet, the PR says so.
4. **Kill what nobody uses.** If a page or job has 0 use for 30 days after the counter is live, hide it or slow it down. Fewer moving parts = fewer outages on the free plan.
5. **Honesty stays.** Show where the market is better. Show weak leagues with lower confidence instead of hiding them.
6. **The owner does at most one thing per day**, in Darja, with one exact link.

---

## 2. Work order

### P0: safe and measured (this week)
1. ✅ **`sql/057`, `sql/059`, `sql/061` are live** (the owner ran them in the SQL Editor on 2026-12-22 at 17:51 UTC; `061` replaces `060`, never run `060` after it). The table in §0 was wrong on this point: it repeated an older check. Number to watch now: the "Funnel" section of the nightly report.
2. 🟡 **Health guard for cron jobs** (idea 025): *built 23/12 (`sql/062` `hadaf_cron_health` + `hadaf_cron_size`, service role only; "Background jobs" section in the nightly report). First reading, 24 h to 23/12 03:00 UTC: 35 jobs, 7,398 runs, **1 failed** (hadaf-learn, deadlock at 20:00 UTC), **4 slower than 5 s** (hadaf-fill-records, up to 12 s); run history 83 MB of a 186 MB database → idea 032. Re-time written 24/12 (`sql/066`): both deadlocks (22/12 20:00, 23/12 20:30 UTC) fell on minutes 00/30 when hadaf-learn (*/10) and hadaf-form (*/30) both rewrite `matches` → learn moves to 9,19,…,59 and form to 5,35; hadaf-fill-records was slow because `hadaf_team_record` filters by team name with no index on the name (26 ms and ~1,800 buffers a call, up to 800 calls) → two partial indexes; local proof 257 → 7 ms for 200 calls, same answers. Still to do: apply 066 after merge, then 24 h of 0 failed / 0 slow.* one read-only query of `cron.job_run_details` in the nightly report: jobs that failed or took more than 5 s in 24 h. Slow the noisy ones (sql file, schedule kept in comments for rollback). Number: failed or slow job runs per day → 0.
3. ✅ **Clean the PR list** (*done 24/12: the 4 dependabot PRs folded into one tested PR, #154 and #159 closed with a comment; dependabot now groups actions too*): close #154 (superseded by sql/058) with a comment; group the dependabot PRs into one tested PR or close the ones that break the build. Number: open PRs that need the owner → only the ones listed in the report.
4. 🟡 **Fix the nightly analyst**: *built 23/12: GitHub Models answered HTTP 200 with no usable answer on 7 nights of 7 (17→23/12); now 2 tries (gpt-4o-mini, then gpt-4.1-mini after 60 s), the log prints the reply's shape (error code / finish_reason, never content), and `analyst_template` writes Anomalies + Tonight's pick from the same numbers. Done when 7 reports in a row carry the section.* when GitHub Models fails, retry once later and fall back to a template written from the same numbers (no LLM). Number: report with an analysis section on 7 nights out of 7.

### P1: the share loop carries the brand (next 2 weeks)
5. ✅ **WhatsApp link preview = the score card** (idea 030, shipped with this file): `hadafbro.pages.dev/c?...` → og:image `/api/card/me`. Number: `visit_ref_duel / duel_share`.
6. **Challenge link** (idea 029): a friend opens the sender's 3–5 matches and answers them before seeing the sender's picks. Number: picks per challenge visit vs picks per normal visit.
7. **First screen = first pick** (idea 028): at 390 px, the "who wins?" box is visible without scrolling, on the biggest match of the day. Number: `duel_player / visit`.
8. **Honest confidence by league**: on cards from leagues with Brier > 0.55 over 90 days (cups, low tiers), show "uncertain league" and no "clear pick" badge. Number: complaints and misses shown as "clear" go down; the hit rate of "clear picks" goes up.

### P2: the model (one walk-forward experiment per night, shadow first)
9. **Market blend** (V14-10): blend the de-vigged market with our probabilities, weight chosen walk-forward, promoted only if Brier beats the market on ≥ 500 out-of-sample matches. Until then `/ai` says "the market is still better".
10. **Cup and low-tier handling**: separate home advantage and draw rate for cups and lower leagues; same walk-forward gate.

### P3: growth that costs nothing
11. **TikTok live kit** (V14-7) once P1 is done: the owner's lives are the only audience we can reach for free tomorrow.
12. **Arabic team and league names** (V14-8, Wikidata CC0): the Algerian fan should read his own league in Arabic.
13. **Embed for Algerian sports pages** (V14-9 A) with a backlink.

### P4: money (only at the V14 thresholds: 300 then 1,000 weekly players)
Nothing before the counter shows those numbers.

### Stop or slow down
- New premium UI items (V13) and new SEO page types: paused until weekly players > 100.
- Background jobs for leagues nobody opens: review after 30 days of counts.

---

## 3. Definition of done for V15
- Report shows visits, day-2 return and weekly players every night, from live counts.
- 0 outages in 14 days; no cron job slower than 5 s.
- Every share from the duel shows the card in WhatsApp.
- One number goes up for two weeks in a row: **weekly players**.
