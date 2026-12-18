-- 054: hadaf_teams() — مصدر صفحات الفرق الثابتة (/{lang}/t/{team}) — فكرة 014.
-- "قدّاش صاب هدف على أرسنال؟": لكل فريق عندو ≥ 5 توقعات مختومة وكملت (آخر 120 يوم)، الحصيلة + آخر 20 توقع.
-- الفريق = الرياضة + رقم الفريق (home_id/away_id)، ماشي الاسم: "Liverpool" راهم 3 فرق (الرجال، النساء، الأوروغواي).
-- بيانات عمومية برك (نفس البيانات المفتوحة CC BY 4.0): الماتش، التوقع المختوم، النتيجة. بلا مستخدمين، بلا أسرار.
-- غير المختوم قبل البداية (created_at <= kickoff) واللي عندو نتيجة رسمية (outcome). التوقع الأولي ما يدخلش أبدا.
-- قراءة برك (stable)، ما تكتب والو. الحد 400 فريق (الـ build ياخذ 300، الدوريات الكبار أولا). الحجم اليوم ~0.75 MB.
-- ملاحظة: الاسم hadaf_team_record() مستعمل من قبل (sql/032، فورمة الفريق) — هادي دالة جديدة باسم آخر.
create or replace function public.hadaf_teams()
returns json
language sql
stable security definer
set search_path = public, extensions, pg_temp
as $$
  with pk as (
    select m.eid, m.sport, m.slug, m.league_name, m.kickoff, m.home, m.away, m.home_id, m.away_id, m.score_h, m.score_a,
           p.p_home, p.p_draw, p.p_away, p.created_at, p.outcome, p.hit, p.brier
    from matches m join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff > now() - interval '120 days' and m.kickoff <= now()
      and p.outcome is not null and p.created_at <= m.kickoff
      and (m.sport = 'soccer' or m.slug in ('nba','wnba','nfl','nhl','mlb','ufc','college-football','mens-college-basketball'))
  ), side as (
    select home_id as tid, home as team, pk.* from pk where coalesce(home_id, '') <> ''
    union all
    select away_id as tid, away as team, pk.* from pk where coalesce(away_id, '') <> ''
  ), g as (
    select sport, tid, mode() within group (order by team) team, count(*) n, count(*) filter (where hit) w,
           avg(brier) br, min(kickoff) f,
           mode() within group (order by slug) sl, mode() within group (order by league_name) l
    from side group by sport, tid having count(*) >= 5
  ), top as (
    select * from g
    order by (sl in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                     'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','nba','nfl','ufc')) desc, n desc, team
    limit 400
  )
  select coalesce(json_agg(json_build_object(
    's', t.sport, 'id', t.tid, 't', t.team, 'sl', t.sl, 'l', t.l, 'n', t.n, 'w', t.w, 'br', round(t.br::numeric, 4), 'f', t.f,
    'r', (select json_agg(json_build_object(
            'e', x.eid, 'sl', x.slug, 'l', x.league_name, 'k', x.kickoff, 'h', x.home, 'a', x.away, 'hi', x.home_id, 'ai', x.away_id,
            'sh', x.score_h, 'sa', x.score_a, 'p', json_build_array(x.p_home, x.p_draw, x.p_away),
            'at', x.created_at, 'o', x.outcome, 'hit', x.hit, 'br', x.brier) order by x.kickoff desc)
          from (select * from side y where y.sport = t.sport and y.tid = t.tid order by y.kickoff desc limit 20) x)
  ) order by (t.sl in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                       'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','nba','nfl','ufc')) desc, t.n desc, t.team), '[]'::json)
  from top t
$$;

-- عمومية للقراءة (كيما hadaf_seo في 043): المفتاح publishable برك
revoke all on function public.hadaf_teams() from public;
grant execute on function public.hadaf_teams() to anon, authenticated, service_role;

-- hadaf_seo (043) نفسها بالضبط + زوج حقول: hi / ai (رقم الفريق) باش صفحة الماتش تربط بصفحة الفريق الصحيح
create or replace function public.hadaf_seo()
returns json
language sql
stable security definer
set search_path = public, extensions, pg_temp
as $$
  select coalesce(json_agg(x order by (x->>'k')::timestamptz), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'k', m.kickoff, 'st', m.state,
      'h', m.home, 'a', m.away, 'hi', m.home_id, 'ai', m.away_id, 'hl', m.home_logo, 'al', m.away_logo, 'hr', m.home_rec, 'ar', m.away_rec,
      'sh', m.score_h, 'sa', m.score_a,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      'o25', p.p_over25, 'bt', p.p_btts, 'v', p.model_version, 'at', p.created_at,
      'o', p.outcome, 'hit', p.hit, 'br', p.brier,
      'cr', case when coalesce(p.crowd_n, 0) >= 3 then json_build_array(p.crowd_home, p.crowd_draw, p.crowd_away) end,
      'cn', case when coalesce(p.crowd_n, 0) >= 3 then p.crowd_n end) as x
    from matches m left join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff > now() - interval '10 days' and m.kickoff < now() + interval '3 days'
      and (m.sport = 'soccer' or m.slug in ('nba','wnba','nfl','nhl','mlb','ufc','college-football','mens-college-basketball'))
      and (p.match_id is not null or m.kickoff > now())
    order by (m.slug in ('uefa.champions','uefa.europa','uefa.europa.conf','eng.1','esp.1','ita.1','ger.1','fra.1',
                         'alg.1','caf.champions','caf.confed','caf.nations','fifa.world','nba','nfl','ufc')) desc,
             (p.match_id is not null) desc, m.kickoff desc
    limit 4000) t
$$;
revoke all on function public.hadaf_seo() from public;
grant execute on function public.hadaf_seo() to anon, authenticated, service_role;

notify pgrst, 'reload schema';

-- إثبات (قراءة برك):
-- select json_array_length(hadaf_teams()) teams, json_array_length(hadaf_seo()) seo;
-- select has_function_privilege('anon','public.hadaf_teams()','execute');
-- select x->>'t' team, x->>'l' league, x->>'n' n, x->>'w' w from json_array_elements(hadaf_teams()) x where x->>'t'='Liverpool';
