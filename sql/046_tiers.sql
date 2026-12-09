-- 046: hadaf_tiers() — السجل الحقيقي حسب نوع الحكم (قوي / يميل / متقارب)، آخر 90 يوم، من التوقعات المختومة اللي كملت برك.
-- نفس العتبات تاع scripts/verdict.mjs (MASTER_PROMPT_V9_CLARITY §3): قوي = أعلى ≥ 0.60 وفرق ≥ 0.20؛ يميل = ≥ 0.45 وفرق ≥ 0.08؛ الباقي متقارب.
-- dc = "الأقرب ولا تعادل" (كرة القدم برك). عمومي للقراءة، رقم صغير (~300 بايت).
create or replace function public.hadaf_tiers()
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with p as (
    select case when m.sport in ('soccer','rugby') then 'three' else 'two' end grp,
      pr.p_home h, coalesce(pr.p_draw,0) d, pr.p_away a, pr.outcome o, pr.hit,
      greatest(pr.p_home, coalesce(pr.p_draw,0), pr.p_away) top
    from predictions pr join matches m on m.eid = pr.match_id
    where pr.hit is not null and not coalesce(pr.void,false) and pr.kickoff > now() - interval '90 days'),
  q as (
    select *, top - (select coalesce(max(x),0) from unnest(array[h,d,a]) x where x < top) gap from p),
  t as (
    select grp, case when top >= 0.60 and gap >= 0.20 then 'strong' when top >= 0.45 and gap >= 0.08 then 'lean' else 'tossup' end tier,
      count(*) n, round(avg(hit::int)*100) hit,
      round(avg(case when grp='three' and o in ('home','draw','away') then ((case when h >= a then 'home' else 'away' end) = o or o = 'draw')::int end)*100) dc
    from q group by 1, 2)
  select coalesce(json_object_agg(grp || ':' || tier, json_build_object('n', n, 'hit', hit, 'dc', dc)), '{}'::json) from t
$$;
revoke all on function public.hadaf_tiers() from public;
grant execute on function public.hadaf_tiers() to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات: select hadaf_tiers();
