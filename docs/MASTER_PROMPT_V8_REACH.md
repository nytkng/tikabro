# HADAF Master Prompt V8: Reach

> The owner's words (2026-12-09), amplified: "I want the site to get a lot of traffic, millions of users, in a smart way, from everywhere people like predictions for every sport in the world, without me paying anything, and make visitors want to interact. Use open source from everywhere, every day. Make the security strong. Turn my ideas into bigger, professional plans."

## North star
**Become the default answer to "who will win?": on Google, inside AI assistants, on TikTok lives and on fan sites, for every sport, in Arabic, French and English, for free, with proof.**

North-star metric: **weekly returning players** (people who made at least one pick this week and one last week). Supporting metrics: organic visits, visits from AI agents (referrer or `?src=mcp`), short-link visits during lives, embeds live, dataset downloads.

## Why HADAF can win (the moat)
1. **Proof:** every pick is sealed before kick-off in a hash chain. Competitors show only wins; we show everything. Trust is the product.
2. **Every sport:** 11 team sports + UFC, tennis, golf, F1, racing, fetched 4 weeks ahead.
3. **Open:** open data (CC BY), open code (AGPL), open MCP server. Others build on us and link back.
4. **A creator with an audience:** the owner's ~800k TikTok followers and daily lives.

## The five engines (build in this order)
| # | Engine | Small now (this week) | Bigger next | Moonshot |
|---|---|---|---|---|
| 1 | **AI agents** | MCP server + Agent Skill (done, PR V8-1); listed on MCP Registry, Smithery, Glama, awesome-mcp-servers | `?src=mcp` tracking; tool `hadaf_record` (the AI's public hit rate) | HADAF as the default sports tool in agent marketplaces |
| 2 | **Lives** | `/stage` page (idea 008) | "AI vs Tikabro" weekly, sealed | Live crews with season tables |
| 3 | **Search** | match/league/team pages in 3 languages with real content | "today's <sport> predictions" hub per sport and language | Every match on earth has a HADAF page before kick-off |
| 4 | **Others carry us** | `/embed` with "by HADAF" | WordPress plugin, Blogger/Notion embeds | Fan sites across North Africa run HADAF widgets |
| 5 | **Stay and return** | picks, streaks, levels, wishes box | friend leagues, duels, weekly cards | A social network of forecasters, ranked by proof |

## Hard rules (unchanged)
Zero cost. No spam, no fake accounts, no auto-posting in other people's spaces. No betting, stakes, prizes or affiliate links (Algeria Law 18-05). Never a prediction after kick-off. Secrets only server-side. Every change through a PR with green checks.

## Security baseline (2026-12-09)
- Repo is public; history scanned (335 commits): **no secret ever committed**. The only key in code is the publishable key, which is public by design and read-only.
- `sql/041`: the public key can now run only `hadaf_today` and `hadaf_wishes`; all other SECURITY DEFINER functions are service-role only; search_path pinned on every function.
- CI on every PR: Semgrep (code), Gitleaks (secrets), dependency audit, unit tests.
- Next: move `pg_net`/`pg_trgm` out of `public` (needs care), Dependabot + GitHub secret scanning (owner toggles), a weekly advisor check in the autopilot.

## Daily open-source scout
Every run starts with a few searches (GitHub trending/topics, trendshift, Hugging Face trending, Product Hunt) and logs finds in `docs/ideas/SCOUT.md`. Skill: `hadaf-reach`.

## Prompt amplifier
Every owner idea becomes a spec with: goal + metric, three sizes (now / next / moonshot), free + legal check, risks, first PR. Then the small version ships the same day.
