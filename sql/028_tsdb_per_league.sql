-- 028: كل دوريات الرياضات الأخرى (اليد، الطائرة، السلة الأوروبية، الهوكي، الركبي...) من TheSportsDB.
-- المشكل: المفتاح المجاني يرجّع 3 ماتشات برك لكل طلب eventsday. طلب واحد لكل رياضة = 3 ماتشات للرياضة كاملة.
-- الحل: نكتشفو كل الدوريات تلقائيا، ونطلبو كل دوري وحدو (3 ماتشات لكل دوري، وهذا يكفي أغلب الدوريات في اليوم).
-- الحد: 30 طلب/دقيقة. نبعثو 20 طلب كل دقيقتين (10/دقيقة) + الطلبات القديمة (16 كل 15 دقيقة).
-- يعاود يستعمل hadaf_parse_tsdb (نفس منع التكرار مع ESPN). يتشغّل يدويا بعد 011/014.

create table if not exists public.tsdb_leagues(
  id text primary key, sport_param text not null, our_sport text not null,
  name text, country text, last_scan timestamptz, enabled boolean not null default true);
create table if not exists public.tsdb_disc_jobs(req_id bigint primary key, created timestamptz default now());
alter table public.tsdb_leagues enable row level security;
alter table public.tsdb_disc_jobs enable row level security;
grant all on public.tsdb_leagues, public.tsdb_disc_jobs to service_role;

-- اكتشاف: قائمة كل الدوريات + بحث لكل رياضة (مرة في اليوم)
create or replace function public.hadaf_tsdb_discover() returns int
language plpgsql security definer set search_path=public as $$
declare v_key text; v_sp record; n int:=0;
begin
  select api_key into v_key from tsdb_conf where id=1; v_key:=coalesce(v_key,'123');
  insert into tsdb_disc_jobs(req_id) values(net.http_get(url:='https://www.thesportsdb.com/api/v1/json/'||v_key||'/all_leagues.php',timeout_milliseconds:=25000)); n:=n+1;
  for v_sp in select sport_param from tsdb_sports where enabled loop
    insert into tsdb_disc_jobs(req_id) values(net.http_get(url:='https://www.thesportsdb.com/api/v1/json/'||v_key||'/search_all_leagues.php?s='||replace(v_sp.sport_param,'_','%20'),timeout_milliseconds:=25000)); n:=n+1;
  end loop;
  return n;
end $$;

create or replace function public.hadaf_tsdb_parse_disc() returns int
language plpgsql security definer set search_path=public as $$
declare j record; b jsonb; arr jsonb; x jsonb; n int:=0; sp record;
begin
  for j in select d.req_id,r.status_code,r.content from tsdb_disc_jobs d join net._http_response r on r.id=d.req_id loop
    begin
      if j.status_code=200 and coalesce(j.content,'')<>'' then
        b:=j.content::jsonb;
        arr:=case when jsonb_typeof(b->'countries')='array' then b->'countries' when jsonb_typeof(b->'leagues')='array' then b->'leagues' else '[]'::jsonb end;
        for x in select v from jsonb_array_elements(arr) v loop
          select s.sport_param,s.our_sport into sp from tsdb_sports s
            where s.enabled and lower(replace(s.sport_param,'_',' '))=lower(coalesce(x->>'strSport',''));
          continue when sp.sport_param is null or coalesce(x->>'idLeague','') !~ '^[0-9]+$';
          insert into tsdb_leagues(id,sport_param,our_sport,name,country)
            values(x->>'idLeague',sp.sport_param,sp.our_sport,x->>'strLeague',x->>'strCountry')
            on conflict(id) do update set name=excluded.name,country=coalesce(excluded.country,tsdb_leagues.country);
          n:=n+1;
        end loop;
      else insert into feed_log(what) values('tsdb discover: http '||coalesce(j.status_code::text,'?'));
      end if;
    exception when others then insert into feed_log(what) values('tsdb discover: '||sqlerrm);
    end;
    delete from tsdb_disc_jobs where req_id=j.req_id;
    begin delete from net._http_response where id=j.req_id; exception when others then null; end;
  end loop;
  delete from tsdb_disc_jobs where created<now()-interval '1 hour';
  return n;
end $$;

-- مسح: دوري بدوري، اليوم وغدوة. الكرة تتمسح أقل (ESPN يغطيها)، باش الرياضات الأخرى ياخذو الأولوية.
create or replace function public.hadaf_tsdb_scan(p_batch int default 10) returns int
language plpgsql security definer set search_path=public as $$
declare v_key text; l record; d int; n int:=0;
begin
  select api_key into v_key from tsdb_conf where id=1; v_key:=coalesce(v_key,'123');
  for l in select id,sport_param,our_sport from tsdb_leagues where enabled
           order by coalesce(last_scan,'epoch'::timestamptz)+case when our_sport='soccer' then interval '3 hours' else interval '0' end
           limit p_batch loop
    foreach d in array array[0,1] loop
      insert into tsdb_jobs(req_id,sport_param,our_sport) values(
        net.http_get(url:='https://www.thesportsdb.com/api/v1/json/'||v_key||'/eventsday.php?d='||to_char((now() at time zone 'UTC')::date+d,'YYYY-MM-DD')||'&l='||l.id,timeout_milliseconds:=25000),
        l.sport_param,l.our_sport);
      n:=n+1;
    end loop;
    update tsdb_leagues set last_scan=now() where id=l.id;
  end loop;
  return n;
end $$;

grant execute on function public.hadaf_tsdb_discover(), public.hadaf_tsdb_parse_disc(), public.hadaf_tsdb_scan(int) to service_role;

do $$ begin perform cron.unschedule('hadaf-tsdb-discover'); exception when others then null; end $$;
do $$ begin perform cron.unschedule('hadaf-tsdb-disc-parse'); exception when others then null; end $$;
do $$ begin perform cron.unschedule('hadaf-tsdb-scan'); exception when others then null; end $$;
select cron.schedule('hadaf-tsdb-discover','37 3 * * *',$$select public.hadaf_tsdb_discover()$$);
select cron.schedule('hadaf-tsdb-disc-parse','* * * * *',$$select public.hadaf_tsdb_parse_disc()$$);
select cron.schedule('hadaf-tsdb-scan','*/2 * * * *',$$select public.hadaf_tsdb_scan(10)$$);

select public.hadaf_tsdb_discover() as discovery_requests;
