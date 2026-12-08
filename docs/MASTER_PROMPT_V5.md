# HADAF V5 — Master prompt ("the calm Jarvis")

Read this first in a new session. It extends V4; every V4 rule (§0) still holds.
Owner's brief (2026-12-08, translated): *"Make it more professional and clever. Find free premium dashboard styles so users feel luxury without us paying a cent. Make it alive, with depth, but not futuristic or cyberpunk. Keep adding features others can't keep up with. If storage runs out, have agents find free places to keep the data so I never think about it again. Gather open databases of matches and of people's shared wins and losses so the AI learns from them. Like Jarvis, but for predictions."*

## 1. The mood (design north star)
- **Calm, warm, expensive.** Think a quiet private-bank app or a good watch face, not a gaming HUD. No neon grids, no glitch text, no sci-fi fonts, no glowing cyan.
- **Depth through light, not decoration:** layered surfaces, hairline edges lit from above, deep soft shadows, one slow ambient light, fine grain. Lime = active, gold = sealed/premium, red = live (design-system.html).
- **Alive, never busy:** things enter in order, numbers come into focus, bars fill, the live dot breathes, the seal glints. Every motion is short (<1 s), purposeful, and off under `prefers-reduced-motion` and lite mode.
- **Jarvis = it talks to you about *your* game:** short, plain sentences ("Your draws are your weak spot this month"), proactive but polite, always with the number behind it.
- Shipped in PR 75: premium layer (globals.css tail + `components/ui/Glow.tsx`).

### Free sources of premium patterns (licence-checked)
| Source | Licence | Use it for |
|---|---|---|
| Tremor + Tremor Blocks (now free, Vercel) | MIT | KPI cards, trackers, bar lists, spark charts: copy the *pattern* into our CSS, don't add Recharts (JS budget 150 KB) |
| shadcn/ui + shadcn charts | MIT | Layout rhythm, empty states, tables |
| Warren UI / dashboardblocks (shadcn registries) | MIT (check each) | Dense panels, heatmaps, ledgers |
| Pinterest / Dribbble | **Inspiration only**, never copy artwork | Mood boards |

## 2. Data: learn from the world, legally
Rule: a source is used only after its licence or terms are written in `docs/DATA_SOURCES.md`. No scraping of sites whose terms forbid it (Sofascore, FlashScore, Blogabet, OddsPortal).

| Source | What | Licence | Plan |
|---|---|---|---|
| schochastics/football-data (GitHub) | 1.24M results, 207 leagues, 1888–2023 (parquet) | ODC Attribution | Elo/strength priors for every league we cover, incl. Arab and African leagues |
| openfootball | Fixtures/results, many countries | Public domain | Daily archive + small-league backfill |
| football-data.co.uk | Results + opening/closing odds, 20+ leagues | Check terms; store derived parameters only | Market-blend backtest (V4 item 2) |
| TipsAudit predictions (Hugging Face) | 7,390 pre-kick-off 1X2 tips with Pinnacle closing odds and margins | CC BY 4.0 | **"Other people's wins and losses":** benchmark our AI and crowd vs. a public tipster record; learn which signals beat the close |
| StatsBomb Open Data | Event data / xG, selected competitions | Attribution required | xG-based team strength prior |
| BeatTheBookie (GitHub) | Closing odds history, academic | Licence unclear | Read the paper; use only if licence allows |
| Our own users | Every sealed pick, settled, with market price | Ours (open data CC BY 4.0) | Weight the crowd by proven calibration (V4 §4.6) |

Pipeline: `train.yml` (GitHub Actions) downloads → fits in Python → writes small parameter tables to Supabase (needs secret `SUPABASE_SERVICE_KEY`) → raw history to a Hugging Face dataset. The Worker reads parameters only.

## 3. Storage that never runs out (the storage scout)
Free ladder, cheapest-to-read first. Hot data stays in Supabase; everything older rolls down.

| Tier | Free limit | Holds |
|---|---|---|
| Supabase Postgres | 500 MB | Last 90 days of matches/predictions, users, picks |
| Cloudflare D1 | 5 GB per account, 500 MB per database, daily row read/write caps | Read-mostly archives the site queries (old seasons, per-league stats) |
| Cloudflare R2 | 10 GB | Parquet/CSV snapshots, share images |
| Hugging Face datasets (`tikabro`) | Free public datasets | Full raw history, open-data releases |
| GitHub Releases | Files up to 2 GB each | Monthly frozen backups |

**`storage.yml` (nightly, to build):**
1. Ask `/api/health` for DB size per table (add `pg_database_size` to the health RPC).
2. Above 70 % of 500 MB: export rows older than 90 days to parquet → upload to the HF dataset and a GitHub Release → verify row counts and checksums → only then delete them from Supabase (owner-approved SQL function, never a raw DELETE from CI).
3. Write a line to `docs/STORAGE_LOG.md` and open an issue if any step fails. Nothing is deleted unless two copies are verified.
4. Every month: search for new free tiers (scripted list of candidates) and report changes in limits, so the ladder stays current.
Needs from the owner, once: `SUPABASE_SERVICE_KEY` and `HF_TOKEN` as GitHub secrets.

## 4. Features that make HADAF hard to copy (backlog, gated by §0.4)
1. **Jarvis brief on /me:** three plain sentences each morning about *your* form, your weak market, and today's best sealed value, with the numbers.
2. **"Why" in one line** on every prediction: the two factors that moved it most (rating gap, home edge, rest, market).
3. **Learned value filter** (shipped, PR 74) → next: value alerts by push when a flag passes the live rule.
4. **Tipster arena:** HADAF AI vs. the public TipsAudit record vs. our crowd, same matches, at closing prices.
5. **Confidence that earns trust:** reliability chart per sport ("when we say 70 %, it happened 68 %").
6. **Slip doctor:** paste a slip → each leg graded vs. our sealed probability and the market, with the weakest leg flagged.
7. **League pulse:** per-league heatmap of where the AI is sharp or blind (error ledger, V4 §2.2).
8. **Calm live mode:** during a live match, the win probability moves smoothly, with a short note when it jumps.
9. **Open-data badges:** every number links to the CSV row that proves it.

## 5. Next PRs (definition of done)
1. `storage.yml` dry-run (reports sizes, plans the move, deletes nothing). Done when the nightly log shows sizes.
2. `train.yml` + schochastics priors for leagues with <300 sealed matches. Done when the arena shows prior vs. v3, walk-forward.
3. TipsAudit benchmark on /ai. Done when the three-way record is shown with n and Brier.
4. Jarvis brief on /me. Done at 390 px with a screenshot.
5. Premium layer v2: KPI sparklines, reliability chart, skeleton loaders.
