-- 065: pi-ratings في الخفا (shadow) للكورة: نموذج ثاني مجرّب علمياً يتختم قبل الماتش ويتقاس كل ليلة قدّام المنشور.
-- المرجع: Constantinou & Fenton (2013) "Determining the level of ability of football teams by dynamic ratings", JQAS 9(1).
--   كل فريق عندو تقييم في الدار وتقييم برّا؛ الفرق المنتظر في الأهداف ê(R) = sign(R)(10^(|R|/3) − 1)؛ بعد كل ماتش
--   الغلطة e = الفرق الحقيقي − المنتظر، ψ = 3·log10(1+|e|)، λ = 0.035، γ = 0.7.
-- الدليل (walk-forward على قاعدتنا، 23/12): 28,870 ماتش مكمّل للتقييمات، و 1,662 توقع كورة مختوم ومحسوم:
--   المزيج 50/50 (pi + النموذج الحالي) Brier أحسن بـ 0.0054 (خطأ معياري 0.0019)، الصح +1.4 حتى +1.9 نقطة؛
--   على 531 ماتش بلا سعر سوق: 0.6171 → 0.6116. التفاصيل في docs/EXPERIMENTS.md.
-- القاعدة (hadaf-core 2): ما يتنشرش. يتختم في shadow_preds قبل الكيك-أوف (10–45 دقيقة)، وتقرير الليل يقارنو بالمنشور
--   على نفس الماتشات. الترقية = PR آخر غير كي يغلب على ≥ 500 ماتش جديد.
-- ما يمس predictions، ما يمسح والو. الكتابة للخادم و pg_cron برك. يتعاود بلا مشكل.
create table if not exists public.team_pi (
  team_id text primary key, h real not null default 0, a real not null default 0, n int not null default 0,
  updated_at timestamptz not null default now());
create table if not exists public.pi_state (
  id smallint primary key default 1 check (id = 1), last_kickoff timestamptz not null default '2000-01-01',
  last_eid text not null default '',
  -- الرابط بين الفرق المنتظر والاحتمالات الثلاثة (multinomial، مقدّر على 8,000 ماتش، 23/12)
  pa real not null default 1.7692, pbh real not null default 0.2523, pbd real not null default -0.3524, pc real not null default 0.0001);
insert into public.pi_state(id) values (1) on conflict do nothing;
create table if not exists public.shadow_preds (
  match_id text not null, model text not null check (model in ('pi', 'pi_raw')),
  ph real not null, pd real not null, pa real not null, created_at timestamptz not null default now(),
  primary key (match_id, model));
alter table public.team_pi enable row level security;
alter table public.pi_state enable row level security;
alter table public.shadow_preds enable row level security;
revoke all on table public.team_pi, public.pi_state, public.shadow_preds from public, anon, authenticated;
grant select, insert, update on table public.team_pi, public.pi_state, public.shadow_preds to service_role;

create or replace function public.hadaf_pi_e(r float) returns float language sql immutable as $$
  select sign(r) * (power(10, abs(r) / 3.0) - 1) $$;

-- يمشي على الماتشات المكمّلة بالترتيب، 5,000 في المرة (أول مرة: ~20,000 ماتش على 4 دورات)
create or replace function public.hadaf_pi_update() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare st record; m record; k int := 0; e float; psi float; hh float; aa float;
begin
  select * into st from pi_state where id = 1 for update;
  for m in select x.eid, x.kickoff, x.home_id, x.away_id, x.score_h, x.score_a from matches x
      where x.sport = 'soccer' and x.state = 'post' and x.score_h is not null and x.score_a is not null
        and x.home_id is not null and x.away_id is not null
        and (x.kickoff, x.eid) > (st.last_kickoff, st.last_eid) and x.kickoff < now()
      order by x.kickoff, x.eid limit 5000 loop
    insert into team_pi(team_id) values (m.home_id), (m.away_id) on conflict do nothing;
    select h into hh from team_pi where team_id = m.home_id;
    select a into aa from team_pi where team_id = m.away_id;
    e := (m.score_h - m.score_a) - (hadaf_pi_e(hh) - hadaf_pi_e(aa));
    psi := sign(e) * 3.0 * log(1 + abs(e));
    update team_pi set h = h + 0.035 * psi, a = a + 0.7 * 0.035 * psi, n = n + 1, updated_at = now() where team_id = m.home_id;
    update team_pi set a = a - 0.035 * psi, h = h - 0.7 * 0.035 * psi, n = n + 1, updated_at = now() where team_id = m.away_id;
    update pi_state set last_kickoff = m.kickoff, last_eid = m.eid where id = 1;
    k := k + 1;
  end loop;
  return k;
end $$;

-- احتمالات pi لماتش (null إذا واحد من الفريقين لعب أقل من 5 ماتشات)
create or replace function public.hadaf_pi_probs(p_home text, p_away text, out ph float, out pd float, out pa float)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare st record; th team_pi; ta team_pi; x float; zh float; zd float; za float; mx float; s float;
begin
  select * into st from pi_state where id = 1;
  select * into th from team_pi where team_id = p_home; select * into ta from team_pi where team_id = p_away;
  if th.n is null or ta.n is null or th.n < 5 or ta.n < 5 then return; end if;
  x := hadaf_pi_e(th.h) - hadaf_pi_e(ta.a);
  zh := st.pa * x + st.pbh; zd := st.pbd - st.pc * abs(x); za := -st.pa * x;
  mx := greatest(zh, zd, za); s := exp(zh - mx) + exp(zd - mx) + exp(za - mx);
  ph := exp(zh - mx) / s; pd := exp(zd - mx) / s; pa := exp(za - mx) / s;
end $$;

-- الختم في الخفا: نفس نافذة hadaf_seal (10–45 دقيقة قبل)، مرة وحدة لكل ماتش، ما يتبدّلش من بعد
create or replace function public.hadaf_shadow_seal() returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare m record; q record; r record; k int := 0; s float;
begin
  for m in select * from matches x where x.sport = 'soccer' and x.state = 'pre'
      and x.kickoff between now() + interval '10 minutes' and now() + interval '45 minutes'
      and not exists (select 1 from shadow_preds s2 where s2.match_id = x.eid and s2.model = 'pi') loop
    begin
      select * into q from hadaf_pi_probs(m.home_id, m.away_id);
      if q.ph is null then continue; end if;
      insert into shadow_preds(match_id, model, ph, pd, pa) values (m.eid, 'pi', q.ph, q.pd, q.pa) on conflict do nothing;
      select * into r from hadaf_probs(m.id);
      s := coalesce(r.ph, 0) + coalesce(r.pd, 0) + coalesce(r.pa, 0);
      if s > 0 then
        insert into shadow_preds(match_id, model, ph, pd, pa)
          values (m.eid, 'pi_raw', (q.ph + r.ph / s) / 2, (q.pd + coalesce(r.pd, 0) / s) / 2, (q.pa + r.pa / s) / 2) on conflict do nothing;
      end if;
      k := k + 1;
    exception when others then insert into feed_log(what) values ('shadow ' || m.eid || ': ' || sqlerrm);
    end;
  end loop;
  return k;
end $$;

-- تقرير الليل: الخفا قدّام المنشور على نفس الماتشات المحسومة (ختم الخفا قبل الكيك-أوف برك)
create or replace function public.hadaf_shadow_score(p_days int default 30)
returns table(model text, n bigint, brier_shadow float, brier_live float, hit_shadow float, hit_live float)
language sql stable security definer set search_path = public, pg_temp as $$
  select s.model, count(*),
    avg(power(s.ph - (p.outcome = 'home')::int, 2) + power(s.pd - (p.outcome = 'draw')::int, 2) + power(s.pa - (p.outcome = 'away')::int, 2)),
    avg(power(p.p_home - (p.outcome = 'home')::int, 2) + power(coalesce(p.p_draw, 0) - (p.outcome = 'draw')::int, 2) + power(p.p_away - (p.outcome = 'away')::int, 2)),
    avg(((s.ph >= greatest(s.pd, s.pa) and p.outcome = 'home') or (s.pa > greatest(s.ph, s.pd) and p.outcome = 'away')
         or (s.pd > greatest(s.ph, s.pa) and p.outcome = 'draw'))::int),
    avg(p.hit::int)
  from shadow_preds s join predictions p on p.match_id = s.match_id join matches x on x.eid = s.match_id
  where p.outcome is not null and not coalesce(p.void, false) and s.created_at <= x.kickoff
    and x.kickoff > now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 90)))
  group by s.model order by s.model
$$;
revoke all on function public.hadaf_pi_update(), public.hadaf_pi_probs(text, text), public.hadaf_shadow_seal(), public.hadaf_shadow_score(int) from public, anon, authenticated;
grant execute on function public.hadaf_shadow_score(int) to service_role;

select cron.schedule('hadaf-pi', '*/10 * * * *', 'select public.hadaf_pi_update(); select public.hadaf_shadow_seal();')
  where not exists (select 1 from cron.job where jobname = 'hadaf-pi');
notify pgrst, 'reload schema';
-- إثبات (قراءة برك):
--   select n, count(*) from team_pi group by n > 5;  select * from pi_state;
--   select * from hadaf_shadow_score(30);   -- بعد أسبوع: n يكبر، brier_shadow مقابل brier_live
--   explain analyze select public.hadaf_pi_update();   -- لازم < 5 ث (حارس الـ cron، sql/062) بعد التهيئة
-- الرجوع: select cron.unschedule('hadaf-pi');
