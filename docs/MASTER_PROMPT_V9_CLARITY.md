# HADAF Master Prompt V9 · Clarity: "who wins, and how sure is the AI?"

> Owner request (2026-12-09, after a lost 3-leg slip): "The interface is hard to understand. I can't tell who wins according to the AI, the stats and our database. Simplify it, make it professional, find what's missing and what's confusing."

This prompt is the plan for every screen that shows a prediction: the static home `/`, the 11,000 static match pages `/xx/m/…`, the playable match page `/match/[id]`, `/stage`, the embed widget `/w.js`, the Telegram/Bluesky/Mastodon posts, the MCP server and the share cards. Any agent working on prediction UI loads `hadaf-core`, `hadaf-premium-ui`, `hadaf-design-mood` and this file.

---

## 1. What we measured (sealed predictions, settled, last 90 days)

Football (3-way), tiers defined in §3:

| Tier | n | AI's pick right | "Pick or draw" right | Claimed (avg) |
|---|---|---|---|---|
| Strong | 192 | **68%** | 85% | 69% / 86% |
| Lean | 500 | **55%** | 74% | 51% / 75% |
| Toss-up | 542 | **44%** | **70%** | 41% / 68% |

Other sports (2-way): Strong 78% (n 957), Lean 60% (n 664), Toss-up 52% (n 368).

Two facts drive the whole redesign:
1. **The model is calibrated** (claimed ≈ observed). The numbers are honest; the *presentation* is the problem.
2. **44% of football matches are toss-ups**, where naming one winner is right less than half the time, yet today every card shows "AI pick: X" in the same lime colour as a 70% favourite. A user reads "AI pick" as "the AI says X wins". That is the confusion that cost the owner his slip.

## 2. What is confusing today (audit)

| # | Where | Problem | Why it hurts |
|---|---|---|---|
| C1 | every card | "AI pick: X 40%" looks identical for 40% and 80% | Users treat every pick as a tip |
| C2 | every card | No statement of how often this *kind* of call is right | 40% means nothing to most people |
| C3 | 3-bar | Three coloured bars + three numbers; the eye can't find the answer | Answer should be one line |
| C4 | home/away | In RTL the home team is on the right, the % order flips | Arabic users misread which % is whose |
| C5 | prelim vs sealed | ⏳/🔒 icons are small; "preliminary" is a footnote | Users act on numbers that will still change |
| C6 | toss-ups | No safer framing ("X or draw") although it is right 70% | We hide the most useful sentence |
| C7 | draw | Draw shown as a grey middle bar, rarely named | In football the draw is ~27%: it must be first-class |
| C8 | jargon | "Brier", "v3-cal-mkt", "seal" without explanation | Looks technical, not trustworthy |
| C9 | missing "why" | No 1-line reason (form, home advantage, market agrees) | People trust a reason more than a number |
| C10 | missing history | Head-to-head and last-5 form not on static pages | Users go elsewhere to check |
| C11 | after the match | Result card says hit/miss but not "toss-up, as warned" | A miss on a toss-up looks like a model failure |
| C12 | slips/accas | Nothing warns that 3 legs at 40% each ≈ 6% together | The single most expensive misunderstanding |
| C13 | consistency | Each surface words the verdict differently | No shared vocabulary = no brand |

## 3. The Verdict system (single source of truth)

One function, `verdict(p, three)`, used by every surface (`scripts/verdict.mjs` at build time; a byte-identical copy in `public/s/*.js` for the static pages, checked by a unit test).

Inputs: probabilities `[home, draw, away]` (draw = 0 for 2-way sports).

```
top  = max(p); gap = top − second
tier = strong  if top ≥ 0.60 and gap ≥ 0.20
       lean    if top ≥ 0.45 and gap ≥ 0.08
       tossup  otherwise
dc   = (3-way only) the more likely team + draw, probability = p_team + p_draw
```

Output object: `{tier, pick, pickP, dc: {side, p} | null, label, sub, tone}`.

### Wording (7 languages, Darja for Arabic). One headline + one sub-line, nothing else.

| Tier | Headline (ar) | Sub-line (ar) | Tone |
|---|---|---|---|
| Strong | ✅ مرشح قوي: **Arsenal** | الـ AI يعطيه 72% · في هاد النوع صاب 68% (192 ماتش) | lime |
| Lean | ↗️ يميل لـ **Arsenal** | الأضمن: Arsenal ولا تعادل 75% | amber |
| Toss-up | ⚖️ **متقارب، ما كاش مرشح واضح** | الأقرب: Derby ولا تعادل 65% | grey |

2-way sports: Toss-up headline "⚖️ متقارب" and no double-chance line.

Rules:
- Never use the words "tip", "bet", "sure", "100%", "banker", "fixed". Never show odds as advice.
- The tier's **live track record** (hit %, n, window) comes from `hadaf_tiers()` (public RPC), never hard-coded. Show it only when n ≥ 50.
- Preliminary (not yet sealed) verdicts get a visible chip "⏳ أولي، يتبدل حتى الختم" in the headline row, not a footnote.
- After the match: "✓ صاب" / "✗ غلط" plus the tier it had ("كان متقارب"), so a miss on a toss-up reads as expected uncertainty.

## 4. Layout of a prediction card (mobile first, 390 px)

```
┌───────────────────────────────────────┐
│ League · 21:00                 🔒/⏳   │  meta row
│ Arsenal            vs        Real M.  │  teams (logos)
│ ✅ مرشح قوي: Arsenal                    │  VERDICT headline (largest text)
│ الـ AI 72% · صاب 68% من 192 ماتش         │  sub-line (muted)
│ [██████████████░░░░░░] single bar      │  one bar: pick vs rest (not three)
│ ▸ التفاصيل: 1 / X / 2 · الفورمة · لماذا  │  progressive disclosure
└───────────────────────────────────────┘
```

- One bar, lime for the verdict side, grey for the rest. Full 1/X/2 numbers move into "details" with labels written out ("فوز Arsenal 72% · تعادل 18% · فوز Real 10%").
- Team names always next to their own number. No positional colour coding.
- Tap target ≥ 44 px, contrast AA, works in RTL and LTR.

## 5. "Why" line (C9), cheap and honest

Built only from data we already have, max one line, picked in this order:
1. Form gap: "Arsenal: 3 فوز من 5 · Real: 5 من 5".
2. Home advantage when it decides a lean.
3. Market agrees/disagrees (only when `mkt_*` exists): "السوق يوافق" / "السوق يخالف".
4. Crowd disagrees with the AI (sealed crowd ≥ 3 votes).
No invented narrative, no LLM text on the page.

## 6. Slip / multi-pick guard (C12)

Wherever users combine picks (`/slip`, `/slips`, share of several picks):
- Show the **combined probability** (product of the chosen sides) in big type: "فرصة القسيمة كاملة: 6%".
- Colour it red under 15%, amber under 35%.
- One line: "كل اختيار زايد ينقّص الفرصة". No odds, no stake fields, ever.

## 7. Surfaces and order of work

| Phase | Surface | Deliverable |
|---|---|---|
| **1 (now)** | `scripts/verdict.mjs`, `hadaf_tiers()` (sql/046), static match pages ×7 languages, home `/` cards, Telegram/Bluesky/Mastodon | Verdict headline + sub-line + track record; one bar; details list; tests |
| 2 | `/match/[id]`, `/stage`, `/w.js`, MCP server output (`verdict` field) | Same verdict object everywhere |
| 3 | Slip guard (§6) on `/slip` and `/slips`; post-match "as warned" labels | Combined probability |
| 4 | "Why" line (§5) + last-5 form chips + H2H on static pages | Data from ESPN/openfootball already harvested |
| 5 | A/B the wording with visitor votes (idea 010): do people vote with the verdict more when it says "lean"? | Copy tuned by data |

## 8. Acceptance tests (must pass before merge)

1. Same probabilities → same tier on every surface (unit test over 10 fixtures, including 2-way).
2. Toss-up never renders a single-team headline.
3. Track record line hidden when n < 50; numbers come from `hadaf_tiers()`.
4. No forbidden words (§3) in any language file (grep test).
5. 390 px screenshots in ar (RTL) and en (LTR): headline fits on 2 lines max with long team names ("Borussia Mönchengladbach").
6. Preliminary chip visible above the fold.
7. Lighthouse a11y ≥ 95 on a static match page.

## 9. Metrics

- Visitor vote agreement with the verdict by tier (idea 010).
- Click-through from static page CTA to `/match` (play).
- Share of Telegram posts forwarded.
- Owner's qualitative check: "Can I tell in 2 seconds who the AI favours and how sure it is?"

## 10. Non-goals

No betting advice, no odds comparison, no "best bets", no stake calculator, no promises of accuracy beyond the public record.
