# 009 · World Cup of Predictors (country vs country, AI as the final boss)

**Score:** impact 9 · free 10 · provable 9 · legal 10 → **build after /stage + MCP listings**

**Goal:** make HADAF spread by national pride, not by ads. Every visitor plays for their country; countries climb a public table; the AI is the "boss" every country tries to beat.
**Metric:** share of new visitors arriving from a `/c/<country>` card; countries with ≥ 20 active forecasters per week.

- **Small now:** country is derived from the visitor's language/timezone at first pick (never IP stored), editable on /me. `/cup` page: weekly table of countries by average Brier skill vs the AI (min n per country, honest). 9:16 share card "🇩🇿 Algeria is #3 in the world, beat 🇲🇦 Morocco this week" via next-og.
- **Bigger next:** country captains (top 3 forecasters), country-vs-country duel weeks on big derbies (Algeria–Morocco, Egypt–Algeria), TikTok creators from each country get their own `/stage?c=XX` overlay.
- **Moonshot:** a real "World Cup" bracket every 4 weeks; winners' names sealed into the hash chain forever (no prizes, only glory and a badge).
- **Free and legal:** no stakes, no prizes, no odds. Country = self-declared, aggregate only, k-anonymity (hide a country under 5 players). Uses existing peer score + Brier code.
- **Risks:** nationalist toxicity → no comments on /cup, only numbers; small-n noise → show n and a confidence band.
- **First PR:** `sql/0xx_country.sql` (players.country char(2) nullable + view `cup_week`), `/cup` static-first page reading a new public RPC `hadaf_cup()`, share card `/api/card/cup/[cc]`.
