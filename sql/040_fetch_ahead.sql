-- 040: نجيبو المواعيد بكري. الرياضات الفردية (UFC، التنس، الغولف، F1) كانت تتجاب غير تاع اليوم (array[0])،
-- على هذا UFC كان فيه 3 أحداث برك. والرياضات الجماعية من البارح لغدوة برك.
-- دركا: الفردية 4 أسابيع لقدام كل 6 سوايع، والجماعية بعد غدوة وبعدو كل 6 سوايع. نفس الدوال الموجودة، بلا جداول جداد.
select cron.unschedule('hadaf-ind-ahead') where exists (select 1 from cron.job where jobname='hadaf-ind-ahead');
select cron.schedule('hadaf-ind-ahead', '23 */6 * * *', $$select public.hadaf_fetch_ind(array[1,2,3,4,5,6,7,9,11,14,18,21,28])$$);
select cron.unschedule('hadaf-fetch-ahead') where exists (select 1 from cron.job where jobname='hadaf-fetch-ahead');
select cron.schedule('hadaf-fetch-ahead', '47 */6 * * *', $$select public.hadaf_fetch(array[2,3])$$);
-- اختبار: select jobname, schedule from cron.job where jobname like 'hadaf-%ahead';
