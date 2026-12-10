-- 050: hadaf_scoreboard(p_date) — "صاب / غلط اليوم": كل التوقعات المختومة تاع نهار (بتوقيت الجزائر)، في كل الرياضات،
-- مع النتيجة الرسمية (predictions.hit، نفس التسوية تاع /ai و /verify). للوحة "🎯 الـ AI اليوم" في "/" (public/s/board.js).
-- قراءة برك: ما تكتب والو، ما تبدّل حتى توقع (الختم قبل البداية يبقى كيما هو). المفتاح العمومي يقدر يقراها.
-- الأعمدة: e s sl l k st c h a hl al sh sa = الماتش؛ pk = اختيار الـ AI (home/away)، pp = احتمالو؛ hit = صاب/غلط/null (مازال)؛
-- r = وقت التسوية؛ w = منافسة نسائية (من اسم الدوري/الـ slug). الحد 600 (نهار عادي ≈ 200–310).
create or replace function public.hadaf_scoreboard(p_date date default null)
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with d as (select coalesce(p_date, (now() at time zone 'Africa/Algiers')::date) as day)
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
    where m.kickoff >= (d.day::timestamp at time zone 'Africa/Algiers')
      and m.kickoff <  ((d.day + 1)::timestamp at time zone 'Africa/Algiers')
      and d.day between current_date - 7 and current_date + 1
    order by p.settled_at desc nulls last, m.kickoff
    limit 600) t
$$;
revoke all on function public.hadaf_scoreboard(date) from public;
grant execute on function public.hadaf_scoreboard(date) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات (قراءة برك): اليوم، كم صاب وكم غلط وكم مازال، والنسائي
-- with t as (select json_array_elements(hadaf_scoreboard()) x)
-- select count(*) n, count(*) filter (where (x->>'hit')::boolean) hits, count(*) filter (where (x->>'hit')::boolean is false) misses,
--        count(*) filter (where x->>'hit' is null) pending, count(*) filter (where (x->>'w')::boolean) women from t;
