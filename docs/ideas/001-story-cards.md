# 001 — Seal story cards (9:16) for TikTok and Instagram
Score: impact 3 · free 3 · provable 3 · legal 3 · effort 2 = 14/15
Problem: the owner's audience lives on vertical video; our share cards are landscape.
Idea: `/api/card/story/[eid]` renders a 1080×1920 card with next/og: both crests, the sealed pick with %, the seal time and short hash, "سجّل قبل البداية". After the match, the same URL shows ✅/❌ and the final score.
User moment: the owner screen-records it in a live; fans repost it.
Data / free limits: one Worker request per render; cache with long `Cache-Control` so CDN serves repeats.
Proof: the card links to `/verify` with the hash.
First PR: story route + "Share story" button on the match page.
Done when: card renders at 390 px preview and passes satori Arabic shaping (`lib/arShape.ts`).
