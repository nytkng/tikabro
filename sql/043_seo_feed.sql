-- 043: hadaf_seo() — مصدر صفحات الماتشات الثابتة (/en/m، /fr/m، /ar/m) اللي تتولّد في كل build.
-- بيانات عمومية برك (نفس البيانات المفتوحة CC BY 4.0): الماتش، التوقع المختوم، النتيجة. بلا مستخدمين، بلا أسرار.
-- النافذة: 10 أيام اللورا (باش تبان النتيجة: صاب ولا غلط) و 3 أيام القدّام (الناس يبحثو قبل الماتش).
-- الرياضات: كرة القدم كاملة + الدوريات الكبار تاع الرياضات الأخرى. الحد 4000 (حد ملفات Workers المجاني 20,000 ÷ 3 لغات).
create or replace function public.hadaf_seo()
returns json
language sql
stable security definer
set search_path = public, extensions, pg_temp
as $$
  select coalesce(json_agg(x order by (x->>'k')::timestamptz), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'k', m.kickoff, 'st', m.state,
      'h', m.home, 'a', m.away, 'hl', m.home_logo, 'al', m.away_logo, 'hr', m.home_rec, 'ar', m.away_rec,
      'sh', m.score_h, 'sa', m.score_a,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      'o25', p.p_over25, 'bt', p.p_btts, 'v', p.model_version, 'at', p.created_at,
      'o', p.outcome, 'hit', p.hit, 'br', p.brier,
      'cr', case when coalesce(p.crowd_n, 0) >= 3 then json_build_array(p.crowd_home, p.crowd_draw, p.crowd_away) end,
      'cn', case when coalesce(p.crowd_n, 0) >= 3 then p.crowd_n end) as x
    from matches m left join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff > now() - interval '10 days' and m.kickoff < now() + interval '3 days'
      and (m.sport = 'soccer' or m.slug in ('nba','wnba','nfl','nhl','mlb','ufc','college-football','mens-college-basketball'))
      -- اللي كمل بلا توقع مختوم ما عندو حتى قيمة لصفحة: نخليو غير اللي جاي ولا المختوم
      and (p.match_id is not null or m.kickoff > now())
    order by (m.slug in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                         'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','nba','nfl','ufc')) desc,
             (p.match_id is not null) desc, m.kickoff desc
    limit 4000) t
$$;

-- عمومية للقراءة (كيما hadaf_today في 041): المفتاح publishable برك
revoke all on function public.hadaf_seo() from public;
grant execute on function public.hadaf_seo() to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- إثبات (قراءة برك):
-- select json_array_length(hadaf_seo()) n;
-- select has_function_privilege('anon','public.hadaf_seo()','execute');
