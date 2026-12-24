# 045 — Blip or outage: cpu-watch tells a 2-minute hiccup from a real fall, and the report counts both
Status: spec 2026-12-24 (nightly run, found while triaging a red `cpu-watch`). Not built.
Score: impact 2/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 3/3 = 14/15
Problem: `cpu-watch` went red at 00:31 UTC on 24/12: `/rankings` 503 five times out of five and one match page 503 four times out of five, each in **0.05–0.09 s** (a fast refusal, not a slow page, and no "Error 1102" text). A manual re-run at 02:28 UTC was all green (30 of 30 in 200). One red with no second look cannot say if fans saw an error for 1 minute or for 2 hours, and a red that clears by itself teaches everyone to ignore red.
Idea: in `cpu-watch.yml`, when a page fails, wait 90 s and hit it 3 more times. Print `BLIP` (recovered) or `DOWN` (still failing), with the status code, the time in seconds and the `cf-ray` / `server` header (to tell a Cloudflare refusal from a Next.js 503). Only `DOWN` turns the run red; `BLIP` stays green but is written to a small `ops/blips.csv` artifact. The nightly report reads the last 24 h of runs and adds one line: "5xx: N blips, M outages (pages …)".
User moment: none on screen; the fan meets fewer broken pages because a real fall turns red at once and gets fixed first, while a blip no longer hides it.
Data / free limits used: GitHub Actions minutes (public repo, free), ~4 extra requests only when a page fails; Workers free 100,000 requests a day (cpu-watch uses ~500).
How we prove it works: after 7 days, the report shows blips and outages separately; every `DOWN` has a fix or an explanation in `docs/AUTOPILOT_LOG.md`. Today's value: 1 red run, cause unknown.
Legal: our own site only; no personal data.
First PR scope: the retry + classification in `cpu-watch.yml`, the CSV artifact, one line in `scripts/autopilot.py`, a test on the classifier with fake curl lines.
Done when: 7 nightly reports carry the 5xx line, and no red `cpu-watch` run clears by itself without a `BLIP` label.
