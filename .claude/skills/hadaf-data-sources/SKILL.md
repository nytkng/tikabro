---
name: hadaf-data-sources
description: Rules and registry for bringing any outside data into HADAF: licence check first, allowed vs forbidden sources, how to record a source and how to ingest it for free.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Data sources (tier 1)

1. **Licence first.** Before using a source, write it in `docs/DATA_SOURCES.md`: URL, what, licence/terms, attribution text, allowed use. No licence → don't ingest.
2. **Forbidden to scrape** (terms): Sofascore, FlashScore, Blogabet, OddsPortal, bookmaker sites.
3. **Approved / candidates** (verify again before use): schochastics/football-data (ODC Attribution), openfootball (public domain), TipsAudit predictions on Hugging Face (CC BY 4.0), StatsBomb Open Data (attribution), football-data.co.uk (check terms; store derived parameters only), ESPN public JSON (already used), TheSportsDB (already used).
4. **Ingest pattern**: GitHub Action downloads → Python fits → writes *small* parameter tables to Supabase (service key secret) → raw files to a Hugging Face dataset. The Worker never downloads big files.
5. **Attribution** goes on `/ai` and in the open-data README.
