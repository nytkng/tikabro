-- 063: أسماء اللاعبين بالعربية وصورهم الحرّة (V19 «الوجوه والأسماء»).
-- السبب: التشكيلة كانت بالأسماء اللاتينية برك وبلا وجوه، والمشجع الجزائري يقرا بالعربية.
-- المصدر: Wikidata (CC0) عبر جسر Reep v0 (CC0) و P3681؛ الصور من Wikimedia Commons، كل ملف بالرخصة تاعو
-- (CC0 / Public domain / CC BY / CC BY-SA)، والملفات اللي عليها Restrictions (حقوق الشخصية…) ما يدخلوش.
-- سطر لكل لاعب ESPN (~22,000 سطر، ~6 MB). الكتابة: service_role برك (workflow players.yml كل سيمانة، upsert).
-- القراءة: hadaf_players(p_ids) = 80 رقم أقصى، بالمفتاح (index)، للعموم (معلومات حرّة أصلا). ما يمسح والو.
create table if not exists public.players_wd (
  espn_id bigint primary key check (espn_id > 0),
  qid text not null check (qid ~ '^Q[0-9]{1,12}$'),
  ar text check (length(ar) <= 60), fr text check (length(fr) <= 60), en text check (length(en) <= 60),
  img text check (img ~ '^https://upload\.wikimedia\.org/' and length(img) <= 300),
  img_by text check (length(img_by) <= 60), img_lic text check (length(img_lic) <= 40),
  img_src text check (img_src ~ '^https://commons\.wikimedia\.org/' and length(img_src) <= 300),
  updated_at timestamptz not null default now(),
  check (img is null or (img_by is not null and img_lic is not null and img_src is not null))
);
alter table public.players_wd enable row level security;
revoke all on table public.players_wd from public, anon, authenticated;
grant select, insert, update on table public.players_wd to service_role;

create or replace function public.hadaf_players(p_ids bigint[])
returns table(espn_id bigint, ar text, fr text, en text, img text, img_by text, img_lic text, img_src text)
language sql stable security definer set search_path = public, pg_temp as $$
  select w.espn_id, w.ar, w.fr, w.en, w.img, w.img_by, w.img_lic, w.img_src
  from public.players_wd w
  where w.espn_id = any ((coalesce(p_ids, '{}'::bigint[]))[1:80])
$$;
revoke all on function public.hadaf_players(bigint[]) from public;
grant execute on function public.hadaf_players(bigint[]) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات (قراءة برك):
--   explain analyze select * from hadaf_players(array[237631, 270098]);   -- Index Scan using players_wd_pkey
--   select count(*), count(ar), count(img) from players_wd;
--   select has_table_privilege('anon','public.players_wd','select');       -- لازم false (غير عبر الدالة)
