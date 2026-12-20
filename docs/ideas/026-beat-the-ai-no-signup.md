# 026 — Beat the AI without signing up
Status: built 2026-12-20 (V14-1, owner live request "what is missing honestly").
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 3/3 = 15/15
Problem: 26 accounts ever and 0 fan picks in 7 days. Picking needed an account and a second page; the home only let you look.
Idea: three buttons "who wins in your view?" in the match peek on "/", saved on the phone (localStorage, 14 days), locked at kick-off; a "⚔️ You vs the AI today" strip compares you and the AI only on the same sealed matches; one-tap WhatsApp share with a link back (`?r=duel`).
User moment: a fan opens the site on the bus, taps 3 matches in 20 seconds, and at night sends "I got 3, the AI got 2" to his group.
Data / free limits used: none. No request, no DB write; the result comes from data the home already loads (official settlement `o`, else the final score).
How we prove it works: V14-2 counters (`duel_pick`, `duel_share`) and visits with `ref=duel`; before = 0 picks/week.
Legal: no stakes, no prizes, no odds; no near-miss or loss-chasing copy (test); local picks never called "sealed".
Next: V14-2 counting, V14-4 share card image, V14-5 move phone picks into an account.
