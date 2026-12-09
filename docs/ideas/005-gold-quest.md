# 005 — Gold quest: earn Gold for free, with a visible path
Score: impact 3 · free 3 · provable 3 · legal 3 · effort 3 = 15/15
Problem: /pricing now says Gold can be earned free (division Gold on /me), but nobody sees how far they are. A hidden rule doesn't motivate anyone.
Idea: a small bar on /me: "Gold quest: 6/10 sealed picks this month · average peer score 0.4 / 1.0 needed". When both are met, `planOf(subs, now, earnsGold(division))` returns Gold and the badge lights (gold seal glint, < 1 s, off under reduced-motion). Copy in Darja: "باقي 4 توقعات و 0.6 نقطة وتولي ذهبي بلاش".
User moment: a viewer on the owner's live opens /me after sealing a pick and sees "you're 2 picks from Gold". It rewards skill, not money, and gives the live a goal to chase together.
Data / free limits: existing peer values already loaded on /me (`divisionOf` in lib/badges); `earnsGold` + `planOf` from lib/plans.ts. No new SQL, no new request (same page render).
How we prove it works (number shown to users): count of players who earned Gold this month, shown on /pricing next to the Gold card ("12 players earned Gold this month"), from the same peer data.
First PR scope: pure `goldProgress(vals)` in lib/plans.ts (n needed, mean needed) + tests; the bar on /me at 390 px; the counter on /pricing behind a 1-hour memo.
Done when: a test player with 6 picks sees the right remaining numbers, screenshot at 390 px, and the /pricing counter shows n.
