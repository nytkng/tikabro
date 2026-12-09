-- 042: hadaf_today كانت تقطع عند 80 ماتش بترتيب "المختوم أولا ثم الوقت".
-- في نهار فيه 300 ماتش (9 ديسمبر: 307)، ماتشات الليل الكبار (Arsenal × Real Madrid في الـ Champions League) كانو يطيحو برا القائمة،
-- يعني "/" و /stage ما يبينوهمش. الحل: الدوريات الكبار تاخذ أولوية قبل القطع، والحد يطلع لـ 120.
-- نفس الأعمدة ونفس الترتيب في النتيجة (المباشر أولا ثم الوقت)، إذن today.js ما يتبدلش. CREATE OR REPLACE يحافظ على الصلاحيات (041).
create or replace function public.hadaf_today(p_sport text default null)
returns json
language sql
stable security definer
set search_path = public, extensions, pg_temp
as $$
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
    order by (m.state = 'in') desc,
      -- الدوريات اللي يتبعها جمهورنا (الجزائر، شمال إفريقيا، أوروبا الكبار، المنتخبات، NBA)
      (m.slug in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                  'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','fifa.cwc','ksa.1','nba','ufc')) desc,
      (p.match_id is not null) desc, m.kickoff
    limit 120) t
$$;

notify pgrst, 'reload schema';

-- إثبات (قراءة برك): لازم يطلع big > 0 في ليلة فيها Champions League، و n <= 120
-- with t as (select jsonb_array_elements(hadaf_today()::jsonb) x)
-- select count(*) n, count(*) filter (where x->>'sl'='uefa.champions') ucl from t;
