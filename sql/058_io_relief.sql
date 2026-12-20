-- 058: نريّحو القاعدة (20/12/2026: من 08:55 UTC Supabase مخنوقة، 66% من الطلبات 500، statement timeout،
-- و"cron job startup timeout" كل دقيقة؛ حتى pg_database_size خذا 19 ثانية → علامة ميزانية Disk IO تاع الخطة المجانية كملت).
-- نفس الإنذار جا في 11/12 (PR #154، ما تدمجش لأنو فيه DELETE على سجلات cron). هنا بلا حتى DELETE:
--   1) work_mem أكبر غير داخل دوال الـ parse: الفرز تاع JSON الكبير يقعد في الذاكرة بلاصة ملفات مؤقتة على الديسك
--      (القياس تاع 11/12: 9.7 GB ملفات مؤقتة، hadaf_parse_ind ~5.9 GB، hadaf_parse ~2.2 GB).
--   2) الخدمات اللي تخدم في الخلفية (لوغوهات، اكتشاف دوريات TheSportsDB، التاريخ) كانت تدور كل دقيقة،
--      وhadaf_tsdb_discover_step وحدها تاخذ 10–25 ثانية في كل مرة (سجل postgres 19–20/12). نبطّؤوهم.
-- ما يتبدلش: hadaf-parse (parse + seal) يبقى كل دقيقة: الختم قبل الماتش أهم حاجة. hadaf-push يبقى كل دقيقة.
-- ما يمس حتى توقع، حتى ختم، حتى نتيجة، وما يحذف والو. يرجع للور بـ cron.alter_job بالجداول القديمة (مكتوبين تحت).

alter function public.hadaf_parse()           set work_mem = '32MB';
alter function public.hadaf_parse_ind()       set work_mem = '32MB';
alter function public.hadaf_parse_tsdb()      set work_mem = '32MB';
alter function public.hadaf_tsdb_parse_disc() set work_mem = '32MB';
alter function public.hadaf_logo_parse()      set work_mem = '32MB';

-- الجدول الجديد                                   -- القديم (للرجوع)
do $$
declare r record;
begin
  for r in select * from (values
    ('hadaf-logo-fetch',         '*/15 * * * *'),  -- * * * * *
    ('hadaf-logo-parse',         '2-59/15 * * * *'), -- * * * * *
    ('hadaf-tsdb-discover-step', '*/10 * * * *'),  -- * * * * *
    ('hadaf-tsdb-disc-parse',    '3-59/10 * * * *'), -- * * * * *
    ('hadaf-tsdb-scan',          '*/10 * * * *'),  -- */2 * * * *
    ('hadaf-hist',               '*/5 * * * *'),   -- * * * * *
    ('hadaf-ind-parse',          '*/2 * * * *'),   -- * * * * *  (ind-fetch يجيب كل 10 دقايق برك)
    ('hadaf-backfill',           '*/5 * * * *')    -- */2 * * * *
  ) v(name, sched)
  loop
    perform cron.alter_job(j.jobid, schedule := r.sched)
      from cron.job j where j.jobname = r.name;
  end loop;
end $$;

-- تحقق (قراءة برك):
-- select jobname, schedule from cron.job order by jobname;
-- select proname, proconfig from pg_proc where proname in ('hadaf_parse','hadaf_parse_ind','hadaf_parse_tsdb','hadaf_tsdb_parse_disc','hadaf_logo_parse');
-- select temp_files, pg_size_pretty(temp_bytes) from pg_stat_database where datname = current_database();
