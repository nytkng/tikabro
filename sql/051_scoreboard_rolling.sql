-- 051: hadaf_scoreboard بلا تاريخ = نافذة متدحرجة (آخر 24 ساعة حتى آخر النهار)، باش لوحة "صاب / غلط" ما تولّيش 0 / 0 بعد منتصف الليل.
-- المالك 2026-12-11 01:48: "Why are they 0". السبب: النهار الجديد بدا، 39 جاري و 33 مازال، والصفر صحيح لكن يبان فارغ.
-- بتاريخ (البارح): نفس الشي تاع 050 (النهار كامل بتوقيت الجزائر). قراءة برك.
create or replace function public.hadaf_scoreboard(p_date date default null)
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  -- p_date = null ("اليوم" في "/"): آخر 24 ساعة + اللي باقي من النهار. قبل كانت تبدا من منتصف الليل، وفي الليل اللوحة تولّي 0 / 0
  with d as (select coalesce(p_date, (now() at time zone 'Africa/Algiers')::date) as day,
                    case when p_date is null then now() - interval '24 hours'
                         else (p_date::timestamp at time zone 'Africa/Algiers') end as t0)
  select coalesce(json_agg(x), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'k', m.kickoff,
      'st', m.state, 'c', m.clock, 'h', m.home, 'a', m.away, 'hl', m.home_logo, 'al', m.away_logo,
      'sh', m.score_h, 'sa', m.score_a,
      'pk', p.pick,
      'pp', round((case p.pick when 'home' then p.p_home when 'away' then p.p_away else p.p_draw end)::numeric, 3),
      'p', json_build_array(p.p_home, p.p_draw, p.p_away),
      'hit', p.hit, 'r', p.settled_at,
      'w', (m.slug ~* '(^|[.-])w([.-]|$)|women|wnba|nwsl|wwc'
            or m.league_name ~* 'women|wnba|nwsl|f[ée]minin|femenin|feminine|ladies|vrouwen|ncaaw|cwhoc')) as x
    from matches m
    join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    cross join d
    where m.kickoff >= d.t0
      and m.kickoff <  ((d.day + 1)::timestamp at time zone 'Africa/Algiers')
      and d.day between current_date - 7 and current_date + 1
    order by p.settled_at desc nulls last, m.kickoff
    limit 600) t
$$;
revoke all on function public.hadaf_scoreboard(date) from public;
grant execute on function public.hadaf_scoreboard(date) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات: with t as (select json_array_elements(hadaf_scoreboard()) x) select count(*) n, count(*) filter (where x->>'hit' is not null) done from t;
