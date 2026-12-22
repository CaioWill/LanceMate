-- SPDX-License-Identifier: AGPL-3.0-only
create table public.study_rooms (
  code text primary key check (code ~ '^[a-f0-9]{24}$'),
  owner uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 72),
  initial_fen text not null check (char_length(initial_fen) between 15 and 120),
  moves text[] not null default '{}' check (cardinality(moves)<=240),
  ply integer not null default 0 check (ply>=0 and ply<=cardinality(moves)),
  revision integer not null default 0 check (revision>=0),
  closed boolean not null default false,
  created_at timestamptz not null default now()
);
create index study_rooms_by_owner on public.study_rooms(owner);
create table public.study_members (
  code text references public.study_rooms(code) on delete cascade,
  player_id uuid references auth.users(id) on delete cascade,
  primary key (code,player_id)
);
create table public.study_annotations (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.study_rooms(code) on delete cascade,
  author uuid not null references auth.users(id) on delete cascade,
  ply integer not null check (ply between 0 and 240),
  text text not null check (char_length(text) between 1 and 650),
  created_at timestamptz not null default now()
);
create index study_annotations_by_position on public.study_annotations(code,ply,created_at);
create table public.study_arrows (
  code text references public.study_rooms(code) on delete cascade,
  ply integer check (ply between 0 and 240),
  "from" text check ("from" ~ '^[a-h][1-8]$'),
  "to" text check ("to" ~ '^[a-h][1-8]$' and "to"<>"from"),
  color text not null check (color in ('green','red','blue')),
  primary key (code,ply,"from","to")
);
alter table public.study_rooms enable row level security;
alter table public.study_members enable row level security;
alter table public.study_annotations enable row level security;
alter table public.study_arrows enable row level security;
revoke all on public.study_rooms,public.study_members,public.study_annotations,public.study_arrows
  from public,anon,authenticated;
grant select,insert,update,delete on public.study_rooms,public.study_members,public.study_annotations,public.study_arrows
  to service_role;

create function public.lance_study_view(actor uuid, room public.study_rooms)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('code',room.code,'title',room.title,'initialFen',room.initial_fen,
    'moves',room.moves,'ply',room.ply,'revision',room.revision,'closed',room.closed,'owner',room.owner=actor,
    'arrows',coalesce((select jsonb_agg(jsonb_build_array(a."from",a."to",a.color) order by a."from",a."to")
      from public.study_arrows a where a.code=room.code and a.ply=room.ply),'[]'::jsonb),
    'notes',coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'text',n.text,'mine',n.author=actor,
      'author',coalesce(p.username,'Participante')) order by n.created_at,n.id)
      from public.study_annotations n left join public.player_profiles p on p.player_id=n.author
      where n.code=room.code and n.ply=room.ply),'[]'::jsonb));
$$;
revoke all on function public.lance_study_view(uuid,public.study_rooms) from public,anon,authenticated;
grant execute on function public.lance_study_view(uuid,public.study_rooms) to service_role;

create function public.lance_study_access(actor uuid, command text, room_code text, title text, starting_fen text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  room public.study_rooms%rowtype;
begin
  if command='list' then
    return jsonb_build_object('rooms',coalesce((select jsonb_agg(
      jsonb_build_object('code',r.code,'title',r.title,'closed',r.closed,'owner',r.owner=actor)
      order by r.closed,r.created_at desc)
      from public.study_members m join public.study_rooms r on r.code=m.code
      where m.player_id=actor and not public.lance_players_blocked(actor,r.owner)),'[]'::jsonb));
  elsif command='delete' then
    delete from public.study_rooms r where r.code=room_code and r.owner=actor and r.closed;
    if not found then return jsonb_build_object('error','Encerre seu estudo antes de removê-lo.'); end if;
    return jsonb_build_object('deleted',true);
  elsif command='create' then
    perform pg_catalog.pg_advisory_xact_lock(76012,hashtext(actor::text));
    if (select count(*) from public.study_rooms where owner=actor)>=12 then
      return jsonb_build_object('error','Você alcançou o limite de estudos nesta conta.');
    end if;
    insert into public.study_rooms(code,owner,title,initial_fen)
      values(pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text,'-',''),24),actor,title,starting_fen)
      returning * into room;
    insert into public.study_members(code,player_id) values(room.code,actor);
  elsif command='join' then
    perform pg_catalog.pg_advisory_xact_lock(1790492366);
    select * into room from public.study_rooms where code=room_code for update;
    if not found or room.closed or public.lance_players_blocked(actor,room.owner) then
      return jsonb_build_object('error','Convite de estudo indisponível.');
    end if;
    if not exists(select 1 from public.study_members m where m.code=room.code and m.player_id=actor) then
      if (select count(*) from public.study_members m where m.code=room.code)>=8 then
        return jsonb_build_object('error','A sala de estudo está cheia.');
      end if;
      if (select count(*) from public.study_members m where m.player_id=actor)>=64 then
        return jsonb_build_object('error','Limite de salas nesta conta.');
      end if;
      insert into public.study_members(code,player_id) values(room.code,actor);
    end if;
  elsif command='state' then
    select r.* into room from public.study_rooms r join public.study_members m on m.code=r.code
      where r.code=room_code and m.player_id=actor for share of r;
    if not found or public.lance_players_blocked(actor,room.owner) then
      return jsonb_build_object('error','Sala de estudo indisponível.');
    end if;
  else
    return jsonb_build_object('error','Ação de estudo inválida.');
  end if;
  return public.lance_study_view(actor,room);
end;
$$;
revoke all on function public.lance_study_access(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.lance_study_access(uuid,text,text,text,text) to service_role;

create function public.lance_study_write(actor uuid, room_code text, expected integer, change jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  room public.study_rooms%rowtype;
  kind text:=change->>'kind';
begin
  select r.* into room from public.study_rooms r join public.study_members m on m.code=r.code
    where r.code=room_code and m.player_id=actor for update of r;
  if not found or public.lance_players_blocked(actor,room.owner) then
    return jsonb_build_object('error','Sala de estudo indisponível.');
  end if;
  if room.revision is distinct from expected then
    return jsonb_build_object('conflict',true,'room',public.lance_study_view(actor,room));
  end if;
  if room.closed and kind is distinct from 'cursor' then return jsonb_build_object('error','O estudo foi encerrado.'); end if;

  if kind='move' then
    if room.ply<>cardinality(room.moves) or room.ply>=240 then
      return jsonb_build_object('error','Vá ao último lance para continuar o estudo.');
    end if;
    room.moves:=array_append(room.moves,change->>'uci');
    room.ply:=room.ply+1;
  elsif kind='cursor' then
    room.ply:=(change->>'ply')::integer;
  elsif kind='arrow' then
    delete from public.study_arrows a
      where a.code=room.code and a.ply=room.ply and a."from"=change->>'from' and a."to"=change->>'to';
    if not found then
      if (select count(*) from public.study_arrows a where a.code=room.code and a.ply=room.ply)>=8 then
        return jsonb_build_object('error','Remova uma seta antes de adicionar outra.');
      end if;
      insert into public.study_arrows(code,ply,"from","to",color)
        values(room.code,room.ply,change->>'from',change->>'to',change->>'color');
    end if;
  elsif kind='note' then
    if (select count(*) from public.study_annotations n where n.code=room.code and n.ply=room.ply)>=12
      or (select count(*) from public.study_annotations n where n.code=room.code)>=160 then
      return jsonb_build_object('error','O limite de anotações deste estudo foi atingido.');
    end if;
    insert into public.study_annotations(code,author,ply,text) values(room.code,actor,room.ply,change->>'text');
  elsif kind='removeNote' then
    delete from public.study_annotations n where n.code=room.code and n.ply=room.ply
      and n.author=actor and n.id=(change->>'id')::uuid;
    if not found then return jsonb_build_object('error','Anotação indisponível.'); end if;
  elsif kind='close' and room.owner=actor then
    room.closed:=true;
  else
    return jsonb_build_object('error','Ação de estudo inválida.');
  end if;
  update public.study_rooms set moves=room.moves,ply=room.ply,revision=room.revision+1,closed=room.closed
    where code=room.code returning * into room;
  return jsonb_build_object('room',public.lance_study_view(actor,room));
end;
$$;
revoke all on function public.lance_study_write(uuid,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_study_write(uuid,text,integer,jsonb) to service_role;
