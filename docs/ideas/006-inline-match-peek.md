# 006 — Match peek on the static home (no Worker hop)
Score: impact 2 · free 3 · provable 3 · legal 3 · effort 3 = 14/15
Problem: "/" is now static (0 Worker requests), but every tap on a card opens `/match/[id]`, which is dynamic (~93 KB, ~3 s, one Worker request each). During a live surge, thousands of taps still land on the Worker.
Idea: the first tap on a card on "/" opens an inline peek (bottom sheet) built from data already loaded from `rpc/hadaf_today`: the sealed probabilities, the model version, kick-off countdown or live score, "sealed before kick-off" note, and a "Full match page" button. Only the second tap goes to `/match/[id]`.
User moment: a viewer from the live taps "Mouloudia vs Belouizdad" and sees the AI's sealed 46% instantly, no loading.
Data / free limits: no new data, no new request (same JSON already in the page). Static assets: free and unlimited.
How we prove it works: count of Worker requests to `/match/*` per 1k visits to "/" before vs after (Workers analytics in the Cloudflare dashboard, or a probe sample); target: halve it.
First PR scope: a `<dialog>`-based sheet in `public/s/today.js` (keyboard and back-button close, focus return), ar/fr/en, reduced-motion safe; 390 px screenshots.
Done when: tapping a card shows the peek at 390 px, the second button opens the full page, and no console errors.
