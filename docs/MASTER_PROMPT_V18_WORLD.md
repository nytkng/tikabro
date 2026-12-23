# HADAF V18: The prediction site you can check

Written 2026-12-23 after the owner asked for 100 new things, a way to beat every competitor, agents that work without orders, virality and search ranking.

`MASTER_PROMPT_V15_HONEST.md` stays the queue. This file is the **menu** that `hadaf-architect` picks from once V15 P0 is done.

## بالدارجة
- المنافسين عندهم آلاف الماتشات. الدليلين اللي قريناهم يقولو بلي **حتى واحد ما عندو دقة متحقق منها من برّا**. هادي هي الحاجة اللي نربحو بيها: الموقع الوحيد اللي تقدر تتأكد منو بروحك.
- ما نقدروش نضمنو المرتبة الأولى في Google ولا «viral». نقدرو نبنيو صفحات تستاهل، ورابط كل واحد يبعثو يجيب واحد آخر، ونقيسو.
- الوكلاء يقررو وحدهم كل نهار: عطب؟ نصلّحو. تجربة كملت 14 يوم؟ نحكمو. وإلا نخدمو على أضعف رقم.

## 1. Mission (paste to any agent)
You are HADAF's architect. Build the sports prediction site a stranger can **check** without trusting us, that a fan can **play** in one tap, and that a friend **answers** without an account. Follow `hadaf-core`. Decide what to do with `hadaf-architect`. Ship one thing, measure it, keep it or remove it.

## 2. The rivals, from pages read on 2026-12-23

| Rival | What the source says | Our answer |
|---|---|---|
| Forebet | 800+ leagues; the method is "not published" and there is "no independently audited long-term accuracy" ([11v11](https://www.11v11.com/best-football-prediction-websites-in-2026/)) | open method, sealed picks, open data |
| Predigoal | grades every match and publishes misses, 80+ competitions, 9 languages; probabilities and picks are behind Premium ([guide](https://unanswered.io/guide/best-alternatives-to-forebet)) | our picks and record stay free, and the seal can be checked |
| ScoreGPT | compares several chat models and publishes each one's results (same guide) | arena with the market and a naive baseline too (V16 F1) |
| Tips.gg | tipster ratings over a rolling 30 days, premium value bets (11v11) | no betting; full history, not only 30 days |
| SofaScore | rich statistics, no picks (same guide) | we do not compete on statistics |

The guide itself says none of its alternatives has "independently verified accuracy figures". These are two third-party articles, not an audit. `hadaf-rival-watch` checks the rivals' own pages from now on.

**We do not beat them on coverage or statistics. We beat them on proof, on playing against friends, and on Darja and Arabic.**

## 3. Search: the honest diagnosis
- We were sending search engines about 11,000 template pages in 7 languages from a new address. About a third of the matches in the feed are one US college league.
- Google's August 2026 spam update hit sites built from very large sets of programmatic pages ([case studies](https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/)). John Mueller said this month that combining public databases does not make programmatic content "genuinely useful" ([report](https://www.seroundtable.com/google-programmatic-content-42749.html)). Old low-value pages can keep hurting a site later ([report](https://searchenginejournal.com/google-says-old-low-value-pages-may-affect-site-recovery/588837)).
- We have **no proof** that HADAF was penalised. This is prevention.
- **Done with this file:** the quality gate (`GATE` in `scripts/seo_pages.mjs`): pages are still built for visitors, but only those with something of our own go to search. It opens by itself as our record grows (a team at 20 settled picks, a league week at 10).
- A `workers.dev` address is a handicap we cannot remove for free. A domain costs about $10 a year; the owner decides if and when.

## 4. The 100

Size: S = one run, M = two or three, L = more. "Needs" is the gate. ✅ = shipped.

### A. Play in one tap
1. ✅ First screen is the pick, AI hidden until you choose (V17)
2. "How sure are you?" slider after a pick, scored with Brier like the AI · M · 30 players/week
3. Undo for 10 seconds after a tap · S
4. Swipe through tonight's matches, one per screen · M · A1 numbers
5. "Surprise me": the match where our view and the crowd differ most · S
6. Pick by voice in Darja, French or English, on the phone's own speech engine · M
7. One-hand mode: pick buttons at thumb height · S
8. Bigger text and high contrast switch · S
9. Pick from the lock-screen notification · M · push subscribers > 50
10. Pick a whole matchday on one page and share it as one card · M

### B. Friends bring friends
11. ✅ Challenge link: your friend answers the same matches before seeing your picks
12. ✅ The WhatsApp preview is the score card (idea 030)
13. ✅ Invite card: "can you beat me?", without showing the picks
14. ✅ Reply chain: the friend's answer becomes the next challenge
15. Group table from pasted links, no server room · M
16. Best of 5 between two friends over a week · M
17. Café mode: one big screen, everyone picks on his phone · L · V16 F3
18. TikTok live overlay "chat vs AI" · M · owner goes live
19. Embed: "beat the AI" box for fan pages · M
20. Print a QR poster for a café or a school final · S

### C. A reason to come back
21. "What you missed" in one line after a day away · S
22. Weekly recap image: your best call, your worst call · M
23. Follow one club: only its matches, first · M
24. Your season: one page per fan, private by default · M
25. Calm streak that never punishes a missed day · ✅ (V14-3)
26. Ramadan and late-night mode: matches grouped after iftar, Algiers time · S
27. Reminder only for matches you picked · S
28. "One year ago today" from our sealed history · S · 2027
29. Quiet hours respected by every notification · S
30. Monthly letter from the AI on what it got wrong · S

### D. Pages that deserve to be found
31. ✅ Quality gate and daily guard
32. Keep big-league match pages after the 10-day window instead of letting them vanish · M · do first in D
33. "How our view moved": the forecast line before the seal, on every indexed page · M
34. League page with our real record there, good or bad · M
35. Derby pages with our own sealed history of the fixture · M
36. "Where the AI is weak": public list of leagues we predict badly · S
37. Explainers with a live example from last night: Brier, calibration, home advantage · M
38. Algerian Ligue 1 hub in Arabic · M
39. Match page for the national team, in Darja and French · S
40. Correct dates, authors and corrections on every written page · S

### E. Being cited, without spam
41. Open dataset refreshed weekly with a DOI (Zenodo, free) · S
42. Kaggle copy with a starter notebook · M · owner account
43. "Check HADAF yourself" script, one file, no install · M
44. Public benchmark: score your model on our sealed matches · L · V16 F7
45. MCP server: "what did HADAF say before kick-off?" · ✅, keep improving
46. A yearly "state of prediction" report from our own data · M · 2027
47. Badge "sealed by HADAF" other sites can embed · S
48. RSS and calendar feeds per league · ✅
49. Answer pages for assistants: one clear fact with its source · S
50. Wikidata item for the open dataset, if it meets their rules · S · owner

### F. A model that learns in public
51. Market blend, in shadow · M
52. Dixon-Coles and Pi ratings side by side · M
53. Separate handling of cups and lower tiers · M
54. Rest days and travel as features, if the dates prove useful · M
55. Uncertainty shown as a range, not one number · M
56. "I don't know": the AI may pass on a match, and passes are counted · M
57. Public shadow board: what we test, what failed · S
58. Weekly calibration chart anyone can read · S
59. Two models disagree: show both · S · V16 F2
60. Freeze and publish every model version · M

### G. Proof nobody else shows
61. Recompute the seal in your own browser · M
62. The night's seals as one line you can paste anywhere · S
63. "We were wrong" wall, as easy to reach as the wins · S
64. Full-day check: every sealed match against the official result · S
65. Outside witness: a second public timestamp · M
66. Alarm on the site if a sealed row ever changes · S
67. Explain a miss from stored facts only · M
68. Compare any week of ours with the market, one click · M
69. Record page for a phone in the café: three numbers, no chart · S
70. Third-party review invited in public, answers published · S · owner

### H. Local first
71. Team names in Arabic from Wikidata · M
72. Darja commentary lines written by the owner, reused by code · S · owner
73. Algerian kick-off times everywhere, day named · ✅ (V17)
74. Tamazight interface, if a speaker reviews it · M · reviewer
75. Data-saver mode under 200 KB · S
76. Works on a five-year-old Android · S
77. Offline picks that wait for the network · M
78. SMS-length share text · S
79. African cups first during their windows · S
80. Local-derby spotlight chosen by votes · S

### I. A site that repairs itself
81. ✅ `hadaf-architect`: decides the day's work by fixed rules
82. ✅ SEO guard with one issue that opens and closes itself
83. 🟡 Cron health guard: slow or failed jobs listed nightly (built in #209, waits for `sql/062`)
84. Nightly analysis that works even when the free model is down · S · V15 P0-4
85. Weight guard: a PR that makes the home heavier than 200 KB fails · S
86. Screenshot diff on every UI PR, kept as a file · M
87. Automatic 14-day verdict on each experiment · M
88. Unused-page finder: hide what nobody opened in 30 days · M · counts beyond the home
89. Free-limit forecast: days left before each limit · S
90. Daily check that the live site equals `main` · S

### J. The ones that would surprise people
91. The AI plays with a handicap: you start two goals up · S
92. "Sealed envelope": write a message about the match, opens at full time · M
93. Museum of upsets: the matches nobody saw coming, with our wrong seal on show · S
94. Beat your past self: replay a real matchday with the results hidden · M
95. The city map: which wilaya called it best, only above 30 players each · L
96. Fans vs AI, season score on the home page · S · arena data
97. The AI changes its mind live before the seal, and says what changed · M
98. A match told as five lines of numbers, for people who missed it · M
99. School kit: learn probability with last night's matches · M
100. A public promise page: what we will never do (sell a "sure win", hide a miss, take a bet) · S

## 5. Running experiments (14-day verdicts)

| Started | Change | Number | Before | Verdict due |
|---|---|---|---|---|
| 2026-12-23 | V17 first-screen pick | played / visits | none counted | 2027-01-06 |
| 2026-12-23 | challenge link | visits from a duel link / shares | none counted | 2027-01-06 |
| 2026-12-23 | quality gate | URLs in the page sitemap; search clicks if Search Console is connected | about 11,000 / unknown | 2027-01-20 |

## 6. What no agent may do
Buy links or visits, open fake accounts, write fake reviews, post as the owner, copy a rival's text or design, add pages to look bigger, promise a ranking, publish a number without its n.
