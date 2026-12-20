-- 057: hadaf_trust() من خبية (cache) بلاصة ما تحسب 90 يوم في كل زيارة.
-- السبب (فحص الأحد 2026-12-20): explain analyze select hadaf_trust() = 1.5 ثانية في كل نداء، وكل زائر جديد يندهها
-- (today.js كل 6 سوايع لكل جهاز، وصفحات Next كل 30 دقيقة). في يوم ماتشات كبار هادا ياكل CPU تاع Supabase المجاني
-- ويخلّي hadaf_today يطيح بـ 500 (شفناها في فحص ui390 تاع 19/12).
-- الحل: نفس الحساب بالضبط (056) يتحفظ في سطر واحد كل 3 سوايع بـ pg_cron؛ hadaf_trust تقرا السطر (≈ 1 ms).
-- الصدق: الأرقام تتبدل غير كي تتحسم ماتشات، و 3 سوايع تأخير ما يبدّلش الحصيلة تاع 90 يوم. "t" = وقت الحساب، يبان للي يحب يتأكد.
-- إذا الخبية فارغة ولا قديمة (> 26 ساعة، يعني pg_cron وقف) = نحسبو مباشرة كيما قبل، ما يطيح والو.
-- ما يمسح حتى بيانات: جدول جديد بسطر واحد (id = 1) يتبدّل في بلاصتو. RLS مفعّل وبلا policy: anon ما يقراهش مباشرة.

create table if not exists public.trust_cache (
  id smallint primary key default 1 check (id = 1),
  j json not null,
  at timestamptz not null default now()
);
alter table public.trust_cache enable row level security;
revoke all on table public.trust_cache from public, anon, authenticated;

-- الحساب (نفس 056 حرف بحرف): خاص، غير للخادم و pg_cron
create or replace function public.hadaf_trust_compute()
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with p as (
    select m.sport, m.slug, pr.hit::int w,
      greatest(pr.p_home, case when m.sport in ('soccer','rugby','rugby-league') then coalesce(pr.p_draw,0) else 0 end, pr.p_away) top
    from predictions pr join matches m on m.eid = pr.match_id
    where pr.hit is not null and not coalesce(pr.void,false) and pr.created_at <= m.kickoff
      and m.kickoff > now() - interval '90 days' and m.kickoff <= now()),
  b as (
    select sport, slug, w, case when top >= 0.80 then '80' when top >= 0.70 then '70' when top >= 0.60 then '60' when top >= 0.50 then '50' else '0' end band
    from p where top is not null),
  g as (
    select sport, slug, band, count(*) n, sum(w) w, grouping(sport) gs, grouping(slug) gl
    from b group by grouping sets ((band), (sport, band), (sport, slug, band))),
  a as (select coalesce(json_object_agg(band, json_build_array(n, w)), '{}'::json) j from g where gs = 1),
  s as (select coalesce(json_object_agg(sport, j), '{}'::json) j from (
    select sport, json_object_agg(band, json_build_array(n, w)) j from g where gs = 0 and gl = 1 and n >= 30 group by sport) x),
  l as (select coalesce(json_object_agg(slug, j), '{}'::json) j from (
    select slug, json_object_agg(band, json_build_array(n, w)) j from g where gl = 0 and n >= 30 and slug is not null group by slug) x)
  select json_build_object('d', 90, 'a', a.j, 's', s.j, 'l', l.j) from a, s, l
$$;
revoke all on function public.hadaf_trust_compute() from public, anon, authenticated;
grant execute on function public.hadaf_trust_compute() to service_role;

-- التجديد: يحسب مرة ويبدّل السطر الوحيد (upsert، ما يمسح والو)
create or replace function public.hadaf_trust_refresh()
returns void language sql volatile security definer set search_path = public, extensions, pg_temp as $$
  insert into public.trust_cache (id, j, at) values (1, public.hadaf_trust_compute(), now())
  on conflict (id) do update set j = excluded.j, at = excluded.at;
$$;
revoke all on function public.hadaf_trust_refresh() from public, anon, authenticated;
grant execute on function public.hadaf_trust_refresh() to service_role;

-- العمومية: نفس الشكل تاع 056 + "t" (وقت الحساب). الخبية أولا، الحساب المباشر غير كي ما كانش سطر جديد
create or replace function public.hadaf_trust()
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select coalesce(
    (select (c.j::jsonb || jsonb_build_object('t', c.at))::json from public.trust_cache c
      where c.id = 1 and c.at > now() - interval '26 hours'),
    public.hadaf_trust_compute())
$$;
revoke all on function public.hadaf_trust() from public;
grant execute on function public.hadaf_trust() to anon, authenticated, service_role;

-- كل 3 سوايع (الدقيقة 29 باش ما تطيحش مع الجوبات الأخرى). cron.schedule بنفس الاسم يبدّل الجوب، ما يزيدش واحد آخر
select cron.schedule('hadaf-trust-cache', '29 */3 * * *', 'select public.hadaf_trust_refresh()');
select public.hadaf_trust_refresh();
notify pgrst, 'reload schema';
-- إثبات (قراءة برك): select at, json_typeof(j->'a') from trust_cache;  explain analyze select hadaf_trust();  -- لازم ≈ 1 ms
