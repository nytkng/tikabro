# 040 — Algerian Ligue 1 by the fans (results confirmed by two fans)
Status: spec 2026-12-23. Not built.
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 2/3 · effort 1/3 = 12/15
Problem: ESPN has no Algerian Ligue 1 (`soccer/alg.1` → 404). The Algerian fan's own league is missing, and no free licensed live source exists (openfootball has past seasons only).
Idea: fixtures entered once a week by the owner or trusted fans (date, teams; team names from Wikidata CC0); after full time any signed-in fan can enter the score; a result is "confirmed" when two different accounts agree (three if they disagree), then HADAF settles predictions on it. HADAF predicts these matches with pi-ratings warmed on openfootball history (CC0). Every entry is logged with account and time; nothing scraped from LFP or Flashscore.
User moment: an Oran fan enters MCO 2-1 from the stadium; ten minutes later the match page shows "confirmed by 2 fans" and the AI's sealed pick is settled.
Data / free limits: Supabase rows (a few hundred a season), rate limit per account, existing auth.
How we prove it works: confirmed Algerian results per week; visits from Algeria to those pages; disagreement rate.
Legal: facts (scores) are not protected; we copy no database; moderation and a report button for wrong scores.
First PR scope: sql (fixtures + fan_results + confirm view), one page per round, entry form behind login, tests.
