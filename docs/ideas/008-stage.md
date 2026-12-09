# 008 · Stage: HADAF on Tikabro's TikTok lives

**Goal:** turn the owner's daily lives (2,000+ concurrent, 80k–180k passing) into visitors who play. **Metric:** visits from `hadafbro.pages.dev` during live hours, and crowd votes per live.

- **Small now:** `/stage` full-screen page: tonight's top 5 sealed picks, huge short link, a crowd-vs-AI counter that moves as viewers vote from their phones (reuse `/poll`). Static-first so it can't hit the Worker limit.
- **Bigger next:** "AI vs Tikabro" weekly: the owner's picks sealed on stream next to the AI's; a public scoreboard; a 9:16 recap card after the matches.
- **Moonshot:** viewers' own leagues created live ("Live crew #123"), with a season table that brings them back every night.
- **Free and legal:** no prizes, no stakes, no odds links (Law 18-05). Voting is anonymous and rate-limited.
- **Risk:** traffic spikes. Answer: the page reads `rpc/hadaf_today` directly (like `/go`), not the Worker.
