-- 062: حارس الـ cron (V15 P0-2). قراءة برك: ما يبدّل حتى جدول وما يمسح والو.
-- السبب: 35 خدمة pg_cron في قاعدة مجانية، ووحدة منهم اختنقت وطيّحت الموقع في 20/12 وحتى واحد ما شافها قبل.
-- hadaf_cron_health(p_hours) = لكل خدمة: شحال دارت، شحال طاحت، شحال فاتت 5 ثواني، المعدّل والأقصى بالـ ms،
-- ومجموع الثواني (شكون ياكل القاعدة). تقرير الليل (autopilot.yml) يقراها ويكتب جدول "Background jobs".
-- السرعة: cron.job_run_details ما فيهاش index على start_time (286,739 سطر، 83 MB في 23/12)، إذن نقصّو بالـ runid
-- (المفتاح، يطلع مع الوقت) قبل ما نفلترو بالوقت: explain analyze على القاعدة الحقيقية = 85 ms (bitmap على pkey، 19,740 سطر).
-- 7,398 run في 24 ساعة → 16,000 لكل 24 ساعة يكفي بزاف؛ p_hours محصور بين 1 و 48 (32,000 سطر أقصى).
-- غلطة الخدمة: السطر الأول برك ومقصوص لـ 80 حرف ("ERROR:  deadlock detected")، بلا DETAIL وبلا قيم.
-- غير service_role (المفتاح السري في GitHub secrets): anon ما يقدرش ينادي استعلام على 83 MB كل ثانية.
-- يتعاود بلا مشكل (create or replace). مثال 23/12: hadaf-learn طاحت مرة (deadlock 20:00 UTC)، hadaf-fill-records فاتت 5 ث 4 مرات (12 ث أقصى).

create or replace function public.hadaf_cron_health(p_hours int default 24)
returns table(jobname text, schedule text, active boolean, runs bigint, failed bigint, slow bigint,
              avg_ms bigint, max_ms bigint, total_s bigint, last_error text)
language sql stable security definer set search_path = cron, pg_catalog, pg_temp as $$
  with h as (select greatest(1, least(coalesce(p_hours, 24), 48)) n),
  r as (
    select d.jobid, d.status, d.start_time, extract(epoch from d.end_time - d.start_time) s, d.return_message
    from cron.job_run_details d, h
    where d.runid > (select max(x.runid) from cron.job_run_details x) - 16000 * ((h.n + 23) / 24)
      and d.start_time > now() - make_interval(hours => h.n))
  select j.jobname::text, j.schedule::text, j.active, count(r.jobid),
    count(*) filter (where r.status = 'failed'),
    count(*) filter (where r.s > 5),
    round(avg(r.s) * 1000)::bigint, round(max(r.s) * 1000)::bigint, round(coalesce(sum(r.s), 0))::bigint,
    (select left(split_part(f.return_message, E'\n', 1), 80) from r f
      where f.jobid = j.jobid and f.status = 'failed' order by f.start_time desc limit 1)
  from cron.job j left join r on r.jobid = j.jobid
  group by j.jobid, j.jobname, j.schedule, j.active
  order by coalesce(sum(r.s), 0) desc, j.jobname
$$;
revoke all on function public.hadaf_cron_health(int) from public, anon, authenticated;
grant execute on function public.hadaf_cron_health(int) to service_role;

-- حجم سجلّ الـ cron (تقدير من الإحصائيات، بلا count(*) على 286k سطر)
create or replace function public.hadaf_cron_size()
returns json language sql stable security definer set search_path = pg_catalog, pg_temp as $$
  select json_build_object('rows', greatest(c.reltuples, 0)::bigint, 'bytes', pg_total_relation_size(c.oid),
                           'db_bytes', pg_database_size(current_database()))
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'cron' and c.relname = 'job_run_details'
$$;
revoke all on function public.hadaf_cron_size() from public, anon, authenticated;
grant execute on function public.hadaf_cron_size() to service_role;
notify pgrst, 'reload schema';
-- إثبات (قراءة برك):
--   explain analyze select * from hadaf_cron_health(24);    -- ≈ 85 ms على القاعدة الحقيقية (23/12)
--   select * from hadaf_cron_health(24) where failed > 0 or slow > 0;
--   select has_function_privilege('anon','public.hadaf_cron_health(int)','execute');   -- لازم false
