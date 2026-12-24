# 047 — "Who shows our record": the badge's own scoreboard of sites
Status: spec 2026-12-24 (daytime run, growth day). Builds on the record badge (`/api/badge`, PR #227).
Score: impact 2/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 3/3 = 14/15
Problem: the record badge is the only free way we have to earn real links, but today we cannot see whether anyone uses it. The badge is cached 1 h at the CDN, so counting requests to `/api/badge` would miss most views and say nothing about *who* shows it.
Idea: count the click, not the picture. The badge links to `/ai?r=badge`; on that visit the page already knows `document.referrer`. Store only the referring **host** (no path, no query, no IP, no cookie) in a new count kind `badge_from` with the host as label, once per phone per day. Then:
1. The nightly report gets a line «الشارة: N زيارة من M موقع هاد السمانة» with the top hosts.
2. When a host has sent ≥ 3 visits on ≥ 2 different days (not a one-off test), `/ai` lists it under «مواقع تعرض سجلّنا» as a plain link with `rel="nofollow ugc"` — the site owner gets a visible thank-you, other site owners see that showing the record is normal.
3. A site can ask to be removed with one line in the Telegram channel; the list is curated by the rule, never paid, never sold.
Why it is honest: we only show hosts that really sent people; no invented "trusted by" logos, no counts we cannot back.
User moment: an Algerian sports-page owner sees his site named on HADAF's proof page and keeps the badge up.
Data / free limits used: one row per phone per day in the existing anonymous counter (Supabase free plan, a few rows a day); no new service.
How we prove it works: unit test on the host cleaner (drops paths, query, `www.`, our own hosts, `localhost`, IPs); Playwright at 390 px of `/ai` with 0 and 3 hosts (no overflow, RTL right); the nightly report line reads the same number as a SQL count.
Done when: the report shows the line for 14 nights; kill rule: if 0 hosts in 30 days after launch, remove the `/ai` section (keep the count).
