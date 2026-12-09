---
name: hadaf-visual-assets
description: Licence-first rules for every image on HADAF (player faces, crests, posters, backgrounds, avatars): what is allowed, the free sources, the credit format, and the kit-avatar alternative to player photos. Use before adding any image or asset.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Visual assets (tier 1)

## Never
- Real player faces without a licence that allows commercial use (image/personality rights; e.g. Kahn v EA). No scraping of Getty/club/league photos, no "cutouts" of unclear origin, no AI-generated likeness of real people.
- Copying posters, Pinterest/Dribbble shots, game art (FIFA/FC, PES/eFootball) or brand mascots. They are mood boards only.
- Club crests on merchandise or in a way that suggests partnership.

## Allowed (record each in `docs/DATA_SOURCES.md` and on `/credits`)
- **Our own art**: CSS gradients (holo `#E9FFB0 → #B9F0FF → #FFE3A3`), SVG noise, `next/og` cards, the kit avatar.
- **Kit avatar** (default for players): SVG jersey in team colours (ESPN `color`/`alternateColor`), number, short name, position chip.
- **DiceBear** avatars: MIT code; pick CC0 styles (e.g. lorelei, open-peeps, pixel-art-neutral); credit CC BY styles if used.
- **Wikimedia Commons** photos with CC0/CC BY/CC BY-SA, checked per file, credited "Author, licence, link"; respect any personality-rights notice on the file page.
- **Crests/logos** as already served for identification (ESPN), never edited.
- **Free AI models** (Hugging Face) only for abstract textures and backgrounds: no people, no marks.

## Checklist before merging an asset
Source URL · licence · author · where used · credit line added · file stored in `public/` or R2 (no hotlinking of unknown hosts).
