-- SPDX-License-Identifier: AGPL-3.0-only
create table public.account_history_snapshot (
  upload_id uuid primary key,
  player_id uuid not null references auth.users(id) on delete cascade,
  slot text not null check (slot in ('pending','active')),
  base_revision integer not null check (base_revision>=0),
  part_count integer not null check (part_count between 0 and 64),
  game_count integer not null check ((part_count=0 and game_count=0) or (part_count>0 and game_count>=part_count)),
  expires_at timestamptz not null,
  unique (player_id,slot)
);
create table public.account_history_part (
  upload_id uuid not null references public.account_history_snapshot(upload_id) on delete cascade,
  part_index integer not null check (part_index between 0 and 63),
  games jsonb not null check (jsonb_typeof(games)='array'),
  byte_count integer generated always as (octet_length(games::text)) stored check (byte_count<=262144),
  game_count integer generated always as (jsonb_array_length(games)) stored,
  primary key (upload_id,part_index)
);
alter table public.account_history_snapshot enable row level security;
alter table public.account_history_part enable row level security;
revoke all on public.account_history_snapshot,public.account_history_part from public,anon,authenticated;
grant select,insert,update,delete on public.account_history_snapshot to service_role;
grant select,insert on public.account_history_part to service_role;

alter function public.lance_sync(uuid,text,integer,jsonb) rename to lance_sync_legacy;

create function public.lance_sync(actor uuid, command text, expected integer, changes jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  receipt jsonb;
begin
  if actor is not null and command in ('syncWrite','syncDelete') then
    perform pg_catalog.pg_advisory_xact_lock(76011,hashtext(actor::text));
    if command='syncWrite' and changes ? 'history' and exists(
      select 1 from public.account_history_snapshot where player_id=actor and slot='active'
    ) then
      return jsonb_build_object('error','Use uma versão com suporte a cópias segmentadas para enviar o histórico.');
    end if;
  end if;
  receipt:=public.lance_sync_legacy(actor,command,expected,changes);
  if command='syncDelete' and receipt ? 'revision' then
    delete from public.account_history_snapshot where player_id=actor;
  end if;
  return receipt;
end;
$$;
revoke all on function public.lance_sync(uuid,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync(uuid,text,integer,jsonb) to service_role;

create function public.lance_sync_history_segment(
  actor uuid, command text, expected integer, upload uuid, part_no integer, total_parts integer, total_games integer, items jsonb
) returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.account_sync%rowtype;
  pending public.account_history_snapshot%rowtype;
  existing jsonb;
  stored_parts bigint;
  stored_games bigint;
  stored_bytes bigint;
  receipt jsonb;
  stale constant text := 'A cópia mudou em outro dispositivo. Compare novamente.';
  invalid constant text := 'Parte do histórico inválida.';
begin
  if actor is null or command is null or command not in ('syncHistoryBegin','syncHistoryPut','syncHistoryCommit',
      'syncHistoryAbort','syncHistoryPart') then
    return jsonb_build_object('error','Ação de sincronização inválida.');
  end if;
  perform pg_catalog.pg_advisory_xact_lock(76011,hashtext(actor::text));
  select * into saved from public.account_sync where player_id=actor;
  if command='syncHistoryAbort' then
    delete from public.account_history_snapshot where player_id=actor and slot='pending' and upload_id=upload;
    return jsonb_build_object('aborted',true);
  end if;
  if expected is distinct from coalesce(saved.revision,0) then
    return jsonb_build_object('error',stale);
  end if;
  if command='syncHistoryPart' then
    select part.games into existing from public.account_history_part part
    join public.account_history_snapshot snapshot using(upload_id)
    where snapshot.player_id=actor and snapshot.slot='active' and part.part_index=part_no;
    if existing is null then return jsonb_build_object('error',invalid); end if;
    return jsonb_build_object('revision',expected,'part',part_no,'games',existing);
  end if;

  delete from public.account_history_snapshot where player_id=actor and slot='pending'
    and (expires_at<=now() or base_revision<>expected);
  select * into pending from public.account_history_snapshot where player_id=actor and slot='pending';
  if command='syncHistoryBegin' then
    if upload is null or total_parts is null or total_parts not between 0 and 64 or
        total_games is null or total_games<total_parts or (total_parts=0 and total_games<>0) then
      return jsonb_build_object('error',invalid);
    end if;
    if pending.upload_id=upload and pending.part_count=total_parts and pending.game_count=total_games then
      return jsonb_build_object('upload',upload);
    end if;
    if pending.upload_id is not null then
      return jsonb_build_object('error','Há outro envio de histórico em andamento nesta conta.');
    end if;
    insert into public.account_history_snapshot(upload_id,player_id,slot,base_revision,part_count,game_count,expires_at)
    values(upload,actor,'pending',expected,total_parts,total_games,now()+interval '1 hour')
    on conflict (upload_id) do nothing;
    if not found then return jsonb_build_object('error',invalid); end if;
    return jsonb_build_object('upload',upload);
  end if;

  if pending.upload_id is distinct from upload or pending.upload_id is null then
    return jsonb_build_object('error','O envio de histórico expirou. Inicie novamente.');
  end if;

  if command='syncHistoryPut' then
    if part_no is null or part_no<0 or part_no>=pending.part_count or
        jsonb_typeof(items) is distinct from 'array' or octet_length(items::text)>262144 then
      return jsonb_build_object('error',invalid);
    end if;
    if jsonb_array_length(items)=0 or exists(
      select 1 from jsonb_array_elements(items) item where jsonb_typeof(item)<>'object'
    ) then return jsonb_build_object('error',invalid); end if;
    select games into existing from public.account_history_part where upload_id=upload and part_index=part_no;
    if existing is not null then
      if existing=items then return jsonb_build_object('part',part_no); end if;
      return jsonb_build_object('error',invalid);
    end if;
    select coalesce(sum(byte_count),0) into stored_bytes
    from public.account_history_part where upload_id=upload;
    if stored_bytes+octet_length(items::text)>12582912 then
      return jsonb_build_object('error','O histórico excede 12 MiB na conta.');
    end if;
    insert into public.account_history_part(upload_id,part_index,games) values(upload,part_no,items);
    return jsonb_build_object('part',part_no);
  end if;

  select count(*),coalesce(sum(game_count),0) into stored_parts,stored_games
  from public.account_history_part where upload_id=upload;
  if stored_parts<>pending.part_count or stored_games<>pending.game_count then
    return jsonb_build_object('error','O envio do histórico ainda está incompleto.');
  end if;

  if items is not null and (jsonb_typeof(items) is distinct from 'object' or items ? 'history') then
    return jsonb_build_object('error',invalid);
  end if;
  -- A distinct snapshot ID advances the revision even if the counts are unchanged.
  receipt:=public.lance_sync_legacy(actor,'syncWrite',expected,coalesce(items,'{}'::jsonb)||jsonb_build_object('history',
    jsonb_build_object('lch',jsonb_build_object('segmented',1,'snapshot',upload,
      'parts',pending.part_count,'games',pending.game_count))));
  if receipt ? 'error' then return receipt; end if;
  delete from public.account_history_snapshot where player_id=actor and slot='active';
  update public.account_history_snapshot set slot='active' where upload_id=upload;
  return receipt;
end;
$$;
revoke all on function public.lance_sync_history_segment(uuid,text,integer,uuid,integer,integer,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync_history_segment(uuid,text,integer,uuid,integer,integer,integer,jsonb) to service_role;
