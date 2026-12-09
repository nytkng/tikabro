-- 045: تصويت الزوار بضغطة وحدة (بلا حساب) في صفحات الماتشات الثابتة (/xx/m/...).
-- منفصل تماما على crowd_* تاع النموذج: ما يدخلش في التوقع ولا في الختم (أي تبديل للنموذج يحتاج walk-forward).
-- القواعد: بلا تصويت بعد البداية؛ صوت واحد لكل جهاز في كل ماتش (يقدر يبدّلو قبل البداية)؛
-- حد 60 صوت/ساعة لكل شبكة. الـ IP ما يتخزنش: md5(ip + نهار) برك، يتبدل كل يوم.
create table if not exists public.quick_votes (
  match_id text not null,
  voter text not null check (voter ~ '^[0-9a-f]{16,64}$'),
  pick text not null check (pick in ('home','draw','away')),
  net text,
  created_at timestamptz not null default now(),
  primary key (match_id, voter)
);
create index if not exists quick_votes_net_time on public.quick_votes (net, created_at);
alter table public.quick_votes enable row level security;
revoke all on public.quick_votes from anon, authenticated;
grant all on public.quick_votes to service_role;

create or replace function public.hadaf_votes(p_match text)
returns json language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select json_build_object('h', count(*) filter (where pick='home'), 'd', count(*) filter (where pick='draw'),
                           'a', count(*) filter (where pick='away'), 'n', count(*))
  from quick_votes where match_id = p_match
$$;

create or replace function public.hadaf_vote(p_match text, p_pick text, p_voter text)
returns json language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare k timestamptz; ip text; nh text;
begin
  if p_pick not in ('home','draw','away') or p_voter !~ '^[0-9a-f]{16,64}$' or length(p_match) > 40 then
    return json_build_object('error','bad input');
  end if;
  select kickoff into k from matches where eid = p_match;
  if k is null then return json_build_object('error','unknown match'); end if;
  if k <= now() then return json_build_object('error','closed'); end if;  -- بلا تصويت بعد البداية
  begin ip := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''), ',', 1); exception when others then ip := ''; end;
  nh := md5(ip || current_date::text || 'hadaf-qv');
  if (select count(*) from quick_votes where net = nh and created_at > now() - interval '1 hour') >= 60 then
    return json_build_object('error','slow down');
  end if;
  insert into quick_votes(match_id, voter, pick, net) values (p_match, p_voter, p_pick, nh)
    on conflict (match_id, voter) do update set pick = excluded.pick, created_at = now();
  return hadaf_votes(p_match);
end $$;

revoke all on function public.hadaf_votes(text) from public;
revoke all on function public.hadaf_vote(text, text, text) from public;
grant execute on function public.hadaf_votes(text) to anon, authenticated, service_role;
grant execute on function public.hadaf_vote(text, text, text) to anon, authenticated, service_role;
notify pgrst, 'reload schema';
-- إثبات: select hadaf_votes('x'); select has_function_privilege('anon','public.hadaf_vote(text,text,text)','execute');
--        select has_table_privilege('anon','public.quick_votes','select');  -- لازم false
