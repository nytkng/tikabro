-- 035: كشّاف التخزين. دالة وحدة تقرا الحجم تاع كل جدول (قراءة برك، ما تبدل والو).
-- يستعملها .github/workflows/storage.yml كل ليلة بالمفتاح السري. المستعمل العادي ما يقدرش يناديها.
create or replace function public.hadaf_storage()
returns table(tbl text, bytes bigint, est_rows bigint, db_bytes bigint)
language sql security definer set search_path = public, pg_catalog as $$
  select c.relname::text, pg_total_relation_size(c.oid), c.reltuples::bigint, pg_database_size(current_database())
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','m','p')
  order by 2 desc
$$;
revoke all on function public.hadaf_storage() from public, anon, authenticated;
grant execute on function public.hadaf_storage() to service_role;

-- اختبار (لازم يرجّع سطور، أكبر جدول هو اللول):
-- select * from public.hadaf_storage() limit 5;
