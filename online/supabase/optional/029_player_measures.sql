-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no servidor do LanceMate em 24/12/2026: não aplique de novo ali. Fica fora das migrações automáticas de propósito.
-- Exige 028. Avisar, suspender por prazo e desfazer, com motivo, registro e resposta do jogador.
-- A suspensão impede entrar em partida online nova. Partida em andamento termina normalmente e o jogo
-- no aparelho, a cópia do histórico e a conta continuam funcionando.
begin;
create table lance_admin.measures (
  id uuid primary key default gen_random_uuid(),
  target uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('warning','suspension')),
  reason text not null check (char_length(reason) between 1 and 500),
  case_id uuid references public.player_reports(case_id) on delete set null,
  created_at timestamptz not null default now(),
  created_by uuid not null,
  ends_at timestamptz,
  lifted_at timestamptz,
  lifted_by uuid,
  lift_reason text check (char_length(lift_reason) between 1 and 500),
  reply text check (char_length(reply) between 1 and 1000),
  replied_at timestamptz,
  check ((kind='suspension')=(ends_at is not null)),
  check ((lifted_at is null)=(lift_reason is null))
);
create index measures_target on lance_admin.measures(target,created_at desc);
alter table lance_admin.measures enable row level security;
revoke all on lance_admin.measures from public,anon,authenticated,service_role;

create function lance_admin.rank(who uuid)
returns integer language sql stable security definer set search_path = '' as $$
  select case when exists(select 1 from lance_admin.owner o where o.user_id=who) then 3
    else coalesce((select case m.role when 'administrator' then 2 when 'moderator' then 1 else 0 end
      from lance_admin.members m where m.user_id=who),0) end;
$$;

create function lance_admin.suspended_until(who uuid)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select max(m.ends_at) from lance_admin.measures m
    where m.target=who and m.kind='suspension' and m.lifted_at is null and m.ends_at>now();
$$;

-- days null = warning. A new code from the authenticator (five minutes) is required by the database.
create function public.lance_admin_measure(person uuid, days integer, why text, report uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  power integer;
  longest integer;
  motive text := btrim(why);
  measure uuid;
begin
  select a.actor into identity from lance_admin.require_access('reports.review',true) a;
  power := lance_admin.rank(identity);
  longest := case when power=1 then 30 else 365 end;
  if person is null or person=identity or lance_admin.rank(person)>=power then
    raise exception using errcode='P0422', message='Você não pode aplicar esta medida a esta conta.';
  end if;
  if motive is null or char_length(motive) not between 1 and 500
      or days is not null and days not between 1 and longest then
    raise exception using errcode='22023', message='Confira o motivo e o prazo.';
  end if;
  if not exists(select 1 from auth.users u where u.id=person)
      or report is not null and not exists(select 1 from public.player_reports r where r.case_id=report and r.reported=person) then
    raise exception using errcode='P0404', message='Conta ou denúncia indisponível.';
  end if;
  -- Same lock as the queue: nobody is matched with this account while it leaves the line.
  if days is not null then
    perform pg_catalog.pg_advisory_xact_lock(1790492366);
    delete from public.match_queue q where q.player_id=person and q.room_code is null;
  end if;
  insert into lance_admin.measures(target,kind,reason,case_id,created_by,ends_at)
    values(person,case when days is null then 'warning' else 'suspension' end,motive,report,identity,now()+days*interval '1 day')
    returning id into measure;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'player.measure',person,jsonb_build_object('measure',measure,'days',days));
  return measure;
end
$$;

create function public.lance_admin_lift(measure uuid, why text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  prior lance_admin.measures;
  motive text := btrim(why);
begin
  select a.actor into identity from lance_admin.require_access('reports.review',true) a;
  if motive is null or char_length(motive) not between 1 and 500 then
    raise exception using errcode='22023', message='Escreva o motivo.';
  end if;
  select * into prior from lance_admin.measures m where m.id=measure for update;
  if not found or prior.lifted_at is not null then
    raise exception using errcode='P0404', message='Medida indisponível.';
  end if;
  if prior.target=identity or lance_admin.rank(prior.created_by)>lance_admin.rank(identity) then
    raise exception using errcode='P0422', message='Outra pessoa da equipe precisa desfazer.';
  end if;
  update lance_admin.measures m set lifted_at=now(),lifted_by=identity,lift_reason=motive where m.id=measure;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'player.lift',prior.target,jsonb_build_object('measure',measure));
end
$$;

create function public.lance_admin_measures(person uuid)
returns table (id uuid, kind text, reason text, created_at timestamptz, created_by uuid, ends_at timestamptz,
    lifted_at timestamptz, lift_reason text, reply text, replied_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare
  identity uuid;
begin
  select a.actor into identity from lance_admin.require_access('reports.review') a;
  return query select m.id,m.kind,m.reason,m.created_at,m.created_by,m.ends_at,m.lifted_at,m.lift_reason,m.reply,m.replied_at
    from lance_admin.measures m where m.target=person and person<>identity order by m.created_at desc limit 50;
end
$$;

-- The player reads the reason and may answer once per measure. Who applied it is not shown.
create function public.lance_my_measures()
returns table (id uuid, kind text, reason text, created_at timestamptz, ends_at timestamptz,
    lifted_at timestamptz, lift_reason text, reply text, active boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  return query select m.id,m.kind,m.reason,m.created_at,m.ends_at,m.lifted_at,m.lift_reason,m.reply,
      m.kind='suspension' and m.lifted_at is null and m.ends_at>now()
    from lance_admin.measures m where m.target=auth.uid() order by m.created_at desc limit 50;
end
$$;
create function public.lance_reply_measure(measure uuid, message text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  body text := btrim(message);
begin
  if auth.uid() is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  if body is null or char_length(body) not between 1 and 1000 then
    raise exception using errcode='22023', message='Escreva a resposta.';
  end if;
  update lance_admin.measures m set reply=body,replied_at=now() where m.id=measure and m.target=auth.uid() and m.reply is null;
  if not found then
    raise exception using errcode='P0409', message='Esta medida já foi respondida.';
  end if;
end
$$;

-- A suspended account takes no new seat, does not enter the queue and no open invitation of it starts.
create function lance_admin.guard_suspended_seat()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op='UPDATE' and new.white_id is not distinct from old.white_id and new.black_id is not distinct from old.black_id
      and not (old.status='waiting' and new.status='playing') then
    return new;
  end if;
  if lance_admin.suspended_until(new.white_id) is not null or lance_admin.suspended_until(new.black_id) is not null then
    raise exception using errcode='P0409', message='Convite indisponível.';
  end if;
  return new;
end
$$;
create trigger guard_suspended_seat before insert or update of white_id,black_id,status on public.private_rooms
  for each row execute function lance_admin.guard_suspended_seat();
create function lance_admin.guard_suspended_queue()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if lance_admin.suspended_until(new.player_id) is not null then
    raise exception using errcode='P0409', message='Conta suspensa das partidas online.';
  end if;
  return new;
end
$$;
create trigger guard_suspended_queue before insert on public.match_queue
  for each row execute function lance_admin.guard_suspended_queue();

revoke all on function lance_admin.rank(uuid),lance_admin.suspended_until(uuid),lance_admin.guard_suspended_seat(),
  lance_admin.guard_suspended_queue(),public.lance_admin_measure(uuid,integer,text,uuid),public.lance_admin_lift(uuid,text),
  public.lance_admin_measures(uuid),public.lance_my_measures(),public.lance_reply_measure(uuid,text)
  from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_measure(uuid,integer,text,uuid),public.lance_admin_lift(uuid,text),
  public.lance_admin_measures(uuid),public.lance_my_measures(),public.lance_reply_measure(uuid,text) to authenticated;
commit;

-- Para voltar atrás: 029_player_measures.down.sql
