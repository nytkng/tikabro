# 010 · One-tap visitor vote on every match page

**Why now:** 12 registered players, 1 active in the last 7 days, while ~11,000 static match pages start to receive search traffic. Signing up is the wall. A vote with no account turns a reader into a participant in one tap.
**Metric:** votes per 100 page views; share of voters who click "seal your pick" (account).

- **Now (this PR):** `quick_votes` table + `hadaf_vote` / `hadaf_votes` RPCs (sql/045). Buttons home/draw/away on every static match page in 7 languages, visitor % vs AI after voting, CTA to the playable match page.
- **Rules:** no vote after kick-off (checked in SQL), one vote per device per match (changeable before kick-off), 60 votes/hour per network, IP never stored (daily md5). Completely separate from the model's `crowd_*` inputs: no model change without walk-forward.
- **Next:** "Visitors vs AI" record per league (who was right more often, with n); weekly share card; then the World Cup of Predictors (009) once there are enough voters per country.
- **Risk:** vote stuffing. Answer: per-network rate limit, per-device key, and votes never affect predictions or points.
