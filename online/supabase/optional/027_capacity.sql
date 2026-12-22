-- SPDX-License-Identifier: AGPL-3.0-only
-- Optional capacity metering; kept out of the automatic migrations on purpose.
-- Requires 016 and 019/020/021/022/023/025. Apply it manually only if you want the owner capacity panel.
begin;
create schema lance_capacity;
revoke all on schema lance_capacity from public,anon,authenticated,service_role;
create table lance_capacity.resource (
 id text primary key, service text not null, unit text not null, window_kind text not null,
 source_kind text not null check(source_kind in ('local','manual')),
 quota bigint check(quota>0), budget bigint check(budget>0 and (quota is null or budget<=quota)),
 attention integer not null default 70, warning integer not null default 80, critical integer not null default 90,
 interval_minutes integer not null default 60 check(interval_minutes between 15 and 10080),
 protect boolean not null default false check(not protect or id='history_segments'),
 revision integer not null default 0,
 check(0<attention and attention<warning and warning<critical and critical<100 and attention>=5 and warning-attention>=3 and critical-warning>=3)
);
-- Decimal units for provider allowances; deliberately conservative where MB vs MiB is ambiguous.
insert into lance_capacity.resource(id,service,unit,window_kind,source_kind,quota,budget,interval_minutes) values
 ('database','Supabase','bytes','point','local',500000000,450000000,60),
 ('history_segments','LanceMate','bytes','point','local',134217728,134217728,15),
 ('storage','Supabase','bytes','point','manual',1000000000,900000000,1440),
 ('egress','Supabase','bytes','billing','manual',5000000000,4500000000,1440),
 ('cached_egress','Supabase','bytes','billing','manual',5000000000,4500000000,1440),
 ('mau','Supabase','users','billing','manual',50000,45000,1440),
 ('realtime_connections','Supabase','connections','billing_peak','manual',200,180,60),
 ('realtime_messages','Supabase','messages','billing','manual',2000000,1800000,1440),
 ('edge_invocations','Supabase','requests','billing','manual',500000,450000,1440),
 ('auth_email','Supabase Auth','emails','hour','manual',2,2,15),
 ('google_oauth','Google','users','unknown','manual',null,null,1440),
 ('registered','LanceMate','users','point','local',null,null,60),
 ('player_logical_bytes','LanceMate','bytes','point','local',null,null,60),
 ('postgres_connections','PostgreSQL','connections','point','local',null,null,60),
 ('disk','Supabase','bytes','point','manual',2000000000,1800000000,60),
 ('compute','Supabase','percent','point','manual',null,null,60);
create table lance_capacity.settings(
 singleton boolean primary key default true check(singleton),
 player_budget bigint not null default 1000000 check(player_budget between 1000000 and 5000000),
 reserve_bytes bigint not null default 100000000 check(reserve_bytes between 50000000 and 400000000),
 pending_bytes bigint not null default 0 check(pending_bytes between 0 and 400000000),
 growth_bytes bigint not null default 0 check(growth_bytes between 0 and 400000000),
 owner_limit integer check(owner_limit between 1 and 10000),
 revision integer not null default 0
);
insert into lance_capacity.settings default values;
create table lance_capacity.sample (
 resource_id text primary key references lance_capacity.resource(id),
 used bigint check(used>=0), observed_at timestamptz not null,
 window_start timestamptz, window_end timestamptz,
 source text not null check(source in ('local_sql','owner_report')),
 check((window_start is null and window_end is null) or
       (window_start is not null and window_end is not null and window_start<window_end
        and observed_at>=window_start and observed_at<window_end))
);
create table lance_capacity.state(
 resource_id text primary key references lance_capacity.resource(id),
 level integer not null default 0 check(level between 0 and 4),
 availability text not null default 'unknown' check(availability in ('unknown','fresh','stale','unavailable')),
 changed_at timestamptz not null default now()
);
insert into lance_capacity.state(resource_id) select id from lance_capacity.resource;
create table lance_capacity.alert(
 id bigint generated always as identity primary key,
 resource_id text not null references lance_capacity.resource(id),
 kind text not null check(kind in ('level','availability')),
 level integer not null check(level between 0 and 4),
 availability text not null,
 used bigint, budget bigint, quota bigint, percent numeric,
 at timestamptz not null default now(),
 first_at timestamptz not null default now(), occurrences integer not null default 1,
 read_by uuid, read_at timestamptz
);
create index capacity_alert_recent on lance_capacity.alert(at desc,id desc);
create index capacity_alert_group on lance_capacity.alert(resource_id,kind,level,availability,at desc);
alter table lance_capacity.resource enable row level security;
alter table lance_capacity.settings enable row level security;
alter table lance_capacity.sample enable row level security;
alter table lance_capacity.state enable row level security;
alter table lance_capacity.alert enable row level security;
revoke all on all tables in schema lance_capacity from public,anon,authenticated,service_role;
create function lance_capacity.owner_access(recent boolean default false) returns uuid
language plpgsql security definer set search_path='' as $$
declare actor_id uuid;
begin
 select a.actor into actor_id from lance_admin.require_access('staff.manage',recent) a where a.member_role='owner';
 if actor_id is null or not exists(select 1 from auth.sessions s where s.user_id=actor_id
   and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>statement_timestamp())) then
  raise exception using errcode='42501',message='Acesso de capacidade indisponível.';
 end if;
 return actor_id;
end $$;
create function lance_capacity.level_for(p numeric,a integer,w integer,c integer) returns integer
language sql immutable set search_path='' as $$
 select case when p>=100 then 4 when p>=c then 3 when p>=w then 2 when p>=a then 1 else 0 end
$$;
create function lance_capacity.availability(r lance_capacity.resource,s lance_capacity.sample) returns text
language sql stable set search_path='' as $$
 select case when s.resource_id is null then 'unknown'
 when s.used is null then 'unavailable'
 when s.observed_at<statement_timestamp()-make_interval(mins=>r.interval_minutes*2)
 or (s.window_end is not null and s.window_end<=statement_timestamp()) then 'stale'
 else 'fresh' end
$$;
-- Repeated transitions of the same class within 15 minutes reopen and group
-- the notification. Escalations of a different class are separate records.
create function lance_capacity.emit(target text,event_kind text,next_level integer,available text,
 amount bigint,internal_budget bigint,official_quota bigint,ratio numeric) returns void
language plpgsql security definer set search_path='' as $$
declare prior_id bigint;
begin
 select id into prior_id from lance_capacity.alert where resource_id=target and kind=event_kind
 and level=next_level and availability=available and at>=now()-interval '15 minutes'
 order by at desc,id desc limit 1;
 if prior_id is not null then
   update lance_capacity.alert set at=now(),occurrences=occurrences+1,used=amount,budget=internal_budget,
     quota=official_quota,percent=ratio,read_by=null,read_at=null where id=prior_id;
 else
   insert into lance_capacity.alert(resource_id,kind,level,availability,used,budget,quota,percent)
   values(target,event_kind,next_level,available,amount,internal_budget,official_quota,ratio);
 end if;
end $$;
-- Called by trusted collector / manual sample / config update, never by the player.
-- One row per resource serializes transition and alert creation.
create function lance_capacity.evaluate(target text) returns void
language plpgsql security definer set search_path='' as $$
declare r lance_capacity.resource; s lance_capacity.sample; previous lance_capacity.state;
 availability_now text; next_level integer; ratio numeric; boundary integer;
begin
 select * into r from lance_capacity.resource where id=target for share;
 select * into previous from lance_capacity.state where resource_id=target for update;
 select * into s from lance_capacity.sample where resource_id=target;
 availability_now:=lance_capacity.availability(r,s);
 ratio:=case when r.budget>0 and s.used is not null then s.used::numeric*100/r.budget end;
 next_level:=previous.level;
 if availability_now='fresh' then
   next_level:=lance_capacity.level_for(ratio,r.attention,r.warning,r.critical);
   boundary:=case previous.level when 4 then 100 when 3 then r.critical when 2 then r.warning when 1 then r.attention else 0 end;
   -- 3 percentage points below the previous boundary before downgrade.
   if next_level<previous.level and ratio>=boundary-3 then next_level:=previous.level; end if;
 end if;
 if availability_now<>previous.availability and (availability_now<>'fresh' or previous.availability in ('stale','unavailable')) then
   perform lance_capacity.emit(target,'availability',next_level,availability_now,s.used,r.budget,r.quota,ratio);
 end if;
 if availability_now='fresh' and next_level<>previous.level and (next_level>=2 or previous.level>=2) then
   perform lance_capacity.emit(target,'level',next_level,availability_now,s.used,r.budget,r.quota,ratio);
 end if;
 update lance_capacity.state set level=next_level,availability=availability_now,
 changed_at=case when (previous.level,previous.availability) is distinct from (next_level,availability_now)
 then now() else changed_at end where resource_id=target;
end $$;
create function lance_capacity.put_sample(target text, amount bigint, measured timestamptz,
 start_at timestamptz, end_at timestamptz, origin text) returns void
language plpgsql security definer set search_path='' as $$
declare r lance_capacity.resource;
begin
 select * into r from lance_capacity.resource where id=target for share;
 if not found or measured is null or measured>statement_timestamp() or amount<0
 or amount>9007199254740991 or (r.unit='percent' and amount>100) or origin is null or (r.source_kind='local' and origin<>'local_sql') or (r.source_kind='manual' and origin<>'owner_report')
 or (r.window_kind in ('billing','billing_peak','hour') and (start_at is null or end_at is null))
 or (r.window_kind='hour' and end_at-start_at<>interval '1 hour')
 or (r.window_kind='point' and (start_at is not null or end_at is not null)) then
   raise exception using errcode='22023',message='Medição inválida.';
 end if;
 perform 1 from lance_capacity.state where resource_id=target for update;
 insert into lance_capacity.sample values(target,amount,measured,start_at,end_at,origin)
 on conflict(resource_id) do update set used=excluded.used,observed_at=excluded.observed_at,
 window_start=excluded.window_start,window_end=excluded.window_end,source=excluded.source
 where excluded.observed_at>=sample.observed_at;
 if not found then raise exception using errcode='22023',message='Medição anterior à atual.'; end if;
 perform lance_capacity.evaluate(target);
end $$;
-- Scheduled/operator collector only. Aggregate local values, no external API or credentials.
create function lance_capacity.collect_local() returns void
language plpgsql security definer set search_path='' as $$
declare r lance_capacity.resource; amount bigint; measured timestamptz:=statement_timestamp();
begin
 if not pg_catalog.pg_try_advisory_xact_lock(76012,1) then return; end if;
 for r in select * from lance_capacity.resource order by id loop
  if r.source_kind='local' and not exists(select 1 from lance_capacity.sample s where s.resource_id=r.id
      and s.observed_at>measured-make_interval(mins=>r.interval_minutes)) then
   case r.id
    when 'database' then select pg_catalog.pg_database_size(current_database()) into amount;
    when 'history_segments' then select used_bytes into amount from public.account_history_budget where singleton;
    when 'registered' then select count(*) into amount from auth.users;
    when 'postgres_connections' then select numbackends into amount from pg_catalog.pg_stat_database where datname=current_database();
    when 'player_logical_bytes' then
      select coalesce((select sum(octet_length(payload::text)) from public.account_sync),0)
       +coalesce((select used_bytes from public.account_history_budget where singleton),0)
       +coalesce((select sum(pg_catalog.pg_column_size(p)) from public.player_profiles p),0)
       +coalesce((select sum(pg_catalog.pg_column_size(u)) from auth.users u),0) into amount;
    else amount:=null;
   end case;
   perform lance_capacity.put_sample(r.id,amount,measured,null,null,'local_sql');
  else perform lance_capacity.evaluate(r.id);
  end if;
 end loop;
end $$;
-- Reuse 016's atomic counter. It runs first (alphabetical trigger names).
-- Only new allocations; reads/deletes/reuse and unrelated operations unchanged.
create function lance_capacity.guard_history() returns trigger
language plpgsql security definer set search_path='' as $$
declare r lance_capacity.resource; used_now bigint;
begin
 select * into r from lance_capacity.resource where id='history_segments' for share;
 if r.protect then
   select used_bytes into used_now from public.account_history_budget where singleton;
   if used_now>floor(r.budget::numeric*r.critical/100) then
     raise exception using errcode='P0001',message='A capacidade preventiva de sincronização foi atingida.';
   end if;
 end if;
 return null;
end $$;
create trigger z_capacity_history after insert on public.account_history_part
for each row execute function lance_capacity.guard_history();

create function public.lance_admin_capacity() returns jsonb
language plpgsql security definer set search_path='' as $$
declare who uuid; cfg lance_capacity.settings; db_bytes bigint; n bigint; player_bytes bigint;
 db_budget bigint; denominator bigint; headroom bigint; estimate bigint; existing_gap bigint;
begin
 who:=lance_capacity.owner_access();
 select * into cfg from lance_capacity.settings where singleton;
 select s.used,r.budget into db_bytes,db_budget from lance_capacity.resource r join lance_capacity.sample s on s.resource_id=r.id
 where r.id='database' and lance_capacity.availability(r,s)='fresh';
 select s.used into n from lance_capacity.resource r join lance_capacity.sample s on s.resource_id=r.id
 where r.id='registered' and lance_capacity.availability(r,s)='fresh';
 select s.used into player_bytes from lance_capacity.resource r join lance_capacity.sample s on s.resource_id=r.id
 where r.id='player_logical_bytes' and lance_capacity.availability(r,s)='fresh';
 -- Reserve a full additional budget for existing players as an upper bound.
 -- Aggregate logical bytes cannot prove the unused allowance of each account
 -- (skew could otherwise hide growth). Deliberate double-reservation until
 -- measured per-player distributions and physical overhead are available.
 if db_bytes is not null and n is not null and player_bytes is not null then
   denominator:=greatest(cfg.player_budget,ceil(player_bytes::numeric/greatest(n,1)*1.25)::bigint);
   existing_gap:=n*cfg.player_budget;
   headroom:=greatest(0,db_budget-db_bytes-cfg.reserve_bytes-cfg.pending_bytes-cfg.growth_bytes-existing_gap);
   estimate:=floor(headroom::numeric/denominator);
   if cfg.owner_limit is not null then estimate:=least(estimate,greatest(0,cfg.owner_limit-n)); end if;
 end if;
 return jsonb_build_object('resources',(select jsonb_agg(to_jsonb(r)||jsonb_build_object(
  'used',s.used,'observed_at',s.observed_at,'window_start',s.window_start,'window_end',s.window_end,'source',s.source,
  'availability',lance_capacity.availability(r,s),'level',st.level,'percent',case when r.budget>0 then s.used::numeric*100/r.budget end) order by r.id)
  from lance_capacity.resource r left join lance_capacity.sample s on s.resource_id=r.id join lance_capacity.state st on st.resource_id=r.id),
 'settings',to_jsonb(cfg),'estimate',jsonb_build_object('additional',estimate,'registered',n,'logical_bytes',player_bytes,
 'headroom',headroom,'denominator',denominator,'existing_gap',existing_gap),
 'unread',(select count(*) from lance_capacity.alert where read_by is distinct from who),
 'alerts',(select coalesce(jsonb_agg(to_jsonb(a)-'read_by'||jsonb_build_object('read',a.read_by is not distinct from who) order by a.at desc,a.id desc),'[]'::jsonb)
 from (select * from lance_capacity.alert order by at desc,id desc limit 50) a));
end $$;
create function public.lance_admin_capacity_read(target_id bigint) returns void
language plpgsql security definer set search_path='' as $$
declare who uuid:=lance_capacity.owner_access();
begin
 update lance_capacity.alert set read_by=who,read_at=now() where (target_id is null or id=target_id) and read_by is distinct from who;
end $$;
create function public.lance_admin_capacity_measure(target text,amount bigint,measured timestamptz,start_at timestamptz,end_at timestamptz,reason text) returns void
language plpgsql security definer set search_path='' as $$
declare who uuid:=lance_capacity.owner_access(true);
begin
 if reason is null or length(trim(reason)) not between 5 and 300 then raise exception using errcode='22023'; end if;
 perform lance_capacity.put_sample(target,amount,measured,start_at,end_at,'owner_report');
 insert into lance_admin.audit(actor,action,subject,details) values(who,'capacity.measure',who,jsonb_build_object('resource',target,'reason',reason,'amount',amount,'measured',measured));
end $$;
create function public.lance_admin_capacity_config(target text,expected integer,new_budget bigint,new_attention integer,new_warning integer,new_critical integer,new_interval integer,new_protect boolean,reason text) returns void
language plpgsql security definer set search_path='' as $$
declare who uuid:=lance_capacity.owner_access(true); prior lance_capacity.resource;
begin
 if reason is null or length(trim(reason)) not between 5 and 300 or new_budget is null or new_attention is null
 or new_warning is null or new_critical is null or new_interval is null or new_protect is null then raise exception using errcode='22023'; end if;
 select * into prior from lance_capacity.resource where id=target for update;
 if not found or prior.quota is null then raise exception using errcode='22023'; end if;
 if expected is distinct from prior.revision then raise exception using errcode='P0409'; end if;
 update lance_capacity.resource set budget=new_budget,attention=new_attention,warning=new_warning,critical=new_critical,
 interval_minutes=new_interval,protect=new_protect,revision=revision+1 where id=target;
 perform lance_capacity.evaluate(target);
 insert into lance_admin.audit(actor,action,subject,details) values(who,'capacity.config',who,
 jsonb_build_object('resource',target,'reason',reason,'before',to_jsonb(prior),'after',(select to_jsonb(r) from lance_capacity.resource r where id=target)));
end $$;
create function public.lance_admin_capacity_plan(expected integer,new_player_budget bigint,new_reserve bigint,new_pending bigint,new_growth bigint,new_owner_limit integer,reason text) returns void
language plpgsql security definer set search_path='' as $$
declare who uuid:=lance_capacity.owner_access(true); prior lance_capacity.settings;
begin
 if reason is null or length(trim(reason)) not between 5 and 300 then raise exception using errcode='22023'; end if;
 select * into prior from lance_capacity.settings where singleton for update;
 if expected is distinct from prior.revision then raise exception using errcode='P0409'; end if;
 update lance_capacity.settings set player_budget=new_player_budget,reserve_bytes=new_reserve,pending_bytes=new_pending,
 growth_bytes=new_growth,owner_limit=new_owner_limit,revision=revision+1 where singleton;
 insert into lance_admin.audit(actor,action,subject,details) values(who,'capacity.plan',who,
 jsonb_build_object('reason',reason,'before',to_jsonb(prior),'after',(select to_jsonb(c) from lance_capacity.settings c where singleton)));
end $$;
revoke all on all functions in schema lance_capacity from public,anon,authenticated,service_role;
revoke all on function public.lance_admin_capacity(),public.lance_admin_capacity_read(bigint),
 public.lance_admin_capacity_measure(text,bigint,timestamptz,timestamptz,timestamptz,text),
 public.lance_admin_capacity_config(text,integer,bigint,integer,integer,integer,integer,boolean,text),
 public.lance_admin_capacity_plan(integer,bigint,bigint,bigint,bigint,integer,text) from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_capacity(),public.lance_admin_capacity_read(bigint),
 public.lance_admin_capacity_measure(text,bigint,timestamptz,timestamptz,timestamptz,text),
 public.lance_admin_capacity_config(text,integer,bigint,integer,integer,integer,integer,boolean,text),
 public.lance_admin_capacity_plan(integer,bigint,bigint,bigint,bigint,integer,text) to authenticated;
commit;
