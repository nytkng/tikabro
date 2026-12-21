-- 060: زوج أعداد جداد في daily_counts (V14-3 «ارجع غدوة»): duel_remind = ضغط «ذكّرني غدوة»، visit_ref_cal = رجع من رابط الرزنامة.
-- يتطبق من بعد sql/059. إذا مازال ما تطبقش: hadaf_count القديمة تتجاهل الأنواع هادو برك، وما يطيح والو.
-- ما يمس حتى سطر: يوسّع قائمة الأنواع المقبولة. يتعاود بلا مشكل.
alter table public.daily_counts drop constraint if exists daily_counts_kind_check;
alter table public.daily_counts add constraint daily_counts_kind_check
  check (kind in ('visit','visit_back','visit_ref_duel','visit_ref_tiktok','visit_ref_cal','duel_player','duel_week','duel_pick','duel_share','duel_remind'));

create or replace function public.hadaf_count(p jsonb)
returns void language sql volatile security definer set search_path = public, extensions, pg_temp as $$
  insert into public.daily_counts (day, kind, n)
  select (now() at time zone 'Africa/Algiers')::date, e.key, least(40, e.value::int)
  from jsonb_each_text(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) e
  where e.key in ('visit','visit_back','visit_ref_duel','visit_ref_tiktok','visit_ref_cal','duel_player','duel_week','duel_pick','duel_share','duel_remind')
    and e.value ~ '^[1-9][0-9]{0,3}$'
  order by e.key  -- نفس الترتيب ديما: زوج طلبات في نفس الوقت ما يتحابسوش (deadlock)
  on conflict (day, kind) do update set n = daily_counts.n + excluded.n
$$;
revoke all on function public.hadaf_count(jsonb) from public, anon, authenticated;
grant execute on function public.hadaf_count(jsonb) to service_role;
notify pgrst, 'reload schema';
-- إثبات (قراءة برك): select pg_get_constraintdef(oid) from pg_constraint where conname = 'daily_counts_kind_check';
--   select has_function_privilege('anon','public.hadaf_count(jsonb)','execute');   -- لازم false
