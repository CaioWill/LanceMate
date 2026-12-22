-- SPDX-License-Identifier: AGPL-3.0-only
alter table public.private_rooms add column rated boolean not null default false;
alter table public.private_rooms add column pace text check (pace in ('bullet','blitz','rapid','classic'));
alter table public.private_rooms add constraint rated_requires_matching_pace check (not rated or (matchmaking and pace is not null));
alter table public.match_queue add column rated boolean not null default false;
drop index public.match_queue_waiting;
create index match_queue_waiting on public.match_queue(speed,rated,queued_at) where room_code is null;

create table public.player_ratings (
  player_id uuid references auth.users(id) on delete cascade,
  pace text check (pace in ('bullet','blitz','rapid','classic')),
  rating double precision not null default 1500,
  deviation double precision not null default 350,
  volatility double precision not null default 0.06,
  games integer not null default 0,
  last_played timestamptz,
  primary key (player_id,pace)
);
create table public.rating_events (
  code text primary key references public.private_rooms(code) on delete cascade,
  white_before integer not null,
  black_before integer not null,
  white_after integer not null,
  black_after integer not null
);
alter table public.player_ratings enable row level security;
alter table public.rating_events enable row level security;
revoke all on public.player_ratings,public.rating_events from public,anon,authenticated;
grant select,insert,update on public.player_ratings,public.rating_events to service_role;

-- Mark Glickman's Glicko-2 update, one rating period with one or more results.
create function public.lance_glicko2(
  rating double precision, rd double precision, sigma double precision,
  opponents double precision[], deviations double precision[], results double precision[]
)
returns double precision[] language plpgsql immutable strict set search_path = '' as $$
declare
  scale constant double precision:=173.7178;
  tau constant double precision:=0.5;
  mu double precision:=(rating-1500)/scale;
  phi double precision:=rd/scale;
  g double precision;
  e double precision;
  info double precision:=0;
  residual double precision:=0;
  v double precision;
  delta double precision;
  alpha double precision:=ln(sigma*sigma);
  a double precision:=alpha;
  b double precision;
  c double precision;
  fa double precision;
  fb double precision;
  fc double precision;
  phi_sq double precision:=phi*phi;
  phi_star double precision;
  updated_phi double precision;
  updated_sigma double precision;
  temp double precision;
  k integer:=1;
  n integer;
begin
  if cardinality(opponents)=0 or cardinality(opponents)<>cardinality(deviations)
    or cardinality(opponents)<>cardinality(results) then
    raise exception 'Invalid Glicko-2 results';
  end if;
  for n in 1..cardinality(opponents) loop
    temp:=deviations[n]/scale;
    g:=1/sqrt(1+3*temp*temp/(pi()*pi()));
    e:=1/(1+exp(-g*(mu-(opponents[n]-1500)/scale)));
    info:=info+g*g*e*(1-e);
    residual:=residual+g*(results[n]-e);
  end loop;

  v:=1/info;
  delta:=v*residual;
  b:=case when delta*delta>phi_sq+v then ln(delta*delta-phi_sq-v) else alpha-tau end;
  loop
    temp:=exp(b);
    fb:=temp*(delta*delta-phi_sq-v-temp)/(2*(phi_sq+v+temp)^2)-(b-alpha)/(tau*tau);
    exit when delta*delta>phi_sq+v or fb>=0;
    k:=k+1;
    b:=alpha-k*tau;
    if k>100 then raise exception 'Glicko-2 volatility bracket did not converge'; end if;
  end loop;
  temp:=exp(a);
  fa:=temp*(delta*delta-phi_sq-v-temp)/(2*(phi_sq+v+temp)^2)-(a-alpha)/(tau*tau);
  for n in 1..100 loop
    exit when abs(b-a)<0.000001;
    c:=a+(a-b)*fa/(fb-fa);
    temp:=exp(c);
    fc:=temp*(delta*delta-phi_sq-v-temp)/(2*(phi_sq+v+temp)^2)-(c-alpha)/(tau*tau);
    if fc*fb<=0 then
      a:=b;
      fa:=fb;
    else
      fa:=fa/2;
    end if;
    b:=c;
    fb:=fc;
  end loop;

  updated_sigma:=exp(a/2);
  phi_star:=sqrt(phi_sq+updated_sigma*updated_sigma);
  updated_phi:=1/sqrt(1/(phi_star*phi_star)+1/v);
  return array[1500+scale*(mu+updated_phi*updated_phi*residual),scale*updated_phi,updated_sigma];
end;
$$;
revoke all on function public.lance_glicko2(double precision,double precision,double precision,double precision[],double precision[],double precision[])
  from public,anon,authenticated;
grant execute on function public.lance_glicko2(double precision,double precision,double precision,double precision[],double precision[],double precision[])
  to service_role;

-- Inflate uncertainty after inactivity. This installation uses a match-sized
-- rating period when active and counts complete weeks without a result.
create function public.lance_effective_rd(rd double precision, sigma double precision, last_played timestamptz, stamp timestamptz)
returns double precision language sql immutable set search_path = '' as $$
  select least(350,173.7178*sqrt((rd/173.7178)^2+
    greatest(0,floor(extract(epoch from stamp-last_played)/604800))*sigma^2));
$$;
revoke all on function public.lance_effective_rd(double precision,double precision,timestamptz,timestamptz)
  from public,anon,authenticated;
grant execute on function public.lance_effective_rd(double precision,double precision,timestamptz,timestamptz) to service_role;

create function public.lance_settle_rated_room()
returns trigger language plpgsql set search_path = '' as $$
declare
  white public.player_ratings%rowtype;
  black public.player_ratings%rowtype;
  white_next double precision[];
  black_next double precision[];
  white_rd double precision;
  black_rd double precision;
  score double precision;
  stamp timestamptz:=now();
begin
  if not new.rated or old.status<>'playing' or new.status<>'over'
    or new.result is null or cardinality(new.moves)<2 then return null; end if;
  insert into public.player_ratings(player_id,pace)
    values(least(new.white_id,new.black_id),new.pace),(greatest(new.white_id,new.black_id),new.pace)
    on conflict do nothing;
  perform player_id from public.player_ratings where pace=new.pace and player_id in (new.white_id,new.black_id)
    order by player_id for update;
  select * into white from public.player_ratings where player_id=new.white_id and pace=new.pace;
  select * into black from public.player_ratings where player_id=new.black_id and pace=new.pace;
  white_rd:=public.lance_effective_rd(white.deviation,white.volatility,white.last_played,stamp);
  black_rd:=public.lance_effective_rd(black.deviation,black.volatility,black.last_played,stamp);
  score:=case new.result when '1-0' then 1 when '0-1' then 0 else 0.5 end;
  white_next:=public.lance_glicko2(white.rating,white_rd,white.volatility,array[black.rating],array[black_rd],array[score]);
  black_next:=public.lance_glicko2(black.rating,black_rd,black.volatility,array[white.rating],array[white_rd],array[1-score]);
  insert into public.rating_events(code,white_before,black_before,white_after,black_after)
    values(new.code,round(white.rating),round(black.rating),round(white_next[1]),round(black_next[1]))
    on conflict do nothing;
  if not found then return null; end if;
  update public.player_ratings set rating=white_next[1],deviation=white_next[2],volatility=white_next[3],
    games=games+1,last_played=stamp where player_id=white.player_id and pace=white.pace;
  update public.player_ratings set rating=black_next[1],deviation=black_next[2],volatility=black_next[3],
    games=games+1,last_played=stamp where player_id=black.player_id and pace=black.pace;
  return null;
end;
$$;
revoke all on function public.lance_settle_rated_room() from public,anon,authenticated;
create trigger settle_rated_room after update of status on public.private_rooms for each row
when (old.status is distinct from new.status and new.rated)
execute function public.lance_settle_rated_room();

create function public.lance_match_queue(actor uuid, command text, pace text, stamp bigint, competitive boolean)
returns text language plpgsql set search_path = '' as $$
declare
  current_ticket public.match_queue%rowtype;
  opponent uuid;
  assigned text;
  base integer;
  bonus integer;
  existing_status text;
begin
  if actor is null or stamp is null or command is null
    or command not in ('matchmake','matchState','matchCancel') then
    raise exception 'Invalid matchmaking request';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(1790492366);
  delete from public.match_queue where seen_at < stamp-45000 and room_code is null;
  select * into current_ticket from public.match_queue where player_id=actor;
  if current_ticket.room_code is not null then
    select status into existing_status from public.private_rooms where code=current_ticket.room_code;
    if existing_status='playing' or command<>'matchmake' then return current_ticket.room_code; end if;
    delete from public.match_queue where player_id=actor;
  end if;

  if command='matchCancel' then
    delete from public.match_queue where player_id=actor;
    return 'idle';
  end if;
  if command='matchState' then
    if current_ticket.player_id is null then return 'idle'; end if;
    update public.match_queue set seen_at=stamp where player_id=actor;
    return 'waiting';
  end if;

  if competitive and not exists(select 1 from public.player_profiles where player_id=actor) then
    return 'profile_required';
  end if;

  case pace
    when 'bullet' then base:=60000; bonus:=1000;
    when 'blitz' then base:=180000; bonus:=2000;
    when 'rapid' then base:=600000; bonus:=0;
    when 'classic' then base:=1800000; bonus:=15000;
    else raise exception 'Invalid pace';
  end case;
  insert into public.match_queue(player_id,speed,queued_at,seen_at,rated)
    values(actor,pace,stamp,stamp,competitive)
    on conflict(player_id) do update set speed=excluded.speed,seen_at=excluded.seen_at,rated=excluded.rated,
      queued_at=case when public.match_queue.speed=excluded.speed and public.match_queue.rated=excluded.rated then public.match_queue.queued_at else stamp end;
  select ticket.player_id into opponent from public.match_queue ticket
    where ticket.player_id<>actor and ticket.room_code is null and ticket.speed=pace and ticket.rated=competitive
      and not public.lance_players_blocked(actor,ticket.player_id)
    order by ticket.queued_at,ticket.player_id limit 1;
  if opponent is null then return 'waiting'; end if;

  assigned:=pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text,'-',''),24);
  if pg_catalog.random()<0.5 then
    insert into public.private_rooms(code,white_id,black_id,status,turn_since,white_ms,black_ms,increment_ms,matchmaking,rated,pace)
      values(assigned,actor,opponent,'playing',stamp,base,base,bonus,true,competitive,pace);
  else
    insert into public.private_rooms(code,white_id,black_id,status,turn_since,white_ms,black_ms,increment_ms,matchmaking,rated,pace)
      values(assigned,opponent,actor,'playing',stamp,base,base,bonus,true,competitive,pace);
  end if;
  update public.match_queue set room_code=assigned,seen_at=stamp where player_id in (actor,opponent);
  return assigned;
end;
$$;

revoke all on function public.lance_match_queue(uuid,text,text,bigint,boolean) from public,anon,authenticated;
grant execute on function public.lance_match_queue(uuid,text,text,bigint,boolean) to service_role;

create or replace function public.lance_match_queue(actor uuid, command text, pace text, stamp bigint)
returns text language sql set search_path = '' as $$
  select public.lance_match_queue(actor,command,pace,stamp,false);
$$;
