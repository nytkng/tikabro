# 002 — "Calibration mirror" for every player
Score: impact 3 · free 3 · provable 3 · legal 3 · effort 2 = 14/15
Problem: players see hit rates, not *why* they miss.
Idea: on /me, a reliability strip: "when you're 80% sure you hit 61%". Plus one Darja sentence: "you overrate away favourites" — computed from their sealed picks with confidence (`pick_conf`).
User moment: after a bad weekend, the mirror shows the pattern.
Data / free limits: SQL view over picks + pick_conf, cached per user per day.
Proof: buckets show n; hidden until n ≥ 20.
First PR: SQL view (owner-run) + cockpit tile.
Done when: tile renders with mock data and real data at 390 px.
