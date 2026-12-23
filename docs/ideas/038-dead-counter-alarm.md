# 038 — Dead-counter alarm: tell a broken counter from an empty room
Status: spec 2026-12-23 (quality run, with the analyst fallback). Not built.
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 3/3 = 15/15
Problem: the nightly funnel showed **0 visits on 6 days in a row** (16→21/12), then 2. Nobody can tell from the report whether nobody came or the counter (`/s/count.js` → `hadaf_count`, sql/059/061) silently broke. Every V14/V15 decision rests on that number (north star = weekly players), so a dead counter makes the whole plan blind.
Idea: the `smoke` workflow already opens the live home page every few hours. Add one step: after it loads `/`, call `rpc/hadaf_funnel` for today and check that `visit` went up by ≥ 1 within 2 minutes (the smoke visit itself, tagged `ref=smoke` and kept out of the public totals). If it did not, open (or update) one issue "Counter dead" with the step that failed (script not served / RPC refused / row not written). The nightly report prints "counter checked alive N times in 24 h" next to the funnel, so a 0 means an empty room, not a broken pipe.
User moment: none directly; it protects every number the owner reads on his phone.
Data / free limits used: one extra RPC call per smoke run (GitHub Actions free minutes, Supabase free tier), no new table: a `smoke` kind in `daily_counts`, excluded from the funnel sums.
How we prove it works: break the counter on purpose in a PR preview (wrong RPC name) → the guard turns red; on main, "alive" count ≥ 4 per day.
Legal: counts only anonymous daily totals, no personal data, no cookie.
First PR scope: `smoke.yml` step + `daily_counts` kind `smoke` (sql, one line in the check constraint) + `funnel_lines` skips it + tests.
Done when: 7 days of reports carry the "alive" line and no day shows 0 visits without a "Counter dead" issue.
