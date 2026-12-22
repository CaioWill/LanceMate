-- SPDX-License-Identifier: AGPL-3.0-only
create schema if not exists lance_internal;
revoke all on schema lance_internal from public;
grant usage on schema lance_internal to authenticated;

create table public.study_updates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique references public.study_rooms(code) on delete cascade,
  revision integer not null check (revision>=0)
);
alter table public.study_updates enable row level security;
revoke all on public.study_updates from public,anon,authenticated;
grant select on public.study_updates to authenticated;

create function lance_internal.study_update_visible(study_code text)
returns boolean language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from public.study_rooms r join public.study_members m on m.code=r.code
    where r.code=study_code and m.player_id=(select auth.uid())
      and not public.lance_players_blocked(m.player_id,r.owner)
  );
$$;
revoke all on function lance_internal.study_update_visible(text) from public,anon,authenticated;
grant execute on function lance_internal.study_update_visible(text) to authenticated;
create policy "Study members can read revision signals" on public.study_updates
  for select to authenticated using (lance_internal.study_update_visible(code));

create function lance_internal.write_study_update()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.study_updates(code,revision) values (new.code,new.revision)
    on conflict (code) do update set revision=excluded.revision;
  return new;
end;
$$;
revoke all on function lance_internal.write_study_update() from public,anon,authenticated;

create trigger write_study_update after insert or update of revision on public.study_rooms
  for each row execute function lance_internal.write_study_update();
insert into public.study_updates(code,revision) select code,revision from public.study_rooms;

-- Default replica identity leaves the opaque id, rather than the room code, in delete events.
alter publication supabase_realtime add table public.study_updates;
