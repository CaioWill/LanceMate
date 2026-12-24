-- SPDX-License-Identifier: AGPL-3.0-only
-- desfaz a 034: a fila volta a juntar quem chegou primeiro, como na 004. Ninguém perde partida nem rating.
begin;

create or replace function public.lance_match_queue(actor uuid, command text, pace text, stamp bigint, competitive boolean)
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

drop function public.lance_match_range(bigint);
commit;
