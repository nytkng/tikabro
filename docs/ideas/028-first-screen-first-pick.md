# 028 — First screen = first pick
Status: shipped 2026-12-23 with the V17 home (`stage()` in today.js). Original spec, 2026-12-21: Build after V14-3, or earlier if the first week of counts shows played / visits under 5%.
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 14/15
Problem: at 390×844 the first screen of "/" holds the arena box, the seal line, the 24 h pulse and two rows of chips. The one action V14 is built on ("⚔️ Can you beat the AI?") starts under the bottom bar, and picking takes three steps: scroll, open a match, tap a team. Most fans never see it.
Idea: the top box becomes the pick itself. Today's biggest match that has not started, two crests, the kick-off time and the three buttons "who wins in your view?" right there (same `HD.set`, same lock at kick-off). After the tap: "Your pick is saved. The AI says 61%" (sealed or "not sealed yet", said plainly), then the next match slides in, up to 3. The arena numbers and the 24 h pulse move just under it. Fans who already picked 3 today see the "You vs the AI" strip there instead.
User moment: a fan opens the link from a WhatsApp group and has played in 3 seconds, without scrolling and without an account.
Honesty: the AI's number shows only after the fan's own tap, so his pick is his own; no "almost", no streak pressure, no odds.
Data / free limits used: the `hadaf_today` rows already loaded, `public/s/duel.js`, `public/s/count.js`. Zero new requests, zero DB writes.
How we prove it works: `duel_player` / `visit` in the nightly funnel (sql/059), 7 days before vs 7 days after, written in the log with n. Under 100 visits a week we say "too few to tell".
First PR scope: `firstPick(l)` in today.js (choice of match = the existing `heroOf` order limited to matches that can still be picked), the box in index.html CSS, AR/FR/EN copy, tests (never offers a started match, max 3, falls back to today's box when nothing is left), 390 px shots before / picked / none left.
Done when: the three buttons are fully visible on a 390×844 first screen in AR and EN with no horizontal scroll, and the before/after ratio is in the log.
