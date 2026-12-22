-- SPDX-License-Identifier: AGPL-3.0-only
create table public.account_sync (
  player_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision>0),
  payload jsonb not null default '{}'::jsonb
    check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=524288),
  updated_at timestamptz not null default now()
);
alter table public.account_sync enable row level security;
revoke all on public.account_sync from public,anon,authenticated;
grant select,insert,update on public.account_sync to service_role;

create function public.lance_sync(actor uuid, command text, expected integer, changes jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.account_sync%rowtype;
  updated jsonb;
begin
  if actor is null or command is null or command not in ('syncRead','syncWrite','syncDelete') then
    return jsonb_build_object('error','Ação de sincronização inválida.');
  end if;
  if command<>'syncRead' then perform pg_catalog.pg_advisory_xact_lock(76011,hashtext(actor::text)); end if;
  select * into saved from public.account_sync where player_id=actor;
  if command='syncRead' then
    return jsonb_build_object('revision',coalesce(saved.revision,0),
      'updated_at',saved.updated_at,'payload',coalesce(saved.payload,'{}'::jsonb));
  end if;
  if expected is distinct from coalesce(saved.revision,0) then
    return jsonb_build_object('error','A cópia mudou em outro dispositivo. Compare novamente.');
  end if;
  if command='syncWrite' then
    if jsonb_typeof(changes) is distinct from 'object' or changes='{}'::jsonb then
      return jsonb_build_object('error','Categorias de sincronização inválidas.');
    end if;
    if exists(select 1 from jsonb_each(changes) as entry where case
      when jsonb_typeof(entry.value)<>'object' then true
      when entry.key='history' then not entry.value ? 'lch' or entry.value - 'lch'<>'{}'::jsonb
      when entry.key='settings' then not entry.value ?& array['lcPrefs','lcv']
        or entry.value - array['lcPrefs','lcv']<>'{}'::jsonb
      when entry.key='training' then not entry.value ?& array['lc','lcr','lcLibrary','lcPuzzles','lcRepertoire']
        or entry.value - array['lc','lcr','lcLibrary','lcPuzzles','lcRepertoire']<>'{}'::jsonb
      else true end) then
      return jsonb_build_object('error','Categorias de sincronização inválidas.');
    end if;
    updated:=coalesce(saved.payload,'{}'::jsonb)||changes;
  else
    updated:='{}'::jsonb;
  end if;
  if octet_length(updated::text)>524288 then
    return jsonb_build_object('error','A cópia excede o limite de 512 KiB por conta.');
  end if;
  if updated=coalesce(saved.payload,'{}'::jsonb) then
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at,'payload',updated);
  end if;
  insert into public.account_sync(player_id,revision,payload)
    values(actor,1,updated)
    on conflict(player_id) do update set revision=account_sync.revision+1,payload=excluded.payload,updated_at=now()
    returning * into saved;
  return jsonb_build_object('revision',saved.revision,'updated_at',saved.updated_at,'payload',saved.payload);
end;
$$;
revoke all on function public.lance_sync(uuid,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync(uuid,text,integer,jsonb) to service_role;
