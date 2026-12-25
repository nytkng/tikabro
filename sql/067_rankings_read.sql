-- 067: hadaf_rankings(sport) — صفحة /rankings تقرا 300 سطر صغير بدل ما تفكّ حتى 4,500 ماتش في الـ Worker.
-- السبب: smoke و cpu-watch حمرين (24/12 17:22 و 22:46 UTC): «Worker exceeded resource limits» على /rankings (DOWN مرتين متتاليتين)،
-- لأن الصفحة كانت تجيب 3 × 1,500 ماتش (slug، الدوري، جوج روابط شعار) وتجمعهم في الـ Worker (الحد المجاني 10 ms معالج).
-- هنا: أحسن 300 تقييم Elo (n ≥ 5، نفس الصفحة)، ولكل فرقة آخر 10 ماتشات كملو في الدار و10 برا (الـ index matches_home_post / matches_away_post):
--   slug + league = تاع أحدث ماتش عندو slug، logo = أحدث شعار تاع الفرقة نفسها، tags = الدوريات بلا تكرار (للفرز رجال/سيدات/جامعات في الصفحة).
-- قراءة برك (stable)، ما تكتب والو، ما تمسح والو. بيانات عمومية (أسماء فرق ودوريات وشعارات). service_role برك.
-- الوقت الحي (25/12، soccer، 300 فرقة): ~20 ms في قاعدة البيانات، 5,867 buffer (كلهم في الذاكرة).
-- الرجوع (rollback): drop function public.hadaf_rankings(text); — الصفحة ترجع وحدها للطريقة القديمة كي ما تلقاش الدالة.
create or replace function public.hadaf_rankings(p_sport text)
returns table(key text, team text, elo float, n int, slug text, league text, logo text, tags text)
language sql
stable security definer
set search_path = public, pg_temp
as $$
  with r as (
    select t.key, t.team, t.elo, t.n, substr(t.key, strpos(t.key, ':') + 1) as id
    from team_ratings t
    where t.sport = p_sport and t.n >= 5
    order by t.elo desc
    limit 300
  )
  select r.key, r.team, r.elo, r.n, x.slug, x.league, x.logo, x.tags
  from r
  left join lateral (
    select (array_agg(y.slug order by y.kickoff desc) filter (where y.slug is not null))[1] as slug,
           (array_agg(y.league_name order by y.kickoff desc) filter (where y.slug is not null))[1] as league,
           (array_agg(y.logo order by y.kickoff desc) filter (where coalesce(y.logo, '') <> ''))[1] as logo,
           string_agg(distinct coalesce(y.slug, '') || ' ' || coalesce(y.league_name, ''), ' | ') as tags
    from (
      (select m.slug, m.league_name, m.home_logo as logo, m.kickoff from matches m
        where m.sport = p_sport and m.state = 'post' and m.home_id = r.id
        order by m.kickoff desc limit 10)
      union all
      (select m.slug, m.league_name, m.away_logo as logo, m.kickoff from matches m
        where m.sport = p_sport and m.state = 'post' and m.away_id = r.id
        order by m.kickoff desc limit 10)
    ) y
  ) x on true
  order by r.elo desc;
$$;
revoke all on function public.hadaf_rankings(text) from public, anon, authenticated;
grant execute on function public.hadaf_rankings(text) to service_role;

-- الإثبات بعد التطبيق (قراءة برك):
-- select count(*), count(slug), count(logo) from public.hadaf_rankings('soccer');   -- 300، وأغلبهم عندهم slug و logo
-- explain (analyze, buffers) select * from public.hadaf_rankings('soccer');        -- لازم يبقى تحت ~100 ms
