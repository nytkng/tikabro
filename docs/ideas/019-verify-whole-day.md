# 019 — "Check the whole day yourself": recompute a full day of the chain in the browser
Score: impact 2/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 13/15
Problem: /verify now proves one match in plain words (V12 1.5), but a sceptic's real question is "did you quietly drop the losers?". One entry being intact does not show that no entry was removed or inserted between two daily roots.
Idea: a "check the whole day" button under the daily roots. The browser downloads that day's entries (seq from the previous root + 1 to `last_seq`, ~200–400 rows, payload + hashes only), recomputes sha256(prev|payload) for every row in order, checks that the sequence has no gap, and that the last hash equals the root stamped in OpenTimestamps. The result is one line: «⁦312⁩ توقع، ما تنقّص حتى واحد، ما تبدّل حتى حرف ✓», plus the count of ✓ and ✗ in that day so the losers are visibly still there.
User moment: a fan who lost an argument on TikTok ("they delete the wrong picks") opens /verify, taps one button and sends a screenshot of the green line.
Data / free limits used: `ledger_entries` (public read, already used by /verify) via PostgREST from the server route in pages of 1,000 rows; Web Crypto in the browser (0 Worker CPU for the hashing); one cached JSON per finished day (`s-maxage` 1 day, finished days never change).
How we prove it works: a test builds a fake 50-row chain, removes one row and edits one payload, and asserts the checker reports both; live, the share of /verify visits that press the button and the number of screenshots shared (proof card counter).
First PR scope: `GET /api/verify/day/{yyyy-mm-dd}` (read-only, rate-limited, cached), `lib/chainCheck.ts` (pure, tested), a client button + result line on /verify; 390 px AR/EN screenshots.
Done when: tests pass; a real finished day checks green against its OpenTimestamps root; no new table, nothing written.
Legal: proof of honesty only; no odds, no betting words.
