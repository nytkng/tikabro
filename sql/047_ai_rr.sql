-- 047: ai_rr() — نفس حسابات صفحة /ai (الخريطة اليومية، RPS، الاختيار الآمن مقابل المباشر) لكن داخل Postgres.
-- قبل: الـ Worker كان يجيب حتى 8,000 سطر (8 طلبات × 1000) ويحسبهم → يفوت حد المعالج المجاني (10ms) → Error 1102.
-- دركا: جواب واحد صغير (~3 KB). للسيرفر برك (service_role)، كيما قاعدة 041.
create or replace function public.ai_rr()
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with r as (
    select settled_at, hit, outcome,
      case when p_home > 1 then p_home/100 else p_home end ph,
      case when p_draw > 1 then p_draw/100 else p_draw end pd,
      case when p_away > 1 then p_away/100 else p_away end pa
    from predictions
    where settled_at >= now() - interval '92 days' and not coalesce(void,false) and outcome is not null),
  d as (select to_char(settled_at at time zone 'UTC','YYYY-MM-DD') d, count(*) n, count(*) filter (where hit) h from r group by 1),
  t as (
    select *, case when ph >= pd and ph >= pa then 'home' when pa >= pd then 'away' else 'draw' end straight,
      case when ph + pd >= pa + pd then 'home' else 'away' end dcside
    from r where pd is not null)
  select json_build_object(
    'days', (select coalesce(json_agg(json_build_object('d', d, 'n', n, 'h', h) order by d), '[]'::json) from d),
    'rn', (select count(*) from t),
    'rps', (select avg(((ph - (outcome='home')::int)^2 + (ph + pd - (outcome='home')::int - (outcome='draw')::int)^2) / 2) from t),
    'sg', json_build_object(
      'all', (select json_build_object('n', count(*), 's', count(*) filter (where outcome = straight), 'd', count(*) filter (where outcome = 'draw' or outcome = dcside)) from t),
      'low', (select json_build_object('n', count(*), 's', count(*) filter (where outcome = straight), 'd', count(*) filter (where outcome = 'draw' or outcome = dcside)) from t where greatest(ph, pd, pa) < 0.55)))
$$;
revoke all on function public.ai_rr() from public, anon, authenticated;
grant execute on function public.ai_rr() to service_role;
notify pgrst, 'reload schema';
-- إثبات: select length(ai_rr()::text);
