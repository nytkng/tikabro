-- 038: نزيدو رأي الجمهور المختوم (crowd_*) لـ hadaf_today، باش الصفحة الثابتة "/" تبيّن الماتشات اللي الـ AI يخالف فيها الجمهور.
-- نفس الدالة تاع 036 بالضبط + حقلين: cr (نسب الجمهور) و cn (عدد الأصوات). معلومات عمومية (نفس اللي في /ai والـ open data).
-- ما تكتب والو، ما تمسح والو.
create or replace function public.hadaf_today(p_sport text default null)
returns json language sql stable security definer set search_path = public, pg_catalog as $$
  select coalesce(json_agg(x order by (x->>'st')='in' desc, (x->>'k')::timestamptz), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'll', m.league_logo, 'k', m.kickoff,
      'st', m.state, 'c', m.clock, 'h', m.home, 'a', m.away, 'hl', m.home_logo, 'al', m.away_logo,
      'hr', m.home_rec, 'ar', m.away_rec, 'sh', m.score_h, 'sa', m.score_a,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      'v', p.model_version, 'o', p.outcome,
      -- الجمهور كيما تختم مع التوقع (crowd_*)، غير كي يكونو 3 أصوات ولا أكثر
      'cr', case when coalesce(p.crowd_n, 0) >= 3 then json_build_array(p.crowd_home, p.crowd_draw, p.crowd_away) end,
      'cn', case when coalesce(p.crowd_n, 0) >= 3 then p.crowd_n end) as x
    from matches m left join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff > now() - interval '3 hours' and m.kickoff < now() + interval '30 hours'
      and (p_sport is null or m.sport = p_sport)
    order by (m.state = 'in') desc, (p.match_id is not null) desc, m.kickoff
    limit 80) t
$$;
revoke all on function public.hadaf_today(text) from public;
grant execute on function public.hadaf_today(text) to anon, authenticated, service_role;

-- اختبار: لازم يرجّع رقم (ولو 0): عدد الماتشات اللي فيها رأي الجمهور مختوم
-- select count(*) from json_array_elements(public.hadaf_today()) x where x->'cr' is not null and x->>'cr' <> 'null';
