-- 031: شعارات الفرق الناقصة (كل الرياضات). ESPN ما يعطيش شعار لبزاف من الفرق الصغيرة.
-- نبحثو على اسم الفريق في TheSportsDB (searchteams.php)، نحفظو الشعار مرة وحدة، ونكمّلو الماتشات.
-- 8 بحوث في الدقيقة (تحت حد 30/دقيقة مع باقي الطلبات). كل فريق يتعاود يتجرّب بعد 14 يوم إذا ما لقيناش.

create table if not exists public.team_logos(
  sport text not null, name text not null, logo text, tried_at timestamptz,
  primary key(sport,name));
create table if not exists public.logo_jobs(req_id bigint primary key, sport text, name text, created timestamptz default now());
alter table public.team_logos enable row level security;
alter table public.logo_jobs enable row level security;
grant all on public.team_logos, public.logo_jobs to service_role;

create or replace function public.hadaf_logo_sport(s text) returns text language sql immutable as $$
  select case s when 'soccer' then 'Soccer' when 'basketball' then 'Basketball' when 'hockey' then 'Ice Hockey'
    when 'football' then 'American Football' when 'baseball' then 'Baseball' when 'rugby' then 'Rugby'
    when 'rugby-league' then 'Rugby' when 'volleyball' then 'Volleyball' when 'handball' then 'Handball'
    when 'australian-football' then 'Australian Football' else null end $$;

create or replace function public.hadaf_logo_fetch(p_n int default 8) returns int
language plpgsql security definer set search_path=public as $$
declare v_key text; t record; n int:=0;
begin
  select api_key into v_key from tsdb_conf where id=1; v_key:=coalesce(v_key,'123');
  -- 1) كمّل الماتشات من الشعارات اللي عندنا
  update matches m set home_logo=l.logo from team_logos l
    where m.home_logo is null and l.logo is not null and l.sport=m.sport and l.name=m.home and m.kickoff>now()-interval '2 days';
  update matches m set away_logo=l.logo from team_logos l
    where m.away_logo is null and l.logo is not null and l.sport=m.sport and l.name=m.away and m.kickoff>now()-interval '2 days';
  -- 2) ابحث على الفرق الناقصة (الماتشات القريبة أولا)
  for t in
    select x.sport,x.name from (
      select sport,home as name,min(kickoff) k from matches where home_logo is null and kickoff between now()-interval '1 day' and now()+interval '3 days' group by 1,2
      union all
      select sport,away,min(kickoff) from matches where away_logo is null and kickoff between now()-interval '1 day' and now()+interval '3 days' group by 1,2) x
    left join team_logos l on l.sport=x.sport and l.name=x.name
    where hadaf_logo_sport(x.sport) is not null and (l.name is null or (l.logo is null and l.tried_at<now()-interval '14 days'))
    group by x.sport,x.name order by min(x.k) limit p_n loop
    insert into team_logos(sport,name,tried_at) values(t.sport,t.name,now()) on conflict(sport,name) do update set tried_at=now();
    insert into logo_jobs(req_id,sport,name) values(net.http_get(
      url:='https://www.thesportsdb.com/api/v1/json/'||v_key||'/searchteams.php?t='||replace(replace(t.name,' ','%20'),'&','%26'),
      timeout_milliseconds:=20000),t.sport,t.name);
    n:=n+1;
  end loop;
  return n;
end $$;

create or replace function public.hadaf_logo_parse() returns int
language plpgsql security definer set search_path=public as $$
declare j record; b jsonb; x jsonb; v_logo text; n int:=0;
begin
  for j in select l.req_id,l.sport,l.name,r.status_code,r.content from logo_jobs l join net._http_response r on r.id=l.req_id loop
    begin
      v_logo:=null;
      if j.status_code=200 and coalesce(j.content,'')<>'' then
        b:=j.content::jsonb;
        for x in select v from jsonb_array_elements(case when jsonb_typeof(b->'teams')='array' then b->'teams' else '[]'::jsonb end) v loop
          if lower(coalesce(x->>'strSport',''))=lower(hadaf_logo_sport(j.sport)) then
            v_logo:=nullif(coalesce(nullif(x->>'strBadge',''),x->>'strTeamBadge'),'');
            exit when v_logo is not null;
          end if;
        end loop;
      end if;
      if v_logo is not null and v_logo ~ '^https://' then
        update team_logos set logo=v_logo where sport=j.sport and name=j.name; n:=n+1;
      end if;
    exception when others then null;
    end;
    delete from logo_jobs where req_id=j.req_id;
    begin delete from net._http_response where id=j.req_id; exception when others then null; end;
  end loop;
  delete from logo_jobs where created<now()-interval '1 hour';
  return n;
end $$;

-- حارس: التحديث من المصدر ما يمسحش الشعار، والماتش الجديد ياخذ الشعار المحفوظ
create or replace function public.hadaf_keep_logos() returns trigger
language plpgsql as $$
begin
  if tg_op='UPDATE' then
    new.home_logo:=coalesce(new.home_logo,old.home_logo); new.away_logo:=coalesce(new.away_logo,old.away_logo);
  end if;
  if new.home_logo is null then select logo into new.home_logo from team_logos where sport=new.sport and name=new.home and logo is not null; end if;
  if new.away_logo is null then select logo into new.away_logo from team_logos where sport=new.sport and name=new.away and logo is not null; end if;
  return new;
end $$;
drop trigger if exists hadaf_keep_logos on public.matches;
create trigger hadaf_keep_logos before insert or update on public.matches for each row execute function public.hadaf_keep_logos();

grant execute on function public.hadaf_logo_fetch(int), public.hadaf_logo_parse(), public.hadaf_logo_sport(text) to service_role;

do $$ begin perform cron.unschedule('hadaf-logo-fetch'); exception when others then null; end $$;
do $$ begin perform cron.unschedule('hadaf-logo-parse'); exception when others then null; end $$;
select cron.schedule('hadaf-logo-fetch','* * * * *',$$select public.hadaf_logo_fetch(8)$$);
select cron.schedule('hadaf-logo-parse','* * * * *',$$select public.hadaf_logo_parse()$$);
-- الاكتشاف (029) يخفف لـ 12/دقيقة باش المجموع يبقى تحت 30
do $$ begin perform cron.unschedule('hadaf-tsdb-discover-step'); exception when others then null; end $$;
select cron.schedule('hadaf-tsdb-discover-step','* * * * *',$$select public.hadaf_tsdb_discover_step(12)$$);

select count(*) filter (where home_logo is null) + count(*) filter (where away_logo is null) as missing_logos_next_3_days
from public.matches where kickoff between now()-interval '1 day' and now()+interval '3 days';
