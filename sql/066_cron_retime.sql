-- 066: نهدّنو جوج خدمات cron اللي يطيحو ولا يتعطلو (V15 P0-2 / V20 §1-3). ما يمسح حتى سطر.
-- الحالة قبل (قراءة برك من القاعدة الحقيقية، 24/12 02:30 UTC، hadaf_cron_health(24)):
--   hadaf-learn        */10 * * * *              144 run، 1 طاحت (deadlock)، 2 فاتو 5 ث (6.8 ث أقصى)
--   hadaf-fill-records 3,13,23,33,43,53 * * * *  144 run، 0 طاحت، 7 فاتو 5 ث (12.4 ث أقصى)
-- السبب 1 (deadlock): الجوج deadlocks (22/12 20:00 و 23/12 20:30 UTC) جاو في الدقيقة 00 ولا 30، وقت اللي
--   hadaf-learn (*/10) و hadaf-form (*/30) يبداو مع بعض، والجوج يبدّلو سطور matches (form يبدّل كل ماتش في 5 أيام،
--   سطر سطر في transaction وحدة). → نبعدوهم: learn في 9,19,…,59 و form في 5,35. حتى وحدة ما تلاقي الأخرى،
--   وما يلاقاوش hadaf-logo-fetch (0,15,30,45) ولا hadaf-fill-records (3,13,…) اللي حتى هوما يكتبو في matches.
--   دقائق فردية: ما يلاقاوش hadaf-tsdb-parse / hadaf-ind-parse (*/2، دقائق زوجية).
-- السبب 2 (بطء): hadaf_fill_records ينادي hadaf_team_record(sport, اسم الفرقة) 2 مرات لكل ماتش (حتى 400)،
--   وهادي تفلتر matches بالاسم (home=p_team or away=p_team) وما كاين حتى index على الاسم (الـ indexes بالـ home_id برك):
--   explain analyze على 20 فرقة = 532 ms و 36,854 buffer (~26 ms و 1,800 buffer للنداء) → 800 نداء = حتى 20 ث.
--   → جوج indexes جزئيين (state='post') على (sport, home, kickoff desc) و (sport, away, kickoff desc): BitmapOr بدل scan.
--   matches = 15 MB، الـ indexes الجداد صغار (غير الماتشات الكاملة)، والبناء ثواني.
-- رجوع (rollback) إذا لزم:
--   select cron.alter_job((select jobid from cron.job where jobname='hadaf-learn'), schedule := '*/10 * * * *');
--   select cron.alter_job((select jobid from cron.job where jobname='hadaf-form'),  schedule := '*/30 * * * *');
--   drop index if exists public.matches_post_home_name; drop index if exists public.matches_post_away_name;
-- يتعاود بلا مشكل. الـ commands ما تتبدلش (alter_job يبدّل الوقت برك).

create index if not exists matches_post_home_name on public.matches (sport, home, kickoff desc) where state = 'post';
create index if not exists matches_post_away_name on public.matches (sport, away, kickoff desc) where state = 'post';
analyze public.matches;

select cron.alter_job(j.jobid, schedule := '9-59/10 * * * *') from cron.job j where j.jobname = 'hadaf-learn';
select cron.alter_job(j.jobid, schedule := '5,35 * * * *')    from cron.job j where j.jobname = 'hadaf-form';

-- إثبات (قراءة برك):
--   select jobname, schedule from cron.job where jobname in ('hadaf-learn','hadaf-form');
--   explain analyze select hadaf_team_record(sport, home) from matches where state='post' order by kickoff desc limit 20;
--   بعد 24 ساعة: select * from hadaf_cron_health(24) where failed > 0 or slow > 0;  → المطلوب 0 سطر لـ learn و fill-records.
