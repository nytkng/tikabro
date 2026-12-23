# 041 — "Be a forecaster": a probability slider, scored like the AI
Status: **first version built 2026-12-23** on the match page (phone-only, no account, no leaderboard yet). Next: weekly table with accounts.
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 14/15
Problem: a who-wins button rewards luck; it teaches nothing and looks like every tipster site.
Idea: on any match, the fan can open "my numbers": three sliders (home / draw / away, always summing to 100). After the match the fan gets the same Brier score as the AI, on the same sealed matches, and a calm weekly table "best calibrated fans" (min 10 matches). Phone-only first (like the duel), account optional to keep the score.
User moment: "I said 60 % Algeria, it happened: my score this week 0.48, the AI 0.52."
How we prove it works: share of players who use the sliders; return next week of slider users vs button users.
Legal: no stakes, no prizes; teaches probability (hadaf-forecast-canon §5).
First PR scope: `public/s/forecast.js` (sliders in the peek sheet, localStorage), Brier on the phone from the official outcome, one count kind (sql), tests; leaderboard later with accounts.
