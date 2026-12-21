-- 059: أعداد مجمّعة لكل نهار (V14-2 «نحسبو بلا ما نتجسسو»).
-- السبب: 0 رقم على الزوار (2026-12-20). بلا قياس ما نعرفوش واش «تحدّى الـ AI» يخدم.
-- سطر واحد لكل (نهار، نوع): نهار فيه 100,000 زاير = 8 سطور برك. بلا IP، بلا رقم جهاز، بلا وقت بالدقيقة.
-- الكتابة غير من السيرفر (/api/count، حد لكل شبكة). القراءة العمومية: المجموع برك (hadaf_funnel)، باش تقرير الليل يقراه.
-- ما يمس حتى جدول قديم وما يحذف والو. يتعاود بلا مشكل (if not exists / or replace).
create table if not exists public.daily_counts (
  day date not null,
  kind text not null check (kind in ('visit','visit_back','visit_ref_duel','visit_ref_tiktok','duel_player','duel_week','duel_pick','duel_share')),
  n bigint not null default 0 check (n >= 0),
  primary key (day, kind)
);
alter table public.daily_counts enable row level security;
revoke all on table public.daily_counts from public, anon, authenticated;
grant select, insert, update on table public.daily_counts to service_role;

-- p = {"visit":1,"duel_pick":3}. الأنواع اللي ماشي في القائمة تتنحّى، وكل عدد بين 1 و 40
create or replace function public.hadaf_count(p jsonb)
returns void language sql volatile security definer set search_path = public, extensions, pg_temp as $$
  insert into public.daily_counts (day, kind, n)
  select (now() at time zone 'Africa/Algiers')::date, e.key, least(40, e.value::int)
  from jsonb_each_text(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) e
  where e.key in ('visit','visit_back','visit_ref_duel','visit_ref_tiktok','duel_player','duel_week','duel_pick','duel_share')
    and e.value ~ '^[1-9][0-9]{0,3}$'
  order by e.key  -- نفس الترتيب ديما: زوج طلبات في نفس الوقت ما يتحابسوش (deadlock)
  on conflict (day, kind) do update set n = daily_counts.n + excluded.n
$$;
revoke all on function public.hadaf_count(jsonb) from public, anon, authenticated;
grant execute on function public.hadaf_count(jsonb) to service_role;

create or replace function public.hadaf_funnel(p_days int default 14)
returns table(day date, kind text, n bigint) language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select c.day, c.kind, c.n from public.daily_counts c
  where c.day > (now() at time zone 'Africa/Algiers')::date - greatest(1, least(coalesce(p_days, 14), 60))
  order by c.day, c.kind
$$;
revoke all on function public.hadaf_funnel(int) from public;
grant execute on function public.hadaf_funnel(int) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات (قراءة برك): select * from hadaf_funnel(7);
--   select has_function_privilege('anon','public.hadaf_count(jsonb)','execute');   -- لازم false
--   select has_table_privilege('anon','public.daily_counts','select');            -- لازم false
