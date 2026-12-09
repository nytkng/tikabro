---
name: hadaf-growth
description: How HADAF gets traffic for free without the owner's social accounts and without spam: search (SEO, IndexNow, structured data, llms.txt), open data on public hubs, embeds with backlinks, shareable proof cards, open-source presence. Use for any growth task.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Growth engine (tier 1)

Principle: **earned reach, never spam.** HADAF grows because its pages are useful, findable and verifiable. Never auto-post to forums, never buy traffic, never create fake accounts, reviews or comments, never mass-DM. One honest launch post per community, written for that community's rules, posted only by a human.

## Engines (all free)
1. **Search**: `app/sitemap.ts` (matches today+tomorrow, leagues, teams, /go, /value), JSON-LD `SportsEvent` on match pages (`components/JsonLd.tsx`), clean titles per language, `public/llms.txt` for AI search, `.github/workflows/indexnow.yml` (every 3 h, Bing/Yandex/Naver/Seznam/Yep).
2. **Long-tail pages that deserve to rank**: one page per match per language with the sealed pick, the "why", and after the match the result + proof. League pages with the AI's record in that league. Team pages with form. Never thin or duplicated pages.
3. **Open data hubs**: the predictions CSV as a dataset on Hugging Face (`tikabro/hadaf-predictions`) and, later, Kaggle; each with a card linking back. Researchers cite and link.
4. **Embeds**: `/embed` widgets for fan pages and sports blogs, free with a visible "by HADAF" link (backlinks + referrals).
5. **Proof cards**: share images (`app/api/card/*`, story 9:16 idea 001) that carry the URL and the seal hash.
6. **Open source**: README with live demo, screenshots, topics; submit to relevant awesome-lists *by PR that follows each list's rules* (e.g. sports analytics, open data); Hacker News "Show HN" / Reddit posts are owner-only, one each, never automated.
7. **Referral loop**: invite links on slips/duels; a friend joining unlocks a cosmetic badge (no money).

## Measure (free)
Cloudflare Web Analytics (cookieless) or Workers analytics; Bing Webmaster Tools; Google Search Console (owner verifies once). Log weekly in `docs/GROWTH.md`.
