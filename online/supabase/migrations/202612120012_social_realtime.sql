-- SPDX-License-Identifier: AGPL-3.0-only
create table public.social_updates (
  id uuid primary key default gen_random_uuid(),
  recipient uuid not null unique references auth.users(id) on delete cascade,
  revision bigint not null default 1
);
alter table public.social_updates enable row level security;
revoke all on public.social_updates from public,anon,authenticated;
grant select on public.social_updates to authenticated;
create policy "Account reads its own social revision" on public.social_updates
  for select to authenticated using (recipient=(select auth.uid()));

create function lance_internal.signal_social_update()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  recipients uuid[];
begin
  if tg_table_name='player_contacts' then
    if tg_op='DELETE' then recipients=array[old.first_id,old.second_id];
    else recipients=array[new.first_id,new.second_id]; end if;
  elsif tg_table_name='player_invites' then
    recipients=array[new.recipient];
  else
    select array[i.recipient] into recipients from public.player_invites i where i.code=new.code;
  end if;
  insert into public.social_updates as updates(recipient)
    select u.id from auth.users u where u.id=any(recipients) order by u.id
    on conflict (recipient) do update set revision=updates.revision+1;
  return null;
end;
$$;
revoke all on function lance_internal.signal_social_update() from public,anon,authenticated;

create trigger social_contact_changed after insert or update of accepted or delete on public.player_contacts
  for each row execute function lance_internal.signal_social_update();
create trigger social_invite_created after insert on public.player_invites
  for each row execute function lance_internal.signal_social_update();
create trigger social_invite_room_changed after update of status on public.private_rooms
  for each row when (old.friend_only and old.status is distinct from new.status)
  execute function lance_internal.signal_social_update();

alter publication supabase_realtime add table public.social_updates;
