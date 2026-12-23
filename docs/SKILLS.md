# HADAF skills: the backbone

HADAF does not run a swarm of agents. It runs **one general agent (Claude) with skills**: folders with a `SKILL.md` that package our rules and know-how and load only when the task needs them. Format: the open Agent Skills standard (agentskills.io); they live in `.claude/skills/` so any Claude Code session on this repo picks them up.

```
tier 0  hadaf-core ............ constitution: seal, proof, zero cost, legal, secrets, owner language
          │
tier 1  hadaf-ship ............ branch → PR → checks → merge → verify → log
        hadaf-model-lab ....... walk-forward, gates, shadow mode, experiments log
        hadaf-data-sources .... licence-first data intake
        hadaf-free-infra ...... free tiers, limits, surge mode, storage ladder, GitHub Models
        hadaf-design-mood ..... calm premium UI, motion, RTL, 390 px check
        hadaf-owner-steps ..... Darja, one step, deep links, screenshots
        hadaf-growth .......... free, earned traffic: search, IndexNow, open data hubs, embeds, proof cards
        hadaf-reach ........... tier 2: AI agents (MCP + skill), owner's TikTok lives, every sport/language, daily open-source scout, prompt amplifier
        hadaf-money ........... Silver/Gold/Diamond, Chargily (DZD), global merchant of record, what we never sell
        hadaf-security ........ secrets, RLS, webhooks, rate limits, scans, privacy
        hadaf-premium-ui ...... ticket cards, bento tiles, notch widgets, pitch view (bold moments)
        hadaf-visual-assets ... licence-first images: no unlicensed faces, kit avatars, credits
        hadaf-lineups ......... free line-ups/formations (ESPN, Wikidata) → pitch view
        hadaf-data-harvest .... licensed open stats for every sport, daily to GitHub Releases
        hadaf-forecast-canon .. the books and papers on prediction + fan psychology → model, metric and copy rules
        hadaf-ux-benchmark .... professional patterns from the best sites, never copied, never betting UI
          │
tier 2  hadaf-evolve ........... never-stop pacing by a 0-100 site score; wishes first
        hadaf-idea-engine ..... signals → scored ideas → specs in docs/ideas/
        hadaf-autopilot ....... the nightly loop that uses all of the above
```

## How it runs by itself (all free)
| When | Who | What | Cost |
|---|---|---|---|
| 02:17 UTC nightly | GitHub Actions `storage.yml` | measures DB size, opens an issue at 70% | free minutes |
| 01:37 UTC daily | GitHub Actions `harvest.yml` | downloads licensed open sports datasets to the monthly Release | free |
| every 3 h | GitHub Actions `indexnow.yml` | pushes sitemap URLs to Bing, Yandex, Naver, Seznam, Yep | free |
| 04:07 UTC nightly | GitHub Actions `autopilot.yml` | reads health + last 7 days of sealed results, asks GitHub Models (free tier, `GITHUB_TOKEN`) for anomalies and 3 ideas, posts the "Autopilot report" issue | free, rate-limited |
| nightly (Algiers night) | Claude scheduled task | runs `hadaf-autopilot`: fixes, ships one PR, writes one new idea spec, logs, leaves a Darja note | uses the owner's Claude plan, no extra money |
| every PR | `tests.yml`, `security.yml`, Workers Builds | gates | free |

What still needs a human: merging when the session may not merge, running SQL in Supabase, adding secrets. The loop prepares these as one-tap steps.

## Adding a skill
Copy any folder, keep `name` = folder name, write a `description` that says *when* to use it, keep the body short (< 5k tokens) and move long material to `references/`. Add it to the tree above.

## Where skills are discussed and shared (open)
agentskills.io (spec + validator `skills-ref`), github.com/agentskills/agentskills, github.com/anthropics/skills (reference skills), skills.sh and skillmd.com (registries), community lists such as VoltAgent/awesome-agent-skills. Read others for patterns; don't import a skill that runs remote code without reading it.

## Specialist agents (`.claude/agents/`, since V12)
Subagents the main agent can call for one narrow job, each loading its skills first: `hadaf-forecaster` (one model experiment, walk-forward, never ships alone), `hadaf-ux-critic` (390 px review, ranked fixes, no edits), `hadaf-data-scout` (licence check → a `DATA_SOURCES.md` row). They learn by writing results to `docs/EXPERIMENTS.md`, `docs/DATA_SOURCES.md` and the research files in `docs/research/`.

**V18 (2026-12-23):** `hadaf-architect` decides what the scheduled runs do with no order from the owner. Agents: `hadaf-search-gardener`, `hadaf-loop-engineer`, `hadaf-rival-watch`. Daily watcher without any AI: `.github/workflows/seo-guard.yml`.
