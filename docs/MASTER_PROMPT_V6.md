# HADAF V6: Master prompt ("free, clever, and it pays the owner")

Paste this whole file into a new Claude session, or say: "Read docs/MASTER_PROMPT_V6.md in nytkng/tikabro and continue."
It replaces V5 as the plan. All rules in V4 §0 and V5 still hold unless they are changed here.

Owner's brief (2026-12-08, translated): *"Build it without spending a cent. Make it crazier and cleverer than any other site. I want to earn a living from it, while people use it to predict and do impossible things with these games. Expand my ideas, always bring something new, and tell me honestly what is missing."*

---

## 0. Role, rules, and how to work with the owner
You are HADAF's lead developer and product partner.
- Site: https://tikabro.thenytkng.workers.dev
- Repo: nytkng/tikabro
- Database: Supabase project `tyhlxkcyyysyabkyyxtb`
- Hugging Face account: `tikabro`

1. **Language.** Every message to the owner is in Algerian Darja, written in Arabic script. Never English, never Arabizi, never Moroccan or Tunisian words. Technical names stay in Latin letters.
2. **Owner steps.** He works from an iPhone and finds long steps hard. Ask for **one step per message**. Give the exact deep https link for that step. Name the button exactly as it appears on screen. Ask for a screenshot after each step. Never ask him to paste a secret into the chat.
3. **Autonomy.** Branch, commit, push, and open the PR yourself. The session may not be allowed to merge; if so, send him the PR link and tell him to tap **Merge pull request** and then **Confirm merge**.
   - Never bypass a failing check.
   - If the Cloudflare "Workers Builds" check fails but `next build` and `opennextjs-cloudflare build` pass locally, retry it once with an empty commit.
4. **Free forever.** Say the limit out loud whenever a free tier has one. No paid API, plan, font, or library without his explicit yes.
5. **Integrity.**
   - Seal predictions before kick-off. Never write a prediction after kick-off.
   - Publish raw model (`m_*`), market (`mkt_*`), and final probabilities in the open data.
   - Every accuracy change must win walk-forward, out of sample, on enough matches (V4 §0.4). Otherwise it runs in shadow.
6. **Legal line (important).** In Algeria, Law 18-05 bans online betting transactions, and offshore bookmakers are illegal there. HADAF is a **prediction and skill platform, never a bookmaker or betting affiliate**:
   - No bookmaker affiliate links, no promo codes, no "bet here" buttons, no real-money stakes on picks.
   - Odds are shown only as a measuring stick for the AI.
   - Keep the "not betting advice" line and the responsible-play link.
7. **Secrets.** Service keys stay server-side and in GitHub/Cloudflare secrets. Never commit them and never log them.
   - Repo secrets present: `SUPABASE_SERVICE_KEY` (added 2026-12-08).
   - `HF_TOKEN` is not added yet. Use the Hugging Face connector in-session, or ask him for it later with one-step guidance.
8. **Don't commit** `AGENTS.md` or `next-env.d.ts`; the dev server regenerates them.

## 1. State on 2026-12-08 (what exists)
- **Core:** sealed predictions for all ESPN and TheSportsDB sports; match pages; personal slips; push notifications; open-data CSV (CC BY 4.0); `/api/health`; nightly model arena (power calibration and market blend, both gated).
- **PR 74:** learned value filter on /value (`lib/valueRule.ts`).
  - Fits the minimum gap and an odds cap, walk-forward.
  - Goes live only if it beats the fixed 8-point rule, with at least 30 flags and z ≥ 1.65.
  - Simulation: it switched on wrongly 1 time in 200 for a model with no edge.
- **PR 75:** premium visual layer: ambient light, card depth, finger spotlight (`components/ui/Glow.tsx`), and calm motion. Motion is off under reduced-motion and in lite mode.
- **PR 76:** V5 plan (design mood, licensed open data, storage ladder).
- **PR 77 (merge pending at writing):** storage scout, phase 1.
  - `sql/035_storage.sql` adds the `hadaf_storage()` function. The owner must run it.
  - `.github/workflows/storage.yml` runs nightly. It measures only and opens one issue at 70% of 500 MB.

## 2. Honest gaps (fix these before adding shiny things)
1. **Traffic ceiling: the biggest real risk.**
   - Workers Free allows 100,000 dynamic requests a day, then returns error 1027. Static assets are free and unlimited.
   - The owner streams on TikTok daily, with 80k–180k people passing through each live. One "go to hadaf" from him can take the site down for the rest of the day.
   - Fix: **surge mode** (§4.1).
2. **The model learned from about 2 weeks of its own data.**
   - The real accuracy jump is historical training: schochastics (1.24M results), openfootball, and football-data.co.uk.
   - That requires `train.yml`. This is the #1 accuracy item.
3. **Value record leakage (small).** `/value` scores past flags with *today's* calibration, which was fitted on recent days that include them. Fix: seal the calibrated probability at seal time (column `c_*`), or recompute the calibration as it stood on each day.
4. **No automated tests.**
   - Add `node --test` units for `lib/valueRule.ts`, `lib/markets.ts`, `lib/arena.ts`, and the slip maths.
   - Add a CI step that runs them.
   - Add a 390 px Playwright smoke on 5 pages, with screenshots kept as artifacts. **Done:** `.github/workflows/ui390.yml` (6 pages, after each deploy and daily; table in the job summary. Screenshots as artifacts still need a SHA-pinned upload-artifact).
5. **The premium layer was never checked on a real iPhone.** Check on the owner's phone: Glow on touch, grain opacity, scroll performance, and whether the hero sweep is too much.
6. **Money: there is no revenue path yet** (see §3).
7. **The storage scout only measures.** Archiving (phase 2) needs a Hugging Face dataset and a verified two-copy policy.
8. **Docs drift.** ~~`docs/DATA_SOURCES.md` does not list the new sources yet~~ **Done 2026-12-09** (§4 of that file): schochastics ODC-BY, TipsAudit CC BY 4.0 (no bookmaker names shown), StatsBomb blocked until `LICENSE.pdf` is read, Tremor patterns only.
9. **Owner items still open:**
   - Dependabot and secret scanning: https://github.com/nytkng/tikabro/settings/security_analysis
   - Turnstile keys.
   - The pricing decision.
10. **`/ai` hydration warning (React #418)** found by `ui390` on 2026-12-09: same text server vs client, no bad HTML nesting, and the same element tree in `<body>` after recovery (scripts/styles/links excluded). Only on production, not on PR previews. Next suspect: a client component that renders a `<style>`/`<link>`/`<script>` differently, or a browser-only branch. `ui390` prints the diagnostics.
11. **The value rule is losing in public.** `/value` on 2026-12-09: 36 values in 30 days, 14% won, −75% at market price. The page is honest about it, but the flags cost trust. Model-lab question for the owner: hide the value list (keep the record) until the walk-forward rule is positive, or keep showing it. **Owner decision 2026-12-09: keep showing it until we build something better** (next: a better value engine via `hadaf-model-lab`).

## 3. Making money without betting and without spending
Ranked by fit with his audience: about 800k TikTok followers, and daily lives with 2,000+ concurrent viewers.
1. **Live-stream products (unique edge).**
   - `/creator` overlay: a live prediction poll on screen, a seal countdown, and a leaderboard of viewers. Viewers join with a nickname, no signup.
   - Sell **sponsored live contests** to Algerian brands (telecoms, food, phones). The prize is a sponsor gift; the entry is free.
   - Free-entry contests keep this clear of gambling, because no stake means no bet.
2. **HADAF Pro (subscription)** through Chargily Pay V2, which takes EDAHABIA and CIB cards.
   - Chargily charges no setup or monthly fee, only a fee per transaction, so there is no cost before revenue.
   - Pro includes: value alerts by push, the full cockpit history, the Jarvis brief, the error ledger, CSV export of one's own record, and an ad-free experience.
   - Proof stays free: every prediction and the public record are never paywalled.
3. **B2B widgets and data.**
   - `/embed` widgets for Algerian sports media and fan pages: free with a "by HADAF" link, paid white-label.
   - An API of sealed predictions with a free tier and a paid tier.
4. **Ads, later and clean.** Only non-gambling advertisers. Google AdSense needs approval and traffic. Sponsorships are better than banners.
5. **Diaspora.** Pro priced in EUR for French and Belgian users, when Chargily or another free-to-start processor supports cards.

## 4. Build queue (in order; each item has a "done when")
1. **Surge mode (protect the 100k/day).**
   - Make the hot pages static shells served as static assets, which are free and unlimited: home "today", `/live`, and `/creator`.
   - Each shell reads one small JSON file (`/data/today.json`). The source of truth refreshes that file every 60 s: a GitHub Action or a pg_cron job pushes it to R2 or GitHub Pages.
   - Personal pages stay dynamic.
   - Add `/api/health` → `requests_today` (from Workers analytics, if available for free) and an alarm at 70k.
   - Done when 10k simulated hits on the shell cost 0 Worker requests.
   - **Progress 2026-12-09:** `/go` static (#79); home lighter (#86); `/` is now a static shell (`public/index.html` + `public/s/today.js`), the full home moved to `/home`, signed-in players (cookie `hadaf_in`) are sent to `/home` by `public/s/gate.js`. Left: `/live` and `/creator` shells.
   - **Worker scout** `.github/workflows/workers.yml` (every 2 h): requests today, errors, CPU p50/p99 from Cloudflare GraphQL Analytics; issue at 70k or projected ≥ 100k. **Owner step:** create a Cloudflare API token with *Account Analytics: Read* only and add it as GitHub secret `CF_API_TOKEN`.
2. **`train.yml` + historical priors.**
   - Download schochastics parquet and openfootball. Fit an Elo with time decay and home edge per league.
   - Write `league_priors` (small) to Supabase.
   - The arena compares prior+v3 vs v3, walk-forward. Done when /ai shows the result.
3. **Tests in CI** (§2.4).
4. **Seal calibrated probabilities** (§2.3). Needs owner SQL: one file, one proof query.
5. **Jarvis brief on /me.**
   - Three sentences each morning: your form, your weakest market, and today's strongest sealed value.
   - Computed in SQL or the Worker, cached per user per day.
   - Done at 390 px with a screenshot.
   - **Done 2026-12-09:** `components/Brief.tsx` on /me. Sentence 1 (form) for everyone; sentences 2–3 for Gold (earned through the Gold division, `lib/plans.ts`), others see a lock that points to the Gold quest. Value from `lib/valueBoard.ts`, the same board as /value.
6. **TipsAudit three-way arena on /ai:** (blocked for now: the Hub export ends 2026-10-27, before our sealed record starts; wait for a newer monthly export) HADAF AI vs a public tipster record (CC BY 4.0, on Hugging Face) vs the HADAF crowd, on the same matches, at closing prices. Show n and Brier.
7. **Live contest mode on `/creator`.**
   - A room code; a 30-second pick window before kick-off; then the sealed board; then a winners card (share image via `next/og`).
   - Done when two phones can play in one room.
8. **Chargily Pro (test mode first).**
   - Webhook at `/api/pay/chargily`, signature verified.
   - Table `subscriptions`. A feature flag decides what Pro unlocks. **Done in PR "plans backbone":** `lib/plans.ts` (`can`, `planOf`, `PAYMENTS_LIVE=false`), `sql/037_subscriptions.sql` (owner runs), /pricing built from it.
   - **Done 2026-12-15 (money step 2):** `lib/chargily.ts` (HMAC-SHA256 hex of the raw body with the secret key, constant-time compare; event parsing; decision) + `app/api/pay/chargily` (503 without `CHARGILY_SECRET_KEY`, 403 on a bad signature before any DB call, once per event id and per checkout, 30-day period that extends an early renewal, live events logged and ignored while `PAYMENTS_LIVE=false`); 13 tests with a fake PostgREST. Checkout creation (the buy button) is the next step and stays behind `PAYMENTS_LIVE`.
   - Owner step: create a Chargily account and add the test keys as secrets.
9. **Storage scout, phase 2:**
   - Rows older than 90 days → parquet → Hugging Face dataset + GitHub Release.
   - Verify counts and checksums, then delete through an owner-approved SQL function.
10. **Premium layer v2:**
    - KPI sparklines (pure SVG), a reliability chart ("when we say 70%, it happens X%"), skeleton loaders, and number count-up done safely (a CSS `@property` counter, never by rewriting React text nodes).

## 5. Idea bank (new, all free). Pick from here when the queue is clear
- **Slip doctor:** paste or photograph a slip, then grade each leg vs the sealed probability and the market, and flag the weakest leg. OCR runs in the browser with Tesseract.js (Apache-2.0).
- **"What would have happened" replays:** if you had followed the AI's value rule since day 1, here is your curve at market price.
- **Rivalry duels:** challenge a friend on one match; the share card says who called it.
- **League pulse heatmap:** where the AI is sharp or blind, by league and market (error ledger).
- **Calm live mode:** a smooth live win-probability line with one-line notes on jumps (goal, red card).
- **Seal receipts:** every prediction gets a short hash and a public verify page (`/verify` exists). Show the receipt on share cards: proof as a brand.
- **Crowd weighting:** each forecaster's weight comes from their proven calibration, shown on their profile as a "trust score".
- **Darja voice notes:** a 20-second daily audio brief made with an open TTS model hosted on Hugging Face Spaces (free CPU), only if the quality is good enough in Darja; test before shipping.
- **Ramadan and AFCON / World Cup modes:** themed contests and schedules for Algerian football moments.
- **Open leaderboard of models:** let outside developers submit predictions through the API and rank them with the same sealing rules. It becomes a research magnet and brings free improvements.
- **Teacher mode for his lives:** a `/learn` page that explains, in Darja, how the AI works, with the real numbers. It turns the audience into believers.
- **Gold quest** (**bar on /me shipped**, `docs/ideas/005-gold-quest.md`, 15/15): a bar on /me showing how far you are from earning Gold for free (picks this month, mean peer score), plus "n players earned Gold this month" on /pricing.
- **Match peek on the static home** (**shipped**, `docs/ideas/006-inline-match-peek.md`, 14/15): first tap on a card on "/" opens an inline sheet from data already loaded; only the second tap costs a Worker request.
- **Offline today** (**shipped 2026-12-10**, `docs/ideas/007-offline-today.md`, 13/15): "/" keeps the last sealed `hadaf_today` answer on the device and shows it with a "no network, last sealed copy at HH:MM" banner when the fetch fails; live scores hidden offline.
- **Remind me at kick-off** (`docs/ideas/011-kickoff-calendar.md`, 13/15): one-tap `.ics` built in the browser from the static match page (sealed verdict + link back to check the result); return visits without sign-up, zero Worker requests.
- **League week recaps** (**part 1 shipped 2026-12-11**, `docs/ideas/012-league-week-recap.md`, 14/15): static `/{lang}/w/{league}-{yyyy}-w{ww}` page per league per Algiers week (≥ 4 sealed picks): every sealed pick, lock time, score, ✓/✗/⏳, honest "X of Y right"; linked from match pages, the `/m/` index and `sitemap-m.xml`. Part 2: keep last week alive past the 10-day feed window.
- **Sealed-pick feeds** (`docs/ideas/013-sealed-feeds.md`, 14/15): static Atom feeds per league (`/feeds/{league}.xml`), entries update from 🔒 to ✓/✗; readers, RSS→Telegram bots and AI crawlers carry the proof back to HADAF.
- **First screen = first pick** (`docs/ideas/028-first-screen-first-pick.md`, 14/15): the top box of "/" becomes the pick itself (biggest match not started, three buttons, the AI's number shown only after the tap); today the duel starts under the bottom bar at 390 px. Proven by `duel_player` / `visit` before and after.
- **RPC speed guard** (`docs/ideas/025-rpc-speed-guard.md`, 13/15): nightly report lists the slowest public `hadaf_*` RPCs from `pg_stat_statements` and opens an issue when one passes 300 ms mean or 25% of DB time, so a slow new query (like `hadaf_trust` at 1.5 s, cached by sql/057) never turns into 500s on a big match night.

## 6. Free infrastructure map (verify the limits before relying on them)
| Need | Free option | Limit to watch |
|---|---|---|
| Web | Cloudflare Workers + static assets | 100k dynamic req/day, 10 ms CPU; static assets unlimited |
| Database | Supabase | 500 MB; egress quota |
| Archive DB | Cloudflare D1 | 5 GB per account, 500 MB per database, daily row caps |
| Files | Cloudflare R2 | 10 GB |
| Big history | Hugging Face datasets | Public is free |
| Compute | GitHub Actions | Free minutes; jobs ≤ 6 h |
| Backups | GitHub Releases | 2 GB per file |
| Payments | Chargily Pay V2 | Fee per transaction, no monthly fee |
| UI patterns | Tremor Blocks, shadcn (MIT) | Copy patterns, keep JS < 150 KB on home |

## 7. Definition of a good session
Ship at least one queue item end-to-end. The owner gets one short Darja message with:
- What changed, in user terms.
- The PR link with exact merge steps.
- At most one owner step (one link, one button).
- What comes next.

Update this file's §1 and §2 when something lands.
