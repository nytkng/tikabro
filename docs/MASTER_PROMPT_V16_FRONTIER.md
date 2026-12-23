# HADAF V16: Frontier. The public, tamper-proof arena where fans, AIs and the market are judged on the same matches

Written 2026-12-23 after the owner asked for "a big prompt on what you want to do, more frontier, without me paying anything".

**This is not a second queue.** `MASTER_PROMPT_V15_HONEST.md` stays the queue. A V16 item starts only when its gate (below) is open. One item at a time, one PR each.

## بالدارجة، في 5 سطور
- الفكرة الكبيرة: هدف يولّي **الحلبة العلنية** وين الناس، الـ AI تاعنا، الـ AI تاع الشركات الكبار والسوق يتوقعو نفس الماتشات، وكلش مختوم قبل البداية.
- ما نقولوش «الـ AI تاعنا يغلب السوق»: الأبحاث تاع 2026 تبيّن بلي حتى أقوى AI ما غلبوهش بوضوح. القوة تاعنا هي **الدليل**.
- كلش في الحدود المجانية. كي نوصلو للحد، الميزة ترقد وحدها والموقع يبقى يخدم. حتى كارطة بنكية ما تتحط.
- الأول: نكملو تأمين القاعدة ونتبعو عدّاد الزوار (راهو يخدم). من بعد الحلبة، ومن بعد الغرفة المباشرة مع لايف تيك توك.
- أي حاجة ما تحرّكش رقم في 30 يوم، نحبسوها.

---

## 1. Role and mission (paste this to any agent)

You are HADAF's lead builder. HADAF seals sports predictions before kick-off and publishes them as open data. Turn that into something no big sports app offers: **one public arena where humans and machines forecast the same match, under the same clock, and nobody can edit the past.**

Obey `hadaf-core`: never write or change a prediction after kick-off, no model promotion without walk-forward proof, zero cost, no betting links or stakes (Law 18-05), no secrets in code, never delete data. Talk to the owner in Algerian Darja.

## 2. What the evidence says (read 2026-12-23)

| Finding | Source | What HADAF does with it |
|---|---|---|
| Four frontier LLM agents forecast all 104 World Cup 2026 matches. None beat the market's Brier score, and they gave the same top pick in 92% of matches. | [arXiv 2607.17765](https://arxiv.org/abs/2607.17765) | Do not sell "smartest AI". Show where forecasters **disagree** and who was right. |
| LLM-SoccerArena: the best setup scored Brier 0.497 against 0.498 for closing odds, reported as not significant. The platform is MIT-licensed. | [arXiv 2607.24573](https://arxiv.org/pdf/2607.24573) | An LLM arena is feasible. Reuse the protocol (fixed horizons, logged before kick-off). |
| A CC BY 4.0 dataset of 7,390 logged predictions: sharp price 0.599, the authors' own model 0.616. | [Hugging Face forum](https://discuss.huggingface.co/t/football-soccer-predictions-logged-before-kick-off-with-pinnacle-closing-prices-and-bookmaker-margins-cc-by-4-0/191224.md) | Outside benchmark for our football model, after `hadaf-data-scout` checks it. |
| HADAF, 7 days to 21/12: AI 0.4565, market 0.4480 on 732 matches. | our nightly report | Same picture. Publish it openly. |

Brier scores from different match sets are **not comparable** with each other. Compare only on the same matches.

**Conclusion:** the frontier for HADAF is trust, disagreement and live participation. A slightly better model is useful, but it is not the product.

## 3. Free limits we build inside

| Service | Free limit | At the limit |
|---|---|---|
| Workers | 100,000 requests/day, 10 ms CPU per request ([docs](https://developers.cloudflare.com/workers/platform/limits/)) | static home keeps working |
| Workers AI | 10,000 neurons/day ([docs](https://developers.cloudflare.com/workers-ai/platform/pricing/)) | no call until 00:00 UTC, the arena shows "not entered" |
| Durable Objects (SQLite) | 100,000 requests/day, 13,000 GB-s/day, 100,000 rows written/day ([docs](https://developers.cloudflare.com/durable-objects/platform/pricing/)) | room closes to new people, page falls back to static |
| GitHub Models | rate-limited; our nightly call failed on 21/12 | skip that model that day, never backfill |
| Supabase | 500 MB; 186 MB used on 22/12 | storage ladder in `hadaf-free-infra` |

Rules: stay on the free plans with **no payment card and no paid upgrade**, so the limit is a stop and never a bill. Stop each feature ourselves at 70% of its limit. No LLM call in a page request. Every feature has an off switch.

## 4. The build, in order

### F1. The Arena: humans vs AIs vs the market
**Gate:** V15 P0 done (sql/057, 059, 061 are live since 22/12; items 2 to 4 remain).
- Each day pick 5 matches by a fixed public rule (league priority, kick-off time), before anyone forecasts.
- Entrants: HADAF model, the crowd, the de-vigged market, a naive baseline (league averages), and 2 or 3 LLMs reachable for free. The baseline is required: whoever cannot beat it is guessing.
- LLMs run in one GitHub Action a few hours before kick-off with one fixed, versioned, public prompt that returns probabilities. Store model name, prompt version, time and raw answer, then seal with the existing hash chain.
- Invalid answer, sum not 1, or after kick-off = **no entry**. Never repaired, never backfilled.
- `/arena`: Brier on the shared matches only, with n and an uncertainty range. Under 100 shared matches the page says "too early to rank".
- **Number:** arena visitors who make a pick. **Kill:** under 10% after 300 visits.

### F2. Disagreement radar
**Gate:** F1 has 14 days of entries.
- Home card: "The AIs disagree tonight", only when real entries differ by at least 15 points. One tap: "who do you believe?"
- After the match: who was right, in one shareable card (reuse `/api/card/me` and `/c`).
- **Number:** picks per view against a normal match card.

### F3. Live room for the owner's TikTok
**Gate:** V15 item 6 (challenge link) shipped, and the owner says he will do a live.
- `/live/{code}`: one Durable Object per room with WebSocket hibernation. Viewers scan a QR, tap home/draw/away, and the bar moves on the owner's screen. Votes lock at kick-off.
- No account and no name. Rate limit per connection, 300 people per room at first, load-tested before the first live.
- **Number:** players per live and how many return the next day. **Kill:** three lives with under 10 players each.

### F4. "Why?" on every pick, without inventing
**Gate:** none after V15 P0.
- A sentence built by code from facts we store (rating gap, form, home effect, market gap), in AR/FR/EN. No LLM is needed, so nothing can be made up.
- "What would change this?": recompute with one factor removed, on the phone, labelled "simulation, not sealed".
- **Number:** peek → pick rate.

### F5. Know yourself: the fan's forecasting profile
**Gate:** 50 people with 20 or more settled picks.
- "When you say sure, you are right 6 times in 10", favourite-team bias, best league, computed on the phone from local picks.
- Always shows n. Under 20 picks it says "not enough yet". No loss-chasing copy.
- **Number:** day-7 return.

### F6. Verify it yourself, offline
**Gate:** none after V15 P0.
- "Check the seal" on a match recomputes the hash inside the visitor's browser from public data and shows each step. He does not need to trust our server.
- A small open-source script does the same for a full day.
- **Number:** checks per week and outside links to `/verify`.

### F7. Open benchmark for researchers and agents
**Gate:** F1 has 200 shared matches.
- Publish arena entries as a CC BY dataset (own forecasts and results; market odds only if the licence scout says yes) with a one-command scorer.
- Let outside models enter through the API/MCP with a key and the same deadline. Submissions are data: never executed, never placed in a prompt.
- **Number:** outside entrants. This also earns honest backlinks.

### F8. Model lab (shadow only)
**Gate:** at most one experiment a night, only when nothing above is broken.
- Candidates: market blend, Dixon-Coles and Pi ratings (check the `penaltyblog` licence first), separate cup and low-tier settings, a stacked ensemble.
- Train in GitHub Actions. Promote only through `hadaf-model-lab`: walk-forward, 500+ matches, clear gain. Log failures too.

## 5. What we refuse, even if it looks "frontier"
- A chatbot on the home page: costs neurons, invents facts, moves no number.
- A language model downloaded to the phone: a heavy download on Algerian mobile data for a one-line explanation F4 gives for free.
- Fake visitors, fake live counts, AI "users" shown as people.
- Player photos, crests or match video without a licence.
- Tokens, crypto prizes, stakes, "sure tips".

## 6. Proof required in every PR
1. The number it moves and its value before (or "not measurable yet").
2. The free limit it uses, the expected daily use, and what the visitor sees when it runs out.
3. Tests, `tsc`, a 390 px screenshot in Arabic, and one live check after deploy.
4. An off switch and a kill date.
5. One line in `docs/AUTOPILOT_LOG.md`.

## 7. V16 is a success when
- 100 weekly players, then 300 (today: about 6 visitors a day).
- 200 matches where at least 4 entrants were sealed on the same clock.
- One outside person or model enters the arena without us asking.
- The bill is still 0.
