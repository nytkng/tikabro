# 046 — The phone keeps the last good page (never show a raw error)
Status: built 2026-12-24 (V21-1, live session, owner asked for "more premium"). Complements 027 (server-side copy of today's list).
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 3/3 = 15/15
Problem: on 24/12 at 00:31 UTC `cpu-watch` saw `/rankings` answer 503 five times and a match page four times out of five (0.05–0.09 s each). A fan on those pages saw a raw error. Our service worker (v17) saved good pages but **returned the 503 itself**: it only used the saved copy when the network was fully off.
Idea: `public/sw.js` v18. A navigation that answers ≥ 500, or fails, gets the last copy this phone saw of that page, with a calm strip at the top in the page's language: «نسخة محفوظة من 02:14 · التوقعات المختومة ما تتبدّلش» + «عاود». A page never seen before gets a branded screen («الموقع ياخذ نفس», retry + home), in the phone's language, `noindex`. Saved copies carry their time in an internal header. `/api/*` is never cached (picks, counts and seals always come from the network).
Why it is honest: a sealed pick never changes after kick-off, so a saved copy cannot show another pick; it can only lag on live scores, and the strip says the time.
User moment: the 2-minute hiccup becomes "saved copy from 02:14" instead of "503 Service Unavailable".
Data / free limits used: browser Cache API on the phone; zero server cost; no new request.
How we prove it works: Playwright at 390 px against a local server that switches to 503: saved page shows the strip (no overflow, width 390, no JS error), unseen page shows the branded screen, strip gone after recovery; 3 unit tests on the strip and the screen. Next: a `sw_fallback` count kind in the next SQL batch so the nightly report shows how often it saved someone.
Done when: a week of `cpu-watch` with no fan-facing raw error, and the count shows the saved copies used.
