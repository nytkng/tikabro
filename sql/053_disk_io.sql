-- 053: نقصو الـ Disk IO باش نبقاو في الخطة المجانية تاع Supabase (إيمايل "Disk IO Budget", 2026-12-11)
-- القياس (pg_stat_statements منذ 2026-11-26):
--   * 9.7 GB ملفات مؤقتة على الديسك: work_mem = 2 MB برك، والـ JSON الكبير تاع ESPN (تنس، دوريات) يتفرز على الديسك
--     hadaf_parse_ind = 754k بلوك مؤقت (~5.9 GB)، hadaf_parse = 278k (~2.2 GB)
--   * cron.job_run_details: 133k سطر (38 MB) يكبر كل دقيقة وما يتنقّاش أبدا
--   * القراءة ماشي مشكل: 99.9995% من الكاش
-- الحل: work_mem أكبر غير داخل دوال الـ parse (الفرز يقعد في الذاكرة، ماشي على الديسك)، وتنقية سجلات cron القديمة.
-- ما يمس حتى توقع، حتى ختم، حتى نتيجة. سجلات cron = سجلات تشغيل، ماشي بيانات هدف.

alter function public.hadaf_parse()           set work_mem = '32MB';
alter function public.hadaf_parse_ind()       set work_mem = '32MB';
alter function public.hadaf_parse_tsdb()      set work_mem = '32MB';
alter function public.hadaf_tsdb_parse_disc() set work_mem = '32MB';
alter function public.hadaf_logo_parse()      set work_mem = '32MB';

-- سجلات تشغيل cron: نخليو آخر يومين برك (كل نهار على 04:29)
select cron.schedule('hadaf-cron-log-clean','29 4 * * *',
  $$delete from cron.job_run_details where end_time < now() - interval '2 days'$$);
-- تنقية أولى دركا
delete from cron.job_run_details where end_time < now() - interval '2 days';

-- تحقق:
-- select proname, proconfig from pg_proc where proname like 'hadaf_parse%';
-- select temp_files, pg_size_pretty(temp_bytes) from pg_stat_database where datname=current_database();  -- لازم ما يزيدش بزاف من بعد
-- select count(*) from cron.job_run_details;
