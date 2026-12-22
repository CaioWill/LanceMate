-- SPDX-License-Identifier: AGPL-3.0-only
begin;
lock table public.account_history_part in share row exclusive mode;

create table public.account_history_budget (
  singleton boolean primary key default true check (singleton),
  used_bytes bigint not null check (used_bytes>=0),
  limit_bytes bigint not null default 134217728 check (limit_bytes>0)
);
alter table public.account_history_budget enable row level security;
revoke all on public.account_history_budget from public,anon,authenticated;
insert into public.account_history_budget(used_bytes)
select coalesce(sum(byte_count),0) from public.account_history_part;

create function public.lance_track_history_budget()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op='INSERT' then
    -- Concurrent inserts serialize here. PostgreSQL rechecks the condition on the updated row.
    update public.account_history_budget set used_bytes=used_bytes+new.byte_count
    where singleton and used_bytes+new.byte_count<=limit_bytes;
    if not found then
      raise exception using errcode='P0001', message='A capacidade compartilhada de sincronização foi atingida.';
    end if;
  else
    update public.account_history_budget set used_bytes=used_bytes-old.byte_count where singleton;
  end if;
  return null;
end;
$$;
revoke all on function public.lance_track_history_budget() from public,anon,authenticated;
create trigger account_history_part_budget after insert or delete on public.account_history_part
for each row execute function public.lance_track_history_budget();

create index account_history_pending_expiry on public.account_history_snapshot(expires_at)
where slot='pending';

create function public.lance_prune_expired_history()
returns integer language plpgsql set search_path = '' as $$
declare
  expired record;
  deleted integer;
  removed integer:=0;
begin
  for expired in
    select upload_id,player_id from public.account_history_snapshot
    where slot='pending' and expires_at<=now() order by expires_at limit 64
  loop
    if pg_catalog.pg_try_advisory_xact_lock(76011,hashtext(expired.player_id::text)) then
      delete from public.account_history_snapshot
      where upload_id=expired.upload_id and slot='pending' and expires_at<=now();
      get diagnostics deleted=row_count;
      removed:=removed+deleted;
    end if;
  end loop;
  return removed;
end;
$$;
revoke all on function public.lance_prune_expired_history() from public,anon,authenticated;

-- Portable SQL tests use a PostgreSQL build without pg_cron. The hosted setup
-- installs the extension and schedules this function separately.
commit;
