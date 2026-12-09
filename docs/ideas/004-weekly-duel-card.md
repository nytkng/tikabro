# 004 — "You vs the AI": weekly duel card
Score: impact 3 · free 3 · provable 3 · legal 3 · effort 2 = 14/15
Problem: players only see their own hit rate; the fun is beating the machine.
Idea: every Monday, each player who picked ≥ 5 matches gets a card: their record vs the AI on the *same* matches last week (e.g. 7–5), Brier for both, and their best call the AI missed. One tap to share (next/og, 9:16 and 1:1), with the URL.
User moment: Monday morning push, "You beat the AI 7–5 this week".
Data / free limits: picks + predictions joined by match_id; computed in a nightly SQL view; one cached image per player per week.
Proof: the card links to the player's public profile with the sealed picks.
First PR: SQL view (owner-run) + /me tile; then the share card.
Done when: tile and card render at 390 px with real data.
Status 2026-12-09: shipped as an on-demand card `/api/card/vs/<nick>` (no SQL view needed: profile_calls + predictions), linked from /me and /u/<nick>. Monday push still to do.
