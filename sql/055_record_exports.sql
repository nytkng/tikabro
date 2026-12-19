-- 055: فكرة 022 «سجلي مثبوت». كل ملف CSV ذهبي (/api/me/record.csv) تتسجل بصمتو هنا، باش /verify/record يقول "HADAF صدّرات هذا الملف، ما تبدّلش".
-- ما نخزنو حتى محتوى: البصمة sha256 (hex) + اللاعب + عدد السطور + الوقت. ~100 بايت لكل تصدير، والتصدير محدود بـ 10 في الساعة لكل لاعب.
-- القراءة والكتابة غير بمفتاح الخدمة (السيرفر). anon و authenticated ما يشوفو والو (RLS مشعولة بلا policies).
-- /api/verify/record يرجّع غير الوقت وعدد السطور، أبدا player_id.
-- جدول جديد برك: ما يمس حتى جدول قديم وما يمسح والو.

create table if not exists public.record_exports (
  sha256 text primary key check (sha256 ~ '^[0-9a-f]{64}$'),
  player_id uuid not null references public.players(id) on delete cascade,
  rows integer not null check (rows >= 0),
  created_at timestamptz not null default now()
);
create index if not exists record_exports_player on public.record_exports (player_id, created_at desc);

alter table public.record_exports enable row level security;
revoke all on public.record_exports from anon, authenticated;
grant select, insert on public.record_exports to service_role;

notify pgrst, 'reload schema';

-- اختبار (لازم يرجّع سطر واحد و rls = true):
-- select c.relname, c.relrowsecurity as rls from pg_class c
--   where c.relname = 'record_exports' and c.relnamespace = 'public'::regnamespace;
