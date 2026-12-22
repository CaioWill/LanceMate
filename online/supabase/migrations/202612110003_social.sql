-- SPDX-License-Identifier: AGPL-3.0-only
alter table public.private_rooms add column friend_only boolean not null default false;

create table public.player_profiles (
  player_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  avatar text not null default 'knight' check (avatar in ('knight','rook','bishop','pawn')),
  discoverable boolean not null default false
);

create table public.player_contacts (
  first_id uuid references auth.users(id) on delete cascade,
  second_id uuid references auth.users(id) on delete cascade,
  requested_by uuid references auth.users(id) on delete cascade not null,
  accepted boolean not null default false,
  primary key (first_id,second_id),
  check (first_id<second_id and requested_by in (first_id,second_id))
);
create index player_contacts_second on public.player_contacts(second_id);

create table public.player_blocks (
  actor uuid references auth.users(id) on delete cascade,
  target uuid references auth.users(id) on delete cascade,
  primary key (actor,target),
  check (actor<>target)
);
create index player_blocks_target on public.player_blocks(target);

create table public.player_invites (
  code text primary key references public.private_rooms(code) on delete cascade,
  sender uuid references auth.users(id) on delete cascade not null,
  recipient uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  check (sender<>recipient)
);
create index player_invites_recipient on public.player_invites(recipient,created_at);

create table public.player_reports (
  code text references public.private_rooms(code) on delete cascade,
  reporter uuid references auth.users(id) on delete cascade,
  reported uuid references auth.users(id) on delete cascade not null,
  category text not null check (category in ('abuse','fair_play','other')),
  note text not null default '' check (char_length(note)<=500),
  created_at timestamptz not null default now(),
  primary key (code,reporter),
  check (reporter<>reported)
);

alter table public.player_profiles enable row level security;
alter table public.player_contacts enable row level security;
alter table public.player_blocks enable row level security;
alter table public.player_invites enable row level security;
alter table public.player_reports enable row level security;
revoke all on public.player_profiles,public.player_contacts,public.player_blocks,public.player_invites,
  public.player_reports from public,anon,authenticated;
grant select,insert,update,delete on public.player_profiles,public.player_contacts,public.player_blocks,
  public.player_invites,public.player_reports to service_role;

create function public.lance_players_blocked(one uuid, other uuid)
returns boolean language sql stable set search_path = '' as $$
  select exists(select 1 from public.player_blocks
    where (actor=one and target=other) or (actor=other and target=one));
$$;
revoke all on function public.lance_players_blocked(uuid,uuid) from public,anon,authenticated;
grant execute on function public.lance_players_blocked(uuid,uuid) to service_role;

create function public.lance_guard_room_seats()
returns trigger language plpgsql set search_path = '' as $$
declare
  invited uuid;
  newcomer uuid;
begin
  if new.white_id is null or new.black_id is null then return new; end if;
  if tg_op='UPDATE' then
    if old.white_id is not distinct from new.white_id and old.black_id is not distinct from new.black_id then
      return new;
    end if;
    newcomer=case when old.white_id is null then new.white_id else new.black_id end;
    select recipient into invited from public.player_invites where code=new.code;
    if new.friend_only and (invited is null or newcomer<>invited or not exists(select 1 from public.player_invites i
      where i.code=new.code and i.created_at>=now()-interval '1 day')) then
      raise exception using errcode='P0409',message='Convite indisponível.';
    end if;
  end if;
  if public.lance_players_blocked(new.white_id,new.black_id) then
    raise exception using errcode='P0409',message='Convite indisponível.';
  end if;
  return new;
end;
$$;
revoke all on function public.lance_guard_room_seats() from public,anon,authenticated;

-- Membership, queue assignment and relationship changes share the same transaction lock.
create function public.lance_lock_room_seats()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(1790492366);
  return null;
end;
$$;
revoke all on function public.lance_lock_room_seats() from public,anon,authenticated;
create trigger lock_room_seats before insert or update of white_id,black_id on public.private_rooms
for each statement execute function public.lance_lock_room_seats();
create trigger guard_room_seats before insert or update of white_id,black_id on public.private_rooms
for each row execute function public.lance_guard_room_seats();

-- Omitted fields, such as the login e-mail and internal account ID, stay server-side.
create function public.lance_social(actor uuid, command text, args jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  other_player uuid;
  profile public.player_profiles%rowtype;
  pair public.player_contacts%rowtype;
  room public.private_rooms%rowtype;
  payload jsonb;
  name text:=lower(trim(args->>'username'));
  seat text:=args->>'side';
  pace text:=args->>'speed';
  base integer;
  bonus integer;
  new_code text;
begin
  if actor is null or command is null then
    return jsonb_build_object('error','Sessão inválida.');
  end if;
  if command='socialState' then
    select jsonb_build_object('username',p.username,'avatar',p.avatar,'discoverable',p.discoverable)
      into payload from public.player_profiles p where p.player_id=actor;
    return jsonb_build_object(
      'profile',payload,
      'contacts',coalesce((select jsonb_agg(jsonb_build_object('username',p.username,'avatar',p.avatar,
        'state',case when c.accepted then 'friend' when c.requested_by=actor then 'sent' else 'received' end)
        order by c.accepted desc,p.username)
        from public.player_contacts c join public.player_profiles p
          on p.player_id=case when c.first_id=actor then c.second_id else c.first_id end
        where actor in (c.first_id,c.second_id)),'[]'::jsonb),
      'blocked',coalesce((select jsonb_agg(p.username order by p.username) from public.player_blocks b
        join public.player_profiles p on p.player_id=b.target where b.actor=lance_social.actor),'[]'::jsonb),
      'invites',coalesce((select jsonb_agg(jsonb_build_object('code',i.code,'username',p.username) order by i.created_at desc)
        from public.player_invites i join public.player_profiles p on p.player_id=i.sender
        join public.private_rooms r on r.code=i.code and r.status='waiting'
        where i.recipient=actor and i.created_at>=now()-interval '1 day'),'[]'::jsonb)
    );
  end if;

  perform pg_catalog.pg_advisory_xact_lock(1790492366);
  if command='profileSave' then
    if name is null or name !~ '^[a-z0-9_]{3,24}$' or coalesce(args->>'avatar','') not in ('knight','rook','bishop','pawn')
      or jsonb_typeof(args->'discoverable') is distinct from 'boolean' then
      return jsonb_build_object('error','Use um nome de 3 a 24 letras, números ou sublinhados.');
    end if;
    insert into public.player_profiles(player_id,username,avatar,discoverable)
      values(actor,name,args->>'avatar',(args->>'discoverable')::boolean)
      on conflict(player_id) do update set username=excluded.username,avatar=excluded.avatar,discoverable=excluded.discoverable;
    return jsonb_build_object('ok',true);
  end if;

  if command in ('opponentBlock','opponentReport','inviteDecline') then
    select * into room from public.private_rooms where code=args->>'code';
    if command='inviteDecline' then
      -- Closing the room leaves its restriction intact for a concurrent join.
      update public.private_rooms set status='over',reason='Convite recusado',revision=revision+1
        where code=room.code and status='waiting' and exists(select 1 from public.player_invites i
          where i.code=room.code and i.recipient=actor);
      if found then return jsonb_build_object('ok',true); end if;
      return jsonb_build_object('error','Convite indisponível.');
    end if;
    other_player=case when actor=room.white_id then room.black_id when actor=room.black_id then room.white_id end;
    if other_player is null then return jsonb_build_object('error','Adversário indisponível.'); end if;
    if command='opponentReport' then
      if coalesce(args->>'category','') not in ('abuse','fair_play','other')
        or char_length(coalesce(args->>'note',''))>500 then
        return jsonb_build_object('error','Categoria ou relato inválido.');
      end if;
      if (select count(*) from public.player_reports where reporter=actor and created_at>=now()-interval '1 day')>=10 then
        return jsonb_build_object('error','Limite de denúncias de hoje atingido.');
      end if;
      insert into public.player_reports(code,reporter,reported,category,note)
        values(room.code,actor,other_player,args->>'category',coalesce(args->>'note','')) on conflict do nothing;
      return jsonb_build_object('ok',true);
    end if;
  else
    select * into profile from public.player_profiles where username=name;
    other_player=profile.player_id;
    if other_player is null or other_player=actor then return jsonb_build_object('error','Jogador indisponível.'); end if;
  end if;

  select * into pair from public.player_contacts where first_id=least(actor,other_player) and second_id=greatest(actor,other_player);
  if command in ('playerBlock','opponentBlock') then
    if command='playerBlock' and pair.first_id is null and (not profile.discoverable or public.lance_players_blocked(actor,other_player))
      and not exists(select 1 from public.player_blocks where player_blocks.actor=lance_social.actor and player_blocks.target=other_player) then
      return jsonb_build_object('error','Jogador indisponível.');
    end if;
    if (select count(*) from public.player_blocks b where b.actor=lance_social.actor)>=250
      and not exists(select 1 from public.player_blocks b where b.actor=lance_social.actor and b.target=other_player) then
      return jsonb_build_object('error','Limite de bloqueios atingido.');
    end if;
    insert into public.player_blocks values(actor,other_player) on conflict do nothing;
    delete from public.player_contacts where first_id=least(actor,other_player) and second_id=greatest(actor,other_player);
    update public.private_rooms set status='over',reason='Convite indisponível',revision=revision+1
      where status='waiting' and code in (select i.code from public.player_invites i
        where (i.sender=actor and i.recipient=other_player) or (i.sender=other_player and i.recipient=actor));
    return jsonb_build_object('ok',true);
  end if;
  if command='playerUnblock' then
    delete from public.player_blocks b where b.actor=lance_social.actor and b.target=other_player;
    return jsonb_build_object('ok',true);
  end if;
  if public.lance_players_blocked(actor,other_player) then return jsonb_build_object('error','Jogador indisponível.'); end if;

  if command='friendRequest' then
    if not profile.discoverable or not exists(select 1 from public.player_profiles where player_id=actor) then
      return jsonb_build_object('error','Jogador indisponível. Crie seu perfil antes de enviar solicitações.');
    end if;
    if (select count(*) from public.player_contacts where actor in (first_id,second_id))>=100
      or (select count(*) from public.player_contacts where other_player in (first_id,second_id))>=100 then
      return jsonb_build_object('error','Limite de contatos atingido.');
    end if;
    insert into public.player_contacts(first_id,second_id,requested_by)
      values(least(actor,other_player),greatest(actor,other_player),actor) on conflict do nothing;
  elsif command='friendAccept' then
    update public.player_contacts set accepted=true where first_id=pair.first_id and second_id=pair.second_id
      and requested_by=other_player and not accepted;
    if not found then return jsonb_build_object('error','Solicitação indisponível.'); end if;
  elsif command='friendRemove' then
    delete from public.player_contacts where first_id=pair.first_id and second_id=pair.second_id;
    update public.private_rooms set status='over',reason='Convite retirado',revision=revision+1
      where status='waiting' and code in (select i.code from public.player_invites i
        where (i.sender=actor and i.recipient=other_player) or (i.sender=other_player and i.recipient=actor));
  elsif command='friendInvite' then
    if pair.first_id is null or not pair.accepted or coalesce(seat,'') not in ('w','b') then
      return jsonb_build_object('error','Convide um amigo aceito e escolha sua cor.');
    end if;
    if (select count(*) from public.private_rooms where actor in (white_id,black_id) and status='playing')+
      (select count(*) from public.private_rooms where actor in (white_id,black_id) and status='waiting'
        and created_at>=now()-interval '1 day')>=4 then
      return jsonb_build_object('error','Você já tem quatro salas abertas.');
    end if;
    case pace
      when 'bullet' then base:=60000; bonus:=1000;
      when 'blitz' then base:=180000; bonus:=2000;
      when 'rapid' then base:=600000; bonus:=0;
      when 'classic' then base:=1800000; bonus:=15000;
      else return jsonb_build_object('error','Ritmo inválido.');
    end case;
    new_code=pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text,'-',''),24);
    insert into public.private_rooms(code,white_id,black_id,white_ms,black_ms,increment_ms,friend_only)
      values(new_code,case when seat='w' then actor end,case when seat='b' then actor end,base,base,bonus,true);
    insert into public.player_invites(code,sender,recipient) values(new_code,actor,other_player);
    return jsonb_build_object('ok',true,'code',new_code);
  else
    return jsonb_build_object('error','Ação inválida.');
  end if;
  return jsonb_build_object('ok',true);
exception when unique_violation then
  return jsonb_build_object('error','Este nome de usuário já está em uso.');
end;
$$;
revoke all on function public.lance_social(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.lance_social(uuid,text,jsonb) to service_role;

-- Preserve the existing queue behavior while filtering blocked opponents.
create or replace function public.lance_match_queue(actor uuid, command text, pace text, stamp bigint)
returns text language plpgsql set search_path = '' as $$
declare
  current_ticket public.match_queue%rowtype;
  opponent uuid;
  assigned text;
  base integer;
  bonus integer;
  existing_status text;
begin
  if actor is null or stamp is null or command is null
    or command not in ('matchmake','matchState','matchCancel') then
    raise exception 'Invalid matchmaking request';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(1790492366);
  delete from public.match_queue where seen_at < stamp-45000 and room_code is null;
  select * into current_ticket from public.match_queue where player_id=actor;
  if current_ticket.room_code is not null then
    select status into existing_status from public.private_rooms where code=current_ticket.room_code;
    if existing_status='playing' or command<>'matchmake' then return current_ticket.room_code; end if;
    delete from public.match_queue where player_id=actor;
  end if;

  if command='matchCancel' then
    delete from public.match_queue where player_id=actor;
    return 'idle';
  end if;
  if command='matchState' then
    if current_ticket.player_id is null then return 'idle'; end if;
    update public.match_queue set seen_at=stamp where player_id=actor;
    return 'waiting';
  end if;

  case pace
    when 'bullet' then base:=60000; bonus:=1000;
    when 'blitz' then base:=180000; bonus:=2000;
    when 'rapid' then base:=600000; bonus:=0;
    when 'classic' then base:=1800000; bonus:=15000;
    else raise exception 'Invalid pace';
  end case;
  insert into public.match_queue(player_id,speed,queued_at,seen_at)
    values(actor,pace,stamp,stamp)
    on conflict(player_id) do update set speed=excluded.speed,seen_at=excluded.seen_at,
      queued_at=case when public.match_queue.speed=excluded.speed then public.match_queue.queued_at else stamp end;
  select ticket.player_id into opponent from public.match_queue ticket
    where ticket.player_id<>actor and ticket.room_code is null and ticket.speed=pace
      and not public.lance_players_blocked(actor,ticket.player_id)
    order by ticket.queued_at,ticket.player_id limit 1;
  if opponent is null then return 'waiting'; end if;

  assigned:=pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text,'-',''),24);
  if pg_catalog.random()<0.5 then
    insert into public.private_rooms(code,white_id,black_id,status,turn_since,white_ms,black_ms,increment_ms,matchmaking)
      values(assigned,actor,opponent,'playing',stamp,base,base,bonus,true);
  else
    insert into public.private_rooms(code,white_id,black_id,status,turn_since,white_ms,black_ms,increment_ms,matchmaking)
      values(assigned,opponent,actor,'playing',stamp,base,base,bonus,true);
  end if;
  update public.match_queue set room_code=assigned,seen_at=stamp where player_id in (actor,opponent);
  return assigned;
end;
$$;
