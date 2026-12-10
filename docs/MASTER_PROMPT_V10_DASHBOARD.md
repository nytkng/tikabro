# HADAF V10: master prompt for the premium dashboard ("open it, and it already feels like a million-dollar app")

> Owner brief (2026-12-10, his words, condensed): *Where are the AI predictions and the live matches that are playing right now? Hide how many users the site has. Add the premium dashboard slides I sent, keep it free and from open source, upgrade the interface to Lovable-level style but with open-source dashboards that look more professional. Write the big prompt, full of details, and expand my ideas.*
>
> Standing direction (from memory and earlier briefs): world-class, never a template; dark live-score look with a neon-lime accent; "Jarvis, but a prediction site": luxurious, alive, with depth, **not** futuristic or cyberpunk; every sport; zero cost; legal (no betting, Law 18-05); proof first.
>
> Read with: `hadaf-core`, `hadaf-design-mood`, `hadaf-premium-ui`, `hadaf-free-infra`, `docs/MASTER_PROMPT_V7_EXPERIENCE.md` (look), `docs/MASTER_PROMPT_V9_CLARITY.md` (verdict wording). V10 does not replace them; it turns them into one dashboard.

---

## 0. What the owner actually asked for, and the method we keep

| He said | What it really means | How we do it (free, honest) |
|---|---|---|
| "Where are the AI predictions and live matches?" | On a phone, the first screen must answer *what is live now* and *what does the AI say* in one look, whatever filter is on. | A **Live Now rail** at the top of "/" (always visible when ≥ 1 match is live, ignores the sport filter), then the verdict cards. Shipped first step: 🔴 Live chip moved next to "All" (#142). |
| "Hide the number of users" | Small numbers ("13 players", "2 votes") make the site look empty and hurt trust. | Rule **PUBLIC_MIN = 30** (`lib/social.ts`, #142): any count of people is hidden until it reaches 30; percentages stay. Real numbers stay in the private Autopilot report only. Never fake a number. |
| "Dashboard slides premium" | A swipeable set of premium panels (like stories / bento slides) instead of one long list. | **Slides deck** on "/" and /me: horizontal scroll-snap panels, CSS only, one big number each. Section 3. |
| "Lovable style, but open-source dashboards, more professional" | Lovable sites look good because they use **shadcn/ui + Radix + Tailwind + lucide** with strict spacing and type. We use the same open-source DNA, tuned to our own tokens, so we look *designed*, not generated. | Section 2: licence-checked kits, copy patterns (not whole templates), our tokens on top. |

**Honesty rule for this prompt**: if the owner's reference images ("dashboard slides" screenshots) are not in the repo, ask him to resend them once (one step, one link) and build from §3 in the meantime; when they arrive, put them in `docs/refs/v10/` and adjust §3 only.

---

## 1. The north star (one screen, 390 × 844, no scroll)

```
┌──────────────────────────────────────────┐
│ ◉ HADAF                 ع FR EN  [Sign in]│  header 56 px, glass, sticky
├──────────────────────────────────────────┤
│ 🔴 LIVE NOW · 3          see all →        │  Live Now rail (only if live > 0)
│ ┌────────┐┌────────┐┌────────┐            │  mini live cards, swipe,
│ │BAS 58% ││HAW 40-38│ │…      │            │  score + minute + sealed pick ✓/✗ so far
│ └────────┘└────────┘└────────┘            │
├──────────────────────────────────────────┤
│ ◀ slide 1/4 ▶  "AI today"                  │  Slides deck (scroll-snap)
│ ┌──────────────────────────────────────┐ │  1 AI today: strong / lean / toss-up counts
│ │  7 strong · 21 lean · 30 toss-up     │ │  2 AI record: last 7 days hit %, n, Brier
│ │  football strong record 67% (n 199)  │ │  3 Value of the day (honest, with record)
│ └──────────────────────────────────────┘ │  4 Your cockpit (signed in) / Gold quest
├──────────────────────────────────────────┤
│ [Yesterday][Today][Tomorrow][+2]          │  days
│ [All 120][🔴 Live 3][⚽ 57][🏀 41]…        │  chips (Live second)
│ ┌ verdict card ────────────────────────┐ │  V9 card: one headline, one sub-line
└──────────────────────────────────────────┘
```

Numbers in the sketch are examples, not data. Done when a first-time visitor on an iPhone, without scrolling, can say: how many matches are live, what the AI thinks of the biggest one, and how good the AI has been this week (with n).

---

## 2. Open-source kit (licence-checked 2026-12-10). Copy patterns, never whole templates

| Source | Licence | Use it for | Notes |
|---|---|---|---|
| shadcn/ui | MIT | card, tabs, sheet, dialog, badge, table, skeleton patterns; spacing/type scale | It is what Lovable-made sites are built on. Copy the markup + classes, map to our tokens. |
| Tremor (`@tremor/react`, raw components) | Apache-2.0 | KPI cards, spark bars, tracker strip (record as coloured blocks), donut for verdict mix, bar list | Port to plain SVG/CSS; do **not** add the npm package to "/" (budget). Keep the Apache NOTICE line in `docs/DATA_SOURCES.md` credits. |
| Magic UI | MIT | number ticker (CSS `@property`), border beam on the sealed card, marquee for the Live rail, animated list | Free components only; Magic UI **Pro** is paid: never use. |
| Kiranism/next-shadcn-dashboard-starter | MIT | layout ideas for `/me` cockpit and an owner-only `/ops` page (sidebar, KPI row, tables) | Read for structure; don't import the app. |
| Kibo UI | MIT | gauge / progress ring / ticker patterns | — |
| lucide icons | ISC | every icon | Inline SVG only, the icons we use. |
| Origin UI, Cult UI, Motion Primitives, Animata, Eldora UI | stated "free, open source" by a third party | ideas only | **Blocked until each LICENSE file is read** and recorded in `docs/DATA_SOURCES.md`. |
| Aceternity UI | free components, paid templates, licence unclear | nothing yet | Blocked (same rule). |

Rules: one PR = one pattern family; credit line in `docs/DATA_SOURCES.md` (name, licence, URL, what we copied); no runtime CDN; static "/" stays vanilla JS (port patterns to `public/s/*.js` + CSS); Next pages may use small copied components but **no UI library > 10 KB** and home JS < 150 KB (`hadaf-premium-ui`, `hadaf-design-mood`).

**Daily scout (owner rule):** before each V10 PR, scan GitHub / Hugging Face trending for new MIT/Apache dashboard patterns (query: `dashboard shadcn`, `tremor`, `bento grid`, `live score ui`), add at most one finding to `docs/ideas/SCOUT.md` with its licence. Never copy art, logos or text; patterns only.

---

## 3. The "Slides" deck (expanded from the owner's idea)

A horizontal **scroll-snap** strip (`scroll-snap-type: x mandatory`, `overscroll-behavior-x: contain`), each slide 88% wide so the next one peeks (it tells the thumb "swipe me"). Dots under it, no autoplay (calm, and saves battery), keyboard arrows work, `aria-roledescription="slide"`. All data comes from calls the page already makes or one new tiny RPC; **0 Worker requests**.

| # | Slide | Content (one big number, one line, one link) | Data | Pattern |
|---|---|---|---|---|
| 1 | **AI today** | "7 strong · 21 lean · 30 toss-up" + the strongest sealed verdict of the day (team, %, kick-off) | `hadaf_today` (already loaded): count verdict tiers client-side with the V9 thresholds | Tremor bar list, lime/gold/ink |
| 2 | **AI record (7 days)** | "Strong picks right 67% · n 199" + tracker strip of the last 30 strong picks (✓ lime, ✗ red, void grey) | `hadaf_tiers` (sql/046) + new `hadaf_strip(30)` RPC, cached `max-age=300` | Tremor tracker |
| 3 | **Value of the day** | the day's top value flag with the **honest** 30-day value record beside it (owner decision 2026-12-09: keep showing it) | existing `/value` board feed (static JSON at build) | notch-tab widget |
| 4 | **You** (signed-in) / **Gold quest** (guest) | your form + weakest market (Jarvis brief) or "n picks to Gold, free" | existing Brief / GoldQuest | bento tile |
| 5 (later) | **Big match** | the most-followed match of the day: verdict, line movement mini-chart, crowd split (count hidden < 30) | static match page data | holo ticket |

Motion: slides fade/slide in < 300 ms, number ticker with CSS `@property` (never rewrite text nodes), off under `prefers-reduced-motion` and `html.lite`. Offline (idea 007): slides 1 and 4 render from the saved copy; 2–3 show "last sealed copy" like the list.

Done when: 390 px screenshot shows 1.1 slides, swipe works on iOS Safari, Lighthouse CLS < 0.05, no new Worker request (check `cpu-watch` and DevTools), ar/fr/en + RTL mirrored.

---

## 4. Live Now rail (answers "where are the live matches?")

- Shows only when ≥ 1 match has `st = "in"`; sits above the slides; **ignores the sport filter** (a live NBA game must be visible even when "Football" is on).
- Mini card 148 × 96: league chip, both short names, live score (RTL order rule), minute/quarter, the sealed verdict colour bar, and a small "AI on track ✓ / off ✗" mark *only for football at half-time or later* (honest: no claim before the game is decided).
- Order: big leagues first (same `BIGL` list as "/"), then by kick-off.
- Data: `hadaf_today` already returns live rows; refresh is the existing 60 s live tick.
- **Data quality fixes that this rail exposes (do these first, one PR):**
  1. **Duplicate matches** across sources: on 2026-12-10 "Illawarra Hawks × Tasmania JackJumpers" appeared twice ("NBL" live and "Australian NBL" still "pre"). Dedupe in `hadaf_today` by (sport, kick-off ± 15 min, normalised team names), keep the row that has the sealed prediction, else the freshest state. Proof query + unit test on the normaliser.
  2. **Stale "pre" after kick-off**: a match whose kick-off passed > 20 min ago and is still `pre` shows "awaiting live data" instead of a countdown.
  Seal rule unchanged: nothing is written to predictions after kick-off.

---

## 5. Social proof without lying (the "hide users" rule, expanded)

1. `PUBLIC_MIN = 30` for any count of people (players, votes, crowd picks, group members on public pages). Below it: hide the number, keep percentages, never show "0".
2. Replace people-counts with **proof-counts that are already big and true**: "N sealed predictions this week" (real count from `predictions`; about 450 in the 2 days before 2026-12-10), "hash chain verified", "every result public (CC BY 4.0)". These come from `predictions`, not from users.
3. Never invent visitors, fake "online now" dots or bots. Never show a growth chart of users until it is flattering *and* real.
4. The owner sees the real numbers privately: Autopilot report section "Audience (private)" with players, active 24 h / 7 d, quick votes, push subscribers, Worker requests (once `CF_API_TOKEN` exists).

---

## 6. Visual system upgrades ("Lovable-level", our way)

- **Type**: one scale, 6 steps (12/13/15/18/24/34), tabular numerals for every number, Barlow Condensed only for big numbers, Cairo for Arabic. Line length ≤ 70 ch.
- **Spacing**: 4-pt grid; cards 20 px padding at 390 px, 24 px ≥ 640 px; 12 px gaps; radius 22 (cards), 14 (inner), 999 (chips).
- **Surfaces**: 3 levels (`--s1`, `--s2`, glass header), hairline lit top edge (`inset 0 1px 0 rgba(255,255,255,.06)`), one soft shadow token. No glow except the sealed gold.
- **Colour**: unchanged roles (lime active, gold sealed, red live). Add only `--sky #B9F0FF` and `--lilac #D9C8FF` for bento slides (from `hadaf-premium-ui`).
- **Skeletons** that match the final layout (no jump), empty states with one action, error states that say what to do.
- **Charts** (pure SVG, Tremor-style): sparkline, tracker, bar list, donut, reliability chart ("when we say 70%, it happens X%", with n).
- **Desktop ≥ 1024 px**: 12-col grid; left rail = filters, centre = list, right rail = slides stacked (dashboard feel). Mobile stays the priority.

---

## 7. Build queue (each item = one PR with a "done when"; ship in this order)

1. **#142 shipped**: Live chip second + `PUBLIC_MIN`.
2. **Data quality**: dedupe cross-source duplicates + stale-pre label (§4). Done when the NBL duplicate case is a unit test and today's feed has 0 duplicate pairs (proof query in PR).
3. **Live Now rail** on "/" (§4). Done at 390 px with 3 mocked live matches + a football filter on.
4. **Slides deck v1**: slides 1–2 (§3) + `hadaf_strip` RPC (`sql/0NN_strip.sql`, read-only). Done per §3.
5. **Proof counts** replace people counts (§5.2) on "/", match pages, /ai.
6. **Type/spacing/surface pass** (§6) on "/" and static match pages; before/after screenshots in the PR.
7. **Slides 3–4** (value, you/Gold quest).
8. **/me cockpit as a dashboard** (bento KPI row, tracker, reliability chart) using the shadcn/Tremor patterns.
9. **Desktop 3-column layout**.
10. **Owner-only `/ops`** (private, behind owner login): the real audience numbers from §5.4. Never public.

Each PR: `hadaf-ship` (tests, tsc, 390 px screenshot looked at), credit line for any copied pattern, a line in `docs/AUTOPILOT_LOG.md`.

---

## 8. Acceptance tests (must pass before calling V10 done)

- [ ] At 390 × 844, first screen shows live count, one AI verdict and the 7-day record with n, no scroll.
- [ ] No public page shows a count of people below 30 (unit test greps the static JS and components for counts without `showCount`/`PUBLIC_MIN`).
- [ ] 0 extra Worker requests on "/" (static only); Supabase calls per load ≤ 2.
- [ ] Home JS < 150 KB, CLS < 0.05, LCP < 2.5 s on a throttled 4G profile.
- [ ] RTL mirrored, numbers in `<bdi dir="ltr">`, ar/fr/en complete (es/pt/tr/id on static match pages).
- [ ] Works offline with the saved copy (idea 007) and under `prefers-reduced-motion`.
- [ ] Every copied pattern has a licence line; no paid kit, no CDN, no betting words, no bookmaker names.

---

## 9. Owner steps (one at a time, only when needed)

1. If his "dashboard slides" images exist: send them again in the chat (no link needed). We store them in `docs/refs/v10/` and match §3.
2. Later (optional, for the private audience numbers): Cloudflare API token with *Account Analytics: Read* → GitHub secret `CF_API_TOKEN` (already described in V6 §4.1).
