# 039 — Listen to the analysis (🔊 in Darja/French/English)
Status: **built 2026-12-23** (`lib/speak.ts`, `components/ListenButton.tsx`, match page).
Score: impact 2/3 · free 3/3 · provable 2/3 · legal 3/3 · effort 3/3 = 13/15
Problem: many fans follow a match with the phone in hand and don't want to read a probability card.
Idea: one button under the three-way bar; the phone reads a short sentence with the same numbers in natural frequencies ("about 6 times in 10"), says when the pick is sealed, never "guaranteed". Uses the browser's own `speechSynthesis` (no service, no cost, nothing sent anywhere); hidden when the phone has no voice for the language.
How we prove it works: taps per match view. Not counted yet: a new `daily_counts` kind needs an SQL allow-list change (next SQL batch, kind `listen`).
Legal: no betting words (test), no personal data.
