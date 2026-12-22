-- SPDX-License-Identifier: AGPL-3.0-only
alter table public.private_rooms
  add column simul_id uuid,
  add column simul_board smallint,
  add column simul_side text,
  add constraint simultaneous_room_metadata check (
    (simul_id is null and simul_board is null and simul_side is null) or
    (simul_id is not null and simul_board is not null and simul_board between 1 and 4
      and simul_side is not null and simul_side in ('w','b') and not matchmaking and not rated)
  ),
  add unique (simul_id, simul_board);
create index simultaneous_white_host on public.private_rooms (white_id,created_at desc) where simul_side='w';
create index simultaneous_black_host on public.private_rooms (black_id,created_at desc) where simul_side='b';

create function public.lance_simultaneous(actor uuid, boards jsonb default null)
returns jsonb language plpgsql set search_path = '' as $$
declare
  session_id uuid;
  board jsonb;
  seat integer;
  base integer;
  bonus integer;
begin
  if actor is null then return jsonb_build_object('error','Sessão necessária.'); end if;
  if boards is null then
    select simul_id into session_id from public.private_rooms
      where simul_id is not null and (simul_side='w' and white_id=actor or simul_side='b' and black_id=actor)
      order by created_at desc, simul_id desc limit 1;
  else
    if jsonb_typeof(boards)<>'array' then return jsonb_build_object('error','Tabuleiros inválidos.'); end if;
    if jsonb_array_length(boards) not between 2 and 4 or exists (
      select 1 from jsonb_array_elements(boards) entry
        where coalesce(entry->>'side','') not in ('w','b')
          or coalesce(entry->>'speed','') not in ('bullet','blitz','rapid','classic')
    ) then return jsonb_build_object('error','Configure entre dois e quatro tabuleiros com cor e ritmo.'); end if;

    perform pg_catalog.pg_advisory_xact_lock(1790492366);
    if exists (select 1 from public.private_rooms where simul_id is not null and status<>'over'
      and (simul_side='w' and white_id=actor or simul_side='b' and black_id=actor)) then
      return jsonb_build_object('error','Retome a simultânea em andamento antes de criar outra.');
    end if;
    if (select count(*) from public.private_rooms where actor in (white_id,black_id)
          and status in ('waiting','playing')) + jsonb_array_length(boards) > 4 then
      return jsonb_build_object('error','Sua conta pode manter até quatro salas abertas.');
    end if;

    session_id:=pg_catalog.gen_random_uuid();
    for board,seat in select value,ordinality from jsonb_array_elements(boards) with ordinality loop
      case board->>'speed'
        when 'bullet' then base:=60000; bonus:=1000;
        when 'blitz' then base:=180000; bonus:=2000;
        when 'rapid' then base:=600000; bonus:=0;
        when 'classic' then base:=1800000; bonus:=15000;
      end case;
      insert into public.private_rooms
        (code,white_id,black_id,white_ms,black_ms,increment_ms,pace,simul_id,simul_side,simul_board)
        values(pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text,'-',''),24),
          case when board->>'side'='w' then actor end, case when board->>'side'='b' then actor end,
          base,base,bonus,board->>'speed',session_id,board->>'side',seat);
    end loop;
  end if;
  return (select jsonb_build_object('rooms',coalesce(jsonb_agg(r order by r.simul_board),'[]'::jsonb))
    from public.private_rooms r where r.simul_id=session_id
      and (r.simul_side='w' and r.white_id=actor or r.simul_side='b' and r.black_id=actor));
end;
$$;
revoke all on function public.lance_simultaneous(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.lance_simultaneous(uuid,jsonb) to service_role;

create function public.lance_one_simultaneous_seat()
returns trigger language plpgsql set search_path = '' as $$
declare
  guest uuid:=case when new.simul_side='w' then new.black_id else new.white_id end;
begin
  if new.simul_id is not null and guest is not null and
    exists (select 1 from public.private_rooms r where r.simul_id=new.simul_id
      and r.code<>new.code and guest in (r.white_id,r.black_id)) then
    raise exception using errcode='P0409',message='Convite indisponível.';
  end if;
  return new;
end;
$$;
revoke all on function public.lance_one_simultaneous_seat() from public,anon,authenticated;
create trigger simultaneous_one_seat before update of white_id,black_id on public.private_rooms
for each row execute function public.lance_one_simultaneous_seat();
