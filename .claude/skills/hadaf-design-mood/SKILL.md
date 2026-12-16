---
name: hadaf-design-mood
description: HADAF's visual language and how to change UI: calm, warm, premium, alive but never futuristic or cyberpunk; tokens, depth, motion rules, RTL and the 390 px check.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Design mood (tier 1)

- **Feel**: quiet private-bank app / good watch face. Depth through light: layered surfaces, hairline lit edges, deep soft shadows, one slow ambient light, fine grain. No neon grids, glitch, sci-fi fonts, cyan glow.
- **Colour roles**: lime `#C6F432` = active/primary, gold `#FFB020` = sealed/premium, red `#FF4D4D` = live, ink on `#0B0C09`. Source of truth: `design-system.html`, `app/globals.css` (premium layer at the end).
- **Motion**: < 1 s, purposeful (enter in order, bars fill, numbers focus, live dot breathes, seal glints). Off under `prefers-reduced-motion` and `html.lite`. Never rewrite React text nodes for count-ups.
- **RTL**: home team on the right; score text must follow team sides; wrap numbers/percent in `<bdi dir="ltr">`.
- **Budget**: home JS < 150 KB; no chart libraries — copy patterns (Tremor/shadcn, MIT) into CSS/SVG.
- **Bold moments** (owner refs, 2026-12-09): calm base, but one bold element per fold is welcome: holo ticket, coloured bento tiles, notch-tab widgets with neon strips. Patterns in `hadaf-premium-ui`; plan in `docs/MASTER_PROMPT_V7_EXPERIENCE.md`.
- **Check**: Playwright screenshot at 390×844 @2x, look at it, fix, then ship.
  - Static home "/" offline: `node scripts/ui-shot.mjs --out <dir> [--scale 2] [--lang ar,en,fr] [--path /]`. It serves `public/` locally, answers every Supabase `rpc/<fn>` from `tests/fixtures/ui/<fn>.json` (real public RPC output; missing → `[]`), greys out outside images, aborts other outside calls and freezes the clock at `tests/fixtures/ui/meta.json` `capturedAt`. It writes `home-<lang>-fold.png` (first screen), `-top.png` (first 3 screens), `-full.png` and `scoreboard-<lang>.png`, prints `scrollWidth` (must equal 390) and console errors, and exits 1 if either is wrong. Read the PNGs before shipping. Refresh fixtures with `select hadaf_today()` / `select hadaf_scoreboard()` (read-only) and update `capturedAt`.
