-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no servidor do LanceMate em 24/12/2026: não aplique de novo ali. Fica fora das migrações automáticas de propósito.
-- Exige 019, 020, 022, 025 e 026. O painel descobre sozinho estas funções e passa a usá-las.
-- 1) ninguém vê nem decide denúncia contra a própria conta; 2) nomes de usuário, sem e-mail;
-- 3) pendências numa chamada; 4) quem decidiu; 5) fila separada em esperando e resolvidas.
begin;

create or replace function public.lance_admin_reports(before_case uuid default null)
returns table (case_id uuid, reported uuid, category text, note text, created_at timestamptz,
    revision integer, decision text, rationale text)
language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  cursor_time timestamptz;
begin
  select a.actor into identity from lance_admin.require_access('reports.review') a;
  if before_case is not null then
    select r.created_at into cursor_time from public.player_reports r where r.case_id=before_case and r.reported<>identity;
    if not found then return; end if;
  end if;
  -- The queue excludes the reporter ID and room link, even for privileged staff.
  return query select r.case_id,r.reported,r.category,r.note,r.created_at,
    coalesce(v.revision,0),coalesce(v.decision,'open'),v.rationale
    from public.player_reports r left join lateral (
      select d.revision,d.decision,d.rationale from lance_admin.report_reviews d
        where d.case_id=r.case_id order by d.revision desc limit 1
    ) v on true
    where r.reported<>identity and (before_case is null or (r.created_at,r.case_id)<(cursor_time,before_case))
    order by r.created_at desc,r.case_id desc limit 50;
end
$$;

create or replace function public.lance_admin_review_report(target_case uuid, expected_revision integer,
    resolution text, explanation text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  accused uuid;
  prior lance_admin.report_reviews;
  next_revision integer;
  rationale text := btrim(explanation);
begin
  select a.actor into identity from lance_admin.require_access('reports.review',true) a;
  if resolution is null or resolution not in ('dismissed','substantiated','open')
      or rationale is null or char_length(rationale) not between 1 and 500
      or expected_revision is null or expected_revision<0 then
    raise exception using errcode='22023', message='Decisão ou justificativa inválida.';
  end if;
  select r.reported into accused from public.player_reports r where r.case_id=target_case for update;
  if not found then
    raise exception using errcode='P0404', message='Denúncia indisponível.';
  end if;
  if accused=identity then
    raise exception using errcode='P0422', message='Outra pessoa da equipe deve decidir esta denúncia.';
  end if;
  select * into prior from lance_admin.report_reviews v
    where v.case_id=target_case order by v.revision desc limit 1;
  if expected_revision<>coalesce(prior.revision,0) then
    raise exception using errcode='P0409', message='A denúncia mudou. Atualize antes de decidir.';
  end if;
  if (coalesce(prior.decision,'open')='open')=(resolution='open') then
    raise exception using errcode='22023', message='Use a ação apropriada para decidir ou reabrir.';
  end if;
  next_revision := expected_revision+1;
  insert into lance_admin.report_reviews(case_id,revision,decision,rationale)
    values(target_case,next_revision,resolution,rationale);
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'report.review',target_case,
      jsonb_build_object('decision',resolution,'revision',next_revision));
  return next_revision;
end
$$;

create or replace function public.lance_admin_report_history(target_case uuid, before_revision integer default null)
returns table (revision integer, decision text, rationale text, decided_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
begin
  select a.actor into identity from lance_admin.require_access('reports.review') a;
  return query select v.revision,v.decision,v.rationale,v.decided_at from lance_admin.report_reviews v
    join public.player_reports r on r.case_id=v.case_id
    where v.case_id=target_case and r.reported<>identity and (before_revision is null or v.revision<before_revision)
    order by v.revision desc limit 50;
end
$$;

-- Waiting and resolved cases in separate pages, with names and who decided (read from the audit trail).
create function public.lance_admin_report_queue(resolved boolean default false, before_case uuid default null)
returns table (case_id uuid, reported uuid, reported_name text, category text, note text, created_at timestamptz,
    revision integer, decision text, rationale text, decided_at timestamptz, decided_by uuid, decided_by_name text)
language plpgsql stable security definer set search_path = '' as $$
declare
  identity uuid;
  cursor_time timestamptz;
begin
  select a.actor into identity from lance_admin.require_access('reports.review') a;
  if before_case is not null then
    select r.created_at into cursor_time from public.player_reports r where r.case_id=before_case and r.reported<>identity;
    if not found then return; end if;
  end if;
  return query select r.case_id,r.reported,p.username,r.category,r.note,r.created_at,
      coalesce(v.revision,0),coalesce(v.decision,'open'),v.rationale,v.decided_at,w.actor,q.username
    from public.player_reports r
    left join lateral (select d.revision,d.decision,d.rationale,d.decided_at from lance_admin.report_reviews d
      where d.case_id=r.case_id order by d.revision desc limit 1) v on true
    left join lateral (select e.actor from lance_admin.audit e where e.action='report.review' and e.subject=r.case_id
      and e.details->>'revision'=v.revision::text order by e.id desc limit 1) w on true
    left join public.player_profiles p on p.player_id=r.reported
    left join public.player_profiles q on q.player_id=w.actor
    where r.reported<>identity and (coalesce(v.decision,'open')<>'open')=coalesce(resolved,false)
      and (before_case is null or (r.created_at,r.case_id)<(cursor_time,before_case))
    order by r.created_at desc,r.case_id desc limit 50;
end
$$;
create index audit_report_reviews on lance_admin.audit(subject) where action='report.review';

-- One call for the number beside "Administração". Only what this person may decide counts.
create function public.lance_admin_pending()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  identity uuid;
  grants text[];
  waiting_reports bigint := 0;
  waiting_contributions bigint := 0;
begin
  select a.actor,a.permissions into identity,grants from lance_admin.require_access(null) a;
  if 'reports.review'=any(grants) then
    select count(*) into waiting_reports from public.player_reports r
      where r.reported<>identity and coalesce((select d.decision from lance_admin.report_reviews d
        where d.case_id=r.case_id order by d.revision desc limit 1),'open')='open';
  end if;
  if 'community.review'=any(grants) then
    select count(*) into waiting_contributions from lance_admin.contributions c
      where c.state in ('received','reviewing') and c.author<>identity;
  end if;
  return jsonb_build_object('reports',waiting_reports,'contributions',waiting_contributions,
    'features',jsonb_build_array('names','find','queue'));
end
$$;

-- Public username only. E-mail and any other account data stay out.
create function public.lance_admin_names(ids uuid[])
returns table (user_id uuid, username text)
language plpgsql stable security definer set search_path = '' as $$
declare
  grants text[];
begin
  select a.permissions into grants from lance_admin.require_access(null) a;
  if cardinality(grants)=0 then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if ids is null or cardinality(ids)>100 then
    raise exception using errcode='22023', message='Lista de contas inválida.';
  end if;
  return query select p.player_id,p.username from public.player_profiles p where p.player_id=any(ids);
end
$$;

-- For the owner to add someone. Who chose not to be found appears only by the complete name.
create function public.lance_admin_find(name_start text)
returns table (user_id uuid, username text, avatar text, member_role text)
language plpgsql stable security definer set search_path = '' as $$
declare
  wanted text := lower(btrim(name_start));
begin
  perform 1 from lance_admin.require_access('staff.manage');
  if wanted is null or wanted !~ '^[a-z0-9_]{3,24}$' then
    return;
  end if;
  return query select p.player_id,p.username,p.avatar,
      case when exists(select 1 from lance_admin.owner o where o.user_id=p.player_id) then 'owner' else m.role end
    from public.player_profiles p left join lance_admin.members m on m.user_id=p.player_id
    where p.username=wanted or (p.discoverable and starts_with(p.username,wanted))
    order by (p.username=wanted) desc,p.username limit 10;
end
$$;

revoke all on function public.lance_admin_report_queue(boolean,uuid),public.lance_admin_pending(),
  public.lance_admin_names(uuid[]),public.lance_admin_find(text) from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_report_queue(boolean,uuid),public.lance_admin_pending(),
  public.lance_admin_names(uuid[]),public.lance_admin_find(text) to authenticated;
commit;

-- Para voltar atrás: 028_admin_people.down.sql
