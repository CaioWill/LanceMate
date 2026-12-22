-- SPDX-License-Identifier: AGPL-3.0-only
create schema lance_admin;
revoke all on schema lance_admin from public, anon, authenticated, service_role;

create table lance_admin.owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete restrict
);

create table lance_admin.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('administrator','moderator','contributor')),
  permissions text[] not null
);

create table lance_admin.audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid not null,
  action text not null,
  subject uuid not null,
  details jsonb not null default '{}'::jsonb
);

alter table lance_admin.owner enable row level security;
alter table lance_admin.members enable row level security;
alter table lance_admin.audit enable row level security;
revoke all on all tables in schema lance_admin from public, anon, authenticated, service_role;

create function lance_admin.role_limit(member_role text)
returns text[] language sql immutable set search_path = '' as $$
  select case member_role
    when 'owner' then array['staff.manage','reports.review','audit.read']
    when 'administrator' then array['reports.review','audit.read']
    when 'moderator' then array['reports.review']
    else array[]::text[]
  end
$$;

alter table lance_admin.members add constraint admin_role_limit check (
  cardinality(permissions)<=2 and permissions <@ lance_admin.role_limit(role)
);

create function lance_admin.bootstrap_owner(target uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(1790492369);
  if exists(select 1 from lance_admin.owner) then
    raise exception using errcode='42501', message='Já existe uma conta proprietária.';
  end if;
  if not exists(select 1 from auth.mfa_factors f
      where f.user_id=target and f.factor_type='totp' and f.status='verified') then
    raise exception using errcode='42501', message='A conta precisa ter TOTP verificado.';
  end if;
  insert into lance_admin.owner(user_id) values (target);
  insert into lance_admin.audit(actor,action,subject)
    values(target,'owner.bootstrap',target);
end
$$;

create function lance_admin.require_access(capability text, recent_totp boolean default false)
returns table (actor uuid, member_role text, permissions text[])
language plpgsql security definer set search_path = '' as $$
declare
  claims jsonb := auth.jwt();
  identity uuid := auth.uid();
  session_id uuid;
begin
  if identity is null or claims->>'aal' is distinct from 'aal2' or
      not coalesce(claims->>'session_id' ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$',false) then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  session_id := (claims->>'session_id')::uuid;
  if recent_totp and not pg_catalog.jsonb_path_exists(
      claims,'$.amr[*] ? (@.method == "totp" && @.timestamp >= $oldest && @.timestamp <= $now)',
      pg_catalog.jsonb_build_object('oldest',extract(epoch from statement_timestamp())-300,
          'now',extract(epoch from statement_timestamp()))) then
    raise exception using errcode='42501', message='Confirme novamente com o autenticador.';
  end if;

  -- Serialize protected operations with membership changes. Deleting the Auth
  -- session waits for an authorized operation already holding its row lock.
  perform pg_catalog.pg_advisory_xact_lock_shared(1790492369);
  perform 1 from auth.sessions s where s.id=session_id and s.user_id=identity for share;
  if not found then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if not exists(select 1 from auth.mfa_factors f
      where f.user_id=identity and f.factor_type='totp' and f.status='verified') then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if exists(select 1 from lance_admin.owner o where o.user_id=identity) and
      (capability is null or capability=any(lance_admin.role_limit('owner'))) then
    return query select identity,'owner'::text,lance_admin.role_limit('owner');
    return;
  end if;

  return query select identity,m.role,m.permissions from lance_admin.members m
    where m.user_id=identity and (capability is null or capability=any(m.permissions));
  if not found then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
end
$$;
revoke all on all functions in schema lance_admin from public, anon, authenticated, service_role;

create function public.lance_admin_access()
returns table (member_role text, permissions text[])
language sql security definer set search_path = '' as $$
  select a.member_role,a.permissions from lance_admin.require_access(null) a;
$$;

create function public.lance_admin_staff(after_user uuid default null)
returns table (user_id uuid, member_role text, permissions text[])
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('staff.manage');
  return query select m.user_id,m.role,m.permissions from lance_admin.members m
    where after_user is null or m.user_id>after_user order by m.user_id limit 50;
end
$$;

create function public.lance_admin_set_member(target uuid, new_role text, grants text[])
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid;
  prior lance_admin.members;
  normalized text[];
begin
  perform pg_catalog.pg_advisory_xact_lock(1790492369);
  select a.actor into actor from lance_admin.require_access('staff.manage',true) a;
  if target is null or target=actor or exists(select 1 from lance_admin.owner o where o.user_id=target) then
    raise exception using errcode='42501', message='A propriedade exige um procedimento separado.';
  end if;
  if (new_role is not null and new_role not in ('administrator','moderator','contributor'))
      or grants is null or cardinality(grants)>2 or array_ndims(grants)>1
      or array_position(grants,null) is not null
      or (new_role is null and cardinality(grants)<>0)
      or not (grants <@ lance_admin.role_limit(new_role)) then
    raise exception using errcode='22023', message='Função ou permissões inválidas.';
  end if;
  select coalesce(array_agg(distinct g order by g),array[]::text[]) into normalized from unnest(grants) g;
  select * into prior from lance_admin.members m where m.user_id=target;
  if prior.role is not distinct from new_role and coalesce(prior.permissions,array[]::text[])=normalized then
    return;
  end if;
  if new_role is null then
    delete from lance_admin.members m where m.user_id=target;
  else
    insert into lance_admin.members(user_id,role,permissions) values(target,new_role,normalized)
      on conflict (user_id) do update set role=excluded.role,permissions=excluded.permissions;
  end if;
  insert into lance_admin.audit(actor,action,subject,details)
    values(actor,'staff.change',target,jsonb_build_object('before',to_jsonb(prior)-'user_id',
      'after',case when new_role is not null then jsonb_build_object('role',new_role,'permissions',normalized) end));
end
$$;

create function public.lance_admin_audit(before_id bigint default null)
returns table (id bigint, at timestamptz, actor uuid, action text, subject uuid, details jsonb)
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('audit.read');
  return query select e.id,e.at,e.actor,e.action,e.subject,e.details from lance_admin.audit e
    where before_id is null or e.id<before_id order by e.id desc limit 50;
end
$$;

revoke all on function public.lance_admin_access(),public.lance_admin_staff(uuid),
  public.lance_admin_set_member(uuid,text,text[]),public.lance_admin_audit(bigint)
  from public, anon, authenticated, service_role;
grant execute on function public.lance_admin_access(),public.lance_admin_staff(uuid),
  public.lance_admin_set_member(uuid,text,text[]),public.lance_admin_audit(bigint) to authenticated;
