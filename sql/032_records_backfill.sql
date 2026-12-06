-- 032: توقعات للدوريات الجداد. الختم يحتاج سجل الفريق (W-D-L)، والمصدر ما يعطيهش للدوريات الصغيرة.
-- 1) تاريخ 30 يوم لكل دوري كرة (مرة وحدة، 10 دوريات كل 5 دقايق).
-- 2) سجل من آخر 10 ماتشات عندنا، للماتشات اللي بلا سجل وتبدا في الـ 8 ساعات الجاية.
-- الختم القديم ما تبدلش: يختم وحدو كي يلقى السجل، وقبل البداية بـ 10 دقايق على الأقل (والحارس 030 يضمن هذا).

alter table public.league_scan add column if not exists backfilled_at timestamptz;

create or replace function public.hadaf_backfill_leagues(p_batch int default 10) returns int
language plpgsql security definer set search_path=public as $$
declare s text; n int:=0; d0 text; d1 text;
begin
  d0:=to_char((now() at time zone 'Africa/Algiers')::date-30,'YYYYMMDD');
  d1:=to_char((now() at time zone 'Africa/Algiers')::date-2,'YYYYMMDD');
  for s in select slug from league_scan where enabled and backfilled_at is null limit p_batch loop
    insert into feed_jobs(req_id,path,kind) values(
      net.http_get(url:='https://site.api.espn.com/apis/site/v2/sports/soccer/'||s||'/scoreboard?dates='||d0||'-'||d1||'&limit=1000',timeout_milliseconds:=30000),'soccer/'||s,'board');
    update league_scan set backfilled_at=now() where slug=s;
    n:=n+1;
  end loop;
  return n;
end $$;

create or replace function public.hadaf_team_record(p_sport text, p_team text) returns text
language sql stable security definer set search_path=public as $$
  with g as (
    select case when (home=p_team and score_h>score_a) or (away=p_team and score_a>score_h) then 'W'
                when score_h=score_a then 'D' else 'L' end r
    from matches where sport=p_sport and state='post' and score_h is not null and score_a is not null
      and (home=p_team or away=p_team) and kickoff>now()-interval '120 days'
    order by kickoff desc limit 10)
  select case when count(*)>=3 then
    case when p_sport='soccer' then count(*) filter (where r='W')||'-'||count(*) filter (where r='D')||'-'||count(*) filter (where r='L')
         else count(*) filter (where r='W')||'-'||count(*) filter (where r<>'W') end
  end from g $$;

create or replace function public.hadaf_fill_records() returns int
language plpgsql security definer set search_path=public as $$
declare m record; hr text; ar text; n int:=0;
begin
  for m in select id,sport,home,away,home_rec,away_rec from matches
    where state='pre' and kickoff between now()+interval '10 minutes' and now()+interval '8 hours'
      and (coalesce(home_rec,'') !~ '^\d+(-\d+){1,2}$' or coalesce(away_rec,'') !~ '^\d+(-\d+){1,2}$') limit 400 loop
    hr:=case when coalesce(m.home_rec,'') ~ '^\d+(-\d+){1,2}$' then m.home_rec else hadaf_team_record(m.sport,m.home) end;
    ar:=case when coalesce(m.away_rec,'') ~ '^\d+(-\d+){1,2}$' then m.away_rec else hadaf_team_record(m.sport,m.away) end;
    if hr is not null and ar is not null then
      update matches set home_rec=hr, away_rec=ar where id=m.id; n:=n+1;
    end if;
  end loop;
  return n;
end $$;

-- التحديث من المصدر ما يمسحش السجل اللي حسبناه
create or replace function public.hadaf_keep_logos() returns trigger
language plpgsql as $$
begin
  if tg_op='UPDATE' then
    new.home_logo:=coalesce(new.home_logo,old.home_logo); new.away_logo:=coalesce(new.away_logo,old.away_logo);
    if coalesce(new.home_rec,'') !~ '^\d+(-\d+){1,2}$' and coalesce(old.home_rec,'') ~ '^\d+(-\d+){1,2}$' then new.home_rec:=old.home_rec; end if;
    if coalesce(new.away_rec,'') !~ '^\d+(-\d+){1,2}$' and coalesce(old.away_rec,'') ~ '^\d+(-\d+){1,2}$' then new.away_rec:=old.away_rec; end if;
  end if;
  if new.home_logo is null then select logo into new.home_logo from team_logos where sport=new.sport and name=new.home and logo is not null; end if;
  if new.away_logo is null then select logo into new.away_logo from team_logos where sport=new.sport and name=new.away and logo is not null; end if;
  return new;
end $$;

grant execute on function public.hadaf_backfill_leagues(int), public.hadaf_team_record(text,text), public.hadaf_fill_records() to service_role;
do $$ begin perform cron.unschedule('hadaf-backfill-leagues'); exception when others then null; end $$;
do $$ begin perform cron.unschedule('hadaf-fill-records'); exception when others then null; end $$;
select cron.schedule('hadaf-backfill-leagues','*/5 * * * *',$$select public.hadaf_backfill_leagues(10)$$);
select cron.schedule('hadaf-fill-records','3,13,23,33,43,53 * * * *',$$select public.hadaf_fill_records()$$);

select public.hadaf_backfill_leagues(10) as backfill_started, public.hadaf_fill_records() as records_filled_now;
