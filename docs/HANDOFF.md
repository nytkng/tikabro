# HADAF: handoff for a new agent session (Claude, Antigravity or any other)

**Paste or upload this file at the start of a new session, then say "كمل".** Last updated 2026-12-11 (after PR #158).
The new session must load skill `hadaf-core` first, then the matching skill (`docs/SKILLS.md`), and follow `hadaf-autopilot` for "keep working". Entry files: `CLAUDE.md` (Claude Code), `GEMINI.md` + `.agents/rules/` (Google Antigravity). Both point to the same skills in `.claude/skills/`.

## 0. State on 2026-12-11 (read this first)
**Shipped 2026-12-10 → 12-11 (#141–#158):** offline "/" (#141), live chip + hidden small counts (#142), V10 dashboard plan (#143), IndexNow fix (#144), V11 "AI right or wrong" scoreboard on "/" (#147), Google sign-in loop fix (#148), unreadable lime buttons fix (#149), Error 1102 on match pages fix (#150), rolling 24 h scoreboard (#151), bars for every match before the seal (#152), **league week recap pages** `/{lang}/w/{league}-{yyyy}-w{ww}` in 7 languages (#153, idea 012 part 1), **permanent archive** (#155–#158).

**Supabase Disk IO (owner got the "Disk IO Budget" email, 2026-12-11):**
- Measured: reads are 99.99% cache hits. The IO came from writes: 9.7 GB of temp files because `work_mem` was 2 MB and the parse functions sort big ESPN JSON, plus `cron.job_run_details` (133k rows, 38 MB, never cleaned) and 1.77M upserts on 34k `matches` rows (mostly unchanged rows rewritten).
- **Applied live (owner approved):** `work_mem = 32MB` on `hadaf_parse`, `hadaf_parse_ind`, `hadaf_parse_tsdb`, `hadaf_tsdb_parse_disc`, `hadaf_logo_parse`. Checked one hour later: 78 parse calls, 0 temp blocks.
- **Still open:** the cron-log cleanup in `sql/053_disk_io.sql` (PR #154, a daily job that keeps 2 days of `cron.job_run_details`). It contains a DELETE of operational logs, so it needs the owner's explicit yes. Next fix: skip no-op upserts in `hadaf_parse`, but keep the `/api/health` freshness signal (it reads `matches.updated_at`).
- **Never tell the owner to press "Upgrade compute"** (paid).

**Storage forever, free (storage ladder phase 2, #155–#158):**
- `.github/workflows/archive.yml` runs daily at 01:41 UTC and on manual dispatch with inputs `from`/`to` (max 200 days). It copies the day before yesterday out of Supabase.
  - Public (our CC BY 4.0 data): sealed predictions (the open CSV API format) and `prob_history` go to the GitHub Release `archive-YYYY-MM` and to HF `tikabro/hadaf-predictions` under `archive/`.
  - Private (ESPN-derived facts, never republished): `matches` goes to the HF private dataset `tikabro/hadaf-archive-private`.
- Files are gzip with mtime 0 and a sha256 manifest. Each copy is downloaded back and compared. Paging is 1000 rows with `Prefer: count=exact` (the job fails if the rows read differ from the total). Nothing is deleted from Supabase.
- Why it matters: `prob_history` deletes itself after 30 days (`sql/016`). The archive is the only place it survives. Backfill 2026-11-27 → 12-09 is done in the Release copy.
- **HF copy:** the `HF_TOKEN` secret was pasted from an iPhone with a hidden non-ASCII character. #158 cleans it (NFKC, keeps `[A-Za-z0-9_]`, logs only the count of removed characters). If HF still refuses, the owner pastes the token again with the English keyboard. Never ask for the token in chat.
- Limits (checked 2026-12-11): DB 111 MB of 500 MB. GitHub Release files ≤ 2 GB each, no total cap. HF free: public storage best-effort, private 100 GB.

**Open PRs:** #154 (sql/053 cron-log cleanup, owner's yes needed) and the old Dependabot PRs #2, #4, #5, #17.
**Next (in order):** finish the HF copy → cron-log cleanup (#154) → skip no-op match upserts → idea 012 part 2 (keep last week's recap alive past the 10-day window) → idea 013 sealed-pick Atom feeds → V11 §4.1 proof card.
**Owner notes:** he once shared Hugging Face tokens in a chat screenshot and chose to keep them. Do not reuse or repeat any token value. If you ever see a secret, tell him once to rotate it.

## 1. Owner and how to talk
- Owner: **Tikabro** (Temaini Hamza), Algeria, works from an iPhone. ~800k TikTok followers, daily lives (2,000+ viewers).
- Reply **always in Algerian Darja, Arabic script** (technical names in Latin are OK). Never English, Arabizi, Moroccan, Tunisian or heavy MSA.
- Every instruction: numbered, one step per message, the **direct https link** to the exact page, exact button names, ask for a screenshot.
- Medium effort by default. Do the work yourself; never ask him for secrets in chat (the publishable key is OK).

## 2. Hard rules
Zero cost. No betting, stakes, prizes, odds links or affiliate links (Algeria Law 18-05). No player photos (kit avatars instead). Never a prediction after kick-off. Secrets only server-side. Every change = branch → PR → **all checks green** → merge (`/home/claude/ship.sh <branch> <pr>` waits for ≥5 green checks, refuses otherwise). No model change without walk-forward proof. Don't commit `AGENTS.md` or `next-env.d.ts`. SQL: the agent may apply **merged** `sql/` files through the Supabase connector, non-destructive only (never DROP/DELETE/TRUNCATE without asking), then run a proof query. No spam, no fake accounts, no auto-posting in other people's spaces.

## 3. Live system
| What | Where |
|---|---|
| Site | https://tikabro.thenytkng.workers.dev (Cloudflare Workers Free: 100k dynamic requests/day, then error 1027; static assets unlimited) |
| Short link | https://hadafbro.pages.dev (Cloudflare Pages project `hadafbro`, output dir `short`, 302 redirect). Keep until the owner buys **hadafbro.com** (~$10/yr) |
| Repo | https://github.com/nytkng/tikabro (public, AGPL-3.0; data CC BY 4.0) |
| DB | Supabase `tyhlxkcyyysyabkyyxtb` (Postgres + pg_cron + pg_net). Supabase MCP connector is connected |
| Free data mirror | Hugging Face dataset `tikabro/hadaf-predictions`; GitHub Releases `data-YYYY-MM` (harvest) |
| Stack | Next.js 16 App Router, React 19, TS, Tailwind 4, OpenNext Cloudflare. `lib/db.ts` (`db`, `dbRaw`, `dbAll`) with the service key, server only |

Sandbox limits: cannot reach workers.dev, supabase.co or ESPN directly. Use the Supabase connector for SQL, `gh api` REST for PRs (GraphQL and Actions paths are blocked by the proxy), and `probe.yml` for the live site.

## 4. Automation that runs without Claude (free)
- **pg_cron** (in Postgres): `hadaf-fetch-today` and `hadaf-fetch-active` every 5 min, `hadaf-fetch-around` (±1 day) every 2 h, `hadaf-fetch-ahead` (+2/+3 days) every 6 h, `hadaf-ind-fetch` (individual sports today) every 10 min, `hadaf-ind-ahead` (UFC/PFL, tennis, golf, F1, racing: 28 days ahead) every 6 h, `hadaf-ind-parse` every minute, leagues, logos, TheSportsDB, sealing, settling, nightly arena calibration.
- **GitHub Actions**: tests, security (Semgrep, Gitleaks, deps), smoke, ui390, storage, indexnow (every 3 h), assets (weekly licence audit), harvest (daily 01:37 UTC: openfootball, Cricsheet, Retrosheet, Lahman → Releases), autopilot report (GitHub Models free tier, reads visitor wishes).
- **Scheduled Claude tasks** (use the owner's plan): "HADAF — nightly autopilot" 03:27 Africa/Algiers (`trig_01WHucsbNBid8sjjyxPLtQNx`), "HADAF — day builder" 12:47 (`trig_014h73t1h9dUbjHUW53XkR6F`). When his usage runs out, these pause; everything above keeps running.

## 5. Plans and skills
- Plans: `docs/MASTER_PROMPT_V6.md` (product), `docs/MASTER_PROMPT_V7_EXPERIENCE.md` (premium UI), `docs/MASTER_PROMPT_V8_REACH.md` (traffic), `V10_DASHBOARD`, `V11_SCOREBOARD`. Ideas: `docs/ideas/001–013`, open-source finds `docs/ideas/SCOUT.md`. Log of every PR: `docs/AUTOPILOT_LOG.md`.
- Skills (`.claude/skills/`): hadaf-core, hadaf-autopilot, hadaf-evolve (0–100 health score; <70 repair, 70–89 build, ≥90 refine, never stop), hadaf-ship, hadaf-security, hadaf-free-infra, hadaf-data-sources, hadaf-data-harvest, hadaf-model-lab, hadaf-growth, **hadaf-reach** (new), hadaf-idea-engine, hadaf-money, hadaf-premium-ui, hadaf-design-mood, hadaf-visual-assets, hadaf-lineups, hadaf-owner-steps.
- Standing owner rules (2026-12-09): **every task starts with a scan of open source** (GitHub trending/topics, trendshift, Hugging Face, Product Hunt) and logs finds in SCOUT.md; **every owner idea is amplified** into a professional spec (goal + metric, now/next/moonshot, free + legal, risks, first PR) before building.

## 6. What was built (recent, newest first)
- **#116 reach**: `mcp/hadaf-mcp.mjs`: zero-dependency MCP server (tools `hadaf_today`, `hadaf_match`) reading `rpc/hadaf_today` with the public key, so it costs no Worker requests. `public/agent/SKILL.md` (Agent Skill), skill hadaf-reach, Master Prompt V8, idea 008 `/stage`, SCOUT log, llms.txt.
- **#115 security, sql/041 applied**: the public key can run only `hadaf_today` and `hadaf_wishes`; every other SECURITY DEFINER function is service_role only; search_path pinned on all public functions; new functions no longer public by default. Proof: anon cannot run `hadaf_fetch`, can run `hadaf_today`; cron jobs all succeed. Git history (335 commits) scanned: no secret ever committed.
- **#114 home**: lists up to 40 leagues, each collapsed league shows its first match (basketball has 33 leagues a day and looked empty).
- **#113 sql/040 applied**: fetch ahead (individual sports 28 days, team sports +2/+3 days). Before it, UFC had 3 events because only today was fetched.
- **#112** short link files (`short/`), names: brand HADAF, short link hadafbro.
- **#110–#111** harvest workflow + `docs/DATA_SOURCES.md` §5 (licences: Sackmann tennis excluded, NC; Retrosheet notice on /credits; Lahman CC BY-SA via Hugging Face NeuML/baseballdata; Cricsheet ODC-BY; openfootball public domain), visitor **wish box** (`sql/039` applied, `/api/wish`, `components/WishBox.tsx`), skills hadaf-evolve + hadaf-data-harvest.
- **#102–#109** premium experience: holographic sealed ticket card (`/api/card/ticket/[id]`), kit-avatar pitch view, ticket wallet `/me/tickets`, bento `/me`, global/friends leaderboards, notch widgets, licensed asset hosts + `/credits`, live ticket strip.
- **#74–#101**: learned value filter, premium CSS layer, storage ladder (`sql/035`), surge page `/go` (static, reads `rpc/hadaf_today`), units tests, skills backbone, IndexNow, llms.txt, AI vs crowd, autopilot loop.

## 7. Money (not live yet)
Silver = free. Gold = paid (or earned by streaks). Diamond = paid. Tables `subscriptions` and `pay_events` exist (sql/037). Payment: **Chargily** (DZD) needs the owner's own account + KYC. Polar / Lemon Squeezy pay out to Algeria but ban gambling in their terms; position HADAF as analytics, never betting.

## 8. Copy protection
AGPL-3.0 code; sealed hash chain + OpenTimestamps proofs (history can't be faked); data and community as the moat; trademark "HADAF" later.

## 9. Next steps (in order)
1. **`/stage` page** for the owner's TikTok lives (idea 008): tonight's top picks, huge short link, crowd-vs-AI vote; static-first, reads `rpc/hadaf_today`.
2. List the MCP server: official MCP Registry, Smithery, Glama, awesome-mcp-servers (one honest entry each).
3. Feed more sports: cricket team matches (ESPN cricket / Cricsheet), more MMA; use harvested datasets for priors (walk-forward first).
4. Move `pg_net`/`pg_trgm` out of `public` (careful), weekly advisor check in the autopilot.
5. "AI vs Tikabro" weekly sealed challenge; WordPress plugin for `/embed`.

## 10. Owner steps still open
- Optional: buy **hadafbro.com** (https://domains.cloudflare.com/?domain=hadafbro.com), then connect it to the Worker.
- `CF_API_TOKEN` for the worker scout (#93). Chargily account for Gold/Diamond.
- GitHub: Dependabot alerts + secret scanning (https://github.com/nytkng/tikabro/settings/security_analysis), repo description and topics.
- Turnstile keys + PLAYER_SECRET in Cloudflare (older pending item).

---
# History (older handoff notes)

## (older) Who / how to talk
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
