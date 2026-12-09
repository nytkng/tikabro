---
name: hadaf-lineups
description: How to get teams, line-ups, formations and player metadata for HADAF for free and legally (ESPN public JSON, Wikidata, TheSportsDB limits) and render them as a pitch view with kit avatars. Use for any squad, line-up or player feature.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Line-ups and players (tier 1)

- **ESPN public JSON** (already the main feed): the soccer match summary contains rosters with starters, jersey, position and the formation when the league provides it. Read it server-side, normalise to `{side, formation, players:[{name, short, num, pos, starter}]}`.
- **Timing**: fetch from kick-off −60 min (line-ups published) until full time; cache in Supabase table `lineups` (owner-run SQL) keyed by eid. Never block page render on it; fall back to "line-ups at T-60".
- **Wikidata (CC0)**: nationality, birth date, position, Commons image (licence check per file via `hadaf-visual-assets`). Query with SPARQL from a GitHub Action, store small fields only.
- **TheSportsDB**: free key with tight limits and mostly fan-made images; use for team colours/venue only after a licence check.
- **Render**: `components/Pitch.tsx` SVG, rows from formation ("4-2-3-1" → GK + 4 + 2 + 3 + 1), kit avatar per player, tap → player sheet. Home side on the right in RTL.
- **Never** show injury or personal data beyond what the public source publishes; never invent ratings without labelling them "HADAF form index".
