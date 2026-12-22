-- SPDX-License-Identifier: AGPL-3.0-only
create or replace function public.lance_sync_legacy(actor uuid, command text, expected integer, changes jsonb)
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
      when entry.key='notebook' then not entry.value ? 'lcNotebook'
        or entry.value - 'lcNotebook'<>'{}'::jsonb
        or jsonb_typeof(entry.value->'lcNotebook') not in ('array','null')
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
