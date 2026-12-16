# 018 — Live "AI line": the win chance moving through the match, next to the sealed number
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 14/15
Problem: competitors feel alive during a match (FotMob momentum, Opta live win probability); HADAF's match page is still during play: the sealed number, a score and a minute. V13 §0 row 2 (live feel) can only reach 3 with an in-play visual.
Idea: on a live match, a thin SVG line under the score: the model's in-play win chance recomputed every minute from the score and the minute (simple Poisson on the remaining time from the sealed expected goals), drawn from kick-off to now, with the **sealed pre-match number fixed as a gold dot at 0'** that never moves. Label: «التقدير الحي (ما يبدّلش التوقع المختوم)». After full time the line freezes and the ✓/✗ stamp lands on it.
User moment: a fan following Al Nassr at 70' sees the line climb from 6 to 9 in 10 after the second goal, and the gold dot reminds him what the AI sealed before kick-off.
Data / free limits used: the score and clock we already poll every 60 s; expected goals from the sealed Dixon–Coles grid; computed in the browser (no Worker, no new table). Nothing written to the DB, so no sealing rule is touched.
How we prove it works: the live line's own Brier at 15', 30', 60', 75' on settled matches (computed offline from prob_history), shown on /ai; success = more time on live match pages (4 weeks).
First PR scope: `lib/inplay.ts` (pure: remaining-time Poisson from λ and score; tests), SVG line on the match page and in the peek sheet, copy rules from hadaf-forecast-canon §4.
Done when: tests pass; 390 px AR/EN screenshots of a live match; the line never replaces or edits the sealed number.
Legal: a forecast curve, not odds; no betting words; the sealed pick stays untouched.
