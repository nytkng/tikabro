-- 049: نافذة الختم كانت 45 → 10 دقايق قبل البداية. ماتشات فاتتها (15 من 578 كرة القدم في 7 أيام، منهم 8 CAF Champions League
-- و Rayo × Athletic): الفيد صحّح وقت البداية ولا الحالة متأخر. دركا 45 → 2 دقايق: ~8 فرص زايدة كل دقيقة (cron hadaf-parse).
-- القاعدة ما تتبدلش: الختم ديما قبل البداية (الحارس sql/030 يرفض أي ختم بعد البداية). النموذج ما يتبدلش.
do $$
declare d text; d2 text;
begin
  d := pg_get_functiondef('public.hadaf_seal'::regproc);
  d2 := replace(d, 'now()+interval ''10 minutes''', 'now()+interval ''2 minutes''');
  if d2 = d then raise exception 'hadaf_seal: window text not found, nothing changed'; end if;
  execute d2;
end $$;
-- إثبات: select position('2 minutes' in prosrc) > 0 from pg_proc where proname = 'hadaf_seal';
