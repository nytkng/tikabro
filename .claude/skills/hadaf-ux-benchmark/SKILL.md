---
name: hadaf-ux-benchmark
description: How HADAF borrows professional UI/UX patterns from the best sports and forecasting sites (FotMob, SofaScore, Opta Analyst, The Open Model, Metaculus, GJ Open, open-source dashboards) without copying them and without betting patterns. The P1 pattern list, the legal "never adopt" list, and how to run a new benchmark. Load with hadaf-design-mood for any new screen.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# UX benchmark (tier 1): look like the best, stay ourselves

Full catalogue with sources: `docs/research/2026-12-16-ui-benchmark.md`. Live gaps on our own site: `docs/research/2026-12-16-ui-audit.md`. Plan: `docs/MASTER_PROMPT_V12_PRO.md`.

## 1. Rules
- **Patterns, never copies**: no text, art, icons, logos, layouts traced pixel by pixel, or code from another site. Open-source code only if its licence allows (MIT/Apache), with credit in `/credits`.
- **Never adopt betting patterns** (Law 18-05): odds next to probabilities, odds tabs, value or edge checkers, parlays, bookmaker logos, bonuses, "bet smarter" copy, accuracy claims with no record.
- **Our edge goes on every surface**: the seal strip (time, hash, verify) and the ✓/✗ stamp after full time. No competitor seals each match.
- Arabic RTL first, 390 px first, CSS/SVG only, `hadaf-design-mood` tokens.

## 2. The 12 P1 patterns (build order in V12 §10)
1. Track record = fractions + Brier + a baseline ("199/403 · Brier 0.612 · random 0.667").
2. Calibration chart: one dot per bin sized by n, the diagonal, a "view as table" toggle.
3. Match top: sticky compact header, one 3-way bar, one verdict line, "why this number?".
4. Seal strip + post-match stamp on every card.
5. Line-ups pitch with player names, numbers, subs, bench, absences (kit avatars, no unlicensed photos).
6. Form strip (last 5) + head-to-head bar.
7. Stats comparison bars after kick-off.
8. Home grouped by league, collapsible, followed and Algerian leagues pinned, compact rows.
9. "Algerians abroad" strip.
10. Fan vote with no stake, then crowd vs AI vs result.
11. Share card per stage (before: sealed ticket; after: stamp) + WhatsApp/Facebook/Telegram sheet.
12. Bottom tab bar + full-screen search (AR/FR/Latin spellings) + follow stars.

## 3. Where competitors are weak (keep beating them)
They hide misses, their numbers are not time-locked, they sell betting, they are dense desktop tables full of jargon, and none is Arabic-first with Algerian leagues. The closest rival in spirit is **The Open Model** (open source, CC BY, shows misses): no per-match seal, English only, has betting tools.

## 4. How to run a new benchmark (one per month, or before a big screen)
1. Pick the screen (e.g. the league page). List 3–5 sites that do it best.
2. Read the live pages (Firecrawl scrape or the web-fetch agent); note the pattern, the site URL and why it works. Mark anything you could not see live as "unverified".
3. Add the new patterns to the research file (new dated section), never the competitor's text.
4. Turn the top 1–3 into a spec in `docs/ideas/` (score with `hadaf-idea-engine`), then build one per PR with a 390 px AR + EN screenshot.
