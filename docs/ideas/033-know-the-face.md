# 033 — Know the face: a 10-second daily player quiz from free photos
Status: spec 2026-12-23 (with V18 faces and names). Not built.
Score: impact 3/3 · free 3/3 · provable 3/3 · legal 3/3 · effort 2/3 = 14/15
Problem: fans meet players only as names on a line-up; nothing brings them to the site on days without a big match, and nothing teaches them the squads before kick-off.
Idea: on "/" one small card a day: a Commons face (only files that passed the `players_wd` licence check, credited) of a player whose team plays in the next 30 h, and 3 Arabic names to choose from (the right one + 2 team-mates, Arabic labels from Wikidata only). One tap, the answer shows with the photo credit and "he plays tomorrow at 20:00 vs X → see HADAF's sealed pick". Stored on the phone only (like the duel), counted with `daily_counts` kinds `face_play` / `face_right`.
User moment: a fan opens the site on a quiet Tuesday, guesses Bennacer's face in 3 seconds, lands on tomorrow's match.
Data / free limits used: `players_wd` (sql/063, already loaded), today's feed already on the phone; zero new request except one image from upload.wikimedia.org.
How we prove it works: `face_play / visit` and the share-free day-2 return of players who played it vs who did not.
Legal: no stakes, no prize, no betting words; the photo keeps its licence and credit; no AI-generated faces.
First PR scope: `public/s/face.js` (pick from rows already loaded + one `rpc/hadaf_players` read for 3 ids), card under the stage, 2 new count kinds (sql), tests.
Done when: shown on 7 days in a row with ≥ 1 eligible face and the count visible in the nightly report.
