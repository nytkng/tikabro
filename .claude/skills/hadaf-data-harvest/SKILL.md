---
name: hadaf-data-harvest
description: Registry and rules for collecting open sports statistics for every sport for free, 24/7: which datasets are allowed for a commercial site (licence), which are excluded, where raw files go (GitHub Releases, Hugging Face) and how to add a new source.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Data harvest (tier 1)

Workflow: `.github/workflows/harvest.yml` (daily 01:37 UTC) runs `scripts/harvest.py`. It downloads each source with `curl`, writes `manifest.json` (size, sha256, licence) and uploads to the monthly GitHub Release `data-YYYY-MM` (files up to 2 GB; free). Nothing is deleted.

## Allowed now (commercial use OK, attribution required)
| Sport | Source | Licence |
|---|---|---|
| Football | openfootball (football.json, worldcup.json) | Public domain |
| Football | schochastics/football-data (1.2M results) | ODC-BY |
| Cricket | Cricsheet (ball-by-ball JSON) | ODC-BY (check the site's current wording) |
| Baseball | Retrosheet game logs | Free for any use incl. commercial, keep the Retrosheet notice |
| Baseball | Lahman / Chadwick baseballdatabank | CC BY-SA 3.0 (derived databases share-alike) |
| American football | nflverse (play-by-play since 1999, nightly) | Check per dataset; FTN participation data is CC BY-SA 4.0 |
| All sports | ESPN public JSON, TheSportsDB | Already used; terms in `docs/DATA_SOURCES.md` |

## Excluded (do not use on a money-making site)
- Jeff Sackmann tennis (ATP/WTA, Match Charting): **CC BY-NC-SA 4.0, non-commercial**.
- Sports-Reference sites (scraping blocked by their terms).
- Any source without a written licence.

## Add a source
1. Read the licence page; write it in `docs/DATA_SOURCES.md` (URL, licence, attribution, commercial yes/no).
2. Add a line to `SOURCES` in `scripts/harvest.py` with `commercial_ok`.
3. Add the credit to `/credits` (`lib/assetHosts.ts` → `OUR_ART` data line).
4. Use it only through `hadaf-model-lab` (walk-forward) before it touches predictions.
