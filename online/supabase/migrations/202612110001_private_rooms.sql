-- SPDX-License-Identifier: AGPL-3.0-only
create table public.private_rooms (
  code text primary key check (code ~ '^[0-9a-f]{24}$'),
  white_id uuid references auth.users(id) on delete cascade,
  black_id uuid references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','over')),
  turn text not null default 'w' check (turn in ('w','b')),
  turn_since bigint,
  white_ms integer not null check (white_ms >= 0),
  black_ms integer not null check (black_ms >= 0),
  increment_ms integer not null check (increment_ms between 0 and 30000),
  moves text[] not null default '{}' check (cardinality(moves) <= 700),
  result text check (result in ('1-0','0-1','1/2-1/2')),
  reason text,
  draw_offer text check (draw_offer in ('w','b')),
  revision integer not null default 0,
  created_at timestamptz not null default now(),
  check (white_id is not null or black_id is not null),
  check (white_id is null or black_id is null or white_id <> black_id)
);
alter table public.private_rooms enable row level security;
revoke all on table public.private_rooms from anon, authenticated;
grant select on table public.private_rooms to authenticated;
grant select, insert, update on table public.private_rooms to service_role;
create policy "Only participants read a room"
on public.private_rooms for select to authenticated using (auth.uid() in (white_id,black_id));
