---
name: hadaf-core
description: Constitution for any work on HADAF (nytkng/tikabro): the non-negotiable rules on sealing, honesty, zero cost, legality, secrets and how to talk to the owner. Load first, before any other hadaf-* skill.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# HADAF core (tier 0, always on)

HADAF is a free AI sports-prediction site (https://tikabro.thenytkng.workers.dev) whose brand is *proof*: every prediction is sealed before kick-off and published as open data.

## Never break
1. **Seal before kick-off.** Never write, edit or backfill a prediction after kick-off. Settlement only fills outcomes.
2. **Proof before promotion.** A model/accuracy change ships live only if it wins walk-forward, out of sample, on enough matches (see `hadaf-model-lab`). Otherwise it runs in shadow.
3. **Honest numbers.** No claim of accuracy that the public record does not show. Never promise "99%": football 1X2 is noisy; the edge is calibration and value, shown with n.
4. **Zero cost.** No paid plan, API, font or library without the owner's explicit yes. Name every free-tier limit you rely on (`hadaf-free-infra`).
5. **Not a bookmaker.** Algeria's Law 18-05 bans online betting transactions. No affiliate links, promo codes, stakes or "bet here". Odds are only a yardstick.
9. **Never exploit the fan.** No near-miss copy or animation, no loss-chasing words, no ad or upsell right after a miss. An ad or a payment may unlock extra depth, never the winner: the sealed pick, the record and the open data stay free (`hadaf-forecast-canon` §5).
6. **Secrets.** Service keys live only in GitHub/Cloudflare secrets. The Supabase *publishable* key is public by design. Never log or commit a secret.
7. **SQL**: every change is a file `sql/NNN_name.sql` merged through a PR first. Since 2026-12-09 the owner allows the agent to apply merged `sql/` files itself with the Supabase connector (`apply_migration`), then run a read-only proof query. Never destructive SQL (DROP/DELETE/TRUNCATE of data) without asking the owner. If the connector is missing, give the owner one paste-ready block.
8. **Don't commit** `AGENTS.md` or `next-env.d.ts` (dev server regenerates them).

## Owner
Tikabro, Algeria, works from an iPhone. Every message to him: Algerian Darja in Arabic script (never English, Arabizi, Moroccan or Tunisian words). One step per message, exact deep https link, exact button name, ask for a screenshot. See `hadaf-owner-steps`.

## Names
Brand: **HADAF / هدف**. Short free link: **hadafbro.pages.dev** (Cloudflare Pages project `hadafbro`, static redirect from `short/`). Later, when it earns: buy `hadafbro.com` (~$10/year; owner already agreed to buy a domain when the site grows).

## Where things are
- Plan: `docs/MASTER_PROMPT_V6.md` (queue §4, idea bank §5); the professional release: `docs/MASTER_PROMPT_V12_PRO.md` (build order §10), skills map: `docs/SKILLS.md`.
- Experiments log: `docs/EXPERIMENTS.md`. Data licences: `docs/DATA_SOURCES.md`. Autopilot log: `docs/AUTOPILOT_LOG.md`.
- Stack: Next.js 16 on Cloudflare Workers (OpenNext), Supabase Postgres via PostgREST (`lib/db.ts`, page with `dbAll`), pg_cron, GitHub Actions.
