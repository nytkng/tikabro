-- 041: قفل الدوال. المفتاح العام (publishable) ظاهر للناس بالقصد، وبيه كان أي واحد يقدر يشغّل
-- دوال ثقيلة كيما hadaf_fetch ولا hadaf_backfill من /rest/v1/rpc ويحرق الحصة المجانية.
-- الموقع يخدم بمفتاح السيرفر (service_role) والـ cron يخدم بـ postgres، إذن ماكانش حاجة تتكسر.
-- الزوار يحتاجو جوج دوال برك: hadaf_today (صفحة /go) و hadaf_wishes (أرقام الأمنيات المجمّعة).
do $$
declare f record; keep text[] := array['hadaf_today','hadaf_wishes'];
begin
  for f in
    select p.oid::regprocedure as sig, p.proname, p.prosecdef
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    left join pg_depend d on d.objid=p.oid and d.deptype='e'
    where n.nspname='public' and d.objid is null and p.prokind='f'
  loop
    -- search_path ثابت: يسدّ ثغرة تبديل الأسماء (function_search_path_mutable)
    execute format('alter function %s set search_path = public, extensions, pg_temp', f.sig);
    if f.prosecdef and not (f.proname = any(keep)) then
      execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
      execute format('grant execute on function %s to service_role', f.sig);
    end if;
  end loop;
end $$;
-- الدوال الجديدة ماتولّيش مفتوحة للعامة من الأول
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public grant execute on functions to service_role;
notify pgrst, 'reload schema';
-- اختبار: select has_function_privilege('anon','public.hadaf_fetch(int[])','execute');  -- لازم false
--         select has_function_privilege('anon','public.hadaf_today(text)','execute');      -- لازم true
