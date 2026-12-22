-- SPDX-License-Identifier: AGPL-3.0-only
create table public.account_sync_delta (
  player_id uuid primary key references public.account_sync(player_id) on delete cascade,
  revision integer not null check (revision>1),
  patch jsonb not null check (jsonb_typeof(patch)='object' and octet_length(patch::text)<=16384)
);
alter table public.account_sync_delta enable row level security;
revoke all on public.account_sync_delta from public,anon,authenticated;
grant select,insert,delete on public.account_sync_delta to service_role;

create function public.lance_clear_sync_delta()
returns trigger language plpgsql set search_path = '' as $$
begin
  delete from public.account_sync_delta where player_id=new.player_id;
  return new;
end;
$$;
revoke all on function public.lance_clear_sync_delta() from public,anon,authenticated;

-- Also invalidate the patch when a legacy client replaces or deletes the copy.
create trigger account_sync_delta_clear after update of revision on public.account_sync
for each row when (old.revision is distinct from new.revision)
execute function public.lance_clear_sync_delta();

create function public.lance_sync_write_recorded(actor uuid, expected integer, delta jsonb, changes jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  receipt jsonb;
  patch jsonb;
begin
  receipt:=public.lance_sync_history_delta(actor,expected,delta,changes);
  if (receipt->>'revision')::bigint=expected::bigint+1 then
    patch:=jsonb_build_object('base',expected,'history',delta,'changes',changes);
    if octet_length(patch::text)<=16384 then
      insert into public.account_sync_delta(player_id,revision,patch)
      values(actor,(receipt->>'revision')::integer,patch);
    end if;
  end if;
  return receipt;
end;
$$;
revoke all on function public.lance_sync_write_recorded(uuid,integer,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.lance_sync_write_recorded(uuid,integer,jsonb,jsonb) to service_role;

create function public.lance_sync_read_since(actor uuid, known integer)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at) ||
    case
      when coalesce(saved.revision,0)=known then jsonb_build_object('unchanged',true)
      when recent.revision=saved.revision and (recent.patch->>'base')::integer=known
        and octet_length(recent.patch::text)<octet_length(saved.payload::text)
        then jsonb_build_object('patch',recent.patch)
      else jsonb_build_object('payload',coalesce(saved.payload,'{}'::jsonb))
    end
  from (select actor as id) account
  left join public.account_sync saved on saved.player_id=account.id
  left join public.account_sync_delta recent on recent.player_id=account.id;
$$;
revoke all on function public.lance_sync_read_since(uuid,integer) from public,anon,authenticated;
grant execute on function public.lance_sync_read_since(uuid,integer) to service_role;
