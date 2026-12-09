---
name: hadaf-premium-ui
description: The component patterns that make HADAF feel premium (ticket cards, bento tiles, notch-tab widgets, holo gradient, pitch view, segmented leaderboards) and how to build them for free in CSS/SVG/next-og. Use for any new screen or card.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Premium UI patterns (tier 1)

Base mood: `hadaf-design-mood` (calm, dark, depth). These are the **bold moments**; at most one per screen fold.

| Pattern | Rules | Reference implementation |
|---|---|---|
| Sealed ticket (holo boarding pass) | notches at the tear line, dashed tear, barcode drawn from the seal hash, the URL printed | `app/api/card/ticket/[id]/route.tsx` |
| Bento tiles | 4–5 tiles, each one colour (lime, gold, sky `#B9F0FF`, lilac `#D9C8FF`, coral `#FFB3A3`), dark ink on the tile, one big number, one line of context, a share icon top-right | `/me` cockpit (to build) |
| Notch-tab widget | black card with a folder tab top-left, big light numerals (Barlow Condensed), one neon strip carrying the data | countdown, live strip, confidence |
| Segmented leaderboard | Friends / Club / Global pill switch; your rank big; "Top x%" | `/rankings` |
| Pitch view | SVG pitch, formation string to rows, kit avatars, home team on the right in RTL | `components/Pitch.tsx` (to build) |
| Stories row | round avatars of today's top forecasters, ring = streak | home (later) |

Rules: build with Tailwind/CSS/SVG only (no UI library > 10 KB), share cards with `next/og` (satori: flexbox only, no `inset`, no unsupported glyphs like ✓ — draw them), 390 px screenshot check, `prefers-reduced-motion` respected, RTL mirrored.
