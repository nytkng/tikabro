-- 027: كل دوريات الكرة اللي يعرفها المصدر، ماشي غير الكبار.
-- soccer/all فيه الدوريات المشهورة برك. هنا نمسحو كل دوري في جدول leagues (مئات) على دفعات،
-- ونحدّثو بسرعة غير الدوريات اللي عندها ماتش قريب ولا مباشر. نفس hadaf_parse يقرا النتائج.
-- يتشغّل يدويا في Supabase بعد 001 و004.

create table if not exists public.league_scan(
  slug text primary key,
  last_scan timestamptz,
  enabled boolean not null default true
);
alter table public.league_scan enable row level security;
grant all on public.league_scan to service_role;

-- أي دوري جديد في القائمة يدخل للمسح وحدو
insert into public.league_scan(slug)
  select distinct slug from public.leagues where slug is not null and slug<>'' and slug not like '%.all'
  on conflict do nothing;

-- دفعة: الدوريات اللي ما تمسحتش من مدة، 4 أيام قدام في طلب واحد
create or replace function public.hadaf_scan_leagues(p_batch int default 40) returns int
language plpgsql security definer set search_path=public as $$
declare s text; n int:=0; d0 text; d1 text;
begin
  insert into league_scan(slug) select distinct slug from leagues where slug is not null and slug<>'' and slug not like '%.all' on conflict do nothing;
  d0:=to_char((now() at time zone 'Africa/Algiers')::date-1,'YYYYMMDD');
  d1:=to_char((now() at time zone 'Africa/Algiers')::date+3,'YYYYMMDD');
  for s in select slug from league_scan where enabled order by last_scan nulls first limit p_batch loop
    insert into feed_jobs(req_id,path,kind) values(
      net.http_get(url:='https://site.api.espn.com/apis/site/v2/sports/soccer/'||s||'/scoreboard?dates='||d0||'-'||d1||'&limit=1000',timeout_milliseconds:=25000),'soccer/'||s,'board');
    update league_scan set last_scan=now() where slug=s;
    n:=n+1;
  end loop;
  return n;
end $$;

-- كل 5 دقايق: غير الدوريات اللي عندها ماتش مباشر ولا يبدا قريب (النتيجة الحية)
create or replace function public.hadaf_fetch_active() returns int
language plpgsql security definer set search_path=public as $$
declare s text; n int:=0; ymd text;
begin
  ymd:=to_char((now() at time zone 'Africa/Algiers')::date,'YYYYMMDD');
  for s in select distinct m.slug from matches m join league_scan l on l.slug=m.slug and l.enabled
    where m.sport='soccer' and m.slug is not null
      and m.kickoff between now()-interval '150 minutes' and now()+interval '30 minutes'
      and coalesce(m.state,'pre')<>'post'
    limit 60 loop
    insert into feed_jobs(req_id,path,kind) values(
      net.http_get(url:='https://site.api.espn.com/apis/site/v2/sports/soccer/'||s||'/scoreboard?dates='||ymd||'&limit=1000',timeout_milliseconds:=25000),'soccer/'||s,'board');
    n:=n+1;
  end loop;
  return n;
end $$;

-- الجدولة: مسح كل 15 دقيقة (40 دوري)، والحي كل 5 دقايق
select cron.schedule('hadaf-scan-leagues','*/15 * * * *',$$select public.hadaf_scan_leagues(40)$$);
select cron.schedule('hadaf-fetch-active','*/5 * * * *',$$select public.hadaf_fetch_active()$$);

-- أول دفعة دابا، باش تبان النتيجة بلا ما نستناو
select public.hadaf_fetch_leagues();
select public.hadaf_scan_leagues(60) as first_batch, (select count(*) from public.league_scan) as leagues_known;
