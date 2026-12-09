-- 048: hadaf_day(p_date) — كل ماتشات نهار (بتوقيت الجزائر) للصفحة الثابتة "/" (أيام البارح/غدوة/بعد غدوة + فلتر الدوري).
-- كانت "كل الماتشات" صفحة سيرفر ثقيلة (/home، ~4 ثواني، Error 1102 في الضغط) → دركا ملف ثابت + هاد الدالة.
-- نفس أعمدة hadaf_today باش today.js يستعمل نفس الكود. الحد 400 (الدوريات الكبار أولا).
create or replace function public.hadaf_day(p_date date, p_sport text default null)
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select coalesce(json_agg(x order by (x->>'st')='in' desc, (x->>'k')::timestamptz), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'll', m.league_logo, 'k', m.kickoff,
      'st', m.state, 'c', m.clock, 'h', m.home, 'a', m.away, 'hl', m.home_logo, 'al', m.away_logo,
      'hr', m.home_rec, 'ar', m.away_rec, 'sh', m.score_h, 'sa', m.score_a,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      'v', p.model_version, 'o', p.outcome,
      'cr', case when coalesce(p.crowd_n, 0) >= 3 then json_build_array(p.crowd_home, p.crowd_draw, p.crowd_away) end,
      'cn', case when coalesce(p.crowd_n, 0) >= 3 then p.crowd_n end) as x
    from matches m left join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff >= (p_date::timestamp at time zone 'Africa/Algiers')
      and m.kickoff <  ((p_date + 1)::timestamp at time zone 'Africa/Algiers')
      and p_date between current_date - 7 and current_date + 7
      and (p_sport is null or m.sport = p_sport)
    order by (m.state = 'in') desc,
      (m.slug in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                  'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','fifa.cwc','ksa.1','nba','ufc')) desc,
      (p.match_id is not null) desc, m.kickoff
    limit 400) t
$$;
revoke all on function public.hadaf_day(date, text) from public;
grant execute on function public.hadaf_day(date, text) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات: select json_array_length(hadaf_day(current_date)), json_array_length(hadaf_day(current_date+1));
