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

## v2 progress ≈ 22%
Done: E1 scanning, E3 nonce CSP, E5 smoke tests, B1 history backfill, A1 peer score, A3 confidence picks.
Next, in order:
1. `/me` player dashboard (my picks, calibration chart, peer trend, confidence Brier).
2. Stars v2 + badges (Calibrated, Upset hunter, 100 seals, League specialist).
3. Monthly divisions Bronze → Diamond by peer score.
4. Pi-rating + nightly blend tuned by RPS; open xG from StatsBomb coefficients.
5. Home KPI row + 30-day AI tracker bar; skeletons; error boundaries.
6. Alert rules (AI ≥70% in followed league), follow a team.
7. Turnstile + PLAYER_SECRET (needs owner), `sql/000_base.sql`, weekly backup, cutover from old site.
8. Social: follow players, weekly winner card for TikTok/Instagram, embed widget, public API v1.
