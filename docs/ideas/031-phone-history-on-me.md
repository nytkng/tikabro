# 031 — "Before my account": the phone's old picks on /me, clearly apart from the sealed record
Status: spec 2026-12-22 (written after V14-5 shipped "save my record"). Build after the funnel shows the first `duel_saved` numbers.
Score: impact 2/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 3/3 = 14/15
Problem: V14-5 only seals picks for matches that have not started (that is the rule and it stays). So a fan who played for a week, then made an account, opens /me and sees 1 or 2 picks, not the week he lived. He feels his history was lost and the account looks empty, which is the worst first screen right after sign-up.
Idea: /me reads the same `hadaf_duel_v1` key from the phone (no server call, nothing uploaded) and shows a second, visually quieter block under the official record: "📱 Before your account (saved on this phone only, not sealed): you 9 of 14 · AI 10 of 14". It never mixes into the sealed numbers, the leaderboard, Gold or the open data, and it disappears after 14 days like the phone data itself.
User moment: right after "✅ 3 picks sealed in your account", the fan taps his profile and sees both his first sealed picks and his last week, each with its honest label.
Honesty: two blocks, two labels, two colours; the sealed block is the only one with the 🔒 seal and the /verify link. The phone block says in words that nobody can check it.
Data / free limits used: none on the server (localStorage only, the page already ships `duel.js` through the service worker cache).
Safety: rendered from the phone's own storage with the same escaping as the home strip; no write, no request.
How we prove it works: day-7 return of accounts created from the duel (`duel_saved` cohort) vs before, read from `picks` by account creation week; keep it if it is not worse.
First PR scope: a small client component on /me that reuses `HD.load` + `HD.score` over 14 days, AR/FR/EN strings, a test that the block never adds to the sealed totals, 390 px shot.
Done when: a phone with old picks shows the quiet block on /me under the sealed record, and a phone without them shows nothing.
