-- 029: المفتاح المجاني يحدّ البحث على الدوريات بـ 5 نتائج. نبحثو بلد ببلد ورياضة برياضة (5 لكل بلد)،
-- 20 طلب في الدقيقة، ونزيدو كل دوري ظهر في ماتشاتنا. يتشغّل بعد 028.

create table if not exists public.tsdb_disc_queue(country text, sport_param text, done_at timestamptz, primary key(country,sport_param));
alter table public.tsdb_disc_queue enable row level security;
grant all on public.tsdb_disc_queue to service_role;

insert into public.tsdb_disc_queue(country,sport_param)
select c, s.sport_param from unnest(array[
 'Algeria','Morocco','Tunisia','Egypt','Saudi Arabia','Qatar','United Arab Emirates','Kuwait','Bahrain','Jordan','Lebanon','Iran','Turkey',
 'France','Spain','Germany','Italy','England','Portugal','Netherlands','Belgium','Switzerland','Austria','Denmark','Sweden','Norway','Finland',
 'Iceland','Poland','Czech Republic','Slovakia','Hungary','Romania','Bulgaria','Greece','Serbia','Croatia','Slovenia','Bosnia and Herzegovina',
 'North Macedonia','Montenegro','Russia','Ukraine','Belarus','Lithuania','Latvia','Estonia','Israel','Cyprus','Scotland','Ireland','Wales',
 'USA','Canada','Mexico','Brazil','Argentina','Chile','Uruguay','Colombia','Venezuela','Puerto Rico','Dominican Republic','Cuba',
 'Japan','South Korea','China','Taiwan','Philippines','Indonesia','Australia','New Zealand','South Africa','Nigeria','Senegal','Cameroon',
 'Angola','Kenya','India','Kazakhstan','World','Europe','Africa','Asia','South America'
]) c cross join public.tsdb_sports s where s.enabled and s.sport_param<>'Soccer'
on conflict do nothing;

-- كل دقيقة: 20 بحث (بلد × رياضة). الدورة كاملة تتعاود كل 3 أيام.
create or replace function public.hadaf_tsdb_discover_step(p_n int default 20) returns int
language plpgsql security definer set search_path=public as $$
declare v_key text; q record; n int:=0;
begin
  select api_key into v_key from tsdb_conf where id=1; v_key:=coalesce(v_key,'123');
  for q in select country,sport_param from tsdb_disc_queue
           where done_at is null or done_at<now()-interval '3 days' order by done_at nulls first limit p_n loop
    insert into tsdb_disc_jobs(req_id) values(net.http_get(
      url:='https://www.thesportsdb.com/api/v1/json/'||v_key||'/search_all_leagues.php?c='||replace(q.country,' ','%20')||'&s='||replace(q.sport_param,'_','%20'),
      timeout_milliseconds:=25000));
    update tsdb_disc_queue set done_at=now() where country=q.country and sport_param=q.sport_param;
    n:=n+1;
  end loop;
  -- أي دوري ظهر في ماتشاتنا يدخل للمسح
  insert into tsdb_leagues(id,sport_param,our_sport,name)
    select distinct on (substr(m.slug,4)) substr(m.slug,4), s.sport_param, m.sport, m.league_name
    from matches m join tsdb_sports s on s.our_sport=m.sport and s.enabled
    where m.slug like 'ts-%' and substr(m.slug,4) ~ '^[0-9]+$' and substr(m.slug,4)<>'0'
  on conflict(id) do nothing;
  return n;
end $$;
grant execute on function public.hadaf_tsdb_discover_step(int) to service_role;

-- الاكتشاف (20/دقيقة) + المسح القديم (10/دقيقة) = 30/دقيقة. نخففو المسح شوية باش نبقاو تحت الحد.
do $$ begin perform cron.unschedule('hadaf-tsdb-discover-step'); exception when others then null; end $$;
select cron.schedule('hadaf-tsdb-discover-step','* * * * *',$$select public.hadaf_tsdb_discover_step(16)$$);
do $$ begin perform cron.unschedule('hadaf-tsdb-scan'); exception when others then null; end $$;
select cron.schedule('hadaf-tsdb-scan','*/2 * * * *',$$select public.hadaf_tsdb_scan(6)$$);

select count(*) as searches_queued from public.tsdb_disc_queue;
