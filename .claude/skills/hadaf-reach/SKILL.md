---
name: hadaf-reach
description: HADAF's reach engine, tier 2: how to bring millions of visitors for free through channels people already use (AI agents via MCP and skills, the owner's own TikTok lives, embeds, open data, search for every sport and language) and turn visitors into players. Also the daily open-source scout rule and the prompt amplifier. Load with hadaf-growth for any traffic task.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Reach engine (tier 2)

Rules from `hadaf-growth` still hold: earned reach, never spam, no fake accounts, no auto-posting in other people's spaces, no betting promotion (Algeria Law 18-05). Everything below is free.

## 1. Be where the questions are asked: AI agents
People now ask Claude, ChatGPT and Cursor "who wins tonight?". HADAF answers *inside* the agent, and every answer carries our link.
- `mcp/hadaf-mcp.mjs`: zero-dependency MCP server (tools `hadaf_today`, `hadaf_match`). Reads `rpc/hadaf_today` with the public key, so it **costs no Worker requests**.
- `public/agent/SKILL.md`: the same as an Agent Skill any agent can load (served at `/agent/SKILL.md`).
- Listing (owner or agent PR, one honest entry each, follow each list's rules): official MCP Registry, Smithery, Glama, mcp.so, awesome-mcp-servers, PulseMCP. Record each in `docs/GROWTH.md`.
- `public/llms.txt` must mention the MCP server and the skill.

## 2. The owner's own audience (largest free lever)
Tikabro has ~800k TikTok followers and goes live daily with 2,000+ viewers. Build for that:
- **Stage page** (`/stage`, idea 008): full-screen view for lives: tonight's top picks, the short link `hadafbro.pages.dev` huge on screen, a live "crowd vs AI" vote counter that viewers move from their phones.
- Every share card already carries the URL; story cards (9:16) fit TikTok.
- Weekly "AI vs Tikabro" challenge: the owner picks on stream, the site seals both, the result is public. That is content that repeats itself every week.

## 3. Every sport, every language, every day (search)
One useful page per match, league, team and day, in ar/fr/en: "<team> vs <team> prediction", "<sport> predictions today". Pages must hold real content (sealed pick, why, form, result after). Use `SportsEvent` JSON-LD, IndexNow and the sitemap. Never thin or duplicate pages.

## 4. Others carry us
Free `/embed` widgets with a visible "by HADAF" link. The open dataset on Hugging Face (`tikabro/hadaf-predictions`) linking back. A WordPress plugin later (owner submits to wordpress.org).

## 5. Make visitors stay and come back
Free picks against the AI, streaks, levels, friend leagues, duels, the ticket wallet, the visitor wishes box. Every share card = an invitation. Measure return rate, not just visits.

## Daily open-source scout (every task, every run)
Before building anything, spend a few searches on what is new and free: GitHub trending and topics (sports-analytics, football-prediction, mcp-server), trendshift.io, Hugging Face trending models/datasets/spaces, Product Hunt "sports", awesome lists. Keep only what is: legal for a commercial site (licence), free, and useful now. Write one line per find in `docs/ideas/SCOUT.md` (date, link, licence, how HADAF could use it). Copy ideas, never code with an incompatible licence.

## Prompt amplifier
When the owner gives an idea, never build it as a one-liner. First rewrite it as a professional spec: goal and the metric that proves it, who it serves, three ambitious versions (small now, bigger next, moonshot), what is free and legal, risks, and the first PR. Keep it in `docs/ideas/` or the current master prompt, then build the "small now" version the same day.
