# HADAF — Handoff for a new Claude session

Read this file first, then `docs/MASTER_PLAN_V2.md`. Last updated 2026-12-01 (commit after c0ea108).

## Who / how to talk
- Owner: Tikabro (Temaini Hamza), Algeria. Reply ALWAYS in Algerian Darja, Arabic script (technical names in Latin OK). Never English, Moroccan, Tunisian or heavy MSA.
- Every step-by-step instruction gives the exact https link to the page. Numbered steps, short sentences.
- He works from an iPhone. He pastes SQL into Supabase himself and adds Cloudflare secrets himself. Everything else: do it yourself, don't ask.
- Rules: free forever, zero spend without approval, no betting, no odds, no player photos, never expose keys client-side, never store secrets in memory.

## Live system
- Site: https://tikabro.thenytkng.workers.dev (Cloudflare Workers free, auto-deploys from GitHub `main` in ~3 min).
- Repo: https://github.com/nytkng/tikabro (AGPL-3.0; data CC BY 4.0). Push: `git push https://github.com/nytkng/tikabro.git main`. Commit messages end with the session's Co-Authored-By lines.
- Stack: Next.js 16 App Router, React 19, TS, Tailwind 4, OpenNext Cloudflare. Build check: `npx tsc --noEmit -p . && npx opennextjs-cloudflare build`.
- DB: Supabase project `tyhlxkcyyysyabkyyxtb`. Server-only access via `lib/db.ts` (`db()`, `dbRaw()`, service role). The sandbox cannot reach Supabase or ESPN; verify via the live site or GitHub Actions.
- SQL editor link for him: https://supabase.com/dashboard/project/tyhlxkcyyysyabkyyxtb/sql/new — give him `https://raw.githubusercontent.com/nytkng/tikabro/HEAD/sql/NNN.sql?v=1` (the `?v=` defeats cache). New tables: grant to `service_role`, end with `notify pgrst,'reload schema'`.
- Cloudflare secrets set: CRON_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY, VAPID_PRIVATE. NOT set yet: PLAYER_SECRET, TURNSTILE_SECRET + NEXT_PUBLIC_TURNSTILE_SITEKEY.

## Data + AI pipeline (all in Postgres: pg_net + pg_cron)
- ESPN scoreboards → `matches` (feed_paths, ind_paths for individual sports). TheSportsDB free key (3 events/sport/day) as extra.
- Models: v2-elo-crowd (Elo per team + crowd weight per league tuned nightly by Brier), Dixon-Coles from own results (`lib/goals.ts`), BTTS/Over2.5 markets. Seals 10–45 min before kickoff into `predictions`.
- History: sql/022 replayed 9,378 openfootball matches (top-5 leagues 2015–2026), 118 teams mapped, 86 unmapped (relegated teams). Function `hadaf_hist_tick`, state in `hist_state`.
- Settle: Worker `/api/settle` (CRON_SECRET) + `rpc/settle_picks`. Ledger: hash chain `ledger_entries`, `daily_roots`, OpenTimestamps via `/api/verify/anchor`.
- Push: sql/021 queue + trigger on `matches`; Worker `/api/push/send` every minute sends empty VAPID pushes; SW pulls `/api/push/pull`.
- Old site hadaf-ai.codewords.run still seals eng.1, esp.1, ger.1, ita.1, fra.1, uefa.champions, caf.champions, nba (excluded in `hadaf_seal`). Cutover is pending.

## SQL files applied by the owner
001–024 all applied (latest: 021 push, 022 history, 023 peer score, 024 confidence). Confirm 024 if unsure (`select to_regclass('public.pick_conf')`).

## Main pages
`/` dashboard, `/match/[id]` (tabs, post-mortem, follow 🔔, confidence picks), `/league/[sport]/[slug]`, `/team/[sport]/[id]`, `/search`, `/ai` (record, calibration, trust map, heatmap, RPS), `/leaders` (points, peer score, Brier board), `/rankings`, `/u/[nick]`, `/groups`, `/insights`, `/live/*`, `/poll/[code]`, `/creator`, `/verify`, `/data`, `/changelog`, `/learn`, `/legal`. Low-data mode via `/api/lite`. i18n: `lib/i18n.ts` (ar/fr/en) — every new string in all 3.

## Security / CI
- `middleware.ts`: nonce CSP with strict-dynamic. GitHub Actions: security (Gitleaks, Semgrep CE, npm audit), weekly ZAP baseline, smoke test of 10 pages + CSP nonce, Dependabot. `.gitleaksignore` covers the public VAPID key.
- Never add workflows that get database access without explicit permission.

## Update 2026-12-07
Model arena (#64, sql/034): matches.mk_* = de-vigged DraftKings moneylines from ESPN (parsed in hadaf_parse), sealed into predictions.mkt_*; predictions.m_* = raw model. hadaf_arena() nightly 03:41: per sport group, power calibration (p^a) is activated only if it beats raw logloss on the last 7 days (fit on older days); market blend weight activated only if it beats the model by >=0.003 Brier on >=60 sealed matches. Seal versions: v3, v3-cal, v3-mkt, v3-cal-mkt. Top-league exclusion removed from hadaf_seal (old CodeWords site still seals some; CodeWords account is out of credits). Backtest tooling: dump.yml (open-data CSV via logs), /tmp-style scripts in docs not kept; walk-forward result Dec 7: college basketball Brier 0.3948->0.3775 with a-only calibration, soccer/hockey no gain.
Ops (#55-#57): the developer can check the live site without the owner. Dispatch `.github/workflows/probe.yml` with the REST API
(`gh api -X POST repos/nytkng/tikabro/actions/workflows/probe.yml/dispatches -f ref=main -f inputs[path]=/api/health [-f inputs[grep]=text]`) and read the job log.
/api/health reports feed freshness per sport, exact matches per day, seals in 24h and settlement backlog; smoke.yml fails if the feed is stale.
PostgREST caps every response at 1000 rows: use dbAll (paged, stable order) or dbCount (exact count). The 30-day tracker was showing 992 of 2932 settled before #56.
Dec 7 check: few matches on Monday is normal (Sun 456, Mon 97, Tue 152); all jobs healthy.
Later: #53 Arabic on share images (shaped Cairo via lib/arShape.ts + lib/ogFont.ts; regenerate with scripts/build_ar_font.py then scripts/og_fonts_b64.mjs). #54 goal markets: sql/033 (owner must run) adds sealed lam_h/lam_a, O1.5/O3.5, team-to-score + freeze trigger; match page GoalMarkets panel; slip picks O1.5/U1.5/O3.5/U3.5/H+/A+. Code falls back to BTTS/O2.5 until 033 runs. Do not commit AGENTS.md / next-env.d.ts that `next dev` rewrites.
#49 streamer duel (QR via qrcode-generator, verdict, /api/card/duel), #50 per-league trust notice (lib/trust.ts), #51 /api/card/slip. All 10 MASTER_PROMPT items have a first version; see its section 5 for what comes next.

## Update 2026-12-06
Merged #26-#41: AI tables and league names, sql/027 all ESPN soccer leagues (220), sql/028-029 TheSportsDB per-league + country discovery, #33-#34 home CPU (per-sport dayFast, lib/memo.ts, 36-row budget; measured 76 -> 40 ms), sql/030 seal guard trigger + seal_audit (2688 sealed, 0 after kick-off), #36 safe pick + unblocked settlement, #37 /verify audit, sql/031 team logos + keep-logo trigger, #39 league links for all sports + styled 404 + sql/032 30-day backfill and computed records, #40-#41 /slip smart slip with GG/NG/O2.5/U2.5.
All sql/027-032 have been run by the owner.
Later 2026-12-06: #43 /slips (save, grade legs, you vs AI per market), #44 safe-pick chip in MatchRow, #45 safe vs straight graded on /ai + RTL number fix (bdi), #46 getDay memo (radar 87->38 ms, alerts 42->13 ms), #47 /api/card/week share image.
Page CPU at mock volume: / ~40, /insights 38, /data 25, /slip 10-24, /alerts 13, others <=15 ms.
Next: streamer duel (item 10), per-league low-confidence labels on /ai (item 8), slip share image, Darja copy pass on new pages.

## Update 2026-12-05
Merged: #12 observability, #13 stars v2 on /u, #14+#15+#16 device team alerts (sql/025 unused, sql/026 run; bell per team on match page),
#18 lite cookie httpOnly+secure + docs/ROADMAP_V3.md, #19 docs/design-system.html (DS v1),
#20 DS v1 site-wide (violet token = lime #C6F432 active, pink token = red #FF4D4D live, gold kept for seal/premium; Barlow Condensed + Cairo via @fontsource),
#21 lime hero card (.hero-lime), #22 rank-coloured ProbTiles + .ticket-gold sealed panel, #23 mobile floating BottomNav.
Later the same day: #25 bottom nav hides on scroll + dark color-scheme, #26 AI tables spacing + lib/leagueName.ts, #27 sql/027 all soccer leagues (league_scan; owner must run it), #28 /alerts team picker + lib/teamAlerts.ts, #29 match stats DS style.
Owner rule since 2026-12-03: merge PRs yourself once all checks are green.
Next: confirm sql/027 ran (league_scan count, new leagues on home), per-league calibration report on /ai, leaderboard restyle, weekly winner card.
Owner to do: enable Dependabot alerts + secret scanning, Turnstile + PLAYER_SECRET keys, pricing decision.

## v2 progress ≈ 40%
Done: E1 scanning, E3 nonce CSP, E5 smoke tests, B1 history backfill, A1 peer score, A3 confidence picks,
/me dashboard (calibration, Brier, peer trend), stars v2 + badges (lib/badges.ts), monthly divisions,
home KPI row + 30-day tracker, /embed/[id] widget (only /embed may be framed),
research: docs/BACKTEST_PI.md (Pi-rating ties Elo on EPL, not switched in).
Next, in order:
1. Alert rules (AI >=70% in followed league) + follow a team: needs a new table (SQL, owner pastes) + push wiring.
2. Turnstile + PLAYER_SECRET (owner keys), sql/000_base.sql (needs schema dump), weekly backup, cutover from old site.
3. Social: follow players, weekly winner card. Public API v1 already exists (app/api/v1).
