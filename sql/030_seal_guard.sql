-- 030: ضمان الختم قبل الماتش، على مستوى قاعدة البيانات (ماشي غير في الكود).
-- أي توقع يتسجّل بعد (البداية - 5 دقايق) يترفض، مهما كان مصدرو. ووقت الختم ما يتبدلش أبدا.

create or replace function public.hadaf_seal_guard() returns trigger
language plpgsql as $$
begin
  if tg_op='INSERT' then
    new.created_at:=now();
    if new.kickoff is null or new.kickoff <= now()+interval '5 minutes' then
      raise exception 'seal refused: % kickoff % is not at least 5 min ahead', new.match_id, new.kickoff;
    end if;
  elsif tg_op='UPDATE' then
    -- النتيجة تتسجّل بعد الماتش، لكن التوقع نفسو ووقت ختمو ما يتبدلوش
    new.created_at:=old.created_at; new.kickoff:=old.kickoff;
    new.p_home:=old.p_home; new.p_draw:=old.p_draw; new.p_away:=old.p_away; new.pick:=old.pick;
  end if;
  return new;
end $$;

drop trigger if exists hadaf_seal_guard on public.predictions;
create trigger hadaf_seal_guard before insert or update on public.predictions
  for each row execute function public.hadaf_seal_guard();

-- تدقيق: كم توقع تختم قبل البداية، وبقداش (دقايق)
create or replace view public.seal_audit as
select count(*) as sealed_total,
       count(*) filter (where created_at < kickoff) as before_kickoff,
       count(*) filter (where created_at >= kickoff) as after_kickoff,
       round(percentile_cont(0.5) within group (order by extract(epoch from kickoff-created_at)/60)::numeric) as median_minutes_before,
       round(min(extract(epoch from kickoff-created_at)/60)::numeric) as min_minutes_before
from public.predictions;

select * from public.seal_audit;
