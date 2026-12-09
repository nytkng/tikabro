# Autopilot log
One line per session: date (Algiers) · PR · what shipped · next.

- 2026-12-08 · #74 · learned value filter on /value (walk-forward, gated) · premium layer
- 2026-12-08 · #75 · premium visual layer (depth, light, calm motion) · V5 plan
- 2026-12-08 · #77 · storage scout phase 1 (DB at 94.8 MB / 500 MB, 19%) · surge mode
- 2026-12-09 · #79 · /go static live page (zero Worker requests) · tests
- 2026-12-09 · #80 · unit tests in CI; active-players KPI fix · skills backbone + autopilot
- 2026-12-09 · #83 · line-movement chart now ends at the number shown on the tiles (no more 36% vs 37%) · idea 004 weekly duel card
- 2026-12-09 · #84 · /ai: AI vs the crowd on disagreements (idea 003, part 1) · next: disagreements on /go
- 2026-12-09 · #85 · money step 1: lib/plans.ts (who can use what, proof always free), sql/037 subscriptions + pay_events, /pricing in ar/fr/en from one source; no payments · idea 005 gold quest
- 2026-12-09 · #86 · home lighter after an Error 1102 (CPU limit): 18 full matches instead of 36, live refresh every ~2 min and paused after 20 min idle; probe prints page weight · next: static home shell (surge mode §4.1)
- 2026-12-09 · #87 · "/" is a static page (0 Worker requests, Cloudflare static assets); full home at /home; signed-in players go straight to /home · next: /live and /creator shells
- 2026-12-09 · #88 · gold quest bar on /me (how far from earning Gold free this month) · idea 006 match peek on static home
- 2026-12-09 · #89 · match peek on the static home: first tap opens a sheet (sealed %, score, model, right/wrong) from data already loaded, 0 Worker requests; second tap opens /match · next: Worker requests alarm
- 2026-12-09 · #90 · static home: ⚡ AI vs the crowd badge, filter and peek box (idea 003 part 2), needs sql/038 · next: Worker requests alarm
- 2026-12-09 · #91 · ui390 workflow: 6 live pages at 390 px after each deploy (no side scroll, no JS errors, table in the job summary) · next: Worker requests alarm
- 2026-12-09 · #92 · fixes from the first ui390 run: static home 445 px → 390 px, bottom nav on /home; /ai hydration #418 logged as known · next: find the /ai hydration cause
- 2026-12-09 · #93 · Worker scout workflow (requests today, errors, CPU p99 every 2 h; alarm at 70k) — waits for owner secret CF_API_TOKEN · next: /ai hydration cause
- 2026-12-09 · #94 · "me vs the AI" weekly share card /api/card/vs/<nick> (idea 004), linked on /me and profiles · next: Monday push for it
- 2026-12-09 · #96 · DATA_SOURCES.md §4: schochastics (ODC-BY), TipsAudit (CC BY 4.0), StatsBomb (blocked until LICENSE.pdf read), Tremor (patterns only) · next: TipsAudit benchmark on /ai
- 2026-12-09 · #97 · daily brief on /me (form for all; weakest league + today's strongest sealed value for Gold), /value board shared in lib/valueBoard.ts · next: TipsAudit benchmark when a newer export lands
- 2026-12-09 · #98 · /go now forwards to the static home "/" (keeps the old live link); sitemap/llms.txt point to "/" · next: owner decision on /value (14% won, −75% in 30 days)
- 2026-12-09 · #99 · seal receipt link in the static peek (/verify?q=<match>) · next: owner answer on /value
- 2026-12-09 · #100 · quality: tests for the comment filter and saved slips (+9); comment filter now blocks "الرهان/والرهان/بالرهان" and spaced brands ("1 x bet"), stops flagging dates like 09.12.2026 as phones; tests can import lib files with extensionless imports (tests/_load.ts) · idea 007 offline today · next: idea 007
- 2026-12-09 · #101 · fix Error 1102 (Worker CPU limit) seen by the owner: /ai league table top 15 (+ /ai?all=1), bubbles top 30, trust list 12, RPCs cached 5 min (failures not cached), 92-day rows 30 min; /home 12 full matches (was 18) and 15 league links (was 25); probe prints heaviest sections · next: measure /ai and /home weight after deploy
- 2026-12-09 · #102 · sealed ticket story card /api/card/ticket/<match> (idea 001) + button on match page; V7 experience prompt; skills premium-ui, visual-assets, lineups · next: ticket wallet /me/tickets
- 2026-12-09 · #103 · line-up pitch: kit avatars in real team colours (ESPN color/alternateColor, contrast + clash checks, gold GK, name pills) · owner kept /value visible; next: ticket wallet /me/tickets
- 2026-12-09 · #104 · ticket wallet /me/tickets: every sealed pick as a ticket (open / won holo / lost), you vs the AI, story link; link from /me · next: bento cockpit tiles
- 2026-12-09 · #105 · /me bento tiles (Level + progress, hit rate, streak, points, peer) in colour, ref 3 · next: rankings tabs Friends/Club/Global
