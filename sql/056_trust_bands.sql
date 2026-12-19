-- 056: hadaf_trust() — «كي قال الـ AI 80%، قدّاش صاب بصح؟» لكل بطولة، لكل رياضة، وللكل. آخر 90 يوم.
-- الهدف: الفان يشوف على كل ماتش حصيلة مثبوتة تاع الماتشات اللي كيما هو، باش يفرّق بين «قوي بصح» و«لعب الحظ» بلا ما يخمّم.
-- غير التوقعات المختومة قبل البداية (created_at <= kickoff) واللي عندها نتيجة رسمية (hit not null)، بلا void.
-- الدرجة = أعلى احتمال (التعادل يدخل غير في كرة القدم والرغبي): 80 = ≥ 0.80، 70، 60، 50، و 0 = أقل من 0.50.
-- الخانة تبان غير كي يكون فيها ≥ 30 ماتش (عينة صغيرة = ما نقولو والو). الكل (a) يبان ديما.
-- قراءة برك (stable)، ما تكتب والو. عمومي (المفتاح publishable) كيما hadaf_tiers. الحجم ~ 10-20 KB.
-- الشكل: {"d":90,"a":{"80":[n,w],...},"s":{"soccer":{"80":[n,w]}},"l":{"eng.1":{"60":[n,w]}}}
create or replace function public.hadaf_trust()
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  with p as (
    select m.sport, m.slug, pr.hit::int w,
      greatest(pr.p_home, case when m.sport in ('soccer','rugby','rugby-league') then coalesce(pr.p_draw,0) else 0 end, pr.p_away) top
    from predictions pr join matches m on m.eid = pr.match_id
    where pr.hit is not null and not coalesce(pr.void,false) and pr.created_at <= m.kickoff
      and m.kickoff > now() - interval '90 days' and m.kickoff <= now()),
  b as (
    select sport, slug, w, case when top >= 0.80 then '80' when top >= 0.70 then '70' when top >= 0.60 then '60' when top >= 0.50 then '50' else '0' end band
    from p where top is not null),
  g as (
    select sport, slug, band, count(*) n, sum(w) w, grouping(sport) gs, grouping(slug) gl
    from b group by grouping sets ((band), (sport, band), (sport, slug, band))),
  a as (select coalesce(json_object_agg(band, json_build_array(n, w)), '{}'::json) j from g where gs = 1),
  s as (select coalesce(json_object_agg(sport, j), '{}'::json) j from (
    select sport, json_object_agg(band, json_build_array(n, w)) j from g where gs = 0 and gl = 1 and n >= 30 group by sport) x),
  l as (select coalesce(json_object_agg(slug, j), '{}'::json) j from (
    select slug, json_object_agg(band, json_build_array(n, w)) j from g where gl = 0 and n >= 30 and slug is not null group by slug) x)
  select json_build_object('d', 90, 'a', a.j, 's', s.j, 'l', l.j) from a, s, l
$$;
revoke all on function public.hadaf_trust() from public;
grant execute on function public.hadaf_trust() to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات (قراءة برك): select hadaf_trust()->'a';
