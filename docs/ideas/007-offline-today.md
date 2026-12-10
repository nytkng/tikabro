# 007 — Today's sealed picks, even with no network
Status 2026-12-10: **shipped** (feat/offline-today): saved copy in `localStorage` (logos stripped, ≤ 400k chars), 6 s slow-network fallback, banner ar/fr/en, live scores hidden offline, service worker v4 keeps `/` and `/s/today.js`, offline step in `ui390`.
Score: impact 2/3 · free 3/3 · provable 2/3 · legal 3/3 · effort 3/3 = 13/15
Problem: "/" is static and the service worker caches its HTML, but the matches come from `rpc/hadaf_today` (Supabase, another origin, never cached). In a stadium, on a weak 3G line or in the metro, the page opens and then shows nothing: the offline viewer sees an empty home.
Idea: `public/s/today.js` keeps the last good `hadaf_today` answer in `localStorage` (one key, ≤ 60 KB, wrapped in try/catch). When the fetch fails or times out (6 s), it renders that copy with a calm banner: "بلا انترنت — آخر نسخة مختومة على 18:42". Sealed numbers never change after kick-off, so an old copy is still honest; live scores are hidden in offline mode instead of shown stale.
User moment: a fan at the 5 Juillet stadium with no signal opens HADAF at half-time and still sees the AI's sealed 46% for the match he is watching.
Data / free limits used: no new request, no new data; browser storage only (per device). Zero Worker requests, zero Supabase calls when offline.
How we prove it works: a Playwright check in `scripts/ui390.mjs` that loads "/", then reloads with the network cut (`context.setOffline(true)`) and asserts the cards and the banner are there at 390 px; a counter `offline_renders` is not needed (no analytics).
First PR scope: cache-and-fallback in `today.js` (ar/fr/en banner, live scores hidden when offline), one test in `tests/static-home.test.ts` for the size guard, the offline step in ui390.
Done when: with the network off, "/" shows yesterday's or today's sealed cards with the banner, no console errors, no side scroll at 390 px.
