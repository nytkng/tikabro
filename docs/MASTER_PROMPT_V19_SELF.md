# HADAF V19: the site that improves itself, with faces and Arabic names

Written 2026-12-23 after the owner asked: *"What can we do 10,000 times better, brand-new ideas, a more premium experience, a big detailed prompt; let the site run and get smarter on its own even without orders; and solve the player names and images problem."*

**Place in the queue.** V15 stays the only queue for P0 (safe and measured). V19 does not replace it (nor `MASTER_PROMPT_V18_WORLD.md`, the 100-idea menu written the same night): it says *how* the site keeps improving between the owner's messages, and it adds one track (faces and names) that was shipped the same night. Every rule of `hadaf-core` still holds: seal before kick-off, proof before promotion, zero cost, no betting, no secrets, no data deletion without the owner.

---

## 0. The honest starting point (23/12/2026)

| What | Number | Source |
|---|---|---|
| Weekly players (north star) | counting started 22/12, too few days to read | `daily_counts` |
| AI, 7 days | ~1,900 settled, ~64 % right | nightly report |
| AI vs market | market Brier still better (0.448 vs 0.457) | nightly report 21/12 |
| Background jobs, 24 h | 35 jobs, 7,398 runs, 1 failed, 4 > 5 s | `hadaf_cron_health` (sql/062) |
| Cron history | 83 MB of a 186 MB database | `hadaf_cron_size` |
| Player names | Latin only, from ESPN | line-up tab |
| Player faces | none (kit avatars only) | `hadaf-visual-assets` |

"10,000 times better" cannot honestly mean 10,000× the accuracy: football 1X2 has a ceiling and the market is a strong opponent. It can mean **10,000× the reach and the trust**: from ~6 visitors a day to tens of thousands of fans who come back every match day because HADAF is the only place that *proves* its picks, speaks their language and shows their players.

---

## 1. What "gets smarter on its own" means here (four loops, all free)

Each loop runs on a schedule that already exists (GitHub Actions, pg_cron, the nightly Claude run). None needs the owner. None is allowed to break a `hadaf-core` rule.

### Loop A: the model (accuracy, honestly)
1. **Every night** `hadaf-forecaster` runs **one** walk-forward experiment from the queue in `docs/EXPERIMENTS.md` (market blend weight, cup/low-tier home factor, draw rate, time decay) on the open data, in **shadow**.
2. A coded gate decides, not a feeling: promote only if Brier beats the live model **and** the market on ≥ 500 out-of-sample matches, the gain holds on 3 of 4 rolling folds, and no league gets worse by more than 2 points. The gate writes its verdict and numbers to `docs/EXPERIMENTS.md`.
3. If the gate passes, the promotion is a normal PR (sql or `lib/model.ts`), with the numbers in the body. If it fails, the shadow run stays as evidence. **This is self-improvement with proof; anything else would break rule 2 of `hadaf-core`.**
4. `hadaf-learn` / `hadaf-tune` keep updating ratings and calibration from settled matches every 10 minutes and nightly (already live).

### Loop B: the product (what fans actually use)
1. `daily_counts` measures visits, first pick, day-2 return and shares, anonymously.
2. The nightly report reads them; the autopilot picks the next item by the number it moves (V14 §1, V15 rule 3).
3. **Kill rule** (V15 rule 4): a page or job with 0 use for 30 days after counting started is hidden or slowed in a PR, never deleted with data.
4. Visitor wishes (`hadaf_wishes`) become idea specs within a week (`hadaf-idea-engine`).

### Loop C: the data (more and better, never paid)
1. `players.yml` (weekly): Arabic names + free photos (section 2).
2. `harvest.yml` / `archive.yml`: open datasets with licences checked (`hadaf-data-harvest`).
3. Any new source goes through `hadaf-data-scout` first; ESPN stays display-only.

### Loop D: health (stay up on the free plan)
1. Nightly "Background jobs" section (sql/062): failed or slow pg_cron runs → the next night's run re-times or slows the job (sql file, old schedule in a comment).
2. `smoke`, `ui390`, `probe`, `cpu-watch`, `storage`: red = fixed before any feature.
3. `lib/dbGuard.ts` breaker keeps pages alive when the DB chokes.
4. Storage ladder: alert at 350 MB; idea 032 (keep 7 days of cron history) frees ~70 MB once the owner says yes.

**What still needs a human, on purpose:** merging when auto mode refuses, running SQL when the connector is blocked, any deletion, any payment, any post on the owner's own accounts.

---

## 2. Faces and Arabic names (shipped 23/12 with this file)

**The problem.** Line-ups showed ESPN's Latin names and kit avatars only. Algerian fans read Arabic. Real faces were banned by `hadaf-visual-assets` because most player photos (Getty, clubs, leagues, FIFA game art) have no licence for a commercial site.

**The way out that is legal and free.**
1. **Bridge:** Reep register v0 (CC0, 22,581 ESPN player ids → Wikidata QIDs) + Wikidata property P3681 (ESPN id), Wikidata wins on conflict.
2. **Names:** Wikidata labels in Arabic, French and English (CC0). If Wikidata has no Arabic label, the Latin name stays: no home-made transliteration.
3. **Faces:** the Wikidata image (P18) is a Wikimedia Commons file. For **each** file the script reads Commons' own licence fields and keeps it only if it is CC0, public domain, CC BY or CC BY-SA **and** has no extra restriction (personality rights, trademark). The author, the licence and a link are shown under every line-up ("📷" details). Thumbnails are hotlinked from upload.wikimedia.org; nothing is stored on our side.
4. **Pipeline:** `.github/workflows/players.yml` (Mondays 02:41 UTC + manual) → `scripts/players_wd.py build` → `players_wd` table in Supabase (`sql/063`, upsert, never deletes) → open copy on Hugging Face (`tikabro/hadaf-players`, CC0 names, per-file photo licences).
5. **Site:** one small read per match (`rpc/hadaf_players`, 80 ids max, primary key) in `components/MatchCentre.tsx`; `components/viz/Pitch.tsx` draws the face in a circle with the shirt number badge, or the kit avatar when there is no free photo.
6. **Number:** line-ups with ≥ 1 Arabic name, and with ≥ 1 face, per day (from the first weekly build: players built, with Arabic, with a photo; printed by the workflow and in the dataset card).

**Next steps of this track (in order):**
- A. Player sheet: tap a face → Arabic name, position, nationality flag, age, the photo credit, and "in HADAF's sealed picks: this player's team was predicted right N of M". Data: Wikidata (CC0) only.
- B. Arabic names in goal events and the live rail (same `players_wd`, the athlete id is in ESPN key events).
- C. DOB tier for ESPN athletes not in Reep (research `docs/research/2026-12-16-open-data.md` §2.2 step 2), with a review list, nothing guessed silently.
- D. Give back: verified ESPN ids added to Wikidata P3681 from the owner's own account (growth + reputation).

---

## 3. Premium experience: 12 moves that cost nothing

Ordered by how many fans feel them. Each names its number.

1. **Faces on the pitch** (done tonight) → line-up tab opens per match.
2. **Arabic everywhere a name appears** (teams via Wikidata, idea 021; players, done tonight) → day-2 return of Arabic visitors.
3. **Player sheet** (2A) → taps per line-up view.
4. **Match story in 4 cards** before kick-off: form, the sealed pick with its proven band, the key duel (two faces), "what would change our mind" → share rate.
5. **Live room** (V16 F3) for the owner's TikTok lives: one screen, big type, the sealed pick, the live score, the crowd split → visits from `?r=tiktok`.
6. **Calm motion**: one 200 ms ease on pick and on result, no confetti on wins, no shake on misses (`hadaf-core` rule 9).
7. **Offline match day** (idea 027): last good copy of today from the Cache API → 0 blank screens during DB chokes.
8. **Haptic-like feedback** via CSS only (scale 0.98 on tap) → nothing to measure, just feel.
9. **Dark/light by time of day in Algiers** → session length.
10. **Desktop "analyst" layout** (V17 KPI band extended to the match page).
11. **One-tap "remind me"** on any match (calendar file, done for the duel; extend) → `visit_ref_cal`.
12. **Proof badge on every share** (idea 023): the WhatsApp preview shows the sealed time and the verify link.

---

## 4. Brand-new ideas (each gets a spec in `docs/ideas/` before it is built)

| # | Idea | Why it is new | Number |
|---|---|---|---|
| 033 | **Know the face**: a 10-second daily quiz, a free Commons face of a player in tomorrow's matches, 3 Arabic names to pick from | uses tonight's faces; fun without betting; makes fans learn players before the match | quiz plays / visit |
| 034 | **Disagreement of the day**: the one match where the AI and the market disagree most, shown with both numbers and "who was right" the next day | honest drama (V16 F2) | visits from shares |
| 035 | **Squad in Arabic for the Algerian national team** page: every player with Arabic name, club, face when free, goals from martj42 (CC0) | the Algerian fan's first search | search clicks |
| 036 | **Season memory**: "your season with HADAF" card in May, built from the phone's own picks | retention without accounts | cards made |
| 037 | **Teach the AI**: after each round, fans vote which match the AI got most wrong; the top one becomes the next night's experiment candidate | product loop B meets model loop A | votes / week |

---

## 5. Gates and limits (repeat of the rules that matter most for a self-running site)

- No model change live without the Loop A gate.
- No new background job without a line in the nightly "Background jobs" table and a measured run time < 5 s.
- No new image source without a per-file licence check; no face of a real person from any source other than Commons files that pass section 2.3.
- No deletion of rows (even logs) without the owner's yes in Darja.
- Supabase: stay under 350 MB; Workers: no new subrequest per page beyond one small DB read for a new feature.
- The owner does at most one thing per day, with one link.

## 6. Definition of done for V19
- The nightly run picks, builds, proves and logs without being asked, every night, for 14 nights.
- One model experiment per night logged with its gate verdict.
- ≥ 50 % of top-league line-ups show at least one Arabic name; faces wherever Commons has a free photo, all credited.
- Weekly players up two weeks in a row (V15 §3).
