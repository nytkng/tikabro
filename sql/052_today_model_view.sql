-- 052: hadaf_today و hadaf_day يزيدو 'q' = آخر رأي تاع النموذج قبل الختم (prob_history، يتحدّث كل ساعة).
-- المالك 2026-12-11: "علاش ماتشات أخرى ما عندهمش الشريط الأخضر والأحمر؟" السبب: الختم يصرا دقيقتين قبل البداية (sql/049)،
-- وقبلو الصفحة كانت تحسب توقع أولي غير من سجل الفريقين (hr/ar)؛ 16 ماتش من 118 ما عندهمش سجل (Celtics × Spurs، دوريات TheSportsDB) → بلا شريط.
-- prob_history عندو 44 من 47 ماتش مازال ما تختمش. قراءة برك؛ نفس الأعمدة + q. ما يتبدّل حتى توقع مختوم.
create or replace function public.hadaf_today(p_sport text default null)
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select coalesce(json_agg(x order by (x->>'st')='in' desc, (x->>'k')::timestamptz), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'll', m.league_logo, 'k', m.kickoff,
      'st', m.state, 'c', m.clock, 'h', m.home, 'a', m.away, 'hl', m.home_logo, 'al', m.away_logo,
      'hr', m.home_rec, 'ar', m.away_rec, 'sh', m.score_h, 'sa', m.score_a,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      -- q = آخر رأي تاع النموذج قبل الختم (prob_history، كل ساعة). يبان "أولي، يتبدل حتى الختم"؛ ماشي مختوم
      'q', case when p.match_id is null then (select json_build_array(h.ph, h.pd, h.pa) from prob_history h where h.match_id = m.id order by h.at desc limit 1) end,
      'v', p.model_version, 'o', p.outcome,
      'cr', case when coalesce(p.crowd_n, 0) >= 3 then json_build_array(p.crowd_home, p.crowd_draw, p.crowd_away) end,
      'cn', case when coalesce(p.crowd_n, 0) >= 3 then p.crowd_n end) as x
    from matches m left join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff > now() - interval '3 hours' and m.kickoff < now() + interval '30 hours'
      and (p_sport is null or m.sport = p_sport)
    order by (m.state = 'in') desc,
      (m.slug in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                  'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','fifa.cwc','ksa.1','nba','ufc')) desc,
      (p.match_id is not null) desc, m.kickoff
    limit 120) t
$$;
create or replace function public.hadaf_day(p_date date, p_sport text default null)
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select coalesce(json_agg(x order by (x->>'st')='in' desc, (x->>'k')::timestamptz), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'll', m.league_logo, 'k', m.kickoff,
      'st', m.state, 'c', m.clock, 'h', m.home, 'a', m.away, 'hl', m.home_logo, 'al', m.away_logo,
      'hr', m.home_rec, 'ar', m.away_rec, 'sh', m.score_h, 'sa', m.score_a,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      -- q = آخر رأي تاع النموذج قبل الختم (prob_history، كل ساعة). يبان "أولي، يتبدل حتى الختم"؛ ماشي مختوم
      'q', case when p.match_id is null then (select json_build_array(h.ph, h.pd, h.pa) from prob_history h where h.match_id = m.id order by h.at desc limit 1) end,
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
notify pgrst, 'reload schema';
-- إثبات: with t as (select json_array_elements(hadaf_today()) x) select count(*) filter (where json_typeof(x->'p')='null') unsealed, count(*) filter (where json_typeof(x->'p')='null' and json_typeof(x->'q')='array') with_q from t;
