-- 039: «واش تحب تشوف في هدف؟» — رغبات الزوار. الـ autopilot يقرا أكثر الرغبات كل أسبوع ويبني عليها.
-- الكتابة من /api/wish برك (بالمفتاح السري، مع حد للـ IP وفلترة النص). القراءة العمومية: المجموع برك، بلا نصوص.
create table if not exists public.wishes(
  id bigserial primary key,
  created_at timestamptz not null default now(),
  topic text not null check (topic in ('leagues','live_stats','lineups','women','basketball','tennis','arab_leagues','alerts','design','other')),
  note text check (note is null or char_length(note) <= 280),
  lang text check (lang in ('ar','fr','en')),
  player_id uuid references public.players(id) on delete set null
);
create index if not exists wishes_created_idx on public.wishes(created_at desc);
alter table public.wishes enable row level security;
revoke all on public.wishes from anon, authenticated;
grant select, insert on public.wishes to service_role;
grant usage, select on sequence public.wishes_id_seq to service_role;

-- المجموع لكل موضوع في آخر N يوم (عمومي، بلا نصوص ولا هوية)
create or replace function public.hadaf_wishes(p_days int default 30)
returns table(topic text, n bigint) language sql stable security definer set search_path = public as $$
  select topic, count(*) from wishes where created_at > now() - make_interval(days => greatest(1, least(p_days, 365)))
  group by topic order by 2 desc
$$;
revoke all on function public.hadaf_wishes(int) from public;
grant execute on function public.hadaf_wishes(int) to anon, authenticated, service_role;

-- اختبار: select * from public.hadaf_wishes(30);
