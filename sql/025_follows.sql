-- 025: متابعة الفرق + قواعد التنبيه. يتشغّل يدويا في Supabase (SQL Editor).
-- كل لاعب يتابع فرق، ويتنبه لما يكون عندها توقع الذكاء الاصطناعي >= الحد اللي يختاره.

create table if not exists public.team_follows(
  player_id text not null,
  team_id text not null,
  created_at timestamptz default now(),
  primary key(player_id, team_id)
);
alter table public.team_follows enable row level security;
grant all on public.team_follows to service_role;

create table if not exists public.alert_rules(
  player_id text primary key,
  min_ai_pct int not null default 70 check(min_ai_pct between 50 and 95),
  enabled boolean not null default true,
  updated_at timestamptz default now()
);
alter table public.alert_rules enable row level security;
grant all on public.alert_rules to service_role;

-- حد أقصى للتنبيهات: مرة وحدة لكل مباراة لكل لاعب
create table if not exists public.alerts_sent(
  player_id text not null,
  match_id text not null,
  sent_at timestamptz default now(),
  primary key(player_id, match_id)
);
alter table public.alerts_sent enable row level security;
grant all on public.alerts_sent to service_role;
