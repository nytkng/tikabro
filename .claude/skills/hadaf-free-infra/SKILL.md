---
name: hadaf-free-infra
description: Map of every free tier HADAF depends on, their limits, and the patterns that keep the site at zero cost: surge mode, storage ladder, caching, GitHub Models for free LLM calls.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Free infrastructure (tier 1)

| Layer | Free tier | Limit to watch | Pattern |
|---|---|---|---|
| Web | Cloudflare Workers | 100k dynamic req/day (then error 1027), 10 ms CPU | Hot pages as static assets (free, unlimited): `/go` reads `rpc/hadaf_today` with the publishable key |
| DB | Supabase | 500 MB, egress | `storage.yml` measures nightly; archive > 90 days when ≥ 70% |
| Archive | GitHub Releases + Hugging Face datasets (`archive.yml`, daily) | Release: 2 GB per file, no total cap; HF free: public best-effort, private 100 GB | two verified copies (sha256) of each day: public = predictions + prob_history (CC BY 4.0) in Release `archive-YYYY-MM` and `tikabro/hadaf-predictions/archive/`; private = ESPN-derived matches in `tikabro/hadaf-archive-private` only |
| Archive (later) | Cloudflare D1 / R2 | 5 GB / 10 GB | only if a query-able archive is needed |
| Compute | GitHub Actions | free minutes | training, probes, reports |
| LLM | GitHub Models via `GITHUB_TOKEN` + `permissions: models: read` | rate-limited per model | nightly report (`autopilot.yml`), summaries; never in the request path |
| Payments | Chargily Pay V2 | per-transaction fee only | Pro subscription later |

Rules: never put a paid call in the request path; every new feature says which free limit it uses and what happens at the limit.
