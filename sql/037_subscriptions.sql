-- 037: الباقات (فضية / ذهبية / ماسية). أساس فقط: ما كاين حتى دفع دركا.
-- subscriptions: اشتراك لكل لاعب (ذهبية ولا ماسية). الفضية ما تتسجلش: هي الافتراضية للجميع.
-- pay_events: كل حدث جاي من مزوّد الدفع (Chargily من بعد) يتسجل مرة وحدة برك بالـ id تاعو، باش الـ webhook ما يعاودش.
-- القراءة والكتابة غير بمفتاح الخدمة (السيرفر). anon و authenticated ما يشوفو والو (RLS مشعولة بلا policies).
-- ما يمس حتى جدول قديم وما يمسح والو.

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  plan text not null check (plan in ('gold', 'diamond')),
  status text not null default 'active' check (status in ('active', 'past_due', 'canceled')),
  provider text not null check (provider in ('chargily', 'manual', 'earned')),
  provider_ref text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists subscriptions_provider_ref on public.subscriptions (provider, provider_ref) where provider_ref is not null;
create index if not exists subscriptions_player on public.subscriptions (player_id);

create table if not exists public.pay_events (
  event_id text primary key,
  provider text not null,
  kind text not null,
  player_id uuid references public.players(id) on delete set null,
  received_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
alter table public.pay_events enable row level security;
revoke all on public.subscriptions, public.pay_events from anon, authenticated;
grant select, insert, update on public.subscriptions, public.pay_events to service_role;

notify pgrst, 'reload schema';

-- اختبار: لازم يرجّع جوج سطور (subscriptions و pay_events) و rls = true
-- select c.relname, c.relrowsecurity as rls from pg_class c
--   where c.relname in ('subscriptions', 'pay_events') and c.relnamespace = 'public'::regnamespace;
