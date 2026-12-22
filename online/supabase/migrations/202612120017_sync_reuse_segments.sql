-- SPDX-License-Identifier: AGPL-3.0-only
create function public.lance_history_canonical(value jsonb)
returns text language sql immutable strict set search_path = '' as $$
  select case jsonb_typeof(value)
    when 'array' then '['||coalesce((
      select string_agg(public.lance_history_canonical(item),',' order by ord)
      from jsonb_array_elements(value) with ordinality as items(item,ord)
    ),'')||']'
    when 'object' then '{'||coalesce((
      select string_agg(to_jsonb(key)::text||':'||public.lance_history_canonical(item),',' order by key collate "C")
      from jsonb_each(value) as items(key,item)
    ),'')||'}'
    else value::text
  end;
$$;
revoke all on function public.lance_history_canonical(jsonb) from public,anon,authenticated;
grant execute on function public.lance_history_canonical(jsonb) to service_role;

create function public.lance_sync_history_reuse(
  actor uuid, expected integer, upload uuid, reused jsonb, changes jsonb
) returns jsonb language plpgsql set search_path = '' as $$
declare
  active_id uuid;
  pending public.account_history_snapshot%rowtype;
  total_bytes bigint;
  receipt jsonb;
  invalid constant text := 'Parte do histórico inválida.';
  stale constant text := 'A cópia mudou em outro dispositivo. Compare novamente.';
begin
  if actor is null or expected is null then return jsonb_build_object('error',invalid); end if;
  perform pg_catalog.pg_advisory_xact_lock(76011,hashtext(actor::text));
  if expected is distinct from coalesce((select revision from public.account_sync where player_id=actor),0) then
    return jsonb_build_object('error',stale);
  end if;
  select upload_id into active_id from public.account_history_snapshot where player_id=actor and slot='active';
  if active_id is null then return jsonb_build_object('error',stale); end if;
  if upload is null then
    return jsonb_build_object('revision',expected,'parts',coalesce((
      select jsonb_agg(jsonb_build_object('part',part_index,'games',game_count,
        'digest',encode(sha256(convert_to(public.lance_history_canonical(games),'UTF8')),'hex')) order by part_index)
      from public.account_history_part where upload_id=active_id
    ),'[]'::jsonb));
  end if;

  select * into pending from public.account_history_snapshot
  where player_id=actor and slot='pending' and upload_id=upload and base_revision=expected and expires_at>now();
  if pending.upload_id is null then
    return jsonb_build_object('error','O envio de histórico expirou. Inicie novamente.');
  end if;
  if jsonb_typeof(reused) is distinct from 'array' then return jsonb_build_object('error',invalid); end if;
  if jsonb_array_length(reused) not between 1 and 64 then return jsonb_build_object('error',invalid); end if;
  if exists(select 1 from jsonb_array_elements(reused) item
    where jsonb_typeof(item) is distinct from 'object' or not item ?& array['from','to']
      or jsonb_typeof(item->'from') is distinct from 'number'
      or jsonb_typeof(item->'to') is distinct from 'number'
      or (item->>'from') !~ '^[0-9]{1,2}$' or (item->>'to') !~ '^[0-9]{1,2}$') then
    return jsonb_build_object('error',invalid);
  end if;
  if exists(
    select 1 from jsonb_to_recordset(reused) as reuse("from" integer,"to" integer)
    left join public.account_history_part source on source.upload_id=active_id and source.part_index=reuse."from"
    left join public.account_history_part destination on destination.upload_id=upload and destination.part_index=reuse."to"
    where source.upload_id is null or destination.upload_id is not null or reuse."to">=pending.part_count
  ) or exists(select 1 from jsonb_to_recordset(reused) as reuse("from" integer,"to" integer)
              group by reuse."from" having count(*)>1)
    or exists(select 1 from jsonb_to_recordset(reused) as reuse("from" integer,"to" integer)
              group by reuse."to" having count(*)>1) then
    return jsonb_build_object('error',invalid);
  end if;
  select coalesce(sum(byte_count),0) into total_bytes from public.account_history_part
  where upload_id=upload or (upload_id=active_id and part_index in (
    select reuse."from" from jsonb_to_recordset(reused) as reuse("from" integer)
  ));
  if total_bytes>12582912 then return jsonb_build_object('error','O histórico excede 12 MiB na conta.'); end if;

  begin
    -- Move rows within this transaction without charging a second copy to the shared budget.
    update public.account_history_part part set upload_id=upload,part_index=reuse."to"
    from jsonb_to_recordset(reused) as reuse("from" integer,"to" integer)
    where part.upload_id=active_id and part.part_index=reuse."from";
    receipt:=public.lance_sync_history_segment(actor,'syncHistoryCommit',expected,upload,null,null,null,changes);
    if receipt ? 'error' then raise exception using errcode='P7100',message=receipt->>'error'; end if;
  exception when sqlstate 'P7100' then
    return jsonb_build_object('error',sqlerrm);
  end;
  return receipt;
end;
$$;
revoke all on function public.lance_sync_history_reuse(uuid,integer,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync_history_reuse(uuid,integer,uuid,jsonb,jsonb) to service_role;
grant update(upload_id,part_index) on public.account_history_part to service_role;
