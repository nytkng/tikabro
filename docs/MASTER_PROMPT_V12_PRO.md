# HADAF V12: master prompt for the "professional" release (interface, dashboards, players, data, knowledge)

> Owner brief (2026-12-16, his words, condensed): *I want the style of the interface, the dashboard and the user experience. Look at other sites, open-source prediction projects, to be inspired and more professional. I think we are among the best already, but the interface is still missing a lot. Do a backup, recheck everything missing, tell me. Put football players' names in the analytics, add new things. Expand the database at zero cost from open sources. People who want to know who will win could watch a video ad first, but do it professionally. Read the books about predicting matches and about people and the philosophy behind it, and create agents and skills that learn from them.*
>
> Read with: `hadaf-core` (always), `hadaf-design-mood`, `hadaf-premium-ui`, `hadaf-ux-benchmark` (new), `hadaf-forecast-canon` (new), `hadaf-lineups`, `hadaf-data-sources`, `hadaf-model-lab`, `hadaf-money`, `hadaf-security`, `hadaf-ship`.
> Evidence behind every line here (all read on 2026-12-16, sources listed inside each file):
> - `docs/research/2026-12-16-ui-audit.md`: 14 live pages audited, the 25 biggest gaps.
> - `docs/research/2026-12-16-ui-benchmark.md`: about 30 pages of FotMob, SofaScore, Opta Analyst, ClubElo, The Open Model, Metaculus, GJ Open and open-source dashboards. Patterns only, nothing copied.
> - `docs/research/2026-12-16-open-data.md`: the licence check for players and line-ups (what is allowed, what is not).
> - `docs/research/2026-12-16-forecast-canon.md`: 33 models, books and psychology studies, distilled in our own words, 15 ranked experiments and 10 copy rules.

---

## 0. What he asked vs what we build

| He said | What it really means | What we build (free, honest, legal) |
|---|---|---|
| "The interface is still missing a lot" | It must feel like FotMob or SofaScore *and* keep our proof. | Phases 1–3: trust fixes, a real app shell (bottom tabs, search, loading states), a match page in the FotMob class, and a home grouped by league. |
| "Dashboard" | One place that answers "how good is the AI, and how good am I?" | Phase 5: a fan-first `/ai` (fractions, a baseline, a calibration chart) and a personal `/me` dashboard. |
| "Football players' names in the analytics" | Line-ups, scorers, key absences, player pages, in Arabic too. | Phase 4: a player layer (ESPN ids ↔ Wikidata QIDs, Arabic names from CC0 labels), a pitch with names, `/player/…` pages. |
| "Expand the database at zero cost" | More history and more entities, without breaking a licence or the 500 MB free DB. | §6 data plan: only ALLOW sources; history goes to Hugging Face; ESPN only for live display. |
| "Watch a video ad before seeing who wins" | Earn money from free users. | §7: a rewarded ad **unlocks extra depth** (full score grid, player duels, the AI's reasoning), **never the winner**. The sealed pick stays free forever (`hadaf-core`, `lib/plans.ts` ALWAYS_FREE). |
| "Read the books, create agents and skills that learn" | The builders must think like forecasters and designers. | §8: skills `hadaf-forecast-canon` and `hadaf-ux-benchmark`, and agents `hadaf-forecaster`, `hadaf-ux-critic`, `hadaf-data-scout` in `.claude/agents/`. |
| "Do a backup" | Nothing may be lost while we rebuild. | Done on 2026-12-16: code branch `backup/code-2026-12-16`, the permanent archive re-run (27 Nov → 14 Dec) after the new HF_TOKEN, and a new `backup.yml` that saves every table privately each week (§9). |

## 1. Rules for every V12 PR (non-negotiable)

1. **One number per match.** After the seal, every % on the page (verdict, why card, meta description, markets, share card) comes from the sealed row. The audit found three different numbers for one match (71% / 45% / 56%): that is bug #1.
2. **Not a bookmaker.** No odds input, no "EV", no "per 1 staked", no bookmaker names, no "كوطة", no "Value" or "Smart slip" as menu labels (Law 18-05). The market's estimate is a yardstick, written as "تقدير السوق للمقارنة".
3. **Honest probability copy** (`hadaf-forecast-canon` §4): count out of 10 first, the other side always shown, no certainty words, n next to every claim, no "his win is due", no near-miss language ("كان قريب!"), anywhere, including ads.
4. **Arabic first, RTL, 390 px.** Every new screen gets a 390 px screenshot in AR and EN, with no sideways scroll, and numbers wrapped in `⁦…⁩`.
5. **Zero cost.** CSS and SVG only; no paid font, library or API. Name every free limit used.
6. **Licence first.** No new data source without a row in `docs/DATA_SOURCES.md` (verdict ALLOW or ALLOW-WITH-CREDIT). ESPN = live display only, never republished or used for training (see §6).
7. **Proof stays free.** Predictions, the record and open data are never behind a payment or an ad.
8. **One PR = one item.** Tests and typecheck green; walk-forward proof for anything that changes a probability.

## 2. Phase 1: trust fixes (do first, small, high impact)

| # | Item | Done when | Files (from the audit) |
|---|---|---|---|
| 1.1 | **One number per match**: the why card, meta description, second markets block and OG card read the sealed prediction once sealed. | A test feeds a sealed row plus a different `matches` row and asserts that every rendered % equals the seal. | `components/WhyCard.tsx`, `components/Markets.tsx`, `components/GoalMarkets.tsx`, `lib/seo.ts` (matchMeta), `app/match/[id]/page.tsx` |
| 1.2 | **Remove the betting-calculator language**: `/slip` loses the odds input, EV and stake and becomes "my picks list" (sealed estimate × my pick); `/value` becomes "Where the AI disagrees with the market" (no profit %, no "كوطة"); bookmaker names are removed site-wide. Rename the menu: "Value" → "AI vs market", "Smart slip" → "My picks". | A grep test fails the build on `كوطة`, `DraftKings`, `EV`, `staked`, `بوكماكر`, `تراهن` in `app/`, `components/`, `lib/i18n.ts`, `public/`. | `components/SlipBuilder.tsx`, `app/value/page.tsx`, `components/MarketVsAI.tsx`, `components/MarketsRecord.tsx`, `app/ai/page.tsx`, `lib/i18n.ts` |
| 1.3 | **Fix the signed-out CTA loop** ("ختم توقعك" → `/home?all=1` → 307 → "/"). | It lands on a page where a pick can be sealed. | `public/index.html`, `middleware.ts` |
| 1.4 | `/match` uses the **V9 verdict** ("✅ Strong favourite" / "🤏 Lean" / "⚖️ Too close"), and the score and % appear once above the tabs. | A snapshot test of the header. | `app/match/[id]/page.tsx`, a shared TS copy of `scripts/verdict.mjs` |
| 1.5 | Small honesty fixes: `/value` "جايين" shows finished matches; the seal window text says 2 min; the crest fallback has a gap ("Inter KashiI"); `/verify` separates the sequence from the match id; `/ai` shows league names, never slugs ("Ts 5109", "nor.1"), and the duplicate "AI vs crowd" block is removed. | Each covered by a test or a screenshot. | see audit #14, #21, #22, #25 |

Status 2026-12-17: 1.1 + 1.4 in PR #181 (V13-5); 1.2 ✅ (#176); 1.3 ✅ (the floating CTA left with V13-1, the noscript link no longer loops); 1.5 ✅ except `/ai` slugs + duplicate block (PR #182): `/verify` proof card + crest gap done in the 2026-12-17 autopilot PR.

## 3. Phase 2: the app shell (feels like an app on iPhone)

- **Bottom tab bar** (5 tabs, 56 px, safe-area aware, sticky): Today · Live · Search · Record · Me. It is the same on the static "/" and the Next pages. The header goes from 14 links to the logo, a language switch and a "More" sheet. Streamer tools ("للبث", TikTok live mode) move into More → Creators.
- **Search sheet** (full screen): teams, leagues and players, matching Arabic, French and Latin spellings (normalise ة/ه, أ/إ/ا, ى/ي, and accents); recent searches kept on the device. Data: one static JSON index built nightly (teams + leagues + players with Arabic labels), ≤ 400 KB gzip, served from `public/`.
- **Loading and error states**: `app/loading.tsx`, `app/error.tsx` and `app/match/[id]/loading.tsx` with skeletons in the shape of the real cards (no spinners); an empty state for every list ("No match in this league today; next: Saturday 20:00").
- **Follow stars** on team and league pages, saved on the device first (localStorage, wrapped in try/catch), and synced to the account when signed in.
- **Light theme + "big numbers" mode** (V7 §4.10) with tokens in `globals.css`; colour-blind safe ✓/✗ (shape and colour, never colour alone).

## 4. Phase 3: home and match page in the FotMob class

**Home "/"**
- **Group by league**, collapsible, with counts. Order: followed teams → Algeria and the Arab leagues → the big 5 + UCL + CAF → the rest. Obscure leagues start collapsed. A "compact rows" switch.
- **Live Now rail** on top (V10): horizontal cards, score, minute, and "Right now: with / against the AI" (provisional, never counted).
- **Top matches** strip: the 5 biggest games of the day by league weight.
- **Algerians abroad** strip: Algerian players in today's line-ups (Wikidata nationality = Algeria, via the player map in §5).

**Match page** (Arabic first, one scroll for the essentials)
1. A sticky compact header: crests, score or kick-off time, minute.
2. One probability bar plus the verdict line plus "why this number?" (3 reasons in plain words).
3. A **seal strip**: "🔒 Sealed 14:58 · hash a1b2… · verify", then a ✓/✗ stamp after full time.
4. Segmented tabs, client-side (no full reload), with the ESPN summary cached (60 s live, 6 h finished): **Forecast · Line-ups · Stats · Head to head · Seal**. Never an Odds tab.
5. **Form strip** (last 5 as ✓ = ✗ chips) by each team name, plus a **head-to-head bar** (wins / draws / wins) and the last 5 meetings.
6. **Line-ups pitch with player names** (shirt numbers, captain, subs with minutes, the bench, and absences with reason where the source gives it). Kit avatars, never player photos without a licence (`hadaf-visual-assets`).
7. **Stats comparison bars** after kick-off (possession, shots, on target, corners, cards).
8. **Fan vote "who wins?"** (no stake), revealed after voting, then **crowd vs AI vs result** after full time.
9. **Share card per stage**: a pre-match card (sealed pick) and a full-time card (✓/✗ + score); the share sheet order is WhatsApp, Facebook, Telegram.

## 5. Phase 4: the player layer (names everywhere)

**Data model** (one SQL file per step, merged before it is applied, read-only RPCs for anon):
- `players_map(espn_id, qid, name_ar, name_fr, name_en, birth_date, position, nationality_qid, updated_at)`: about 20 k rows. The seed comes from the **Reep register** (CC0, 22,581 ESPN ↔ Wikidata pairs, frozen June 2026) plus Wikidata `P3686`-style ESPN ids where present (6,272). The rest is matched weekly by name + birth date + club/nationality with a batched SPARQL query (CC0); doubtful matches go to a review queue, never guessed.
- `lineups(match_id, side, players jsonb)`: one compact row per match, kept 12 months, then archived (only our derived, openly licensed parts).
- `player_form(espn_id, season, apps, goals, assists, minutes)`: derived from line-ups and key events we already read, **displayed only**, not republished as a dataset (ESPN facts).

**Screens**
- Names on the pitch and in the timeline are tappable → `/player/{sport}/{id}`: Arabic name, position, age, club, nationality flag (emoji), this season (apps / goals / minutes) and the matches he played in with our sealed picks. No photo unless the Commons file licence allows it, with the credit shown.
- Team page: squad by position, fixtures calendar, follow button, form row in words.
- League page: Arabic title, a table that fits 390 px (P, Pts, GD, form, with zone colours), fixtures by round, top scorers.

**Storage**: about +100 MB → about 210 MB of the 500 MB free DB (estimate in `docs/research/2026-12-16-open-data.md`). The `storage.yml` alarm stays at 70%.

## 6. Phase 6 (in parallel): expand the database at zero cost, legally

| Source | Use | Verdict |
|---|---|---|
| Wikidata (CC0) | Arabic, French and English names of players, clubs and leagues; birth date, position, nationality; Commons image ids | **ALLOW**; credit kindly |
| Reep register v0 (CC0) | ESPN ↔ Wikidata player id seed | **ALLOW** |
| martj42 international results (CC0) | 47,914 national-team matches with named scorers (297 Algeria goals): history for national-team priors and player pages | **ALLOW** |
| openfootball (CC0) | fixtures and results history incl. Algerian Ligue 1 2023-25 (no scorers) | **ALLOW** |
| Fjelstul World Cup database (CC BY-SA 4.0) | squads, goals and cards for every World Cup | **ALLOW-WITH-CREDIT** (share-alike on derived datasets) |
| OpenLigaDB (ODbL) | German fixtures and results | **ALLOW-WITH-CREDIT** |
| football-data.org free tier | fixtures, results, tables (no players) | **ALLOW-WITH-CREDIT**, 10 requests/min |
| Dynasty Scouting League 2024 (Apache 2.0) | African event data, a small commercial-safe xG training set | **ALLOW** |
| ESPN public JSON | live scores, line-ups, key events for display | **Display only**: Disney terms say personal, non-commercial; never republish to HF/GitHub, never train on it, low request rate, keep a fallback |
| StatsBomb open data, Impect | events / xG | **FORBID** (licence bans commercial use of the data or derived analysis) |
| Transfermarkt and the datasets built from it, FBref, Understat, European Soccer DB, API-Football free | | **FORBID** |
| TheSportsDB free key `123` | logos and leagues used today | **Owner decision**: since 14/12/2026 its terms limit the free key to developing and testing. Options: pay $9/month (needs the owner's yes) or phase the job out in favour of ESPN logos + Wikidata/Commons. Until he decides: no new uses. |

Facts to fix in code: ESPN has **no Algerian Ligue 1** (`soccer/alg.1` → 404), so `alg.1` slots in `lib/seo.ts` and `sql/042–052` are empty; Algeria comes from openfootball history and the national team from martj42. ClubElo's API now needs a login (that explains the timeout in `EXPERIMENTS.md`).

## 7. Money from free users: the rewarded "deep analysis" (professional, legal)

- **What the ad unlocks**: the **deep analysis** card: the full score grid (most likely scores), the player duels, the AI's three biggest reasons with numbers, the line-up impact ("without X the chance drops from 6 to 5 in 10"). For 24 hours on that match.
- **What it never unlocks**: the winner, the sealed probability, the record or the open data. Those stay free.
- **When it never shows**: right after a ✗ result, during a live match of a team the user follows, or to anyone in Gold/Diamond.
- **Ad network rules**: gambling, betting, alcohol and dating categories **blocked** in the network settings before launch; no autoplay sound; one rewarded ad per match per day at most; a "Gold removes ads" line. The provider is decided by the owner with his own account (AdSense / Ad Manager rewarded or offerwall; check that it works in Algeria and its web policy first). Code ships behind `ADS_LIVE=false`, like PAYMENTS_LIVE.
- **Proof it works**: share of free users who open the deep analysis, and no drop in return visits (4 weeks, sql counts). Kill it if return visits drop by 5% or more.

## 8. Knowledge: skills and agents that "read the books"

- **`hadaf-forecast-canon`** (new skill): the distilled principles (Maher, Dixon–Coles, Elo/pi-ratings, proper scoring rules, home advantage after COVID, draws, market efficiency, Superforecasting, Noise, natural frequencies, fan biases), the metric policy (select on log loss, publish Brier, hit rate only as a non-inferiority check), the 10 copy rules and the anti-exploitation list. Load it for anything that touches `lib/model.ts`, calibration, `/value` or any probability on screen.
- **`hadaf-ux-benchmark`** (new skill): the P1 pattern catalogue with source sites, how to benchmark a competitor legally (patterns, not copies), and the "never copy betting UI" list.
- **Agents** in `.claude/agents/`:
  - `hadaf-forecaster`: proposes and runs model experiments (the 15 ranked in the canon) under `hadaf-model-lab` gates, and never ships without walk-forward proof.
  - `hadaf-ux-critic`: reviews a screen or PR at 390 px against the benchmark, the design mood and the copy rules, and returns ranked fixes.
  - `hadaf-data-scout`: checks a new data source's licence and limits, and returns an ALLOW / FORBID row for `docs/DATA_SOURCES.md`.
- They "learn" by writing: every experiment result goes to `docs/EXPERIMENTS.md`, every source verdict to `docs/DATA_SOURCES.md`, every UI lesson to the benchmark skill. The next run reads these first.

**Model queue from the canon** (each one is a `hadaf-model-lab` experiment, shadow until proven): (1) per-league home factor shrunk to the sport mean; (2) Elo + pi prior inside Dixon–Coles; (3) opponent-adjusted strengths; (4) time-decay weights; (5) tune K; (6) change the gate to log loss with a hit-rate margin and re-run the 2026-12-07 test; (7) shots on target; (8) per-league rho; (9) Shin de-vig of the market yardstick; (10) Bradley–Terry for two-way sports. Honest expectation: in big leagues the market is very hard to beat; our edge is likelier in thinly covered leagues, which is also where we must label weakness (idea 016).

## 9. Backup (done 2026-12-16, keep it running)

- Code: branch `backup/code-2026-12-16` (= main at 3d77a30). Tags are blocked by the agent proxy, so backups are branches named `backup/code-YYYY-MM-DD`.
- Data: `archive.yml` (daily) copies predictions + prob_history (public) and matches (private) to GitHub Releases + Hugging Face, each copy verified; re-run on 2026-12-16 for 27 Nov → 14 Dec after the owner's new HF_TOKEN. Green.
- New: `backup.yml` (weekly + on demand) pages **every public table** (players, picks, slips, subscriptions, ledger, ratings, model state…) with the service key, gzips it, and uploads it to the **private** HF dataset `tikabro/hadaf-archive-private` under `backups/YYYY-MM-DD/` with a sha256 manifest, then downloads it back and checks it. Read-only on Supabase; deletes nothing. Personal data stays in the private repo only.

## 10. Build order (one PR each; the autopilot takes them in this order)

1. 1.1 one number per match · 2. 1.2 betting language out + menu renames · 3. 1.3 + 1.4 + 1.5 small trust fixes · 4. bottom tab bar + slim header · 5. loading/error states + empty states · 6. home grouped by league + Top matches · 7. Live Now rail · 8. match page tabs (client-side) + seal strip · 9. form strip + H2H bar · 10. `players_map` seed (Reep + Wikidata) + Arabic names for teams/leagues · 11. line-up pitch with tappable names · 12. `/player` pages · 13. search sheet · 14. `/ai` v2 (fractions, baseline, calibration chart) · 15. `/me` dashboard v2 + local favourites · 16. fan vote → crowd vs AI · 17. stage share cards · 18. Algerians abroad · 19. league and team page v2 · 20. rewarded deep analysis behind ADS_LIVE=false · 21. light theme + big numbers.

Model experiments run in parallel, one per night on the model track, in the canon's order.

## 11. Done when (V12 as a whole)

- The audit's 25 gaps are each closed or consciously dropped, with the PR number written next to them in `docs/research/2026-12-16-ui-audit.md`.
- A fan on an iPhone can, in Arabic: find any team or player in two taps, see one honest number per match with the reason, see the line-ups with names, follow a team, and check the AI's record with n and a baseline.
- No betting word on the site (grep test green), proof still free, DB under 70% of the free 500 MB, all checks green.
