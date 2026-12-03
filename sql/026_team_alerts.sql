-- 026: تنبيهات الفرق على الجهاز (بلا تسجيل دخول). المتابعة مرتبطة بـ endpoint الموجود في push_subs.
-- يتشغّل يدويا في Supabase بعد sql/021 (يحتاج الجداول تاعو موجودة).

create table if not exists public.push_team_follows(
  endpoint text references public.push_subs(endpoint) on delete cascade,
  team text not null,
  min_pct int not null default 70 check(min_pct between 50 and 95),
  created timestamptz default now(),
  primary key(endpoint, team)
);
create index if not exists push_team_follows_team on public.push_team_follows(team);
alter table public.push_team_follows enable row level security;
grant all on public.push_team_follows to service_role;

-- تنبيه واحد لكل جهاز ولكل مباراة (ما نعاودوش نبعثو نفس التنبيه)
create table if not exists public.push_alerts_sent(
  endpoint text references public.push_subs(endpoint) on delete cascade,
  match_id text not null,
  sent_at timestamptz default now(),
  primary key(endpoint, match_id)
);
alter table public.push_alerts_sent enable row level security;
grant all on public.push_alerts_sent to service_role;

-- كل 10 دقايق: الـ Worker يحسب التنبيهات (نفس سر hadaf-settle-new منسوخ أوتوماتيكيا)
select cron.schedule('hadaf-team-alerts','*/10 * * * *', replace((select command from cron.job where jobname='hadaf-settle-new'),'/api/settle','/api/alerts/run'));
notify pgrst,'reload schema';
