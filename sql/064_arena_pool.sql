-- 064: الساحة تتعلّم حتى في الدوريات الصغار (V19 Loop A، تجربة 2026-12-23 في docs/EXPERIMENTS.md).
-- المشكل: hadaf_arena (sql/034) تقرّر "نستعملو سعر السوق المختوم ولا لا" لكل مجموعة وحدها، وتحتاج ≥ 60 ماتش في 45 يوم.
-- النتيجة: NFL و college-football و hockey وبعض كرة السلة عندهم سعر مختوم بصح التوقع المنشور يتجاهلو (v3 / v3-cal بلا -mkt).
-- القياس (walk-forward، آخر 35 يوم، 1,890 ماتش عندهم سعر مختوم، كل نهار يتعلّم غير من اللي قبلو):
--   341 توقع كان يتبدّل؛ عليهم Brier يتحسّن بـ 0.062 (خطأ معياري 0.013)؛ على الكل 0.4710 → 0.4599، الصح 61.0% → 62.1%.
-- الحل: hadaf_arena_pool() تجمع كل المجموعات (بلا v2-learning)، تختار وزن السوق على كامل 45 يوم (≥ 200 ماتش)،
--   وتفعّلو غير إذا المزيج يغلب النموذج بـ ≥ 0.003، وغير للمجموعات اللي الساحة تاعها ما فعّلتش السوق. المجموعة اللي عندها قرار وحدها ما تتمسّش.
-- الصدق: التوقع اللي فيه سعر سوق يتسمّى "-mkt" في model_version (كيما قبل) والـ /ai يبقى يقول "السوق أحسن منّا" كي يكون صح.
-- الختم ما يتبدّلش: التوقعات المختومة تبقى كيما هي (trigger التجميد). يمس غير التوقعات الجاية.
-- ما يمسح والو. يتعاود بلا مشكل. الرجوع: cron.alter_job باش يرجع 'select public.hadaf_arena()' (مكتوبة تحت).
create or replace function public.hadaf_arena_pool() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare w float; best float; b float; b0 float; bw float := 0; nn int; k int := 0; g record;
begin
  create temp table if not exists _ap(grp text, oc text, mh float, md float, ma float, kh float, kd float, ka float) on commit drop;
  truncate _ap;
  insert into _ap
    select hadaf_group(x.sport, p.league), p.outcome,
      coalesce(p.m_home, p.p_home), coalesce(p.m_draw, p.p_draw, 0), coalesce(p.m_away, p.p_away),
      p.mkt_home, coalesce(p.mkt_draw, 0), p.mkt_away
    from predictions p join matches x on x.eid = p.match_id
    where p.settled_at is not null and not coalesce(p.void, false) and p.outcome is not null
      and p.kickoff > now() - interval '45 days' and p.mkt_home is not null and p.mkt_away is not null
      and coalesce(p.model_version, '') not like 'v2-learning%'
      and not (coalesce(p.p_draw, 0) = 0 and p.outcome = 'draw');
  delete from _ap where coalesce(mh, 0) + coalesce(md, 0) + coalesce(ma, 0) <= 0 or kh + kd + ka <= 0;  -- جدول مؤقت برك
  select count(*) into nn from _ap;
  if nn < 200 then return 0; end if;
  best := null;
  for w in select generate_series(0, 1, 0.1) loop
    select avg(power((1-w)*mh/(mh+md+ma) + w*kh/(kh+kd+ka) - (oc='home')::int, 2)
             + power((1-w)*md/(mh+md+ma) + w*kd/(kh+kd+ka) - (oc='draw')::int, 2)
             + power((1-w)*ma/(mh+md+ma) + w*ka/(kh+kd+ka) - (oc='away')::int, 2)) into b from _ap;
    if w = 0 then b0 := b; end if;
    if best is null or b < best - 1e-9 then best := b; bw := w; end if;
  end loop;
  insert into feed_log(what) values (format('arena_pool n=%s w=%s model=%s blend=%s', nn, bw, round(b0::numeric, 4), round(best::numeric, 4)));
  if bw = 0 or best >= b0 - 0.003 then return 0; end if;
  for g in select grp, count(*) c from _ap group by grp loop
    insert into model_arena(grp, w_mkt, mkt_active, mkt_n, updated_at) values (g.grp, bw, true, g.c, now())
      on conflict (grp) do update set w_mkt = excluded.w_mkt, mkt_active = true, updated_at = now()
      where not model_arena.mkt_active;
    k := k + 1;
  end loop;
  return k;
end $$;
revoke all on function public.hadaf_arena_pool() from public, anon, authenticated;

-- كل ليلة: الساحة (قرار كل مجموعة) ومن بعد الجمع (للصغار برك). القديم: 'select public.hadaf_arena()'
select cron.alter_job(j.jobid, command := 'select public.hadaf_arena(); select public.hadaf_arena_pool();')
  from cron.job j where j.jobname = 'hadaf-arena';
select public.hadaf_arena_pool();
-- إثبات (قراءة برك):
--   select grp, w_mkt, mkt_active, mkt_n from model_arena order by grp;
--   select what, at from feed_log where what like 'arena_pool%' order by at desc limit 3;
--   select command from cron.job where jobname = 'hadaf-arena';
