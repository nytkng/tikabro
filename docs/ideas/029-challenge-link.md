# 029 — Challenge link: "I picked these 4, beat me"
Status: shipped 2026-12-23 (`?c=` code, `/api/card/invite`). Original spec, 2026-12-21: Build right after V14-4 (share card), before the server rooms of V14-6; it may make them unnecessary.
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 14/15
Problem: today's WhatsApp share says "try to beat the AI" and opens the normal home. The friend sees 120 matches and no trace of the person who sent the link, so there is nothing to answer. A group link needs an account and a server table with 0 rows.
Idea: the link itself carries the challenge. `/?r=duel&c=<list>` holds up to 5 match ids and the sender's picks, packed in the URL (about 60 characters, no server, no name). The friend's home opens on "Your friend picked 4 matches. Your turn", with only those matches and the three buttons. The sender's pick shows only after the friend's own tap. When the matches end, the friend's phone shows "you 3 · your friend 2 · AI 2" and a "send it back" button with his own list.
User moment: Friday night in a WhatsApp group, four friends answer the same four matches in twenty seconds without an account, and argue about it on Saturday.
Honesty: a link can be forged or made late, so it is labelled "sent by a friend, not sealed". Picks for matches already started are shown as closed and never counted. No stakes, no prizes, no odds.
Data / free limits used: `hadaf_today` rows already loaded, `public/s/duel.js`, and the past-day lookup of `public/s/back.js` for results. Zero new requests, zero DB writes.
Safety: ids must match `^[a-z-]+:\d+$` and exist in the loaded matches; picks are one of h/d/a; everything else is dropped; nothing from the URL is ever written as HTML.
How we prove it works: two new daily counts, `visit_ref_chal` and `chal_answer`. Share of challenge visits that end in a pick, against `duel_player / visit` for everyone. Remove it if it is not better after 200 challenge visits.
First PR scope: `pack/unpack` in duel.js with tests (bad input, started match, unknown id, 5 max), the challenge box in today.js, AR/FR/EN copy, `duel_share` uses the new link, 390 px shots on both phones.
Done when: phone A shares, phone B opens, picks and sees A's picks after its own; a tampered link shows the normal home; width 390 and no JS error.
