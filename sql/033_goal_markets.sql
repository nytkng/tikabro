-- 033: أسواق أهداف زايدة: فوق/تحت 1.5 و3.5، و"الفريق يسجل" (مضيف/ضيف).
-- نخزنو معدّلات الأهداف (lam_h, lam_a) المختومة، ومنها يتحسب كل سوق. كلشي يتختم قبل البداية بـ10 دقايق على الأقل،
-- وtrigger يمنع أي تبديل للاحتمالات بعد الختم.

alter table public.prediction_markets
  add column if not exists lam_h real, add column if not exists lam_a real,
  add column if not exists p_over15 real, add column if not exists p_over35 real,
  add column if not exists p_home_scores real, add column if not exists p_away_scores real,
  add column if not exists over15_hit boolean, add column if not exists over35_hit boolean,
  add column if not exists home_scored boolean, add column if not exists away_scored boolean;

create or replace function public.hadaf_seal_markets() returns int
language plpgsql security definer set search_path=public as $$
declare r record; hg record; ag record; lg real; k constant real:=12; ha constant real:=1.15;
  v_lh real; v_la real; v_t real; n int:=0;
begin
  for r in select p.match_id, x.home_id hid, x.away_id aid, x.slug sl
    from predictions p join matches x on x.eid=p.match_id and x.sport='soccer'
    where p.created_at>now()-interval '2 hours' and x.kickoff>now()+interval '10 minutes'
      and x.home_id is not null and x.away_id is not null
      and not exists(select 1 from prediction_markets q where q.match_id=p.match_id) loop
    select * into hg from team_goals('soccer',r.hid,12);
    select * into ag from team_goals('soccer',r.aid,12);
    continue when hg.gp<5 or ag.gp<5;
    lg:=league_goal_avg(r.sl);
    v_lh:=greatest(0.2, lg*((hg.gf+k*lg)/(hg.gp+k)/lg)*((ag.ga+k*lg)/(ag.gp+k)/lg)*ha);
    v_la:=greatest(0.2, lg*((ag.gf+k*lg)/(ag.gp+k)/lg)*((hg.ga+k*lg)/(hg.gp+k)/lg)/ha);
    v_t:=v_lh+v_la;
    insert into prediction_markets(match_id,p_btts,p_over25,lam_h,lam_a,p_over15,p_over35,p_home_scores,p_away_scores)
    values(r.match_id,(1-exp(-v_lh))*(1-exp(-v_la)),1-exp(-v_t)*(1+v_t+v_t*v_t/2),v_lh,v_la,
      1-exp(-v_t)*(1+v_t), 1-exp(-v_t)*(1+v_t+v_t*v_t/2+v_t*v_t*v_t/6), 1-exp(-v_lh), 1-exp(-v_la))
    on conflict (match_id) do nothing;
    n:=n+1;
  end loop;
  return n;
end $$;

create or replace function public.hadaf_settle_markets() returns int
language plpgsql security definer set search_path=public as $$
declare n int;
begin
  update prediction_markets q set btts_hit=(x.score_h>0 and x.score_a>0),
    over25_hit=(x.score_h+x.score_a>2), over15_hit=(x.score_h+x.score_a>1), over35_hit=(x.score_h+x.score_a>3),
    home_scored=(x.score_h>0), away_scored=(x.score_a>0), settled_at=now()
  from matches x where x.eid=q.match_id and x.sport='soccer' and q.settled_at is null
    and x.state='post' and x.score_h is not null and x.score_a is not null;
  get diagnostics n=row_count; return n;
end $$;

-- الاحتمالات ما يتبدلوش بعد الختم (غير النتائج تتسجّل)
create or replace function public.hadaf_markets_guard() returns trigger
language plpgsql as $$
begin
  new.created_at:=old.created_at; new.p_btts:=old.p_btts; new.p_over25:=old.p_over25;
  new.lam_h:=old.lam_h; new.lam_a:=old.lam_a; new.p_over15:=old.p_over15; new.p_over35:=old.p_over35;
  new.p_home_scores:=old.p_home_scores; new.p_away_scores:=old.p_away_scores;
  return new;
end $$;
drop trigger if exists hadaf_markets_guard on public.prediction_markets;
create trigger hadaf_markets_guard before update on public.prediction_markets
  for each row execute function public.hadaf_markets_guard();

drop function if exists public.ai_markets_summary();
create function public.ai_markets_summary()
returns table(market text, n int, hit_rate real, brier real)
language sql stable security definer set search_path=public as $$
  with s as (select * from prediction_markets where settled_at is not null),
  m(market,p,h) as (
    select 'btts',p_btts,btts_hit from s
    union all select 'over25',p_over25,over25_hit from s
    union all select 'over15',p_over15,over15_hit from s where p_over15 is not null
    union all select 'over35',p_over35,over35_hit from s where p_over35 is not null
    union all select 'home_scores',p_home_scores,home_scored from s where p_home_scores is not null
    union all select 'away_scores',p_away_scores,away_scored from s where p_away_scores is not null)
  select market, count(*)::int,
    avg(case when (p>=0.5)=h then 1 else 0 end)::real,
    avg(power(p-case when h then 1 else 0 end,2))::real
  from m group by market order by market $$;

revoke all on function public.hadaf_seal_markets(), public.hadaf_settle_markets(), public.ai_markets_summary() from public, anon, authenticated;
grant execute on function public.hadaf_seal_markets(), public.hadaf_settle_markets(), public.ai_markets_summary() to service_role;

select market, n, round(hit_rate::numeric,3) hit, round(brier::numeric,3) brier from public.ai_markets_summary();
