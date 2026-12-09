# HADAF V7: master prompt for the premium experience ("it feels like a game you own")

Paste this into any session, or say: "Read docs/MASTER_PROMPT_V7_EXPERIENCE.md in nytkng/tikabro and continue."
It adds to V6 (the plan) and to the skills in `.claude/skills/`. All the rules in `hadaf-core` still apply.

Owner's brief (2026-12-09, translated). He sent 11 reference images:
- holographic tickets and a boarding pass;
- a glass reading dashboard with coloured bento tiles (progress, time, level, streak, badges, leaderboard, activity);
- black "notch-tab" widgets with neon data strips;
- a blue glossy sports-game app (team status ring, league table, "readiness" bar);
- a sportsbook web layout;
- white and yellow fashion apps;
- 3D-avatar commerce screens;
- a dark green game-shop app;
- a "Pick · Play · Compete · Repeat" coins app.

He asked for:
- a premium experience like these, at zero cost;
- skills or agents that find posters and assets;
- player faces, teams and formations "like PlayStation", pulled from open sources;
- distribution of the site everywhere;
- ideas he hasn't thought of;
- and to be corrected where he is wrong.

---

## 0. Where the brief needed correcting (keep the idea, change the method)
1. **Player faces are not free to use.** Photos belong to photographers and agencies (Getty, AP, clubs). On top of that, players own their *image rights*: Oliver Kahn won against EA for using his likeness without consent, and EA *licenses* likenesses for FIFA/FC. HADAF earns money, so real faces without a licence are a legal risk.
   → Use the **"kit avatar"** instead: a drawn jersey in the team's colours, with shirt number, position and name. Optionally add a DiceBear avatar (MIT code; many styles CC0). Use a real photo only when its licence allows it, e.g. a Wikimedia Commons CC BY/BY-SA file, credited, checked per file.
2. **"Find posters anywhere"**: posters and Pinterest images are someone else's work. We **make our own** posters (`next/og` cards, CSS/SVG art). Pinterest and Dribbble are mood boards only.
3. **Some references are betting products.** One is a sportsbook with "First Deposit Bonus" and odds buttons. One is a coins app with "×32 payout". We take the *layout, colour and rhythm*, never the mechanics: no deposits, no payouts, no odds buttons to "place", no coins you can buy or cash out (Algeria Law 18-05; app-store and payment-provider rules).
4. **"Put it everywhere"**: yes, but by earned reach (`hadaf-growth`). Spam and fake accounts get the domain buried by Google and banned from communities.
5. **Club crests** are trademarks. Showing them to identify a match is common practice (we already use ESPN's); never put them on merchandise or in a "partner" look.
6. **"99% right"** is impossible in sport. What feels like magic is *calibrated* probabilities that you can verify, shown beautifully.

## 1. The look: "calm base, bold moments"
The base stays calm and dark: `hadaf-design-mood`, with its depth, light and slow motion. The references add **bold moments**, where colour and play are allowed:

| Pattern (from the refs) | HADAF use |
|---|---|
| Holographic ticket / boarding pass (ref 1, 2) | **Sealed ticket**: every sealed prediction as a story card. **Shipped**: `/api/card/ticket/[id]`, 1080×1920, with a barcode drawn from the seal hash |
| Coloured bento tiles with a share button (ref 3) | `/me` cockpit: Level, Streak, Badges, Accuracy, Gold quest. Each tile has a "share" icon that renders its own card |
| Leaderboard Friends / Club / Global segmented (ref 3) | `/rankings` gets 3 tabs; "Top 1%" chip |
| Activity rail with replies (ref 3) | Match comments rail on wide screens |
| Black notch-tab widgets with neon strips (ref 4) | Match widgets: kick-off countdown (like the "09:34⁵³" clock), live score strip, "AI confidence" strip, sealed time. Also **home-screen-style PWA widgets** |
| Team status ring, readiness bar, league table with ▲▼ (ref 5) | Team page: form ring, "readiness" = rest days + injuries count, table with movement arrows |
| Sportsbook grid: leagues row, match cards, "match of the day" (ref 6) | Layout only: league chips with match counts, 3-up match cards, hero match. **No odds buttons.** |
| White/yellow fashion apps (ref 7, 8) | Light theme option (later), pill filters, stories row (top forecasters today) |
| 3D avatars (ref 9) | Player avatars from DiceBear CC0 styles; forecaster profile avatars |
| Game shop (ref 10) | **Badge and theme gallery**, earned only (never sold) |
| Pick · Play · Compete · Repeat (ref 11) | Onboarding in 4 frames; the loop is pick → sealed → result → leaderboard. Daily free "seal tokens" have no money value |

Tokens: lime `#C6F432` (active), gold `#FFB020` (sealed/premium), red `#FF4D4D` (live), and for bold moments a **holo gradient** `#E9FFB0 → #B9F0FF → #FFE3A3`. Fonts stay Cairo/Barlow. Motion stays under 1 s and respects reduced motion.

## 2. "Like PlayStation": teams, line-ups and formations (free and legal)
- **Data**:
  - ESPN public JSON, already used: the match summary has rosters, starters, jersey numbers, positions and formation for many football leagues.
  - Wikidata (CC0): player birth date, nationality, position, and the Wikimedia Commons image link.
  - TheSportsDB: team colours, badges, venue photos. It has a free key with tight limits, and most of its images are fan-made, so check licences.
  - openfootball: fixtures.
- **Pitch view** (`components/Pitch.tsx`, SVG):
  - The formation is laid out from the formation string, e.g. "4-3-3".
  - Each player is a kit avatar: jersey shape, team colour, number, short name.
  - Tap a player for a card: age, position, minutes, goals (when the source has them).
  - It works in RTL, and the home team defends the right side.
- **Player card** (FUT-like but our own design): holo border, position, number, simple ratings that are computed and clearly labelled "HADAF form index", **no face** unless the photo is licensed.
- **Team kit colours**: from ESPN `color`/`alternateColor`, falling back to TheSportsDB.
- Cache line-ups in Supabase only after kick-off minus 60 minutes; storage cost is tiny.

## 3. Asset pipeline (skills, not scraping)
- `hadaf-visual-assets`: licence-first rules for every image (faces, crests, posters, backgrounds), the allowed sources and the credit format.
- Backgrounds and textures: generate our own as CSS gradients, SVG noise or OG renders. Optional AI backgrounds come from free open models on Hugging Face (abstract stadium light, grain, holo foil), **never people or club marks**. Store them in R2 or `public/`.
- Credits page `/credits`: every third-party asset, its licence and its author.

## 4. Features nobody asked for yet (ranked)
1. **Sealed ticket wallet**: `/me/tickets` lists every ticket you or the AI sealed; each flips to its result. Save it to the phone's photos with one tap.
2. **Live ticket**: during a match, the ticket shows a live strip (minute, score, live probability), like the boarding-pass status.
3. **Season pass**: a monthly pass of 30 days with 3 free tiers. Seal picks and hit streaks to unlock badges, themes and the Gold quest. All earned, no purchase, no prize.
4. **Matchday "lobby"**: a page per big match from 60 minutes before: a countdown in notch-tab widgets, the crowd split live, the AI's "why", the line-up pitch view at T-60, then live.
5. **Rivalry rooms**: a code, friends, one match. Everyone seals before kick-off and a room ticket is shared after.
6. **League cards**: a holo card per league with the AI's record in it, collectable by following leagues.
7. **Calm sounds** (opt-in): a soft "seal" click and a crowd swell on a goal you called. Off by default.
8. **Haptics** on the PWA (vibrate API) when a sealed pick lands.
9. **Wrapped**: at month end, a 6-slide story ("your month in HADAF") in ticket style.
10. **Accessibility premium**: big-number mode, colour-blind-safe palette switch, Darja voice read-out of the pick (open TTS model; test the quality first).

## 5. Distribution, done right (agents = skills + scheduled runs)
- Search: sitemap, JSON-LD, IndexNow every 3 h, `llms.txt`.
- Open data: Hugging Face dataset `tikabro/hadaf-predictions`, later Kaggle.
- Embeds: `/embed` with a backlink. Ticket cards carry the URL on every share.
- **"Press kit" page**: screenshots, logo, one-line pitch, open-data links, so bloggers and journalists can write about HADAF without asking.
- Owner-only launches (one each, written by Claude, posted by him): Show HN, r/sportsanalytics, Product Hunt, Arabic tech communities. Never automated.

## 6. Build queue for this prompt (each item is one PR, with a "done when")
1. ✅ Sealed ticket card + match-page button (this PR).
2. ✅ Ticket wallet `/me/tickets` (open, won = holo, lost = muted; your pick vs the AI; story link).
3. ✅ Kit avatars on the existing pitch view (`components/viz/Pitch.tsx`): jerseys in ESPN team colours, contrast-safe, gold goalkeeper, name pills.
4. ✅ Bento tiles on `/me` (Level with progress, Hit rate, Streak, Points, Peer score). Next: per-tile share cards.
5. ✅ Leaders: Global / Friends (your groups) scope + holo "Your rank · Top x%" card (`/leaders`).
6. ✅ Notch-tab widgets on the match page (`components/ui/NotchWidgets.tsx`): kick-off countdown or live/full-time score, AI confidence with strip.
7. ✅ `/credits` + allow-list (`lib/assetHosts.ts`) enforced in `Crest`, weekly `assets.yml` lists DB image hosts and opens an issue for unknown ones.
8. Matchday lobby for the top 5 matches of the day.
9. Season pass (earned only), SQL by the owner.
10. Monthly Wrapped story.

## 7. Done means
Rendered and checked at 390 px (Playwright) and as a 1080×1920 card. No new paid service. Licences written in `docs/DATA_SOURCES.md` and `/credits`. A one-line log in `docs/AUTOPILOT_LOG.md`. A Darja note to the owner with at most one step.
