---
name: hadaf-ship
description: How to take a HADAF change from branch to merged PR: branch naming, commit trailers, checks to wait for, Cloudflare build retry rule, and what to do when merge is blocked. Use for every code change.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Ship a change (tier 1)

1. `git checkout main && git pull --depth=30 origin main`, then `git checkout -b <type>/<slug>` (`feat|fix|ops|docs|test|perf`).
2. Build small. One idea per PR. Write Darja comments in code like the rest of the repo.
3. Local gates: `npx tsc --noEmit`; `node --experimental-strip-types --test tests/*.test.ts`; for UI, render at 390 px with Playwright and look at the screenshot.
4. Commit with the session's attribution trailers. Push with `git -c push.negotiate=true push -u origin <branch>`.
5. Open the PR with `gh api repos/nytkng/tikabro/pulls` (GraphQL may be blocked by the proxy). Body: what changed for users, how it was checked, owner steps.
6. Wait for checks: `Workers Builds`, `secrets`, `code`, `deps`, `units`. Never bypass a red check.
   - Workers Builds red but `next build` + `npx opennextjs-cloudflare build` green locally → retry once with an empty commit.
7. Merge if the session allows it; if merge is refused, send the owner the PR link with **Merge pull request → Confirm merge**.
8. After merge, verify live with `.github/workflows/probe.yml` (dispatch `inputs[path]`) when the sandbox cannot reach the site.
9. Log what shipped in `docs/AUTOPILOT_LOG.md` (date, PR, one line, next).
