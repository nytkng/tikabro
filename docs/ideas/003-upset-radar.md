# 003 — Upset radar: where the AI and the crowd disagree
Score: impact 3 · free 3 · provable 3 · legal 3 · effort 3 = 15/15
Problem: the most interesting matches are the ones where the AI disagrees with the crowd or the market, but they're buried.
Idea: a rail on home and /go: matches where |AI − crowd| or |AI − market| ≥ 15 points, sealed before kick-off; after the match, a public tally "AI vs crowd on disagreements: 34–21".
User moment: "the AI says the crowd is wrong" is a debate the owner can run live.
Data / free limits: existing crowd_* and mkt_* columns; add `disagree` to `hadaf_today` JSON.
Proof: the tally with n on /ai.
First PR: compute in SQL function, show on /go, tally on /ai.
Done when: shown at 390 px with live data.

Status 2026-12-09: part 1 tally on /ai (#84). Part 2: the static home "/" shows a "⚡ vs the crowd" badge, a filter chip and a details box in the match peek, from `cr`/`cn` added to `hadaf_today` by `sql/038_today_crowd.sql` (owner runs it).
