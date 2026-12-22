-- SPDX-License-Identifier: AGPL-3.0-only
create function public.lance_sync_history_delta(actor uuid, expected integer, delta jsonb, changes jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.account_sync%rowtype;
  previous jsonb;
  replacement jsonb;
  first_index integer;
  removed integer;
  result jsonb;
begin
  if actor is null or jsonb_typeof(changes) is distinct from 'object' or changes ? 'history'
      or jsonb_typeof(delta) is distinct from 'object'
      or not delta ?& array['start','remove','insert']
      or delta - array['start','remove','insert'] <> '{}'::jsonb
      or jsonb_typeof(delta->'start') is distinct from 'number'
      or jsonb_typeof(delta->'remove') is distinct from 'number'
      or (delta->>'start') !~ '^[0-9]{1,6}$' or (delta->>'remove') !~ '^[0-9]{1,6}$'
      or jsonb_typeof(delta->'insert') is distinct from 'array' then
    return jsonb_build_object('error','Alteração de histórico inválida.');
  end if;
  if octet_length(delta::text)+octet_length(changes::text)>524288 then
    return jsonb_build_object('error','A cópia excede o limite de 512 KiB por conta.');
  end if;
  if exists(select 1 from jsonb_array_elements(delta->'insert') item where jsonb_typeof(item)<>'object') then
    return jsonb_build_object('error','Alteração de histórico inválida.');
  end if;

  -- Serialize with the existing whole-copy writes and deletion for this actor.
  perform pg_catalog.pg_advisory_xact_lock(76011,hashtext(actor::text));
  select * into saved from public.account_sync where player_id=actor;
  if expected is distinct from coalesce(saved.revision,0) then
    return jsonb_build_object('error','A cópia mudou em outro dispositivo. Compare novamente.');
  end if;
  previous:=saved.payload->'history'->'lch';
  if jsonb_typeof(previous) is distinct from 'array' then
    return jsonb_build_object('error','A cópia mudou em outro dispositivo. Compare novamente.');
  end if;
  first_index:=(delta->>'start')::integer;
  removed:=(delta->>'remove')::integer;
  if first_index+removed>jsonb_array_length(previous) then
    return jsonb_build_object('error','Alteração de histórico inválida.');
  end if;

  select coalesce(jsonb_agg(item order by segment, ord), '[]'::jsonb) into replacement
  from (
    select case when ord<=first_index then 0 else 2 end as segment, ord, item
    from jsonb_array_elements(previous) with ordinality as original(item,ord)
    where ord<=first_index or ord>first_index+removed
    union all
    select 1, ord, item from jsonb_array_elements(delta->'insert') with ordinality as inserted(item,ord)
  ) parts;

  result:=public.lance_sync(actor,'syncWrite',expected,
    changes||jsonb_build_object('history',jsonb_build_object('lch',replacement)));
  return result - 'payload';
end;
$$;
revoke all on function public.lance_sync_history_delta(uuid,integer,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync_history_delta(uuid,integer,jsonb,jsonb) to service_role;
