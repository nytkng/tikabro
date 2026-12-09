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
| Archive | Cloudflare D1 / R2 | 5 GB / 10 GB | read-mostly archives, parquet snapshots |
| History | Hugging Face datasets | public is free | raw history, open-data releases |
| Compute | GitHub Actions | free minutes | training, probes, reports |
| LLM | GitHub Models via `GITHUB_TOKEN` + `permissions: models: read` | rate-limited per model | nightly report (`autopilot.yml`), summaries; never in the request path |
| Payments | Chargily Pay V2 | per-transaction fee only | Pro subscription later |

Rules: never put a paid call in the request path; every new feature says which free limit it uses and what happens at the limit.
