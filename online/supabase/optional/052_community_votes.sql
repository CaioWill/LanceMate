-- SPDX-License-Identifier: AGPL-3.0-only
-- Proposta. Exige 022 (contribuições), 025 e 026 (acesso da equipe).
-- A Comunidade: quem enviou uma sugestão pode deixar que os outros a vejam, a equipe confere o texto antes, e cada conta vota uma vez, a favor ou contra.
-- Nada do que já foi enviado aparece: sem linha em contribution_public, a sugestão continua só com a equipe.
-- Quem escreveu e a resposta da equipe nunca saem na lista. A resposta foi escrita para uma pessoa só.
begin;
create table lance_admin.contribution_public (
  contribution uuid primary key references lance_admin.contributions(id) on delete cascade,
  shared boolean not null default true,  -- quem enviou deixa mostrar
  shown boolean not null default false,  -- a equipe leu e liberou
  asked_at timestamptz not null default now(),
  shown_at timestamptz
);
-- Uma linha por conta e sugestão: a chave impede o voto repetido, também com dois pedidos ao mesmo tempo.
create table lance_admin.contribution_votes (
  contribution uuid not null references lance_admin.contribution_public(contribution) on delete cascade,
  voter uuid not null references auth.users(id) on delete cascade,
  value smallint not null check (value in (-1,1)),  -- a favor 1, contra -1; sem voto, sem linha
  voted_at timestamptz not null default now(),
  primary key (contribution,voter)
);
create index contribution_votes_voter on lance_admin.contribution_votes(voter);
alter table lance_admin.contribution_public enable row level security;
alter table lance_admin.contribution_votes enable row level security;
revoke all on lance_admin.contribution_public, lance_admin.contribution_votes from public, anon, authenticated, service_role;

-- Quem enviou decide, e pode voltar atrás. Os votos ficam guardados para o caso de mostrar de novo.
create function public.lance_share_contribution(target uuid, share boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  if target is null or share is null then
    raise exception using errcode='22023', message='Confira os dados da contribuição.';
  end if;
  perform 1 from lance_admin.contributions c where c.id=target and c.author=me for share;
  if not found then
    raise exception using errcode='P0404', message='Contribuição indisponível.';
  end if;
  if share then
    insert into lance_admin.contribution_public(contribution) values(target)
      on conflict (contribution) do update set shared=true,asked_at=now() where not contribution_public.shared;
  else
    update lance_admin.contribution_public p set shared=false where p.contribution=target;
  end if;
  return share;
end
$$;

-- O que cada um dos meus envios mostra: junta-se à lista que já existe, sem mudar a função dela.
create function public.lance_my_shared()
returns table(id uuid,shared boolean,shown boolean,ups bigint,downs bigint)
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  return query select p.contribution,p.shared,p.shown,t.ups,t.downs
    from lance_admin.contribution_public p join lance_admin.contributions c on c.id=p.contribution
    cross join lateral (select count(*) filter (where v.value=1) as ups,count(*) filter (where v.value=-1) as downs
      from lance_admin.contribution_votes v where v.contribution=p.contribution) t
    where c.author=auth.uid();
end
$$;

-- A lista de todos: as que ainda podem ser feitas primeiro, e entre elas a maior diferença entre a favor e contra.
-- "skip" pula as que já estão na tela.
create function public.lance_community(newest boolean default false, skip integer default 0)
returns table(id uuid,category text,title text,description text,state text,ups bigint,downs bigint,vote smallint,mine boolean,shown_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  return query select c.id,c.category,c.title,c.description,c.state,t.ups,t.downs,t.mine,c.author=me,p.shown_at
    from lance_admin.contribution_public p
    join lance_admin.contributions c on c.id=p.contribution
    cross join lateral (select count(*) filter (where v.value=1) as ups,count(*) filter (where v.value=-1) as downs,
        coalesce(max(v.value) filter (where v.voter=me),0)::smallint as mine
      from lance_admin.contribution_votes v where v.contribution=p.contribution) t
    where p.shared and p.shown
    order by c.state in ('implemented','duplicate','declined'),
      case when newest then null else t.ups-t.downs end desc nulls last,case when newest then null else t.ups end desc nulls last,p.shown_at desc,c.id desc
    limit 25 offset least(greatest(coalesce(skip,0),0),2000);
end
$$;

-- O pedido diz como o voto deve ficar: 1 a favor, -1 contra, 0 sem voto. Pedir duas vezes a mesma coisa dá o mesmo resultado.
create function public.lance_vote(target uuid, vote smallint)
returns table(ups bigint,downs bigint,mine smallint) language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  found_one record;
begin
  if me is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  if target is null or lance_vote.vote is null or lance_vote.vote not in (-1,0,1) then
    raise exception using errcode='22023', message='Confira o voto.';
  end if;
  -- A trava espera quem estiver tirando a sugestão da lista neste instante.
  select c.author,c.state into found_one from lance_admin.contribution_public p join lance_admin.contributions c on c.id=p.contribution
    where p.contribution=target and p.shared and p.shown for share;
  if not found then
    raise exception using errcode='P0404', message='Sugestão indisponível.';
  end if;
  if lance_vote.vote<>0 then
    if found_one.author=me then
      raise exception using errcode='P0422', message='A sugestão é sua.';
    end if;
    if found_one.state in ('implemented','duplicate','declined') then
      raise exception using errcode='P0409', message='Esta sugestão já foi encerrada.';
    end if;
    insert into lance_admin.contribution_votes(contribution,voter,value) values(target,me,lance_vote.vote)
      on conflict (contribution,voter) do update set value=excluded.value,voted_at=now() where contribution_votes.value<>excluded.value;
  else
    delete from lance_admin.contribution_votes v where v.contribution=target and v.voter=me;
  end if;
  return query select count(*) filter (where v.value=1),count(*) filter (where v.value=-1),coalesce(max(v.value) filter (where v.voter=me),0)::smallint
    from lance_admin.contribution_votes v where v.contribution=target;
end
$$;

-- A equipe: as 50 primeiras, com as que esperam ser lidas antes e depois as de maior diferença entre a favor e contra. Só totais, nunca quem votou.
-- Fica volátil de propósito: a conferência de acesso trava uma linha (ver a 039).
create function public.lance_admin_community()
returns table(id uuid,category text,title text,description text,state text,response text,submitted_at timestamptz,updated_at timestamptz,
    revision integer,shared boolean,shown boolean,ups bigint,downs bigint)
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  return query select c.id,c.category,c.title,c.description,c.state,c.response,c.submitted_at,c.updated_at,c.revision,p.shared,p.shown,t.ups,t.downs
    from lance_admin.contribution_public p
    join lance_admin.contributions c on c.id=p.contribution
    cross join lateral (select count(*) filter (where v.value=1) as ups,count(*) filter (where v.value=-1) as downs
      from lance_admin.contribution_votes v where v.contribution=p.contribution) t
    where p.shared or p.shown
    order by (p.shared and not p.shown) desc,t.ups-t.downs desc,p.asked_at desc,c.id desc limit 50;
end
$$;

create function public.lance_admin_show_contribution(target uuid, show boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  prior record;
begin
  select a.actor into identity from lance_admin.require_access('community.review',true) a;
  if target is null or show is null then
    raise exception using errcode='22023', message='Decisão inválida.';
  end if;
  select p.shared,p.shown,c.author into prior from lance_admin.contribution_public p join lance_admin.contributions c on c.id=p.contribution
    where p.contribution=target for update of p;
  -- Sem a autorização de quem enviou, nem a equipe publica.
  if not found or show and not prior.shared then
    raise exception using errcode='P0404', message='Contribuição indisponível.';
  end if;
  if show and identity=prior.author then
    raise exception using errcode='P0422', message='Outra pessoa da equipe deve revisar esta contribuição.';
  end if;
  if prior.shown=show then return show; end if;
  update lance_admin.contribution_public p set shown=show,shown_at=case when show then now() end where p.contribution=target;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'community.show',target,jsonb_build_object('shown',show));
  return show;
end
$$;

revoke all on function public.lance_share_contribution(uuid,boolean), public.lance_my_shared(), public.lance_community(boolean,integer),
  public.lance_vote(uuid,smallint), public.lance_admin_community(), public.lance_admin_show_contribution(uuid,boolean)
  from public, anon, authenticated, service_role;
grant execute on function public.lance_share_contribution(uuid,boolean), public.lance_my_shared(), public.lance_community(boolean,integer),
  public.lance_vote(uuid,smallint), public.lance_admin_community(), public.lance_admin_show_contribution(uuid,boolean)
  to authenticated;
commit;

-- Para voltar atrás: 052_community_votes.down.sql
