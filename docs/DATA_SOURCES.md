# HADAF data sources

Checked on 2026-11-27 (sections 1–3) and 2026-12-09 (section 4). Every fetch runs inside Postgres (pg_net + pg_cron). Each source has its own jobs table, so one parser never takes another source's responses.

## 1. ESPN site API (main source), sql/001, 004, 006
- URL: `https://site.api.espn.com/apis/site/v2/sports/{sport}/{league}/scoreboard?dates=YYYYMMDD`
- Coverage: soccer (`soccer/all`), NBA, WNBA, NCAA, G League, NBL, NHL, PWHL, NFL, college football, MLB, NCAA women's volleyball, about 10 rugby competitions, rugby league and AFL. Live scores, clocks, team logos and team records.
- Limits: none published. No key needed.
- Terms: **unofficial and undocumented.** It is ESPN's internal API, which can change or block us at any time without notice. ESPN data and logos belong to ESPN and the leagues. Do not resell the raw data. Keep the request rate low.
- Gaps: EuroLeague, EuroCup, ACB, Turkish BSL, Arab basketball leagues, handball, volleyball outside US college, and many small soccer leagues.
- eid: about 9 digits, starting with 4 or 6.

## 2. TheSportsDB (second source), sql/011_more_sources.sql
- URL: `https://www.thesportsdb.com/api/v1/json/{key}/eventsday.php?d=YYYY-MM-DD&s={Sport}`
- Sports in `tsdb_sports`: Basketball, Soccer, Handball, Volleyball, Ice_Hockey, Rugby, American_Football, Baseball.
- The free key is `123`. We checked the free tier against the docs and a live call:
  - Rate limit: 30 requests/min. Going over returns HTTP 429, and requests work again after about a minute. Our job sends 8 sports × 2 days = 16 requests every 15 minutes.
  - **eventsday returns only 3 events per call on the free key** (premium returns 1500). The live call for Basketball on 2026-11-27 returned exactly 3 events, all from the FIBA World Cup qualifiers. On the free key this source is a sample, not real coverage.
  - **Livescores are premium only** (v2 endpoints). Free data can show scores late.
- To get real coverage, buy a premium key (Patreon supporter, a few USD a month) and run `update tsdb_conf set api_key='...'`. You don't need to change any code.
- Terms: community-built, crowd-sourced data, so names, times and statuses can be wrong or late. Badges are user-uploaded artwork. Credit TheSportsDB on the site ("Data: TheSportsDB.com"). Read their Terms of Use before any commercial use.
- Mapping: eid = `'9' || lpad(idEvent, 9, '0')`. That is 10 or more digits starting with 9, so it can never collide with ESPN ids. Other fields: slug `ts-{idLeague}`, league_id `ts{idLeague}`, home_id/away_id `ts{idTeam}`. The kickoff time comes from strTimestamp (UTC), or else from dateEvent + strTime.
- Duplicate check: an event is skipped when an ESPN row exists with the same sport, a kickoff within ±3 h, and matching home and away names. Names are compared after `hadaf_norm()`, which lowercases, removes accents, drops filler words (FC, BC, Basketball...) and drops symbols. Two names match when they are equal or one contains the other. A swapped home/away pair also counts.

## 3. Other free sources we evaluated
| Source | Key? | Notes |
|---|---|---|
| openfootball (`raw.githubusercontent.com/openfootball/football.json/master/2025-26/en.1.json`) | No | Public domain (CC0). Season fixture files for the big European leagues, with fields round/date/time/team1/team2/score (ft/ht). The score format is not the same in every file. Updated by hand, not live, so it fits only fixtures and archive data. Fetching it once a day would be enough. |
| football-data.org | **Free key (sign-up)** | Free tier: about 12 soccer competitions, 10 requests/min, delayed scores. Good for top-league standings. |
| API-Football (api-sports.io) | Free key | 100 requests/day on free, and the free tier only covers some seasons. Same company also runs API-Basketball, API-Handball and API-Volleyball, with the same free limits. |
| Sofascore / FlashScore | — | Unofficial private APIs, against their terms, and they block bots. **Do not use.** |

## Recommended next steps
1. Buy the TheSportsDB premium key. It is the cheapest way to get handball, volleyball and European/Arab basketball, and it unlocks livescores.
2. Add football-data.org with a free key for standings and as a second check on top soccer leagues.
3. Use openfootball once a day for fixtures and historical results, which can serve as AI training data.
4. Add a "source" column later if the UI should show per-source credits. For now, TheSportsDB rows can be told apart because their slug starts with `ts-`.

## 4. Training, benchmark and design sources (checked 2026-12-09)
None of these is fetched by the site at request time. They are for offline training (GitHub Actions), benchmarks on `/ai`, or design patterns.

| Source | What it is | Licence (as checked) | Use in HADAF | Open points |
|---|---|---|---|---|
| **schochastics/football-data** (github.com/schochastics/football-data) | 1,237,935 results, 207 top-tier leagues + 20 international tournaments, 1888 to end of 2023, parquet (`data/results`), plus goal-time, formations and cards folders | README: "made available under the Open Data Commons Attribution License" (ODC-BY 1.0). No separate LICENSE file. | Elo / strength priors per league in `train.yml` (V6 §4.2). Credit "football-data by schochastics (ODC-BY)" on `/data` and `/ai`. The author asks users to drop a line or open an issue (a request, not a term). | Read the ODC-BY 1.0 text before shipping priors; ends in 2023, so recent seasons come from our own sealed record and openfootball. |
| **TipsAudit predictions** (huggingface.co/datasets/tipsaudit/football-predictions-closing-odds-margins) | 7,390 pre-kick-off soccer 1X2 predictions (export of 2026-10-27, kick-offs from June 2026), 32 columns: fair probabilities, Pinnacle open/close prices, market margins, result, `record_hash` | **CC BY 4.0** (Hub card metadata and the maintainer's forum post) | Three-way benchmark on `/ai` (V6 §4.6): HADAF AI vs TipsAudit vs HADAF crowd on the same matches, n and Brier. Credit "TipsAudit (CC BY 4.0)". | The file has bookmaker names (`best_soft_book_*`) and odds: **never show bookmaker names, prices as offers, or links** (Law 18-05). Use only probabilities and results. |
| **StatsBomb (Hudl) open data** (github.com/statsbomb/open-data, now hudl/open-data) | JSON events, lineups and 360 data for selected competitions | README "Terms & Conditions": when publishing research, analysis or insights based on it, state StatsBomb as the source and use their logo (Media Pack). Full terms are in `LICENSE.pdf`, **not read yet**. | Offline xG coefficients only (a few numbers in `lib/xg.json`, no data copied), if the terms allow it. | **FORBID** (read 2026-12-16: `LICENSE.pdf` §1.2.2 bans commercial exploitation of the data or any analysis derived from it). Commercial-safe xG set: Dynasty Scouting League 2024 (Apache 2.0). Details: `docs/research/2026-12-16-open-data.md`. |
| **Tremor / Tremor Blocks** (tremor.so) | React dashboard components and blocks | Licence **not verified** this session (earlier docs say MIT/Apache). | Patterns only: we copy the idea into our own CSS/SVG, never their code or Recharts (JS budget). | Check the LICENSE in the official repo before copying any code verbatim. |

Rule (from `hadaf-data-sources`): a source goes live only after its licence is read in full and recorded here, with the credit line shown where the data is used.

## 5. Daily harvest (2026-12-09, `harvest.yml` → GitHub Release `data-YYYY-MM`)
| Source | Licence | Commercial | Notes |
|---|---|---|---|
| openfootball football.json / worldcup.json | Public domain | yes | fixtures and results |
| Cricsheet all_json | ODC-BY (re-check wording on cricsheet.org) | yes, with attribution | ball-by-ball |
| Retrosheet game logs (last season) | Retrosheet notice | yes, with the notice (on /credits) | MLB games |
| Lahman / Chadwick baseballdatabank | CC BY-SA 3.0 | yes, share-alike for derived DBs | seasons since 1871 |
| nflverse | per dataset (FTN participation CC BY-SA 4.0) | check before adding | not harvested yet |
| **Excluded**: Jeff Sackmann tennis | CC BY-NC-SA 4.0 | **no** | non-commercial only |

## Licence review 2026-12-16 (V12, full evidence in `docs/research/2026-12-16-open-data.md`)
| Source | Verdict | Note |
|---|---|---|
| ESPN public JSON | **DISPLAY-ONLY** | Disney terms: personal, non-commercial use; no automated copying into a database, no AI training. Live display at a low rate; never republish ESPN-derived rows to Hugging Face/GitHub; plan a fallback. ESPN has **no Algerian Ligue 1** (`soccer/alg.1` → 404). |
| TheSportsDB free key `123` | **OWNER DECISION** | Terms updated 14/12/2026: the free key is for developing and testing; commercial use needs a paid plan ($9/month). No new uses until the owner decides. |
| Wikidata | **ALLOW** (CC0) | Arabic/French/English names, birth date, position, nationality, Commons image ids (each image keeps its own licence). |
| Reep register v0 | **ALLOW** (CC0) | 22,581 ESPN ↔ Wikidata player ids; frozen June 2026, use as seed. **In use since 2026-12-23** (`players.yml` → `players_wd`, sql/063). |
| Wikimedia Commons player photos | **ALLOW-WITH-CREDIT, per file** | Only `LicenseShortName` CC0 / Public domain / CC BY / CC BY-SA and an empty `Restrictions` field (personality rights, trademark → excluded); author + licence + link under every line-up; thumbnails hotlinked from upload.wikimedia.org, nothing stored. |
| martj42 international results | **ALLOW** (CC0) | 47,914 national-team matches with named scorers. |
| openfootball | **ALLOW** (CC0) | Algerian Ligue 1 results 2023-25 (no scorers). |
| Fjelstul World Cup database | **ALLOW-WITH-CREDIT** (CC BY-SA 4.0) | share-alike on derived datasets. |
| OpenLigaDB | **ALLOW-WITH-CREDIT** (ODbL) | |
| football-data.org free tier | **ALLOW-WITH-CREDIT** | fixtures/results/tables, no players, 10 req/min. |
| Dynasty Scouting League 2024 | **ALLOW** (Apache 2.0) | small African event set for xG training. |
| Impect open data | **FORBID** | non-commercial. |
| Transfermarkt (and CC0-labelled dumps of it), FBref/Sports Reference, Understat, European Soccer Database, API-Football free | **FORBID** | terms ban scraping/commercial use or the licence is not theirs to give. |
| ClubElo API | **BLOCKED** | now needs a login; no licence page found. |
