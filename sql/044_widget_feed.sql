-- 044: hadaf_widget() — مصدر الـ widget الخفيف اللي تحطو المدونات (public/w.js).
-- 10 ماتشات برك (~5 KB بلاصة ~60 KB تاع hadaf_today) باش الـ egress المجاني تاع Supabase (5 GB/شهر) يتحمّل ~مليون عرض.
-- فلاتر اختيارية: رياضة، دوري (slug)، فريق (جزء من الاسم). نفس البيانات العمومية تاع hadaf_today، بلا مستخدمين.
create or replace function public.hadaf_widget(p_sport text default null, p_league text default null, p_team text default null, p_n int default 6)
returns json
language sql
stable security definer
set search_path = public, extensions, pg_temp
as $$
  select coalesce(json_agg(x), '[]'::json) from (
    select json_build_object(
      'e', m.eid, 's', m.sport, 'sl', m.slug, 'l', m.league_name, 'k', m.kickoff, 'st', m.state, 'c', m.clock,
      'h', m.home, 'a', m.away, 'sh', m.score_h, 'sa', m.score_a, 'hr', m.home_rec, 'ar', m.away_rec,
      'p', case when p.match_id is null then null else json_build_array(p.p_home, p.p_draw, p.p_away) end,
      'o', p.outcome) as x
    from matches m left join predictions p on p.match_id = m.eid and not coalesce(p.void, false)
    where m.kickoff > now() - interval '3 hours' and m.kickoff < now() + interval '30 hours'
      and m.state <> 'post'
      and (p_sport is null or m.sport = p_sport)
      and (p_league is null or m.slug = p_league)
      and (p_team is null or length(p_team) between 2 and 40 and (m.home ilike '%' || p_team || '%' or m.away ilike '%' || p_team || '%'))
    order by (m.state = 'in') desc,
      (m.slug in ('uefa.champions','uefa.europa','eng.1','esp.1','ita.1','ger.1','fra.1','alg.1','caf.champions','caf.nations','fifa.world','nba')) desc,
      (p.match_id is not null) desc, m.kickoff
    limit greatest(1, least(coalesce(p_n, 6), 10))) t
$$;
revoke all on function public.hadaf_widget(text, text, text, int) from public;
grant execute on function public.hadaf_widget(text, text, text, int) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات: select json_array_length(hadaf_widget()) n, has_function_privilege('anon','public.hadaf_widget(text,text,text,int)','execute');
