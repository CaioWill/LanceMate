-- SPDX-License-Identifier: AGPL-3.0-only
alter table public.private_rooms add column ended_at timestamptz;
create index private_rooms_live_white on public.private_rooms(white_id) where status='playing';
create index private_rooms_live_black on public.private_rooms(black_id) where status='playing';

create function public.lance_room_ended()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status='over' and old.status is distinct from new.status then new.ended_at=now(); end if;
  return new;
end;
$$;
revoke all on function public.lance_room_ended() from public,anon,authenticated;
create trigger room_ended before update of status on public.private_rooms for each row
execute function public.lance_room_ended();

create table public.room_rematches (
  previous_code text primary key references public.private_rooms(code) on delete cascade,
  offered_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  closed boolean not null default false,
  next_code text unique references public.private_rooms(code) on delete set null
);
alter table public.room_rematches enable row level security;
revoke all on public.room_rematches from public,anon,authenticated;
grant select,insert,update on public.room_rematches to service_role;

create function public.lance_rematch(actor uuid, original text, command text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  room public.private_rooms%rowtype;
  offer public.room_rematches%rowtype;
  started bigint:=(extract(epoch from clock_timestamp())*1000)::bigint;
  pace text;
  base integer;
  code text;
begin
  if command is null or command not in ('status','offer','decline','accept') then
    return jsonb_build_object('error','Ação de revanche inválida.');
  end if;
  if command<>'status' then perform pg_catalog.pg_advisory_xact_lock(1790492366); end if;
  select * into room from public.private_rooms r where r.code=original and actor in (r.white_id,r.black_id)
    and r.status='over' and r.result is not null and r.white_id is not null and r.black_id is not null;
  if not found then return jsonb_build_object('state','unavailable'); end if;

  select * into offer from public.room_rematches where previous_code=original;
  if offer.next_code is not null then
    return jsonb_build_object('state','accepted','next_code',offer.next_code);
  end if;
  if offer.closed or offer.expires_at<=now() or coalesce(room.ended_at,room.created_at)<now()-interval '1 day'
    or public.lance_players_blocked(room.white_id,room.black_id) then
    return jsonb_build_object('state','unavailable');
  end if;

  if command='offer' and offer.offered_by is null then
    insert into public.room_rematches(previous_code,offered_by,expires_at)
      values(original,actor,now()+interval '2 minutes');
    return jsonb_build_object('state','sent');
  elsif command='decline' then
    if offer.offered_by is null then return jsonb_build_object('state','none'); end if;
    update public.room_rematches set closed=true where previous_code=original;
    return jsonb_build_object('state','unavailable');
  elsif command='accept' then
    if offer.offered_by is null or offer.offered_by=actor then
      return jsonb_build_object('error','A outra pessoa precisa oferecer a revanche.');
    end if;
    if exists(select 1 from public.private_rooms r where r.status='playing' and
      (r.white_id in (room.white_id,room.black_id) or r.black_id in (room.white_id,room.black_id)) and
      r.turn_since+(case when r.turn='w' then r.white_ms else r.black_ms end)>started) then
      return jsonb_build_object('error','Um dos jogadores está em outra partida.');
    end if;
    pace:=coalesce(room.pace,case room.increment_ms when 1000 then 'bullet' when 2000 then 'blitz'
      when 15000 then 'classic' else 'rapid' end);
    base:=case pace when 'bullet' then 60000 when 'blitz' then 180000 when 'classic' then 1800000 else 600000 end;
    code:=pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text,'-',''),24);
    insert into public.private_rooms(code,white_id,black_id,white_ms,black_ms,increment_ms,status,turn_since,matchmaking,rated,pace)
      values(code,room.black_id,room.white_id,base,base,room.increment_ms,'playing',started,
        room.matchmaking,room.rated,pace);
    update public.room_rematches set next_code=code,closed=true where previous_code=original;
    update public.match_queue set room_code=code,seen_at=started where room_code=original;
    return jsonb_build_object('state','accepted','next_code',code);
  end if;
  return jsonb_build_object('state',case when offer.offered_by is null then 'none'
    when offer.offered_by=actor then 'sent' else 'received' end);
end;
$$;
revoke all on function public.lance_rematch(uuid,text,text) from public,anon,authenticated;
grant execute on function public.lance_rematch(uuid,text,text) to service_role;
