# HADAF V14: Traction. From a site full of features to a site people use every day

Written 2026-12-20 after the owner asked: "what is still missing, honestly, that would make it a million times better, at zero cost, with much more experience, growth and money?" This file is the plan the autopilot follows **before** V12/V13 items, until §3 items 1–7 are done.

## 0. The honest truth (real numbers, read-only queries on 2026-12-20)

| What | Number |
|---|---|
| Accounts ever created | **26** (11 in the week of 23/11, 15 in the week of 07/12, none since) |
| Fan picks ever / in the last 7 days | **27 / 0** |
| Crowd votes ever / last 7 days | 5 / 2 |
| Push subscribers, team follows, groups, visitor wishes | **0, 0, 0, 0** |
| Paid subscriptions, payment events, Gold CSV exports | **0, 0, 0** |
| Visitor analytics | **none** (no way to know how many people visit) |
| What we built | ~40 app routes, 57 SQL files, 216 tests, sealing + Bitcoin anchoring, 7 languages of SEO pages |
| AI record, last 7 days | 1,792 sealed matches, 61% right, Brier 0.4542 |
| AI vs bookmakers (718 matches) | AI Brier 0.4564 vs market 0.4420 → **the market is still better** |
| Speed | `hadaf_trust()` took 1.5 s per visit (fixed by sql/057, waits for apply) |

**Diagnosis.** We built a beautiful stadium with no road to it and no reason to come back tomorrow. Every night shipped one more feature; none was measured, and none was built around the one thing a fan does in 3 seconds: *say who wins*. Playing needed an account and a second page, so nobody played. Money features (Gold CSV, proof of export, Chargily) exist for users who do not exist. More features will not fix this. **Traction will.**

## 1. Rules of V14 (on top of `hadaf-core`)

1. **No feature without a number it must move.** Every PR names its metric in the body and in `docs/AUTOPILOT_LOG.md`.
2. **Measure before building more.** If we cannot count it, we do not know if it worked.
3. **One action per screen.** The home's job is "pick who wins". Everything else supports that.
4. **WhatsApp and TikTok first.** That is where Algerian fans are. Every result is shareable in one tap, with a link back.
5. **Money comes after users.** Ads and paid plans start only at the thresholds in §3. The sealed pick, the record and the open data stay free forever.
6. **Same honesty.** Local picks are labelled "on your phone"; only picks sealed on the server before kick-off are called "sealed". No near-miss copy, no loss-chasing, no betting words.

## 2. North star and funnel

**North star: weekly players** = devices that made at least one pick this week.

Funnel: visit → first pick (no sign-up) → comes back the next day → shares a result → saves the record in an account → earns or buys Gold.

## 3. Build order (one PR each, metric in brackets)

1. ✅ **V14-1 Beat the AI, no sign-up** (this PR) [picks per visit]: in the match peek on "/", three buttons "who wins in your view?", saved on the phone, locked at kick-off; a "⚔️ You vs the AI today" strip on the home (you ✓ N · AI ✓ N, compared only on the same sealed matches) with a WhatsApp share link to `hadafbro.pages.dev/?r=duel`. Zero server requests, zero DB writes. `public/s/duel.js` + 7 tests.
2. ✅ **V14-2 Count without spying** [everything] (shipped 2026-12-21, live once `sql/059` is applied): `public/s/count.js` → `/api/count` → one row per day and kind in `daily_counts`. The phone itself knows whether this is its first visit or first pick of the day or week and only sends "+1", so nothing identifies a person: no device id, no IP kept with the counts, no match name, off with Do Not Track / GPC, bots skipped. Kinds: `visit`, `visit_back` (came back on another day), `visit_ref_duel`, `visit_ref_tiktok`, `duel_player` (played today), `duel_week` (= **weekly players, the north star**), `duel_pick`, `duel_share`. One batched call when the page is hidden; a repeat visit the same day sends nothing. The nightly report has a "Funnel" section. Limits, said plainly: home page only, a cleared browser counts as a new visitor, and votes on `/m/` pages are not in it yet. Optional later: Cloudflare Web Analytics for countries and referrers (owner turns it on; needs a CSP line).
3. ✅ **V14-3 Come back tomorrow** [day-2 return = `visit_back` / `visit`] (shipped 2026-12-21): `public/s/back.js`. (a) **Yesterday's result**: `hadaf_today` drops a match 3 h after kick-off, so a fan who came back the next day never saw how his picks ended; now a phone with an unsettled old pick (and only that phone) asks `hadaf_day` once an hour per day, 2 days at most, and shows "📬 Yesterday: you 2 · AI 2" with a WhatsApp share. (b) After the first pick of the day, up to 3 of tomorrow's matches (big leagues first, none before 10:00) with a pick button. (c) One tap to remind: one calendar event, alarm 1 h before the first match, no account (`cal.js`), link `?r=cal`. (d) A calm "3 days in a row" line, shown only on a day he played, silent when it breaks. Counts `duel_remind` and `visit_ref_cal` need `sql/060`. Not done: web push at this moment (needs the matches stored server-side; try it only if reminders are used).
4. ✅ **V14-4 Duel share card** [shares/week] (shipped 2026-12-22): `app/api/card/me` (1080×1350 `next/og`, AR/FR/EN): "Me 3 · AI 3", up to 5 matches with right/wrong in colour, the HADAF mark and the link. The phone sends only `sport:eid:pick` (`HD.card`), the server takes the result and the AI pick sealed before kick-off from the DB and drops anything else; the card says plainly "my picks saved on my phone". Button "🖼️ Image for stories" under the WhatsApp one (today and yesterday): Web Share with the file, else the image opens to save. Next: idea 030 makes the WhatsApp link preview this card.
5. ✅ **V14-5 Save my record** [accounts from duel = `duel_saved`; taps = `duel_save`] (shipped 2026-12-22): "💾 Save my picks to an account" in today's duel strip. Signed in: one POST to `/api/pick/save` with the open picks (`sport:eid:pick`, 20 max); the server takes kick-off, state and league from `matches` and seals only matches still `pre` and ≥ 1 min away through `make_pick` (same as `/api/pick`); the phone marks them saved and says plainly that started matches stay on the phone. Not signed in: the phone remembers the tap for 1 h, goes to `/login`, and finishes the save by itself when the fan is back on `/`. Same-origin only, 10 saves/h per player. Counts need `sql/061`. Next: idea 031 shows the phone's older picks on /me, apart from the sealed record.
6. **V14-6 Friends duel room** [players per share]: `/d/{code}`: same matches for a WhatsApp group, a small table "who beat the AI this week". Reuses `groups` (0 rows today). No prizes, no stakes.
7. **V14-7 TikTok live kit for the owner** [visits with ref=tiktok]: a full-screen `/creator` overlay "the chat vs the AI" for tonight's match, with a QR and a short link; the owner's lives become the growth engine at zero cost.
8. **V14-8 Arabic names** (V12 item 10) [time on page in AR]: team and league names in Arabic from Wikidata (CC0), Algerian league first.
9. **V14-9 Money, in order, only when the numbers are there**:
   - A. **B2B embed** (can start now, no threshold): the `/embed` widget offered free to Algerian sports pages and creators with a "powered by HADAF" backlink; white-label without the backlink is a paid Diamond feature. Brings traffic now and money later.
   - B. **Rewarded deep analysis** behind `ADS_LIVE=false` → switch on at **≥ 1,000 weekly players** (ad networks review traffic before approving). Ads never sit next to a miss, never unlock the winner.
   - C. **Chargily Gold in DZD** at **≥ 300 weekly players** (needs the owner's Chargily account and keys as secrets). Gold = alerts, personal analytics, export, ad-free; never "better picks".
10. **V14-10 Close the gap with the market** [Brier]: the market beats the AI (0.4420 vs 0.4564). One `hadaf-model-lab` experiment per night on a market blend, walk-forward, shadow first. Say it openly on `/ai` until we win.

## 4. What we stop doing

- New pages and money features for users we do not have yet.
- A nightly feature without a metric.
- Any step that adds a server write per visit without a cache (lesson of sql/056 → 057).

## 5. Targets (targets, not promises)

- 30 days: 300 weekly players, 50 shares a week, analytics live.
- 90 days: 3,000 weekly players, first Algerian pages using the embed, first paid Gold users if Chargily is open.

## 6. Owner steps (one at a time, in this order)

1. Approve applying `sql/057` (the 1.5 s → 1 ms fix), `sql/059` (the daily counts), `sql/060` and `sql/061` (more counts, after 059) together.
2. Optional: turn on Cloudflare Web Analytics and give the beacon token to the agent through a GitHub secret (never in chat).
3. Put `hadafbro.pages.dev/?r=duel` in the TikTok bio and say "beat the AI" in the next live.
4. Later: Chargily account (KYC) when §3-9C's threshold is met.

## 7. Done when

- Weekly players and the funnel are visible in the nightly report.
- A fan on an iPhone can, in 3 taps and without an account: pick a match, see "me vs the AI", and share it to WhatsApp.
- §3 items 1–7 are shipped, each with its metric before/after written in the log.
