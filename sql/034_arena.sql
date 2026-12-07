-- 034: "ساحة النماذج" — الذكاء الاصطناعي يتحسّن وحدو، بالدليل، وبلا غش.
--  1) أسعار السوق (DraftKings عبر ESPN، مجانية) تتسجّل مع كل ماتش وتتختم مع التوقع (mkt_*).
--  2) معايرة لكل رياضة (power calibration): تتفعّل غير إذا جرّبناها على الأيام اللي فاتت وطلعت خير.
--  3) مزج النموذج مع السوق: وزن يتعلّم وحدو لكل رياضة، ويتفعّل غير كي يغلب النموذج وحدو على ≥60 ماتش مختوم.
--  4) الدوريات الكبار (البريميرليغ، الليغا، الأبطال، NBA...) ولاو يتختمو هنا تاني.
-- كل توقع يحفظ: m_* (النموذج الخام) و mkt_* (السوق) و p_* (المنشور). كلشي مجمّد بعد الختم.

alter table public.matches add column if not exists mk_h real, add column if not exists mk_d real,
  add column if not exists mk_a real, add column if not exists mk_at timestamptz;
alter table public.predictions add column if not exists m_home real, add column if not exists m_draw real,
  add column if not exists m_away real, add column if not exists mkt_home real, add column if not exists mkt_draw real,
  add column if not exists mkt_away real;

-- سعر أمريكي (+150 / -145 / EVEN) → احتمال ضمني
create or replace function public.hadaf_ml2p(t text) returns float language plpgsql immutable as $$
declare v float;
begin
  if t is null or t='' then return null; end if;
  if upper(t)='EVEN' then return 0.5; end if;
  v:=replace(t,'+','')::float;
  if v>=100 then return 100/(v+100); elsif v<=-100 then return -v/(-v+100); else return null; end if;
exception when others then return null;
end $$;

-- احتمالات السوق من competitions[0].odds[0]، بلا هامش البوكماكر (normalize)
create or replace function public.hadaf_odds(c jsonb, out mh float, out md float, out ma float)
language plpgsql immutable as $$
declare o jsonb; s float;
begin
  o:=c->'odds'->0; if o is null then return; end if;
  mh:=hadaf_ml2p(coalesce(o->'moneyline'->'home'->'close'->>'odds',o->'homeTeamOdds'->>'moneyLine',o->'moneyline'->'home'->'open'->>'odds'));
  ma:=hadaf_ml2p(coalesce(o->'moneyline'->'away'->'close'->>'odds',o->'awayTeamOdds'->>'moneyLine',o->'moneyline'->'away'->'open'->>'odds'));
  md:=hadaf_ml2p(coalesce(o->'drawOdds'->>'moneyLine',o->'moneyline'->'draw'->'close'->>'odds'));
  if mh is null or ma is null then mh:=null; md:=null; ma:=null; return; end if;
  s:=mh+ma+coalesce(md,0); mh:=mh/s; ma:=ma/s; md:=case when md is null then null else md/s end;
end $$;

-- نفس hadaf_parse تاع 004 + أسعار السوق
create or replace function public.hadaf_parse() returns int
language plpgsql security definer set search_path=public as $$
declare j record; body jsonb; e jsonb; c jsonb; h jsonb; a jsonb; lg jsonb; n int:=0; sp text; lid text; sl text; ln text; lo text; od record;
begin
  for j in select f.req_id,f.path,f.kind,r.status_code,r.content from feed_jobs f join net._http_response r on r.id=f.req_id loop
    begin
      if j.status_code=200 then
        body:=j.content::jsonb;
        if j.kind='leagues' then
          insert into leagues(id,slug,name,logo)
            select x->>'id',x->>'slug',x->>'name',x->'logos'->0->>'href' from jsonb_array_elements(body->'leagues') x where x->>'id' is not null
            on conflict(id) do update set slug=excluded.slug,name=excluded.name,logo=excluded.logo,updated_at=now();
        else
          sp:=split_part(j.path,'/',1); lg:=body->'leagues'->0;
          for e in select x from jsonb_array_elements(coalesce(body->'events','[]'::jsonb)) x loop
            c:=e->'competitions'->0; h:=null; a:=null;
            select x into h from jsonb_array_elements(c->'competitors') x where x->>'homeAway'='home';
            select x into a from jsonb_array_elements(c->'competitors') x where x->>'homeAway'='away';
            continue when h is null or a is null;
            lid:=substring(e->>'uid' from 'l:([0-9]+)');
            if sp='soccer' then select l.slug,l.name,l.logo into sl,ln,lo from leagues l where l.id=lid;
            else sl:=split_part(j.path,'/',2); ln:=coalesce(lg->>'abbreviation',lg->>'name'); lo:=lg->'logos'->0->>'href'; end if;
            select * into od from hadaf_odds(c);
            insert into matches(id,eid,sport,slug,league_id,league_name,league_logo,kickoff,state,detail,clock,home,away,home_logo,away_logo,home_rec,away_rec,home_id,away_id,score_h,score_a,updated_at,mk_h,mk_d,mk_a,mk_at)
            values(sp||':'||(e->>'id'),e->>'id',sp,coalesce(sl,'all'),lid,coalesce(ln,c->>'altGameNote'),lo,(e->>'date')::timestamptz,
              e->'status'->'type'->>'state',e->'status'->'type'->>'shortDetail',e->'status'->>'displayClock',
              h->'team'->>'displayName',a->'team'->>'displayName',h->'team'->>'logo',a->'team'->>'logo',
              h->'records'->0->>'summary',a->'records'->0->>'summary',h->'team'->>'id',a->'team'->>'id',
              case when e->'status'->'type'->>'state'='pre' then null else nullif(h->>'score','')::int end,
              case when e->'status'->'type'->>'state'='pre' then null else nullif(a->>'score','')::int end,now(),
              od.mh,od.md,od.ma,case when od.mh is not null then now() end)
            on conflict(id) do update set slug=excluded.slug,league_id=excluded.league_id,league_name=excluded.league_name,league_logo=excluded.league_logo,
              kickoff=excluded.kickoff,state=excluded.state,detail=excluded.detail,clock=excluded.clock,home=excluded.home,away=excluded.away,
              home_logo=excluded.home_logo,away_logo=excluded.away_logo,home_rec=excluded.home_rec,away_rec=excluded.away_rec,home_id=excluded.home_id,away_id=excluded.away_id,
              score_h=excluded.score_h,score_a=excluded.score_a,updated_at=now(),
              -- السعر قبل الماتش برك (في اللايف يتبدل): نحفظو آخر سعر قبل البداية
              mk_h=case when excluded.state='pre' and excluded.mk_h is not null then excluded.mk_h else matches.mk_h end,
              mk_d=case when excluded.state='pre' and excluded.mk_h is not null then excluded.mk_d else matches.mk_d end,
              mk_a=case when excluded.state='pre' and excluded.mk_h is not null then excluded.mk_a else matches.mk_a end,
              mk_at=case when excluded.state='pre' and excluded.mk_h is not null then now() else matches.mk_at end;
            n:=n+1;
          end loop;
        end if;
      end if;
    exception when others then insert into feed_log(what) values('parse '||j.path||': '||sqlerrm);
    end;
    delete from feed_jobs where req_id=j.req_id;
    begin delete from net._http_response where id=j.req_id; exception when others then null; end;
  end loop;
  delete from feed_jobs where created<now()-interval '1 hour';
  delete from feed_log where at<now()-interval '3 days';
  return n;
end $$;

-- مجموعة الرياضة: الكورة (3 نتائج) وحدها، والباقي حسب الرياضة (college رجال/نساء مع بعض)
create or replace function public.hadaf_group(p_sport text, p_league text) returns text language sql immutable as $$
  select case when p_sport='soccer' then 'soccer' when coalesce(p_league,'') like 'ts-%' then p_sport
    else regexp_replace(coalesce(p_league,p_sport),'^(mens|womens)-','') end $$;

create table if not exists public.model_arena(grp text primary key,
  cal_a real not null default 1, cal_active boolean not null default false, cal_n int, ll_raw real, ll_cal real,
  w_mkt real not null default 0, mkt_active boolean not null default false, mkt_n int,
  brier_model real, brier_market real, brier_blend real, updated_at timestamptz default now());
alter table public.model_arena enable row level security;
grant select on public.model_arena to service_role;

-- power calibration: q_k ∝ p_k^a
create or replace function public.hadaf_cal(a float, ph float, pd float, pa float, out qh float, out qd float, out qa float)
language plpgsql immutable as $$
declare h float:=power(greatest(ph,1e-4),a); d float:=case when coalesce(pd,0)>0 then power(pd,a) else 0 end; w float:=power(greatest(pa,1e-4),a); s float;
begin s:=h+d+w; qh:=h/s; qd:=d/s; qa:=w/s; end $$;

-- نسخة SQL سريعة (inline) للتدريب: احتمال النتيجة oc بعد المعايرة
create or replace function public.hadaf_calo(a float, oc text, h float, d float, w float) returns float language sql immutable as $$
  select power(greatest(case oc when 'home' then h when 'draw' then d else w end,1e-4),a)
    / (power(greatest(h,1e-4),a)+case when d>0 then power(d,a) else 0 end+power(greatest(w,1e-4),a)) $$;

-- التعلّم اليومي: (1) أحسن a على الماضي، ونفعّلوه غير إذا غلب في آخر 7 أيام. (2) أحسن وزن للسوق، بنفس الشرط.
create or replace function public.hadaf_arena() returns int
language plpgsql security definer set search_path=public as $$
declare g record; a float; best float; ba float; ll float; llr float; llc float; nt int; w float; b float; bw float; b0 float; b1 float; n int:=0; ca float; nm int;
begin
  create temp table if not exists _ar(grp text, is_old boolean, oc text, mh float, md float, mph float, mpd float, mpa float, kh float, kd float, ka float) on commit drop;
  truncate _ar;
  insert into _ar
    select hadaf_group(x.sport,p.league), p.kickoff<now()-interval '7 days', p.outcome,
      coalesce(p.m_home,p.p_home), coalesce(p.m_draw,p.p_draw,0), null,null,null, p.mkt_home, p.mkt_draw, p.mkt_away
    from predictions p join matches x on x.eid=p.match_id
    where p.settled_at is not null and not p.void and p.outcome is not null and p.kickoff>now()-interval '45 days'
      and coalesce(p.model_version,'') not like 'v2-learning%'
      and not (coalesce(p.p_draw,0)=0 and p.outcome='draw');
  update _ar set mpa=greatest(1e-4,1-mh-md);
  for g in select grp, count(*) c, count(*) filter (where not is_old) ct from _ar group by grp having count(*)>=150 loop
    -- (1) المعايرة: نتعلّمو a من الأيام القديمة ونجرّبوه على آخر 7 أيام
    best:=null; ba:=1;
    for a in select generate_series(0.6,2.0,0.05) loop
      select -avg(ln(greatest(1e-9,hadaf_calo(a,oc,mh,md,mpa)))) into ll from _ar where _ar.grp=g.grp and is_old;
      if ll is not null and (best is null or ll<best) then best:=ll; ba:=a; end if;
    end loop;
    select -avg(ln(greatest(1e-9,case oc when 'home' then mh when 'draw' then md else mpa end))),
           -avg(ln(greatest(1e-9,hadaf_calo(ba,oc,mh,md,mpa)))), count(*)
      into llr, llc, nt from _ar where _ar.grp=g.grp and not is_old;
    -- a النهائي يتعلّم على كامل 45 يوم
    best:=null; ca:=1;
    for a in select generate_series(0.6,2.0,0.05) loop
      select -avg(ln(greatest(1e-9,hadaf_calo(a,oc,mh,md,mpa)))) into ll from _ar where _ar.grp=g.grp;
      if ll is not null and (best is null or ll<best) then best:=ll; ca:=a; end if;
    end loop;
    insert into model_arena(grp,cal_a,cal_active,cal_n,ll_raw,ll_cal,updated_at)
      values(g.grp,ca,nt>=40 and llc<llr-0.005,nt,llr,llc,now())
      on conflict(grp) do update set cal_a=excluded.cal_a,cal_active=excluded.cal_active,cal_n=excluded.cal_n,ll_raw=excluded.ll_raw,ll_cal=excluded.ll_cal,updated_at=now();
    n:=n+1;
  end loop;
  -- (2) السوق: النموذج (بعد المعايرة) ضد السوق ضد المزيج، على كل الماتشات اللي عندها سعر مختوم
  for g in select grp, count(*) c from _ar where kh is not null group by grp loop
    select coalesce((select case when cal_active then cal_a else 1 end from model_arena where grp=g.grp),1) into ca;
    best:=null; bw:=0;
    for w in select generate_series(0,1,0.1) loop
      select avg(power((1-w)*hadaf_calo(ca,'home',mh,md,mpa)+w*kh-(oc='home')::int,2)
                +power((1-w)*hadaf_calo(ca,'draw',mh,md,mpa)*(md>0)::int+w*coalesce(kd,0)-(oc='draw')::int,2)
                +power((1-w)*hadaf_calo(ca,'away',mh,md,mpa)+w*ka-(oc='away')::int,2))
        into b from _ar where _ar.grp=g.grp and kh is not null;
      if w=0 then b0:=b; end if; if w=1 then b1:=b; end if;
      if best is null or b<best-1e-9 then best:=b; bw:=w; end if;
    end loop;
    insert into model_arena(grp,w_mkt,mkt_active,mkt_n,brier_model,brier_market,brier_blend,updated_at)
      values(g.grp,bw,g.c>=60 and bw>0 and best<b0-0.003,g.c,b0,b1,best,now())
      on conflict(grp) do update set w_mkt=excluded.w_mkt,mkt_active=excluded.mkt_active,mkt_n=excluded.mkt_n,
        brier_model=excluded.brier_model,brier_market=excluded.brier_market,brier_blend=excluded.brier_blend,updated_at=now();
  end loop;
  return n;
end $$;

-- الختم v3: النموذج (Elo + سجل + جمهور) → معايرة (إذا مفعّلة) → مزج مع السوق (إذا مفعّل). كل الدوريات.
create or replace function public.hadaf_seal() returns int
language plpgsql security definer set search_path=public as $$
declare m record; r record; ar record; q record; n int:=0; pk text; top float; fh float; fd float; fa float; mv text; w float;
begin
  for m in select * from matches x where x.state='pre' and x.kickoff between now()+interval '10 minutes' and now()+interval '45 minutes'
      and not exists(select 1 from predictions pp where pp.match_id=x.eid) loop
    begin
      select * into r from hadaf_probs(m.id);
      select * into ar from model_arena where grp=hadaf_group(m.sport,m.slug);
      mv:='v3';
      if ar.cal_active then select * into q from hadaf_cal(ar.cal_a,r.ph,r.pd,r.pa); fh:=q.qh; fd:=q.qd; fa:=q.qa; mv:=mv||'-cal';
      else fh:=r.ph; fd:=r.pd; fa:=r.pa; end if;
      if ar.mkt_active and m.mk_h is not null and (m.sport<>'soccer' or m.mk_d is not null) then
        w:=ar.w_mkt; fh:=(1-w)*fh+w*m.mk_h; fd:=(1-w)*fd+w*coalesce(m.mk_d,0); fa:=(1-w)*fa+w*m.mk_a; mv:=mv||'-mkt';
      end if;
      top:=greatest(fh,fd,fa); pk:=case when top=fh then 'home' when top=fa then 'away' else 'draw' end;
      insert into predictions(match_id,league,kickoff,home,away,p_home,p_draw,p_away,pick,likely,confidence,model_version,crowd_home,crowd_draw,crowd_away,crowd_n,
          m_home,m_draw,m_away,mkt_home,mkt_draw,mkt_away)
        values(m.eid,m.slug,m.kickoff,m.home,m.away,round(fh::numeric,3),round(fd::numeric,3),round(fa::numeric,3),pk,
          case pk when 'home' then '1-0' when 'away' then '0-1' else '1-1' end,
          case when top>=0.6 then 'high' when top>=0.45 then 'medium' else 'low' end,mv,
          case when r.crowd_n>0 then round(r.ch::numeric,3) end,case when r.crowd_n>0 then round(r.cd::numeric,3) end,
          case when r.crowd_n>0 then round(r.ca::numeric,3) end,r.crowd_n,
          r.ph,r.pd,r.pa,m.mk_h,m.mk_d,m.mk_a);
      n:=n+1;
    exception when others then insert into feed_log(what) values('seal '||m.eid||': '||sqlerrm);
    end;
  end loop;
  return n;
end $$;

-- التجميد: حتى m_* و mkt_* ما يتبدلوش بعد الختم
create or replace function public.hadaf_seal_guard() returns trigger
language plpgsql as $$
begin
  if tg_op='INSERT' then
    new.created_at:=now();
    if new.kickoff is null or new.kickoff <= now()+interval '5 minutes' then
      raise exception 'seal refused: % kickoff % is not at least 5 min ahead', new.match_id, new.kickoff;
    end if;
  elsif tg_op='UPDATE' then
    new.created_at:=old.created_at; new.kickoff:=old.kickoff;
    new.p_home:=old.p_home; new.p_draw:=old.p_draw; new.p_away:=old.p_away; new.pick:=old.pick;
    new.m_home:=old.m_home; new.m_draw:=old.m_draw; new.m_away:=old.m_away;
    new.mkt_home:=old.mkt_home; new.mkt_draw:=old.mkt_draw; new.mkt_away:=old.mkt_away;
  end if;
  return new;
end $$;

-- للموقع: ملخص الساحة (بلا أي معلومة شخصية)
create or replace function public.ai_arena() returns setof public.model_arena
language sql stable security definer set search_path=public as $$ select * from model_arena order by coalesce(mkt_n,0) desc, cal_n desc nulls last $$;
revoke all on function public.hadaf_arena(), public.ai_arena() from public, anon, authenticated;
grant execute on function public.hadaf_arena(), public.ai_arena() to service_role;

select cron.schedule('hadaf-arena','41 3 * * *',$$select public.hadaf_arena()$$);
select public.hadaf_arena() as groups_tuned;
select grp, round(cal_a::numeric,2) a, cal_active, cal_n, round(ll_raw::numeric,4) ll_raw, round(ll_cal::numeric,4) ll_cal from public.model_arena order by cal_n desc nulls last;
