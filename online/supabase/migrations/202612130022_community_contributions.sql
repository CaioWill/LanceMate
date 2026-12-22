-- SPDX-License-Identifier: AGPL-3.0-only
create or replace function lance_admin.role_limit(member_role text)
returns text[] language sql immutable set search_path = '' as $$
  select case member_role
    when 'owner' then array['staff.manage','reports.review','audit.read','community.review']
    when 'administrator' then array['reports.review','audit.read','community.review']
    when 'moderator' then array['reports.review','community.review']
    else array[]::text[]
  end
$$;

alter table lance_admin.members drop constraint admin_role_limit;
alter table lance_admin.members add constraint admin_role_limit check (
  permissions <@ lance_admin.role_limit(role)
);

create or replace function public.lance_admin_set_member(target uuid, new_role text, grants text[])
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
      or grants is null or cardinality(grants)>cardinality(lance_admin.role_limit(new_role)) or array_ndims(grants)>1
      or array_position(grants,null) is not null or not (grants <@ lance_admin.role_limit(new_role)) then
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

create table lance_admin.contributions (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  category text not null check (category in ('idea','bug','accessibility','interface','code','translation','content','testing')),
  title text not null check (char_length(title) between 5 and 100),
  description text not null check (char_length(description) between 20 and 2000),
  state text not null default 'received' check (state in ('received','reviewing','accepted','planned','implemented','duplicate','declined')),
  revision integer not null default 0 check (revision>=0),
  response text check (char_length(response) between 1 and 500),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(author,request_id)
);
create index contribution_author_newest on lance_admin.contributions(author,submitted_at desc,id desc);
create index contribution_state_newest on lance_admin.contributions(state,submitted_at desc,id desc);
alter table lance_admin.contributions enable row level security;
revoke all on lance_admin.contributions from public, anon, authenticated, service_role;

create function public.lance_contribute(request uuid, kind text, headline text, body text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := auth.uid();
  normalized_title text := btrim(headline,E' \t\r\n');
  normalized_body text := btrim(body,E' \t\r\n');
  prior lance_admin.contributions;
  record_id uuid;
begin
  if identity is null then
    raise exception using errcode='42501', message='Entre com sua conta para contribuir.';
  end if;
  if request is null or kind is null or kind not in ('idea','bug','accessibility','interface','code','translation','content','testing')
      or normalized_title is null or char_length(normalized_title) not between 5 and 100
      or normalized_body is null or char_length(normalized_body) not between 20 and 2000 then
    raise exception using errcode='22023', message='Confira a categoria, o título e a descrição.';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(identity::text,22022));
  select c.* into prior from lance_admin.contributions c where c.author=identity and c.request_id=request;
  if found then
    if (prior.category,prior.title,prior.description) is distinct from (kind,normalized_title,normalized_body) then
      raise exception using errcode='P0409', message='Este identificador pertence a outro envio.';
    end if;
    return prior.id;
  end if;
  if 5 <= (select count(*) from lance_admin.contributions c
      where c.author=identity and c.submitted_at>now()-interval '1 day') then
    raise exception using errcode='P0429', message='Limite diário de contribuições atingido.';
  end if;
  insert into lance_admin.contributions(author,request_id,category,title,description)
    values(identity,request,kind,normalized_title,normalized_body) returning id into record_id;
  return record_id;
end
$$;

create function public.lance_my_contributions(before_id uuid default null)
returns table(id uuid,category text,title text,description text,state text,response text,
    submitted_at timestamptz,updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := auth.uid();
  cursor_time timestamptz;
begin
  if identity is null then
    raise exception using errcode='42501', message='Entre com sua conta para consultar contribuições.';
  end if;
  if before_id is not null then
    select c.submitted_at into cursor_time from lance_admin.contributions c where c.id=before_id and c.author=identity;
    if not found then return; end if;
  end if;
  return query select c.id,c.category,c.title,c.description,c.state,c.response,c.submitted_at,c.updated_at
    from lance_admin.contributions c where c.author=identity and
      (before_id is null or (c.submitted_at,c.id)<(cursor_time,before_id))
    order by c.submitted_at desc,c.id desc limit 25;
end
$$;

create function public.lance_admin_contributions(queue_state text default 'received', before_id uuid default null)
returns table(id uuid,category text,title text,description text,state text,response text,
    submitted_at timestamptz,updated_at timestamptz,revision integer)
language plpgsql security definer set search_path = '' as $$
declare
  cursor_time timestamptz;
begin
  perform 1 from lance_admin.require_access('community.review');
  if before_id is not null then
    select c.submitted_at into cursor_time from lance_admin.contributions c where c.id=before_id;
    if not found then return; end if;
  end if;
  return query select c.id,c.category,c.title,c.description,c.state,c.response,c.submitted_at,c.updated_at,c.revision
    from lance_admin.contributions c where c.state=queue_state and
      (before_id is null or (c.submitted_at,c.id)<(cursor_time,before_id))
    order by c.submitted_at desc,c.id desc limit 25;
end
$$;

create function public.lance_admin_review_contribution(target uuid, expected_revision integer, next_state text, reply text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  prior lance_admin.contributions;
  feedback text := btrim(reply,E' \t\r\n');
  allowed text[];
begin
  select a.actor into identity from lance_admin.require_access('community.review',true) a;
  if expected_revision is null or expected_revision<0 or next_state is null
      or feedback is null or char_length(feedback) not between 1 and 500 then
    raise exception using errcode='22023', message='Decisão ou resposta inválida.';
  end if;
  select c.* into prior from lance_admin.contributions c where c.id=target for update;
  if not found then
    raise exception using errcode='P0404', message='Contribuição indisponível.';
  end if;
  if identity=prior.author then
    raise exception using errcode='P0422', message='Outra pessoa da equipe deve revisar esta contribuição.';
  end if;
  if expected_revision<>prior.revision then
    raise exception using errcode='P0409', message='A contribuição mudou. Atualize a fila.';
  end if;
  allowed := case prior.state
    when 'received' then array['reviewing','duplicate','declined']
    when 'reviewing' then array['accepted','duplicate','declined']
    when 'accepted' then array['planned','implemented','reviewing']
    when 'planned' then array['implemented','reviewing']
    else array['reviewing']
  end;
  if not (next_state=any(allowed)) then
    raise exception using errcode='22023', message='Transição inválida para a contribuição.';
  end if;
  update lance_admin.contributions c set state=next_state,response=feedback,revision=prior.revision+1,updated_at=now()
    where c.id=target;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'community.review',target,jsonb_build_object('before',prior.state,'after',next_state,'revision',prior.revision+1));
  return prior.revision+1;
end
$$;

revoke all on function public.lance_contribute(uuid,text,text,text), public.lance_my_contributions(uuid),
  public.lance_admin_contributions(text,uuid), public.lance_admin_review_contribution(uuid,integer,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.lance_contribute(uuid,text,text,text), public.lance_my_contributions(uuid),
  public.lance_admin_contributions(text,uuid), public.lance_admin_review_contribution(uuid,integer,text,text)
  to authenticated;
