# HADAF V13: master prompt for the premium, "alive" dashboard (ahead of every competitor)

> Owner brief (2026-12-16): *Upgrade the user interface and dashboard to a premium one, with open-source ideas that upgrade my layout style and give more alive vibes for customers, while staying on the free plan. Compare it to what other sites are doing so we are ahead of the game, and don't stop until ours is better in every way. Write a big prompt of what you need, and do it.*
>
> V13 is the **visual and dashboard layer** of V12 (`docs/MASTER_PROMPT_V12_PRO.md`). V12 keeps the trust, data and player work; V13 decides how everything looks, moves and feels. Read with `hadaf-core`, `hadaf-design-mood`, `hadaf-premium-ui`, `hadaf-ux-benchmark`, `hadaf-forecast-canon` §4–5. Evidence: `docs/research/2026-12-16-ui-benchmark.md` and `docs/research/2026-12-16-ui-audit.md`.

---

## 0. The scoreboard: HADAF vs the market (2026-12-16 → target)

Score each row 0–3 (0 = missing, 3 = best in class). "Now" is HADAF today; the right column is what wins the row. A row is **won** when HADAF is ≥ the best competitor.

| # | Dimension | FotMob | SofaScore | Opta Analyst | The Open Model | Forebet / 180score | HADAF before V13 | HADAF target | How we win it (free) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Today list density and grouping | 3 | 3 | 1 | 2 | 2 | 1 (120 tall cards, 30,000 px) | 3 | Compact rows grouped by league, big leagues first, collapsible, remembered per viewer **(shipped in V13-1: page height 30,500 → 6,400 px)** |
| 2 | Live feel | 3 | 3 | 1 | 0 | 1 | 1 | 3 | Live Now rail, breathing red edge, minute, "with / against the AI right now" (provisional) **(V13-1)**; next: live win-probability line on the match page |
| 3 | Navigation on a phone | 3 | 3 | 1 | 1 | 1 | 1 (14 header links, floating CTA covering content) | 3 | Bottom tab bar with live count **(V13-1)**; next: search sheet, follow stars |
| 4 | Proof of honesty | 0 | 0 | 1 | 2 | 0 | 3 | 3 | Seal strip, ✓/✗ stamps on every finished row **(V13-1)**, public misses; keep it on every surface |
| 5 | Probability clarity | 1 | 1 | 2 | 2 | 1 | 2 | 3 | One number per match (V12 1.1), favourite in lime + others grey (no "away = red") **(V13-1)**, "7 in 10" copy |
| 6 | Match page depth | 3 | 3 | 2 | 2 | 1 | 1 | 3 | Tabs, line-ups pitch with names, form strip, H2H bar, stats bars (V12 Phase 3–4) |
| 7 | Players | 3 | 3 | 2 | 0 | 0 | 0 | 3 | `players_map` (Reep + Wikidata, Arabic names), tappable names, `/player` pages (V12 Phase 4) |
| 8 | Track-record dashboard | 0 | 0 | 1 | 3 | 0 | 2 | 3 | Fractions + Brier + baseline + calibration chart, fan-first hero (V12 §8, item 14) |
| 9 | Personal dashboard | 2 | 2 | 0 | 0 | 0 | 1 | 3 | `/me` v2: my record vs the AI, streak without near-miss hype, followed teams first |
| 10 | Arabic / RTL first | 2 | 2 | 0 | 0 | 0 | 2 | 3 | Darja copy, Arabic team and league names from Wikidata (V12 item 10) |
| 11 | Speed on a weak network | 2 | 2 | 1 | 2 | 1 | 3 | 3 | Static home, offline copy, < 150 KB JS; keep |
| 12 | Clean of betting | 1 | 1 | 2 | 1 | 0 | 1 (betting words on /slip, /value) | 3 | V12 1.2: remove odds input, EV, bookmaker names; rename menu |
| 13 | Shareability | 3 | 2 | 2 | 1 | 1 | 2 | 3 | Stage share cards (before: sealed ticket; after: stamp), WhatsApp first |
| 14 | Delight (motion, depth, one bold moment) | 2 | 2 | 2 | 1 | 1 | 1 | 3 | Match of the day hero with warm gold light **(V13-1)**, seal glint, bars that fill, view transitions; all off under reduced motion |

Running total: before V13 = 21/42 · after V13-1 = about 28/42 · target = 42/42. The autopilot re-scores this table at the end of every UI PR and writes the new total in `docs/AUTOPILOT_LOG.md`.

## 1. Design principles (premium = calm base + one bold moment + motion with a purpose)

1. **Calm base**: dark warm surfaces, hairline lit edges, deep soft shadows, one slow ambient light (`hadaf-design-mood`). No neon grids, no glitch, no sci-fi fonts.
2. **One bold moment per screen**: on "/" it is the **Match of the day** (gold light). On the match page it will be the seal ticket. Never two.
3. **Alive, not busy**: live rows breathe (red edge, 2.4 s), live minute and score update every 60 s without replaying the entrance animation (`.calm`), bars fill once, numbers never count up in React text nodes.
4. **Density like a pro app**: a match is one 66 px row (status · two teams · AI chip). Details live one tap away (the peek sheet, then the full page).
5. **Colour has one meaning each**: lime = the AI's favourite and "right", red = live and "wrong", gold = sealed / premium / match of the day, grey = everything else. The away team is never red again.
6. **Honest by design**: the provisional "with the AI right now" mark only for a non-level score, never counted; sealed and not-yet-sealed look different (🔒 vs ⏳); misses are as visible as hits.
7. **Free and light**: CSS + SVG only, no library, no font download beyond what we ship, home JS under 150 KB, everything off under `prefers-reduced-motion` and `html.lite`.

## 2. Open-source patterns we borrow (patterns, not code, unless MIT/Apache with credit)

| Pattern | Seen in | Where it goes |
|---|---|---|
| League-grouped compact rows with sticky headers | FotMob, SofaScore web | "/" **(V13-1)** |
| Horizontal live rail with snap | FotMob "Live" strip, Apple Sports | "/" **(V13-1)** |
| Bottom tab bar with badge | every native sports app | "/" **(V13-1)**, then Next layout |
| Reliability diagram + "view as table" | Metaculus, The Open Model | `/ai` v2 |
| Bento KPI tiles | Tremor / shadcn dashboard blocks (MIT) | `/ai` hero, `/me` |
| Pitch view with kit avatars | FotMob line-ups, `mplsoccer` ideas (MIT) | match page line-ups tab |
| Form chips + H2H split bar | SofaScore, FBref | match page |
| Skeletons in the shape of the real rows | Vercel / shadcn skeleton | every list (V12 2.3) |

## 3. Build order (one PR each, screenshot at 390 px AR + EN with `scripts/ui-shot.mjs`)

1. **V13-1 Home premium v1** ✅ (this PR): bottom tab bar, Live Now rail, Match of the day, league groups with compact rows, ✓/✗ stamps, favourite-coloured bars, no floating CTA, local screenshot harness with real fixtures.
2. **V13-2 Scoreboard compact** ✅: the right/wrong board collapses to one 72 px strip (✓ 45 · ✗ 35 · ⏳ 53 + bar) that expands on tap, so the first screen shows matches first.
3. ✅ **V13-3 Trust words** (= V12 1.2): `/slip` and `/value` lose betting language; menu renamed.
4. **V13-4 Next shell** (desktop terminal for "/" ✅ #180; Next pages still to do): the same bottom tabs and a slim header on every Next page; `loading.tsx` skeletons.
5. ✅ **V13-5 Match page v2 top** (#181): sticky compact header, one bar, verdict, seal ticket (the bold moment), client tabs.
6. ✅ **V13-6 `/ai` v2 dashboard** (#182): bento tiles (n, hit, Brier vs baseline vs market), calibration chart, league table with Arabic names.
7. ✅ **V13-7 tiers page + welcome steps** (#179); `/me` v2 still to do —: my record vs the AI, followed teams first, local favourites for signed-out fans.
8. **V13-8 Line-ups pitch with names** (needs V12 item 10 data).
9. **V13-9 Share cards per stage**.
10. **V13-10 Light theme + big numbers mode**.

## 4. Done when

Every row of §0 is won (HADAF ≥ best competitor), each with a PR number, a 390 px AR screenshot, and no betting word on the site.

## 5. Owner blueprint (2026-12-16, 7 AI-generated mockups + "UI/UX Redesign & Engineering Blueprint")

The look is adopted; every number and promise on it must be true. Rule: **the style is free, the claims must be proven** (`hadaf-core` 3, 5, 9; `hadaf-forecast-canon` §4–5).

| Blueprint element | Decision | What we build instead (if changed) |
|---|---|---|
| Dark glass cards, gold sealed-forecast box, coloured pulse tiles with rings, bottom tab bar, live hero card, 3-colour probability bar | **Adopt** | Shipped on "/" (V13-1, V13-2, blueprint PR) |
| Hash + "Verify" button on every sealed pick | **Adopt** (true: SHA-256 hash chain + daily OpenTimestamps anchor in Bitcoin) | Wording: «تحقق من الختم» / "Verify the seal"; never invent a "chain ID" |
| Desktop 3-column terminal (sports tree · live match · leaderboard), Ctrl+K search | **Adopt** | V13-4 shell at ≥ 1100 px |
| Ledger page: fractions, ring chart, search, sealed-feed cards with Verify | **Adopt** | `/ai` v2 (V13-6) with hit rate + Brier + baseline, never ROI |
| 3-step onboarding (see today's pick → follow a live match → verify your first seal) | **Adopt** | V13-7, no credits, no "claim" |
| Referral code + points for inviting friends, levels, participation streak | **Adopt with care** | Points for inviting and for sealing your own picks; never money, never prizes (Law 18-05); streak counts days you played, not "wins in a row" |
| "89% accuracy pick", "64.2% all-time ROI", "+24.8% ROI", "Edge +14.6%", "AI Confidence 88%" | **Change** | Show the real public record with n (today about 6 in 10 right) and the count out of 10 for each match; ROI and Edge are betting metrics and are not shown |
| "Odds comparison", "Next Event AI Tip: Corner over 8.5", "Claim bonus pick" | **Refuse** | Betting language; the market stays a grey yardstick |
| "14.2K viewing", "34,210 predictors following", "78% of users agree", fake leaderboard names | **Change** | Real counts only, hidden until ≥ 30 people (PUBLIC_MIN) |
| Tennis, esports, MMA, motorsport counts | **Not yet** | Only sports with sealed models are shown; others join after walk-forward proof |
| Tactical pitch with live player dots and "attack momentum" | **Change** | No free licensed positional data. Live AI line (idea 018) + line-up pitch with names (V12 Phase 4) |
| Gold "unlock by challenges", Diamond "90%+ super-locks" | **Change** | Gold earned by skill stays; no "lock" wording; sealed picks are never hidden behind a tier |
| Recharts / ECharts / Framer Motion / shadcn | **Patterns only** | Hand-written SVG + CSS (home JS budget < 150 KB); Lucide icons (ISC) allowed |
| 10-language switcher | **Later** | 3 UI languages today, 7 for SEO pages; add a language only with full copy |
