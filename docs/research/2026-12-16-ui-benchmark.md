# HADAF UI/UX research: what the best football stats, prediction and forecasting sites do

Research date: 2026-12-16. Target: HADAF (https://tikabro.thenytkng.workers.dev), Arabic-first RTL (plus FR/EN), iPhone 390 px, CSS/SVG only, zero budget, no betting UI.

Rule for this whole document: **we copy patterns only**. No text, art, logos, icons, colours or code from any site below.

How it was checked: every page in "Sources" was fetched as text (Firecrawl) on 2026-12-16. JS-only apps (FotMob, SofaScore) gave readable text but **no screenshots** (the screenshot host was blocked by the network proxy), so anything about exact look (colours, sizes, animation, the native-app bottom bar, skeletons) is marked **unverified**. Facts marked "verified" were seen in the fetched page text.

---

## 0. The 12 P1 patterns, in one list

| # | Pattern | Seen at | Why it matters for HADAF |
|---|---|---|---|
| 1 | Track-record page with **fractions plus Brier plus a baseline** ("199/403 correct, Brier 0.612, random = 0.667, lower is better") | theopenmodel.com/record, GJ Open FAQ | Turns "trust us" into numbers anyone can check |
| 2 | **Reliability diagram (calibration chart)** with count per bin and a "view as table" toggle | theopenmodel.com/record, Metaculus track record | The one chart serious forecasters respect |
| 3 | **Match header plus a three-way bar plus one plain-language verdict** plus "why this number?" | theopenmodel.com match page, Opta "Key Insights", HADAF today | Keeps the answer up top and the detail below it |
| 4 | **Seal strip plus post-match verdict stamp** (right/wrong, hash, verify link) on every card and match page | Only HADAF (others: none) | HADAF's biggest edge, so it should be on every surface |
| 5 | **Lineups pitch view with player names**, shirt numbers, sub minute, rating, injured list with reason and return date | FotMob match page, FBref match report | The owner asked for player names; this is how the best sites do it |
| 6 | **Form strip (last 5) plus H2H summary bar** (wins / draws / wins plus last results) | FotMob, SofaScore, FBref, pldashboard | Standard pre-match context; cheap to build |
| 7 | **Stats comparison bars** (possession, shots, xG when available) | FotMob "Top stats", FBref "Team Stats" | The most readable post-match block on mobile |
| 8 | **Home list grouped by league**, collapsible, with counts, followed and Algerian leagues pinned, and a compact-row option | FotMob home, SofaScore home | HADAF's home list has more than 120 cards; grouping cuts the scrolling |
| 9 | **"Algerians abroad" strip** (player, club, match, rating or minutes) | FotMob "Players abroad" | Made for this audience; no other prediction site has it |
| 10 | **Fan vote "Who will win?"** with no stakes, then "crowd vs AI vs result" afterwards | SofaScore, FotMob | Gets people involved legally; feeds the leaderboard |
| 11 | **Per-stage share card** (sealed ticket before, verdict stamp after) plus WhatsApp/Telegram/Facebook share sheet | FotMob dynamic match OG image, Opta share bar | Free reach in Algeria comes through WhatsApp and Facebook |
| 12 | **Bottom tab bar plus a full-screen search sheet plus follow stars** | FotMob web (Ctrl K search, followed teams), apps (bottom bar unverified) | Navigation that feels like an app on a 390 px phone |

---

## 1. What each site does (short notes)

**FotMob** (fotmob.com). Home: date switcher (yesterday / today / pick a date), filter chips "Live / On TV / By time", leagues grouped with a match count and "Hide all", sections "Followed teams / Followed leagues / Top leagues / All leagues", a **"Players abroad"** strip (player, rating, match) and a Ctrl K search. Algerian Ligue 1 is listed (all verified). Match page sections (verified headings): match review, highlights, **Momentum**, **Top stats** (possession 20%/80%, xG 1.37/1.63, shots 11/21, touches in the opposition box 8/40), **Events** (minute, running score, own goal or penalty tag), **lineups as a pitch** (formation 5-3-2 vs 4-2-3-1, team average rating 6.9/6.6, rating per player, sub minute, Player of the Match 8.5), coach, substitutes with position, **unavailable players with reason and return date** ("Ankle injury / Mid December 2026"), team form, next match, referee, **Insights**, **"Who will win?"**, H2H (0 / 2 / 5 record), TV info. SEO: FAQPage JSON-LD "Who won between X and Y" and a **dynamic OG image per match stage** (`/match/preview?matchId=…&stage=finished`). Meta `color-scheme: dark light`. Arabic locale exists (hreflang `ar`).

**SofaScore** (sofascore.com). Match page tabs (verified): **Overview / AI Insights / Odds / Lineups / Matches / Knockout**. Overview: three fan votes ("Who will win?", "Will both teams score?", "Who will score first?") with a **Weekly Challenge leaderboard**, pre-match H2H summary (4 / 3 / 3 plus the last 10 scores), team form, **"Featured players"** duel with attribute bars (ATT / TEC / TAC / DEF / CRE) and last-match rating, **referee with average cards**, venue, "Where to watch", **Add to calendar**. Also an odds widget and a gambling helpline, which HADAF must not copy. Home: very dense list grouped by competition and country with counts.

**OneFootball** (onefootball.com). News-first home: Top News, club hubs, highlights, plus a "Betting" section (avoid). Good for news-card rhythm; little prediction UI.

**Opta Analyst** (theanalyst.com). League predictions page: table "ranked by chance of winning" plus a **finishing-position probability matrix** (20 position columns per team). Match previews are articles: **"Key Insights" bullets first** (win % for each side, a form fact, a player fact), then H2H, then "Prediction" (home/draw/away %), predicted lineups (as images), Power Rankings, share bar (X, Reddit, Facebook, WhatsApp, Email). The supercomputer brand gives authority; the articles are long.

**FiveThirtyEight club soccer** (archived; the live URL now redirects to ABC News politics, verified). Standings plus SPI / offence / defence, projected points, an **"Every position"** distribution, relegation / UCL / title probabilities, **"Forecast from [date]" selector** (time machine through past forecasts), season selector, EN / ES / PT, **"Download this data"**, "How this works" methodology link, design and model credits by name.

**ClubElo** (clubelo.com). Fixtures table with 1 / X / 2 probabilities and a unique **"At stake"** column: each club's chance of the title or of relegation now and *if they win / draw / lose* this match. Team page: Elo now plus best ever, a **rating history chart since 2023**, and a per-match calculation table (Elo %, result, Elo change, new rank). Dense, desktop-first.

**Forebet** (forebet.com). Very dense table: Prob % (1 X 2), Pred, Correct score, Avg goals, **Weather**, Coef, Live. A sidebar with many betting markets (corners, cards, Asian handicap). Useful only as a "density" reference; the framing is betting.

**180Score** (180score.com; 180score.ai did not resolve). "Today's AI Predictions" cards with a **"7/10 TRUST" badge**, a ticker that shows **only hits** ("AI Right"), an "85% Accuracy" claim in an image alt text with no public record, a paywall ($5.99 a week and up), favourites, filters and search.

**Kickform** (kickform.com/en now redirects to thepunterspage.com/kickform). Compact match cards with three numbers (for example 59% / 19% / 22%) and market "success" tables. Betting-led.

**Dimers** (dimers.com). Layout only: match cards with each side's probability next to a price, sportsbook logos and bonus offers (avoid all of that). Its list headline "Hull vs. Tottenham prediction favors Tottenham" sits next to newer headlines, while FotMob shows Hull won 2-0. There was **no visible reckoning on the list page** (I did not check whether a follow-up article exists).

**Understat** (understat.com). Showed "We will come back soon" (down) on 2026-12-16; its archived match pages were not available. Its xG timeline and shot map are known patterns but **unverified** this session.

**FBref** (fbref.com). Match report: scorebox (manager, captain, formation, attendance, venue, officials including VAR), numbered lineups plus bench, a **Match Summary** event list with running score, **Team Stats as paired percentages** (possession 73/27, shots on target "8 of 24 — 33%" against "67% — 4 of 6", saves), then full player tables. Team pages: record, home/away record, "Last 5" W/D/L links, top scorer.

**Metaculus** (metaculus.com). Track-record page: **calibration curve with a 90% CI band** and a "perfect calibration" line, a score scatter over time with a moving average, a score histogram, and stat tiles (average score, total predictions, questions predicted, questions scored). Feed cards: big "74% chance", **"24% this week"** change, number of forecasters, and **"Key Factors"** bullets on the card.

**Good Judgment Open** (gjopen.com). Scores: Brier, Median and **Relative Brier (you vs the crowd)**, with the explanation "lower scores always indicate better accuracy, like in golf". Challenges with their own leaderboards; question list with filters (status, sort by forecasters, tags).

**The Open Model** (theopenmodel.com; this is where cup26matches.com now redirects). **The closest competitor to HADAF's "proof" positioning**: "every pick published before kickoff, right and wrong kept on the record", CC BY 4.0 data, an open-source engine. Record page: fractions, Brier with a random baseline, calibration charts with tables, comparisons with "always home" and with market odds, "things we tried that did not make it in". Match page: most likely result, top score, the three %, a "these add to 100%" note, **"Why does X have the highest number?" paragraph**, a **"citable summary"** block for AI and search, a 6×6 score matrix, other outcomes (BTTS, 3+ goals, clean sheet), season outlook, and "Forwards to watch" with photos. **But** it also has a "fair odds & value checker" and "add to parlay" (betting), and match numbers are "as of the latest daily build", not sealed per match with a hash. HADAF's per-match hash seal, Arabic RTL and no-betting stance are the differences to make loud.

**HADAF today** (fetched 2026-12-16, English version served to the crawler): top nav "AI track record / Value / Leaderboard / Smart slip / Streamers"; a "last 24 h: right or wrong" widget (110 right / 71 wrong / 30 pending, by sport); date tabs, sport chips, league chips; cards with a three-way %, a verdict label ("Too close to call", "Leans to…", "Strong favourite") and a sealed / "may change until sealed" state; an empty state "The AI is still reading this match". This is already better than most of the sites above on honesty. The gaps are **structure (grouping, density), the match-page depth (players, stats), the calibration visual, navigation and search**. Legal note: the labels **"Value"** and **"Smart slip"** read like betting vocabulary in a country that bans online betting. Even if the screens have no stakes, rename them (for example "فرص" or "تحدّي" for slip, "مفاجآت" for value). Contents not checked: **unverified**.

---

## 2. Pattern catalogue

Format per pattern: **Seen at**, **Looks like**, **Why it feels professional**, **Build free (390 px, RTL)**, **Priority**.

General build rules for every pattern: CSS logical properties (`margin-inline-start`, `inset-inline-end`), `dir="rtl"` on `<html>`, the home team on the right (HADAF rule), numbers and % wrapped in `<bdi dir="ltr">`, SVG with a `viewBox` and `width:100%`, `prefers-reduced-motion` turns off every animation, tokens from `app/globals.css`.

### A. Match page anatomy

**A1. Sticky compact match header** (P1)
- Seen at: FotMob match page; SofaScore match page; FBref scorebox.
- Looks like: two crests or kit avatars, team names, a big score or kick-off time with a countdown, status pill (Sealed / Live 63' / Full time), competition plus round, venue. On scroll it shrinks to a 48 px bar.
- Why pro: the context never leaves the screen; the score is always one glance away.
- Build: `position:sticky; top:0`, a grid of 3 columns (home | score | away), shrinking through an IntersectionObserver class toggle (no scroll listeners). The live dot is a CSS `@keyframes` "breathe" turned off under reduced motion.

**A2. Segmented tabs under the header** (P1)
- Seen at: SofaScore (Overview / AI Insights / Odds / Lineups / Matches / Knockout).
- Looks like: a pill-style tab row that sticks under the header.
- HADAF version: **التوقع / التشكيلة / الإحصائيات / المواجهات / الختم** (Forecast / Lineups / Stats / H2H / Seal). Never an "Odds" tab.
- Build: `<nav>` with anchor links to sections (`scroll-margin-top`) and horizontal `overflow-x:auto` plus `scroll-snap-type:x`; the active tab is set by an IntersectionObserver. No JS router needed.

**A3. Probability bar plus one verdict plus "why this number"** (P1)
- Seen at: The Open Model match page ("Most likely result", "These three percentages add to 100%. They show what may happen, not what will happen", "Why does Liverpool have the highest number?"); Opta "Key Insights" bullets; Kickform three-number cards; HADAF verdict labels.
- Looks like: one segmented bar (home | draw | away) with % in each part, one bold verdict line, a "most likely score 1-1 (12%)" chip, then two or three plain-language reasons.
- Why pro: answer first, evidence second; the reasons stop the numbers feeling like magic.
- Build: a flex row of three `<span>`s with `flex-basis: X%`; colours from tokens; the reasons are rendered server-side from model features (form diff, home edge, rating gap) through a sentence template in AR / FR / EN. In RTL the home part sits on the right automatically through flex direction.

**A4. Seal strip and post-match verdict stamp** (P1, HADAF original)
- Seen at: no competitor does it per match. The Open Model locks a "daily snapshot" (verified), with no per-match hash in the UI.
- Looks like: a gold hairline strip: "🔒 مختوم 14:02 · hash 9f3a…c21 · تحقّق". After full time the card gets a stamp, ✓ صح or ✗ غلط, with the sealed % shown next to the real score.
- Why pro: it is the brand promise made visible, and it is the same on every surface (list card, match page, share card).
- Build: monospace short hash (`font-variant-numeric: tabular-nums`), a link to the verify page; the stamp is a rotated (`rotate:-6deg`) bordered SVG drawn by hand (no font glyph ✓ in satori; draw the check as a path).

**A5. Form strip, last 5** (P1)
- Seen at: FotMob "Team form" (scores of the last 5), FBref "Last 5" W/D/L, SofaScore team form.
- Looks like: five small rounded squares per team, letter or score inside, colour = win / draw / loss, newest first in reading direction.
- Build: an inline-flex of five 22 px squares, `aria-label` with the full result; in RTL the newest is on the right (state it in a legend). Colour is not the only signal: also the letter (ف / ت / خ for win / draw / loss).

**A6. H2H summary bar plus last meetings** (P1)
- Seen at: SofaScore "Pre-match H2H" (4 / 3 / 3 plus the last 10 scores with dates), FotMob H2H record line, pldashboard "Previous results".
- Looks like: a three-part count bar (wins A | draws | wins B), below it 5 rows "date · score".
- Build: the same component as the probability bar (reuse) fed with counts; rows in `<details>` to show more.

**A7. Lineups pitch view with player names** (P1; answers the owner's "put the names of the football players")
- Seen at: FotMob (formation, rating per player, sub-off minute, Player of the Match, team average rating, coach, bench with position, unavailable list with injury and expected return); FBref (numbered starting XI plus bench); Opta predicted lineups (as images).
- Looks like: a vertical pitch, each player a kit-coloured circle with the number, the surname under it (Arabic transliteration if known, else Latin), a small badge for the rating or the sub minute; "التشكيلة المتوقعة" before kick-off, "الرسمية" when confirmed. Below it the bench list, then **الغيابات** (name · reason · expected return).
- Why pro: names make the forecast concrete; fans check "is our star playing?".
- Build: SVG `viewBox="0 0 68 105"`, pitch lines as strokes, the formation string "4-2-3-1" split into rows with x positions spread evenly; kit avatars (HADAF rule, no player photos without a licence); names with `text-anchor="middle"` and a max-width ellipsis via `textLength` or CSS on HTML overlays. Data: see the `hadaf-lineups` skill (ESPN public JSON, Wikidata). Toggle "home / away" on 390 px instead of two half-pitches if names overflow.

**A8. Key players duel** (P2)
- Seen at: SofaScore "Featured players" (two players, attribute bars ATT / TEC / TAC / DEF / CRE, last rating); The Open Model "Forwards to watch"; Opta key-insight player facts.
- Looks like: two player cards face to face with 3 to 5 mirrored bars.
- Build: mirrored bars from the centre (`transform: scaleX(-1)` for one side); facts we really have for free (goals, assists, minutes this season) rather than invented "attributes".

**A9. Stats comparison bars, post-match** (P1)
- Seen at: FotMob "Top stats" (possession, xG, shots, touches in box), FBref "Team Stats" (possession 73/27, shots on target "8 of 24 — 33%").
- Looks like: label centred, home value on one side, away on the other, a two-colour bar under it, the leader's number bold.
- Build: one row = grid `1fr auto 1fr` plus a bar whose two parts use `flex-grow:value`. Only show stats we have (ESPN boxscore data is **unverified** per league).

**A10. Momentum and xG timeline** (P3; depends on free event data)
- Seen at: FotMob "Momentum" (verified heading), SofaScore "Attack Momentum" (text verified), Understat xG timeline (site down; unverified).
- Looks like: per-minute bars above a midline (home) and below it (away), goal markers on top.
- Build: SVG with 90 `<rect>`s; only if per-minute data is available free. Otherwise skip, because a fake momentum chart would hurt the honesty brand.

**A11. Events timeline** (P2)
- Seen at: FotMob Events, FBref Match Summary.
- Looks like: a centre spine, events on the home or away side, minute plus icon plus player name plus running score.
- Build: `<ol>` with `grid-template-columns: 1fr 40px 1fr`; icons as inline SVG; this is also where player names show up again.

**A12. Score matrix and top scorelines** (P2)
- Seen at: The Open Model (6×6 table plus top-6 score chips), pldashboard "Scorelines" distribution.
- Looks like: a heatmap grid of exact-score chances; six chips "1-1 12% · 2-0 10% …".
- Build: CSS grid 7×7 with `background: color-mix(in oklab, var(--lime) X%, transparent)`; on 390 px show the chips by default and the matrix in `<details>`. **Never** label it as "correct score tip".

**A13. "What's at stake" (leverage)** (P2)
- Seen at: ClubElo "At stake" with title or relegation chances now and if win / draw / loss.
- Looks like: "إذا ربح: حظوظ اللقب 78% · تعادل 68% · خسارة 61%".
- Build: three small chips; needs a season simulation (Monte Carlo) the model may already run; label it as a simulation.

**A14. Fan vote, then crowd vs AI vs result** (P1)
- Seen at: SofaScore ("Who will win? Cast your vote!" plus a Weekly Challenge leaderboard), FotMob "Who will win?".
- Looks like: three big tap targets (1 / X / 2); after the vote, the crowd split bar; after full time, three rows: AI ✓, crowd ✗, you ✓.
- Why pro: interactive and social, no money involved.
- Build: buttons with `aria-pressed`; vote stored server-side (Supabase, existing) or locally before sign-in; the crowd bar reuses A3. Lock voting at kick-off.

**A15. Add to calendar** (P2, cheap)
- Seen at: SofaScore "Add to calendar".
- Build: an `.ics` route generated on the server (no library); iPhone opens it natively.

**A16. Citable summary and FAQ structured data** (P1 for growth)
- Seen at: The Open Model "Model reading — citable summary"; FotMob FAQPage JSON-LD "Who won between X and Y"; Opta and FotMob BreadcrumbList.
- Looks like: one boxed paragraph with the sealed numbers, date, method and licence, in AR / FR / EN.
- Build: server-rendered text plus `SportsEvent`, `FAQPage` and `BreadcrumbList` JSON-LD.

**A17. Referee card** (P3)
- Seen at: SofaScore (referee, average cards), FBref officials list.
- Build: one row; only if the data is free.

### B. Home / today list

**B1. League grouping with collapsible headers and counts** (P1)
- Seen at: FotMob (league header plus count, "Hide all"), SofaScore (competition, country, count).
- Looks like: a sticky league header (flag, league name, count of matches, chevron), the matches under it.
- Build: `<details open>` per league with `<summary>` made sticky (`position:sticky; top:var(--header-h)`); remember collapsed leagues in `localStorage` (wrapped in try/catch). Order: followed teams, then Algerian Ligue 1 / 2, then CAF, then big-5 leagues, then the rest.

**B2. Compact row density option** (P1)
- Seen at: FotMob and SofaScore rows (time | teams | score), The Open Model cards ("Home win 79% Draw 16% Away 5%").
- Looks like: a 56 to 64 px row: time or minute | home name | mini three-way bar (4 px high) | away name | seal or stamp icon. Tap opens the match.
- Why pro: 15 matches fit on one phone screen instead of 4.
- Build: a "مريح / مضغوط" (comfortable / compact) toggle stored per viewer; the compact row drops the verdict text and keeps the bar plus the top % only.

**B3. Quick filter chips** (P1; HADAF partly has this)
- Seen at: FotMob "Live / On TV / By time".
- HADAF version: "مباشر · المتابَعة · الجزائر · مختوم · انتهى" plus a "by time / by league" switch.
- Build: chips as `<a>` with query params (works without JS and is shareable), `scroll-snap` rail.

**B4. Followed section on top** (P1)
- Seen at: FotMob "Followed teams / Followed leagues".
- Build: a star button on team and league pages writes to localStorage (anonymous) or Supabase (signed in); the home page renders those first.

**B5. "Algerians abroad" strip** (P1, made for this audience)
- Seen at: FotMob "Players abroad" (photo, rating, match), localised by country.
- Looks like: a horizontal rail of small cards: kit avatar, name in Arabic, club, today's match and the HADAF forecast for that match; after the match, minutes, goals and assists.
- Example from the fetched FotMob page: Mohamed Belloumi came on at 68' for Hull vs Tottenham (Algerian nationality from general knowledge: **unverified** on the page).
- Build: a curated list of players (Wikidata nationality = Algeria; licence check via `hadaf-data-sources`) joined to fixtures; `scroll-snap-type:x mandatory`.

**B6. Right/wrong ticker with both sides** (P1; HADAF has it, keep it)
- Seen at: 180Score shows a ticker of **only hits** ("AI Right"); HADAF shows right and wrong.
- Build: keep it; add a small "how we count" link (draws count as misses when a team was picked, as The Open Model states).

### C. League tables

**C1. Standings with form and zone bars** (P1)
- Seen at: FBref (Last 5 column), 538 (zones), Opta.
- Looks like: position | team | played | GD | points | last-5 dots, with a coloured inline-start border for zones (CAF Champions League, relegation).
- Build: a `<table>` with a sticky first column; on 390 px hide GF / GA and show them in an expandable row.

**C2. Season probability columns** (P2)
- Seen at: 538 (projected pts, relegated, make UCL, win league), Opta ("ranked by chance of winning"), The Open Model "Season outlook" (expected points, champion, top four, relegation).
- Build: right-aligned % columns with a light heat background (`color-mix`); "—" when 0, as 538 does; label "محاكاة 10,000 موسم" (simulation of 10,000 seasons).

**C3. Finishing-position distribution** (P2)
- Seen at: Opta (20 position columns), 538 "Every position".
- Looks like on 390 px: tap a team row and a 20-bar mini histogram opens under it (not a 20-column table).
- Build: inline SVG of 20 `<rect>`s, the tallest bar labelled.

**C4. Live table movement** (P2; **unverified** on these sites this session)
- Looks like: ▲2 / ▼1 arrows and a "live" tint on rows whose match is in play.
- Build: compute positions from live scores on the server; arrows as SVG; one subtle highlight (no flashing).

**C5. "Forecast from [date]" time machine** (P2)
- Seen at: 538 ("Forecast from: Today / May 24 / May 17 …", plus a season selector).
- Why it fits HADAF: our sealed history makes this provable, not just archived.
- Build: a `<select>` of sealed snapshot dates; the page reads the sealed JSON for that date.

### D. Team pages

**D1. Rating history line** (P2)
- Seen at: ClubElo (Elo chart since 2023, best Elo and date), pldashboard (team rating over the season).
- Build: SVG polyline, 300×120, one highlighted current point, min and max labels; no axes clutter.

**D2. Fixture difficulty strip** (P2)
- Seen at: pldashboard "Fixtures" (next opponents against team rating over time).
- Looks like: the next 5 opponents as chips coloured by difficulty plus the sealed win %.
- Build: chips with background intensity from the model probability.

**D3. Stat tiles with league rank badges** (P2)
- Seen at: pldashboard ("2nd · 1.81 goals per game", "1st · 0.74 conceded per game", home advantage "+19%").
- Build: HADAF bento tiles (existing pattern) with a small rank pill.

**D4. "HADAF on this team" record** (P1, original)
- Seen at: none (a gap in every competitor).
- Looks like: "توقعاتنا على اتحاد العاصمة: 14 صح من 20 · آخر 5: ✓✓✗✓✓".
- Build: query of sealed predictions by team id; reuse the form-strip component with ✓ / ✗.

**D5. Team radar** (P3)
- Seen at: pldashboard "Team Comparison" (Attack, Defence, Clean sheets, Consistency, Win streak, Vs big 6).
- Build: SVG polygon; only with real metrics.

### E. Player pages

**E1. Player card** (P2)
- Seen at: FotMob (rating, position, number), The Open Model forwards cards (position, age), SofaScore player detail.
- Looks like: kit avatar, Arabic plus Latin name, number, position, club crest-free badge (licence), nationality flag (emoji or SVG), age, last-5 rating or minutes chips, the next match plus the HADAF forecast.
- Build: server page per player; `Person` JSON-LD for search.

**E2. Kit avatar instead of photos** (P1 rule)
- Seen at: The Open Model shows API-Football photos (licence unclear); FotMob uses its own images.
- HADAF: keep the `hadaf-visual-assets` rule: kit-coloured avatar plus number, unless a free licence is confirmed.

### F. Personal dashboard / profile

**F1. Bento stat tiles** (P1; the `/me` cockpit already planned)
- Seen at: Metaculus "Forecasting Stats" (average score, total predictions, questions predicted, questions scored), GJ Open profile scores.
- Tiles: accuracy fraction, current streak, Brier, rank "Top x%", picks this week.

**F2. You vs AI vs crowd (relative score)** (P1)
- Seen at: GJ Open "Relative Brier Score … compares your score to the crowd".
- Looks like: "انت 0.58 · الـ AI 0.61 · الجمهور 0.64 (الأقل أحسن)".
- Build: compute per user on resolved matches; a three-bar mini chart.

**F3. Personal calibration chart** (P2)
- Seen at: Metaculus track record (per predictor).
- Build: the same SVG component as G2 fed with the user's picks (needs about 30+ resolved picks; show an empty state until then).

**F4. Score over time scatter plus moving average** (P3)
- Seen at: Metaculus "Score Scatter Plot".

**F5. Weekly challenges with their own leaderboard** (P2)
- Seen at: GJ Open challenges, SofaScore Weekly Challenge leaderboard.
- Build: a "challenge" = a set of match ids plus a date window; leaderboard segmented (friends / club / global, existing pattern).

### G. Track record and calibration (the proof page)

**G1. Headline record in fractions plus Brier plus baseline** (P1)
- Seen at: The Open Model ("199/403 correct … Brier 0.612 (random guessing scores 0.667; lower is better) · clear favourites correct 117/203 · last checked 2026-12-13"); GJ Open ("lower scores always indicate better accuracy, like in golf").
- Build: three big numbers with `tabular-nums`; a sentence that explains Brier in Darja; "آخر تحديث" timestamp.

**G2. Reliability diagram** (P1)
- Seen at: The Open Model (bins 0–10% … 80–90%, "predicted 26.0% → happened 28.2% (535 outcomes)", "View as table"), Metaculus (curve plus a 90% CI band).
- Looks like: square SVG, diagonal dashed line "توقّع مثالي", one dot per bin sized by count, a light band for the expected noise, tap a dot to see "قلنا 60% · صار 57% · 210 ماتش".
- Build: SVG 320×320; points from the open data JSON; a `<table>` fallback under `<details>` (accessibility and SEO); ECE number under the chart.

**G3. Baselines** (P1)
- Seen at: The Open Model ("always pick the home team 44.0% · this model 51.0%").
- HADAF version: vs "always home" and vs "the crowd vote" (A14). Comparing with bookmaker odds is optional and P3; keep it off the public page in Algeria to avoid any betting framing.

**G4. Breakdown by confidence band, league and sport** (P1; HADAF has "Strong favourites 73 of 92")
- Build: segmented control (الكل / كرة القدم / …), a small table "60–70%: 41/66".

**G5. Call vs result table** (P1; the V11 scoreboard plan)
- Seen at: The Open Model World Cup archive (round · match · result · model's pick % · ✓ / ✗).
- Build: a list with the stamp from A4; filter "only misses" (show that we are not hiding them).

**G6. "What we tried and did not ship"** (P2)
- Seen at: The Open Model ("Things we tried that did not make it in", with the reason).
- HADAF: publish the `hadaf-model-lab` experiments log as a friendly page.

**G7. Download the data plus licence** (P1; HADAF already has open data)
- Seen at: 538 "Download this data", The Open Model "CC BY 4.0".
- Build: a button row (CSV / JSON / hash chain) on the record page and on every match page.

### H. System states

**H1. Loading skeletons** (P1; **unverified** on competitor pages, because the JS apps could not be rendered)
- Looks like: grey blocks with the exact shape of the final card (header line, bar, two names), a slow shimmer.
- Build: CSS only (`background: linear-gradient` plus `@keyframes`), no shimmer under reduced motion; better still, server-render real content (Next.js RSC) and use skeletons only for client islands.

**H2. Empty states that explain and offer a next step** (P1; HADAF already has a good one)
- Seen at: HADAF "The AI is still reading this match. Its number shows up before kick-off"; Metaculus "This question is closed for forecasting".
- Add: "ما كاش ماتشات اليوم في هاد الدوري · شوف غدوة ←", "ما زال ما عندكش توقعات · دير أول توقع".

**H3. Dark mode plus a light option** (P1)
- Seen at: FotMob (`color-scheme: dark light` meta, verified).
- HADAF is dark-first; add a light theme on the same tokens and respect `prefers-color-scheme`, with a manual toggle stored per viewer.

### I. Navigation and search

**I1. Bottom tab bar** (P1; FotMob / SofaScore / OneFootball native apps use one, **unverified** on their web pages this session)
- Tabs (4 or 5): الماتشات · السجل (proof) · التحدّي (leaderboard / vote) · المتابَعة · أنا.
- Build: `position:fixed; bottom:0; padding-bottom: env(safe-area-inset-bottom)`, 56 px plus the safe area, icon plus label, active state through `aria-current="page"`. Move today's top nav items into it.

**I2. Search sheet** (P1)
- Seen at: FotMob "Ctrl K" search, 180Score search, Opta SearchAction JSON-LD.
- Looks like: a full-screen sheet with recent searches, followed teams and trending matches; results grouped as teams / leagues / players / matches; Arabic, French and Latin spellings all match ("مولودية", "MCA", "Mouloudia").
- Build: a static JSON index built at deploy time (team, league and player names plus aliases), client-side fuzzy match (a few lines, no library); `WebSite` SearchAction JSON-LD.

**I3. Category chip rail** (P2)
- Seen at: Metaculus topic chips with emojis.
- Build: the same rail as B3, for sports and competitions.

**I4. Breadcrumbs** (P2)
- Seen at: Opta, FotMob (BreadcrumbList JSON-LD), The Open Model (Home › Predictions › match).

### J. Follow and notifications

**J1. Follow star** (P1): see B4. Seen at: FotMob followed sections, 180Score favourites.

**J2. Web push** (P2; **unverified** on competitors' web pages)
- Events: "sealed", "kick-off in 15 min", "result: ✓ / ✗".
- Build: Web Push needs the site added to the Home Screen as a PWA on iPhone (iOS 16.4+). Use a free VAPID setup with a Cloudflare Worker cron; ask for permission only after a follow tap, never on first visit.

### K. Sharing

**K1. Per-stage share card** (P1)
- Seen at: FotMob og:image `/match/preview?matchId=…&stage=finished` (a different image per match stage, verified URL).
- HADAF: before kick-off the sealed ticket (exists), after full time a verdict card (score, sealed %, ✓ / ✗, hash), weekly "record card" (x/y right this week).
- Build: `next/og` routes with a `stage` param; flexbox only; draw ✓ / ✗ as SVG paths.

**K2. Share sheet** (P1)
- Seen at: Opta article share row (X, Reddit, Facebook, WhatsApp, Email).
- HADAF order for Algeria: WhatsApp, Facebook, Telegram, Instagram story (download image), copy link; `navigator.share` first on iPhone.

### L. Onboarding

**L1. Three-card "how to read a forecast"** (P1)
- Seen at: The Open Model ("New to probability? Read the beginner's guide … a prediction can be reasonable and still be wrong").
- Cards in Darja: (1) the % is a chance, not a promise; (2) we seal before kick-off, the number does not change after that; (3) we show the misses too.
- Build: a dismissible sheet on first visit (flag stored per viewer), also a permanent `/guide` page.

**L2. Pick your teams** (P2; FotMob native-app onboarding, **unverified** this session)
- Build: one screen of Algerian clubs plus the national team plus big-5 clubs; skippable.

### M. Trust signals

| Signal | Seen at | Priority |
|---|---|---|
| Per-match hash seal plus verify page | HADAF only | P1 |
| "How this works" methodology link next to every number | 538, The Open Model, Opta "supercomputer" pages | P1 |
| "Last updated / last checked" timestamp | 538, pldashboard, The Open Model | P1 |
| "Not betting advice" disclaimer (Arabic, calm) | nickpadd EuropeanFootballLeaguePredictor docs | P1 |
| Named credits for design and model | 538 ("Design and development by…", "Statistical models by…") | P2 |
| Crowd size on each forecast ("197 forecasters") | Metaculus | P2 |
| Open source plus open data licence | The Open Model (GitHub plus CC BY 4.0), pldashboard (MIT) | P1 (HADAF already open data) |

---

## 3. Do NOT adopt (betting patterns seen during this research)

- Odds or prices next to probabilities: Dimers (cents and American odds), Forebet "Coef", SofaScore "Odds" tab and odds widget, Kickform.
- Value / edge checkers and parlays: The Open Model "Fair odds & value checker" and "Add to parlay".
- Bookmaker logos, bonus offers, "Claim now": Dimers.
- Betting-market menus (Asian handicap, corners, cards as tips): Forebet, Kickform.
- "Make smarter bets" copy, accuracy claims with no record: 180Score.
- Even the words: rename HADAF's "Value" and "Smart slip" (see section 1).

---

## 4. Things these sites do badly that HADAF can beat

1. **They hide or bury the misses.** 180Score's ticker shows only "AI Right" and claims "85% accuracy" with no public record. Dimers' list headline favoured Tottenham, who lost 2-0 at Hull, with no visible reckoning on the list page. HADAF: show ✓ and ✗ on every card, a "misses only" filter, and the weekly record card.
2. **Their numbers are not provably time-locked.** Even the most honest competitor (The Open Model) shows match numbers "as of the latest daily build" and locks a daily snapshot, with no per-match hash a fan can check. HADAF: per-match seal, hash on the card, one-tap verify.
3. **They are tied to betting**: odds, sportsbooks, bonuses, parlays (Dimers, Forebet, Kickform, SofaScore odds, The Open Model value checker). This is illegal to promote in Algeria and it erodes trust. HADAF: the only clean, no-odds, no-stakes forecast site for the region.
4. **Desktop density without hierarchy, and jargon.** Forebet's columns ("1X2", "Coef"), ClubElo's 11-column tables and Opta's 20-column finishing matrix do not work at 390 px. HADAF: one verdict line, one bar, details folded away, Darja explanations.
5. **No Arabic-first prediction experience.** FotMob and SofaScore have Arabic UIs (hreflang `ar`), but the forecast-first sites visited (Opta predictions, The Open Model, Dimers, Kickform, 180Score) served English only in this session. None of them covers Algerian Ligue 1 forecasts with an RTL-native design. HADAF: Arabic RTL first, Darja voice, French second, Algerian leagues and "Algerians abroad" on top.
6. Bonus: **paywalls and fragility.** 180Score charges for its predictions; 538's soccer predictions are gone (the URL now redirects to ABC News politics); Understat was down. HADAF: free, with open data mirrored on public hubs so the record outlives any outage.

---

## 5. Open-source football prediction / dashboard projects with a public UI

Licences come from the GitHub search API (2026-12-16). Patterns only: reading them is fine, copying code is not part of this plan.

| Repo | Licence | Public UI | What to learn |
|---|---|---|---|
| https://github.com/tom-draper/pldashboard | MIT | https://pldashboard.com (read) | Team page as a single scrolling dashboard: fixtures vs rating, form %, next game score prediction plus previous H2H, home advantage, goals per game with league rank, scoreline distribution, team comparison radar, "last updated" |
| https://github.com/Hicruben/world-cup-2026-prediction-model | MIT | cup26matches.com → https://theopenmodel.com (read) | Proof-first record page, calibration plus table, call vs result table, citable summary, CC BY data. Also contains betting tools to avoid |
| https://github.com/nickpadd/EuropeanFootballLeaguePredictor | MIT | https://nickpadd.github.io/EuropeanFootballLeaguePredictor/Home.html (read; a docs site, minimal UI) | Clear "betting disclaimer" wording pattern |
| https://github.com/mhaythornthwaite/Football_Prediction_Project | MIT | http://matthaythornthwaite.pythonanywhere.com/ (**not opened; unverified**) | Simple per-match prediction web page (from repo description) |
| https://github.com/Revis17/football-intelligence | licence **unverified** (repo API blocked in this session) | Streamlit, 9 pages (from search excerpt) | Multi-page dashboard split: Poisson, Dixon-Coles, Elo, xG, ensemble |
| https://github.com/mikobinbin/2026-world-cup-predictor | **no licence** (look only, never reuse) | https://worldcup.imiaozhan.com (**not opened; unverified**) | "Mobile-first" H2H prediction (from description) |

---

## 6. Suggested build order (one PR each, all CSS/SVG)

1. Bottom tab bar plus rename "Value" and "Smart slip" (I1, legal)
2. League grouping plus compact rows plus followed and Algeria pinned (B1, B2, B4)
3. Match page skeleton: sticky header, tabs, bar plus verdict plus reasons, seal strip (A1 to A4)
4. Form strip plus H2H bar (A5, A6)
5. Lineups pitch with names plus absences (A7)
6. Proof page v2: fractions plus Brier plus baseline plus reliability diagram plus call vs result (G1, G2, G3, G5)
7. Fan vote, then crowd vs AI vs result (A14, F2)
8. Algerians abroad strip (B5)
9. Per-stage share cards plus share sheet (K1, K2)
10. Search sheet (I2), then onboarding cards (L1)

---

## Sources (every URL actually read on 2026-12-16)

- https://theanalyst.com/competition/premier-league/predictions
- https://theanalyst.com/articles/man-city-vs-chelsea-prediction-premier-league
- https://clubelo.com/ (requested as http://clubelo.com/)
- https://clubelo.com/Arsenal
- https://projects.fivethirtyeight.com/soccer-predictions/ (now redirects to https://abcnews.com/politics)
- https://web.archive.org/web/20240323091755/https://projects.fivethirtyeight.com/soccer-predictions/premier-league/
- https://web.archive.org/web/20230530202942id_/https://projects.fivethirtyeight.com/soccer-predictions/premier-league/ (via the Internet Archive capture reader)
- https://www.forebet.com/en/football-predictions
- https://www.metaculus.com/questions/track-record/
- https://www.metaculus.com/questions/
- https://www.gjopen.com/faq
- https://www.gjopen.com/questions
- https://www.fotmob.com/
- https://www.fotmob.com/matches/tottenham-hotspur-vs-hull-city/2gmdmi
- https://www.sofascore.com/
- https://www.sofascore.com/football/match/girona-fc-deportivo-alaves/KhbsoKj
- https://www.sofascore.com/football/match/hull-city-tottenham-hotspur (404)
- https://onefootball.com/en/home
- https://www.kickform.com/en (redirects to https://www.thepunterspage.com/kickform/)
- https://180score.com/predictions/ (https://www.180score.ai/ did not resolve)
- https://www.dimers.com/bet-hub/epl/schedule (redirects to https://www.dimers.com/epl/predictions)
- https://understat.com/league/EPL ("We will come back soon")
- https://web.archive.org/web/2025/https://understat.com/match/26602 (not archived)
- https://fbref.com/en/matches/d77d3eff/Bournemouth-Hull-City-December-5-2026-Premier-League
- FBref search excerpts: https://fbref.com/en/stathead/matchup/teams/bd8769d1/361ca564/Hull-City-vs-Tottenham-Hotspur-History, https://fbref.com/en/squads/bd8769d1/Hull-City-Stats, https://fbref.com/en/squads/361ca564/Tottenham-Hotspur-Stats
- https://pldashboard.com (redirects to https://www.pldashboard.com/arsenal)
- https://cup26matches.com (redirects to https://theopenmodel.com/world-cup-2026/)
- https://theopenmodel.com/record/
- https://theopenmodel.com/matches/
- https://theopenmodel.com/match/liverpool-vs-tottenham-2026-12-19/
- https://nickpadd.github.io/EuropeanFootballLeaguePredictor/Home.html
- GitHub search API (repository search for football / soccer prediction and dashboard repos; licences and homepages)
- Search excerpts for GitHub repos: https://github.com/Revis17/football-intelligence, https://github.com/Mintahandrews/football-predictor, https://github.com/vickyfriss/football-league-predictions
- https://tikabro.thenytkng.workers.dev (HADAF, current state)
