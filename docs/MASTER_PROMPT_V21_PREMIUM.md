# HADAF V21: much better and more premium, without spending a dinar

Written 2026-12-24 (Algiers, live) after the owner asked: *"Do a big prompt on what you can do a lot better, and new things that make the website more premium, and start building."*

**Where this sits.** V15 stays the only queue for safety (P0) and V20 stays the 30-day order. V21 is the **premium track inside that order**: what "premium" means for HADAF, what is still weak, and 24 moves in build order, each with a number and a gate. It adds no new direction and lifts no rule. New ideas still get a spec in `docs/ideas/` before they are built.

---

## 0. What "premium" means here (the test every PR must pass)

A premium sports app is not more colours. For HADAF it is five feelings, in this order:

1. **It never breaks in front of me.** No raw error page, no empty list, no spinner that never ends. (Today it can: see §1.)
2. **It is fast on a cheap phone on 4G.** First screen readable in < 1.5 s at 390 px; every tap answers in < 100 ms (even if only with a skeleton).
3. **It speaks my language.** Arabic first (Darja where we talk to the fan, clean Arabic for data), team and player names in Arabic, numbers as "about 7 in 10" before decimals.
4. **It is honest, and shows it.** Every pick sealed before kick-off, verifiable in one tap; the market shown as better when it is; misses shown as calmly as wins.
5. **It is calm and alive.** One accent colour, real depth, motion of 150–250 ms that means something (a seal, a goal, a result), never confetti, never a near-miss shake (`hadaf-core` rule 9).

A PR is "premium" only if it moves one of these five and says which, with the number before and after.

---

## 1. What is still weak (read on 23–24/12, not guessed)

| # | Weak point | Proof | Feeling hurt |
|---|---|---|---|
| W1 | A Worker hiccup shows the raw Cloudflare/Next 503 page | `cpu-watch` 24/12 00:31 UTC: `/rankings` 503 ×5, a match page 503 ×4, each in 0.05–0.09 s; green again by 02:28 | 1 |
| W2 | The service worker caches good pages but **returns the 503 itself** when the network answers with an error (it only falls back when the network is fully off) | `public/sw.js` v17, navigate branch | 1 |
| W3 | Background jobs collided (deadlocks) and one was slow | fixed by `sql/066` (#229), applied 24/12; verdict after 24 h | 1, 2 |
| W4 | Duplicate indexes on `matches` (`*_post` = `*_post_idx`) cost write time on every parse | `pg_indexes` 24/12 | 2 |
| W5 | Run history = 83 MB of 186 MB of the database | idea 032, needs the owner's yes | 1, 2 |
| W6 | Team and league names are Latin only; players already have Arabic (12,043) | `players_wd` vs `matches.home` | 3 |
| W7 | Our own model is still worse than the market where a price exists | nightly report: market Brier 0.448 vs 0.457 | 4 |
| W8 | Next pages (match, /ai, /rankings) still lack the bottom-tab shell and `loading.tsx` skeletons of "/" (V13-4) | V13 §0 | 2, 5 |
| W9 | Nobody sees "we were down 2 minutes" vs "we were down 2 hours" | one red run, no second look (idea 045) | 1 |
| W10 | Weekly players are not readable yet (counting since 22/12) | `daily_counts` | all: we cannot yet tell what works |

---

## 2. The 24 moves, in build order

Each line: **what the fan sees** → number → gate. ✅ = shipped.

### A. Never break (feeling 1) — first, because everything else is wasted on an error page
1. **The phone keeps the last good page (idea 046)**: when a page answers 5xx or the network fails, the service worker shows the copy the phone saw last, with a calm strip "saved copy from 02:14 · sealed picks don't change", in the page's language; a page never seen before gets a branded "catching our breath" screen with a link home, not the raw 503. → number: navigations served from the saved copy (console + future `sw_fallback` count kind) · gate: Playwright proof with a server that returns 503. ✅ #230.
2. ✅ **Blip or outage** (idea 045): `cpu-watch` re-tries after 90 s and labels BLIP/DOWN (with the Cloudflare error number or page title); the nightly report counts both → number: unexplained red runs → 0.
3. **Server-side last good copy for today's list** (idea 027): `/api/today` from the Cache API, 60 s fresh, 6 h stale on DB failure → number: `rpc/hadaf_today` calls per hour ↓ 90 %.
4. **Index diet** (W4): drop the duplicate `matches_*_post_idx` pair (owner's yes, not data) → number: `hadaf-parse` avg ms.
5. **Cron history diet** (idea 032, owner's yes) → 83 MB → < 15 MB.

### B. Fast on a cheap phone (feeling 2)
6. **Skeletons everywhere** (`loading.tsx` for match, /ai, /rankings, /leaders, /league): the shape of the page in < 100 ms, grey bars the exact height of the real rows (no layout jump) → number: CLS = 0 on the 390 px run.
7. **One shell for Next pages** (V13-4): same bottom tabs and slim header as "/" → number: taps on bottom tabs from Next pages.
8. **Prefetch the next tap**: the match row prefetches its match page on viewport (Next `<Link prefetch>` already there for some; make it the rule) → number: match page TTFB as felt (`performance.now()` from tap to paint, sampled).
9. **Image diet**: faces as 160 px WebP from Commons thumbs (already), `loading="lazy"` + `decoding="async"` on every crest and face, fixed width/height → number: bytes per match page.

### C. My language (feeling 3)
10. **Arabic team and league names** (idea 021, Wikidata CC0, same pipeline as players) → number: day-2 return of Arabic visitors.
11. **Arabic names in goals, cards and the live rail** (athlete id from ESPN key events → `players_wd`) → number: share of event lines with an Arabic name.
12. **Natural frequencies first**: every probability on cards reads "7 من 10" with the % in small type (hadaf-forecast-canon) → number: picks per visit.
13. **Player sheet** (tap a face): Arabic name, position, nationality, age, photo credit, all Wikidata → number: taps per line-up view.

### D. Honest, and visibly so (feeling 4)
14. **Proof in one tap**: the seal ticket on every card opens `/verify` for that row (hash, sealed time, ledger root of the day) → number: `/verify` visits.
15. **Model card `/ai/model`** in AR/FR/EN: what the model is, which version sealed each match, the last 30 days by league with n, what we don't know (V20 §3) → number: time on /ai.
16. **Uncertain-league label** (V15 P1-8): leagues with 90-day Brier > 0.55 lose the "clear pick" badge → number: misses shown as "clear" ↓.
17. **RPS next to Brier** on /ai and in the report → number: none for fans; trust with analysts.

### E. Calm and alive (feeling 5)
18. **Match story in 4 cards** before kick-off: form · the sealed pick with its band · the key duel (two faces) · "what would change our mind" → number: share rate from match pages.
19. **Probability flow line** on finished and live matches, from `hadaf-prob-history` snapshots (already stored hourly): one thin line, home/draw/away, the seal moment marked → number: time on match page.
20. **Calm motion kit**: one 200 ms ease for pick, seal and result; `prefers-reduced-motion` respected; `:active { transform: scale(.98) }` on every tappable card → number: none (feel), but the 390 px video check must show no jank.
21. **Time-of-day theme** (Algiers): light before 18:00, dark after, unless the fan chose → number: session length.
22. **Big-match mode**: for the Algerian derbies and national team matches, the card wears both team colours as a soft gradient and the countdown is larger (no betting words, no hype on odds) → number: visits from shares on those days.

### F. Fans come back (all five feelings at once)
23. **Know the face** (idea 033): 10-second daily quiz, a free face from tomorrow's matches, 3 Arabic names → number: day-2 return.
24. **Be a forecaster, weekly table** (idea 041 v2): the sliders already score Brier on the phone; add an opt-in weekly table with accounts → number: weekly players (north star).

---

## 3. Gates that never move
- Seal before kick-off; never edit a sealed pick; a stale copy may lag on live scores, never show another pick (the seal is immutable, so a saved copy of a sealed pick is still true).
- Zero cost: only what the free tiers already give (Workers, Cache API, Supabase free, GitHub Actions, Wikidata/Commons CC0/CC BY-SA with credit).
- No betting words, links or stakes (Law 18-05). Odds stay a yardstick.
- Every UI PR: 390 px screenshot, RTL checked, no horizontal overflow, `tests` green.
- Under 30 events a verdict is "too few to tell".
- Owner yes for anything that deletes (even logs or duplicate indexes) or costs money.

## 4. Definition of done for V21
- 0 raw error pages seen by a fan in a week of `cpu-watch` (BLIP or DOWN both end on a branded screen or a saved copy).
- Every Next page has a skeleton and the bottom tabs.
- Arabic names for teams on the Algerian league and the top 5 leagues.
- `/ai/model` live in three languages.
- Weekly players readable, and the two premium moves with the best numbers kept; the ones with 0 use after 30 days removed.
