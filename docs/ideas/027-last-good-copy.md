# 027 — Last good copy: the home keeps working when Supabase chokes
Status: spec 2026-12-20 (after the 08:55 UTC outage: 66% of Data API calls 5xx for 3+ hours, home empty).
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 14/15
Problem: every phone on "/" calls `rpc/hadaf_today` on Supabase directly (anon key). N visitors = N database calls, and when the database is slow the home shows nothing at all. During today's outage the browser kept retrying and added load to a database that was already out of Disk IO.
Idea: a Worker route `/api/today` that answers from the Cloudflare Cache API: fresh copy for 60 s per colo, and when Supabase fails or times out (lib/dbGuard), the last good copy for up to 6 h with a calm line "Live data paused, sealed picks are safe" and the time of the copy. today.js reads `/api/today` first, Supabase second. Sealed rows never change after kick-off, so a stale copy can only lag on live scores, never show a different pick.
User moment: a fan opens HADAF during a database hiccup and still sees today's matches, the sealed AI picks and his duel strip, instead of a blank page.
Data / free limits used: Cache API (free, per colo, no quota on Workers free plan), Workers 100k req/day (already used by the site); cuts Supabase calls from "one per visit" to "about one per minute per colo".
How we prove it works: Supabase edge_logs count of `rpc/hadaf_today` per hour before/after (today ≈ 1,000+/h on a quiet morning); ui390 green while `PV` preview points at a dead database URL; smoke "/" ≤ 2 s with Supabase blocked.
Legal: no change to picks, seals or odds; no betting words.
Next: build after V14-2 counting; reuse lib/dbGuard for the timeout.
