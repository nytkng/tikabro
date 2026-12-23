# HADAF vs the top prediction sites, and the Arabic search gap (2026-12-23)

Owner's ask: compare HADAF with the 5 best prediction sites, find how to reach the number one spot for free, and rank in search. Read with `docs/MASTER_PROMPT_V18_WORLD.md` §2–3 (rivals and search diagnosis written the same day); this file adds the Arabic search results and Opta, and lists only **new** moves.

## 1. Who is "top 5" (sources read today)

| Site | What it is known for | Published accuracy? | Our edge |
|---|---|---|---|
| Tips.gg | #1 in 11v11's 2026 ranking: tipster ratings on a rolling 30 days, premium value bets | tipster stats, not an audited model record | no betting; full sealed history |
| Forebet | 700–800+ leagues, free mathematical picks since 2009 | "method not published", no audited accuracy | open method, sealed hash, open CSV |
| Oddspedia | free picks + odds comparison | "no independent ROI audit" | not a bookmaker funnel (Law 18-05) |
| PredictZ / WinDrawWin | free picks, correct scores, "small/medium/large" wager tags | "thin" disclosure, mixed Trustpilot | honest probabilities, misses shown |
| Opta / The Analyst ("supercomputer") | season simulations: chance of finishing 1st, top 4, relegation, from market odds + power rankings, simulated "thousands of times"; quoted by SI.com and many outlets | no track record on the page | **we don't have this yet** (move 1) |

Ranking articles disagree (globalgameguide lists Forebet, BetMines, PredictZ, Sports Mole, Football Whispers…; its accuracy numbers are a "personal estimate", "not independently audited"). Nobody publishes a verifiable record. That is still our one big claim.

## 2. Arabic search, the open door

Query `توقعات مباريات اليوم` (US search index, 23/12): results are AiScore's Arabic page, FootyStats' Arabic page, app-store listings and Arabic news schedules. AiScore's page: English team names inside Arabic text, a missing space in the heading ("مباراةتنبؤاليوم"), "No data" for today, canonical pointing to the English page, no accuracy, no method. **No Arabic-first, proof-based prediction site appears.** HADAF can own this niche before it owns any English query.

Done with this file (PR): the Arabic index title now matches the query people type («توقعات مباريات اليوم بالذكاء الاصطناعي، مختومة قبل البداية»), and every past day on the index shows its own scorecard («الـ AI صاب X من Y توقع مختوم») with ✓/✗ on each sealed match: fresh content of our own every day, the thing template sites cannot copy.

## 3. New moves to reach number one (free, provable, legal)

1. **"حاسوب هدف" season simulator** (the Opta move, in Arabic first): 10,000 simulations of the rest of each big league from our sealed probabilities → chance of title, top 4, relegation; a weekly shareable card; pages «من يفوز بالدوري الإنجليزي؟». Blocker found today: we only hold fixtures 30 h ahead and openfootball's 2026-27 files stop at 20/09 (CC0 but stale). Data path to check: football-data.org free tier (fixtures for 12 competitions, credit required, key = owner step) or the league schedule shown at display time. Number: search clicks on «من يفوز» queries, card shares.
2. **Arabic-first daily hub** (done, above) → next: a per-league Arabic hub «توقعات الدوري الجزائري / الإنجليزي اليوم» with the league's own scorecard.
3. **Verified-record badge everyone can embed**: «سجل هدف: صاب X من Y، مختوم» as a small image with a link back; Arabic sports blogs and Telegram channels get a free widget, we get links (the only free way to earn authority on a workers.dev address).
4. **Monthly public report in Arabic** («تقرير هدف لشهر ديسمبر»): accuracy by league, where the market beat us, biggest misses. Journalists quote numbers that are checkable; it is how Opta gets cited.
5. **Answer pages for real questions**, not templates: «هل الذكاء الاصطناعي يقدر يتوقع نتائج الكورة؟», «شنو معنى 60٪؟» with our own record as the example. FAQ structured data.
6. **Arabic team names** (idea 021) so Arabic queries with team names in Arabic land on us («توقع مباراة الأهلي والزمالك»).
7. **Domain** (owner decision, ~$10/year): the biggest single search handicap we cannot remove for free is the workers.dev address.

What we will not copy: wager-size tags, "sure tips", odds comparison or bookmaker links, paywalled picks.

## Sources
- [11v11: Best Football Prediction Websites in 2026](https://www.11v11.com/best-football-prediction-websites-in-2026/)
- [Global Game Guide: best football prediction websites & apps 2026](https://www.globalgameguide.com/article/best-football-prediction-websites-apps-2026)
- [The Analyst: Opta football predictions](https://theanalyst.com/articles/opta-football-predictions)
- [AiScore Arabic predictions page](https://www.aiscore.com/aa/prediction)
- [SI.com: Supercomputer predicts Champions League winner](https://www.si.com/soccer/supercomputer-predicts-2026-27-champions-league-winner-ahead-league-phase) (example of media citing Opta)
- openfootball football.json 2026-27 files (public domain), checked from GitHub raw on 23/12
