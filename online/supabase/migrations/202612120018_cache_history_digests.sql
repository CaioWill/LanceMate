-- SPDX-License-Identifier: AGPL-3.0-only
begin;

alter table public.account_history_part add column digest bytea;
grant update(digest) on public.account_history_part to service_role;

create function public.lance_history_part_digest()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.digest := sha256(convert_to(public.lance_history_canonical(new.games),'UTF8'));
  return new;
end;
$$;
revoke all on function public.lance_history_part_digest() from public,anon,authenticated;
create trigger account_history_part_digest
before insert or update of games on public.account_history_part
for each row execute function public.lance_history_part_digest();

alter function public.lance_sync_history_reuse(uuid,integer,uuid,jsonb,jsonb)
rename to lance_sync_history_commit_reuse;

create function public.lance_sync_history_reuse(
  actor uuid, expected integer, upload uuid, reused jsonb, changes jsonb
) returns jsonb language plpgsql set search_path = '' as $$
declare
  active_id uuid;
  stale constant text := 'A cópia mudou em outro dispositivo. Compare novamente.';
begin
  if upload is not null then
    return public.lance_sync_history_commit_reuse(actor,expected,upload,reused,changes);
  end if;
  if actor is null or expected is null then return jsonb_build_object('error','Parte do histórico inválida.'); end if;
  perform pg_catalog.pg_advisory_xact_lock(76011,hashtext(actor::text));
  if expected is distinct from coalesce((select revision from public.account_sync where player_id=actor),0) then
    return jsonb_build_object('error',stale);
  end if;
  select upload_id into active_id from public.account_history_snapshot where player_id=actor and slot='active';
  if active_id is null then return jsonb_build_object('error',stale); end if;

  -- Fill parts written before this migration only when their account requests a plan.
  update public.account_history_part
  set digest=sha256(convert_to(public.lance_history_canonical(games),'UTF8'))
  where upload_id=active_id and digest is null;
  return jsonb_build_object('revision',expected,'parts',coalesce((
    select jsonb_agg(jsonb_build_object('part',part_index,'games',game_count,
      'digest',encode(digest,'hex')) order by part_index)
    from public.account_history_part where upload_id=active_id
  ),'[]'::jsonb));
end;
$$;
revoke all on function public.lance_sync_history_reuse(uuid,integer,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync_history_reuse(uuid,integer,uuid,jsonb,jsonb) to service_role;

commit;
