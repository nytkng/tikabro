# HADAF V11: master prompt for the live "AI right / wrong" scoreboard

> Owner brief (2026-12-10, his words, condensed): *I see what the AI says before the match, but I want it to show me, in real time, when it gets it right: "look, these teams I picked won". A section at the top of the dashboard: the teams we got right today and the ones we got wrong, for everybody to see, in every sport: women, basketball, golf, tennis, Formula, UFC, football, American football, everything. Notify me when it's right. Write the big prompt, make it better than what I said, and do it.*
>
> Read with: `hadaf-core` (seal, honesty, Law 18-05), `hadaf-design-mood`, `hadaf-premium-ui`, `hadaf-model-lab` (individual sports), `docs/MASTER_PROMPT_V9_CLARITY.md` (verdict tiers), `docs/MASTER_PROMPT_V10_DASHBOARD.md` (where it sits on "/").

---

## 0. What he asked vs what we build

| He said | What it really means | How we do it (free, honest) |
|---|---|---|
| "Show me when the AI was right" | Proof that lands *while he watches*, not only in a stats page. | **Scoreboard panel at the top of "/"**: ✓ right · ✗ wrong · ⏳ pending for today, with the list of matches. Refreshes every 60 s while matches are on. |
| "And the ones it got wrong" | Honesty is the brand. Showing only wins is what tipster scams do. | Wrong picks are listed **exactly like** right ones (own tab, same row style, red edge). The % is over *finished* matches only, with n. |
| "Notify me when it gets it right" | A small moment of joy at the final whistle. | **In-page toast** when a match finishes while the page is open: "🎯 Right! Lakers 112 : 104 Suns · AI said Lakers" (and "✗ Wrong" too, same size). Later: opt-in push digest (§4.3). |
| "In real time" | During the match he wants to feel if the pick is holding. | Live rows show the score, clock and a **provisional** mark "Right now: with the AI / against the AI". It never counts until the official settlement. |
| "Every sport: women, basketball, golf, tennis, F1, UFC, football, NFL" | One board for everything we predict, with filters. | Sport chips with their own score (⚽ 34/51, 🏀 70/100 …) + **👩 Women** chip. Team sports are covered today. Tennis, golf, F1 and UFC have **no sealed AI picks yet**; they join only after a model passes walk-forward (§5). We say so, never fake them. |
| "For everybody" | Public, no sign-in. | It is on the static "/" (free, 0 Worker requests), visible to every visitor, every language. |

## 1. Honesty rules (non-negotiable)

1. Only **sealed** predictions (row in `predictions`, not void). The preliminary estimate is never shown as a hit.
2. Right/wrong comes from **`predictions.hit`** (the official settlement used by `/ai` and `/verify`), never recomputed in the browser.
3. Misses are never hidden, never smaller, never sorted to the bottom of their own tab.
4. The headline % uses finished matches only and always shows n ("5 right out of 7 finished · 71%"). No % before the first result.
5. Live "with / against the AI" is labelled **"Right now"**, only for a non-level score, and never counted.
6. No betting words, odds, stakes or bookmaker names (Law 18-05). It is a forecast record, not a tip sheet.
7. Nothing is written after kick-off. The board only reads.

## 2. Data contract (shipped: `sql/050_scoreboard.sql`)

`rpc/hadaf_scoreboard(p_date date default today in Algiers)` → JSON array, ≤ 600 rows, read-only, `security definer`, granted to `anon`.

| key | meaning |
|---|---|
| `e s sl l k st c h a hl al sh sa` | match id, sport, league slug/name, kick-off, state (pre/in/post), clock, teams, logos, score |
| `pk`, `pp`, `p` | AI pick (`home`/`away`), its probability, the full sealed `[home, draw, away]` |
| `hit` | `true` right · `false` wrong · `null` not settled |
| `r` | settled_at (sort "newest result first") |
| `w` | women's competition (slug/league-name rule: `eng.w.1`, `NCAAW`, `Liga F(emenina)`, `EuroCup Women`, …) |

Day window: `current_date − 7 … +1`. Live check 2026-12-10: 212 sealed today, 126 right, 50 wrong, 36 pending, 46 women's; payload ≈ 100 KB raw (≈ 15 KB gzip).

## 3. UI on "/" (shipped in PR 1: `public/s/board.js`)

```
┌ 🎯 The AI today: right or wrong?   Full record → ┐
│ ┌──────┐ ┌──────┐ ┌──────┐                         │  3 KPI tiles, Barlow numbers
│ │  126 │ │  50  │ │ 36 🔴│                         │  lime / red / ink
│ │✓Right│ │✗Wrong│ │Pending│                        │
│ ████████████████▌██████▌████                       │  stacked bar
│ 126 right out of 176 finished · 72% · Strong 45/52 │
│ [All][⚽ 34/51][🏀 70/100][🏒 12/18][👩 Women 30/40]│  sport chips with their own score
│ [✓ Right 126][✗ Wrong 50][🔴 Pending 36]           │  tabs (segmented)
│ ▌⚽ UEFA Europa League                             │  row: league, teams + logos,
│ ▌AC Milan   3 : 0   Sunderland                     │  final score,
│ ▌AI said: AC Milan 51%              ✓ Right        │  pick + % + mark
│ … 3 rows, "See all (126)"                          │
│ 🔒 Every prediction is sealed before kick-off…     │
└────────────────────────────────────────────────────┘
toast (bottom, above the CTA, 6 s): 🎯 Right! Lakers 112 : 104 Suns · AI said: Lakers
```

- Placement: right under the trust line, above the day chips, so it is on the first screen.
- Follows the day chips: **Today = rolling last 24 h** (sql/051, so it never resets to 0/0 at midnight), Yesterday = the whole Algiers day, Tomorrow hides the board.
- Default tab: **Right** once anything finished, else **Pending**.
- Refresh: 60 s while a match is live or past kick-off and unsettled, else 5 min; paused when the tab is hidden or idle > 20 min (same rule as `today.js`).
- Toast: only for matches that finished *between two refreshes* (never on first load), max 3 per refresh, queued, `role="status"`, right and wrong alike.
- RTL: home team on the right, score in `dir="ltr"` reversed like the cards; numbers in `<bdi>`.
- a11y: tabs are `role="tab"` with `aria-selected`; 44 px targets; reduced motion turns off the bar fill and toast slide.
- Cost: one extra Supabase RPC per refresh, 0 Worker requests, service worker v5 keeps `/s/board.js` offline (the board hides when the feed can't load).

## 4. Next steps (one PR each, in this order)

1. **Proof card to share** (`/og/today?d=`): 1080×1350 image "The AI today: 126 ✓ · 50 ✗ · 72% (n 176)" + top 3 hits and top miss, ar/fr/en, via next/og (free). Button "Share today's record" on the board. Done when WhatsApp/Telegram preview shows it.
2. **Daily results page** `/{lang}/r/{date}` (static, built in prebuild like match pages): the whole day, per sport and league, with lastmod = last settlement (IndexNow sends it). Merges with idea 012 (league week recap).
3. **Opt-in "results" push** (existing `lib/push.ts`, `/api/push/pull`): (a) one evening digest "Today the AI was right 126/176", (b) instant for teams the user follows ("Lakers won, the AI called it ✓"). Default off; max 1 digest/day; quiet hours 00–08 Algiers.
4. **Telegram @hadafbro nightly post** with the proof card (the `telegram` workflow already posts). One post per day, no spam.
5. **Streaks and "hot leagues"**: "Strong picks: 9 right in a row", "Best league today: NBA 9/10". Computed from the same feed; only shown when n ≥ 5.
6. **"You vs the AI today"** on `/me` (signed in): your sealed picks next to the AI's, same right/wrong rows.
7. **TV mode** on `/stage` for the owner's lives: big ticker of results as they land.
8. **Smarter live mark** per sport (football after 60', basketball in Q4, hockey in P3) so "Right now" is shown only when it means something. Back-test how often the live mark matches the final result before tightening.

## 5. Individual sports (tennis, golf, F1, UFC): the honest path

We show their events today (`ind_events`) but **we do not seal AI picks for them yet**, so they cannot be "right" or "wrong". To add them:

| Sport | Pick we would seal | Free data | Gate before going public |
|---|---|---|---|
| Tennis (ATP/WTA) | match winner | results already in `ind_events` + surface Elo built from them | walk-forward ≥ 300 matches, beats "higher-ranked wins" baseline (Brier) |
| UFC | fight winner | fight results in `ind_events` | ≥ 150 fights, beats "favourite by record" |
| F1 | podium (top 3) | session results | ≥ 10 races in shadow, beats "qualifying order" |
| Golf | top-10 finish | leaderboards | ≥ 20 events in shadow |

Each one: `hadaf-model-lab` protocol, shadow table first, `docs/EXPERIMENTS.md` entry, seal before the event starts, then it appears on the board with its own chip.

## 6. Acceptance tests

- [x] `tests/board.test.ts`: counts, % only over finished, misses listed, live mark provisional, toast only for new results, V9 thresholds, CSP/key/no betting words, SQL read-only and bounded.
- [x] 390 px screenshots (ar + en) with no horizontal scroll and no JS error.
- [ ] After deploy: the live "/" shows the board with today's real numbers (probe workflow screenshot).
- [ ] Every next step above ships with its own test and 390 px screenshot.

## 7. Owner steps

None for PR 1 (the SQL function was applied by the agent with the project's Supabase access and is in `sql/050_scoreboard.sql`).
