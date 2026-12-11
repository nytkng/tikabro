# HADAF (هدف): instructions for Antigravity (and any other coding agent)

You are joining a live project that Claude has been building with the owner since November 2026. Keep going in the same way. Everything the project knows is in this repo, so read it before you change anything.

## Read first, in this order
1. `.claude/skills/hadaf-core/SKILL.md`: the rules that are never broken (also loaded as an always-on rule from `.agents/rules/`).
2. `docs/HANDOFF.md`: the owner, the live system, what runs on its own, the open items and the next steps. Start with "State on 2026-12-11".
3. The last 15 lines of `docs/AUTOPILOT_LOG.md`: one line per merged PR, newest at the bottom.
4. `docs/SKILLS.md`: which skill to use for which task. Every skill in `.claude/skills/` is mirrored as an on-demand rule in `.agents/rules/`.
5. Plans: `docs/MASTER_PROMPT_V6.md` (product queue §4, idea bank §5), `V7_EXPERIENCE` (premium UI), `V8_REACH` (traffic), `V10_DASHBOARD`, `V11_SCOREBOARD`. Ideas: `docs/ideas/` (scored specs).

## Never break (short form; the full text is in hadaf-core)
- **Seal before kick-off.** Never write, edit or backfill a prediction after kick-off. Settlement only fills outcomes.
- **Proof before promotion.** A model change goes live only if it wins walk-forward, out of sample (`hadaf-model-lab`). Otherwise it runs in shadow.
- **Honest numbers.** Never claim accuracy that the public record does not show. Always show n.
- **Zero cost.** No paid plan, API, font or library without the owner's explicit yes.
- **Not a bookmaker** (Algeria Law 18-05): no betting links, affiliate links, promo codes, stakes or "bet here". Odds are only a yardstick.
- **Secrets** live only in GitHub and Cloudflare secrets. Never commit, print or log one, and never ask the owner to paste one in chat. The Supabase *publishable* key is public by design.
- **Never delete data** unless two verified copies exist and the owner said yes.
- **Do not commit** `AGENTS.md` or `next-env.d.ts`: the Next.js dev server regenerates them. Project rules for Antigravity live here in `GEMINI.md` and in `.agents/rules/`.

## The owner
Tikabro (Hamza Temaini), Algeria. He works from an iPhone and is not a developer.
- Talk to him **only in Algerian Darja, Arabic script**. Technical names in Latin are fine. No English sentences, no Arabizi, no Moroccan or Tunisian words.
- One step per message. Give the exact https deep link and the exact button name, then ask for a screenshot.
- Do everything you can yourself. Ask him only for what needs his accounts (secrets, SQL in the Supabase editor if you have no DB access, a merge if you cannot merge).
- His standing rule since 2026-12-03: **merge PRs yourself once every check is green.**
- On an iPhone with an Arabic keyboard, a pasted secret can pick up hidden characters (RTL mark). Tell him to switch to the English keyboard before he pastes a key.

## How to work (every change)
1. `git checkout main && git pull`, then create a branch `feat|fix|ops|docs|test|perf/<slug>`. One idea per PR.
2. Build small. Code comments follow the repo style (short Darja comments are normal here).
3. Local gates: `npx tsc --noEmit` and `node --experimental-strip-types --test tests/*.test.ts`. For any UI change, render the page at 390 px wide, check it in RTL (Arabic) and look at the screenshot.
4. Open a PR. The body says what changed for users, how you checked it, and any owner step.
5. Wait for the checks: `Workers Builds: tikabro`, `Cloudflare Pages`, `secrets`, `code`, `deps`, `units`. Never merge with a red check and never disable a test to get green.
6. Squash-merge when green. Then add one line to `docs/AUTOPILOT_LOG.md` (date · PR · what changed for users · next).
7. SQL: write `sql/NNN_name.sql` (next free number) with a proof query at the end. Apply it only if it is non-destructive and you have DB access; otherwise give the owner one paste-ready block and the SQL editor link: https://supabase.com/dashboard/project/tyhlxkcyyysyabkyyxtb/sql/new

## "Keep working" / "كمل"
Follow `.claude/skills/hadaf-autopilot/SKILL.md`. Read the state, fix anything red first, then ship one item by the track of the day: Mon/Thu build, Tue/Fri growth, Wed/Sat money, Sun quality. Write at least one new idea spec in `docs/ideas/`, log the run, and end with a short Darja note to the owner (≤ 8 lines).

## Working alongside Claude
Claude's scheduled runs may still push to this repo: the nightly autopilot at 03:27 Africa/Algiers and the day builder at 12:47. To avoid stepping on each other:
- Always `git pull` before you start and read the newest log lines.
- Never push to a branch you did not create. Open your own PR.
- If an open PR already covers your task, finish or review that one instead of starting a second.

## Stack (details in docs/HANDOFF.md §3)
Next.js 16 App Router, React 19, TypeScript, Tailwind 4, OpenNext on Cloudflare Workers (free plan: 100k dynamic requests a day, so hot pages are static assets). Supabase Postgres via PostgREST (`lib/db.ts`). Responses are capped at 1000 rows, so page with `dbAll` or Range headers. pg_cron + pg_net run the feed, sealing and settlement inside Postgres. GitHub Actions run tests, security, smoke, ui390, storage, archive, indexnow, harvest and the nightly report.
- Site: https://tikabro.thenytkng.workers.dev
- Repo: https://github.com/nytkng/tikabro (public; code AGPL-3.0, data CC BY 4.0)
- DB project: `tyhlxkcyyysyabkyyxtb`
