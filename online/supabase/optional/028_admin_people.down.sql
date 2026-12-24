-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 028. Se a 029 estiver aplicada, desfaça a 029 antes. Nenhuma denúncia ou decisão se perde.
begin;
drop function public.lance_admin_report_queue(boolean,uuid),public.lance_admin_pending(),
  public.lance_admin_names(uuid[]),public.lance_admin_find(text);
drop index lance_admin.audit_report_reviews;

-- As três funções como eram na 020, com as mesmas permissões.
create or replace function public.lance_admin_reports(before_case uuid default null)
returns table (case_id uuid, reported uuid, category text, note text, created_at timestamptz,
    revision integer, decision text, rationale text)
language plpgsql security definer set search_path = '' as $$
declare
  cursor_time timestamptz;
begin
  perform 1 from lance_admin.require_access('reports.review');
  if before_case is not null then
    select r.created_at into cursor_time from public.player_reports r where r.case_id=before_case;
    if not found then return; end if;
  end if;
  -- The queue excludes the reporter ID and room link, even for privileged staff.
  return query select r.case_id,r.reported,r.category,r.note,r.created_at,
    coalesce(v.revision,0),coalesce(v.decision,'open'),v.rationale
    from public.player_reports r left join lateral (
      select d.revision,d.decision,d.rationale from lance_admin.report_reviews d
        where d.case_id=r.case_id order by d.revision desc limit 1
    ) v on true
    where before_case is null or (r.created_at,r.case_id)<(cursor_time,before_case)
    order by r.created_at desc,r.case_id desc limit 50;
end
$$;

create or replace function public.lance_admin_review_report(target_case uuid, expected_revision integer,
    resolution text, explanation text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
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
  perform 1 from public.player_reports r where r.case_id=target_case for update;
  if not found then
    raise exception using errcode='P0404', message='Denúncia indisponível.';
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
begin
  perform 1 from lance_admin.require_access('reports.review');
  return query select v.revision,v.decision,v.rationale,v.decided_at from lance_admin.report_reviews v
    where v.case_id=target_case and (before_revision is null or v.revision<before_revision)
    order by v.revision desc limit 50;
end
$$;
commit;
