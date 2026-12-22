-- SPDX-License-Identifier: AGPL-3.0-only
alter table public.private_rooms drop constraint private_rooms_white_id_fkey;
alter table public.private_rooms drop constraint private_rooms_black_id_fkey;
alter table public.private_rooms add constraint private_rooms_white_id_fkey
  foreign key(white_id) references auth.users(id) on delete set null;
alter table public.private_rooms add constraint private_rooms_black_id_fkey
  foreign key(black_id) references auth.users(id) on delete set null;

create function public.lance_anonymize_deleted_player()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Serialize with joins, rematches and matchmaking so replacement seats cannot appear mid-deletion.
  perform pg_catalog.pg_advisory_xact_lock(1790492366);
  delete from public.private_rooms
    where (white_id=old.id and black_id is null) or (black_id=old.id and white_id is null);
  update public.private_rooms set status='over',result=null,reason='Conta removida',turn_since=null,
    draw_offer=null,revision=revision+1
    where status<>'over' and old.id in (white_id,black_id);
  -- The two foreign keys clear the deleted player's seat. Completed results remain available to the opponent.
  return old;
end;
$$;
revoke all on function public.lance_anonymize_deleted_player() from public,anon,authenticated,service_role;
create trigger lance_before_auth_delete before delete on auth.users
for each row execute function public.lance_anonymize_deleted_player();
