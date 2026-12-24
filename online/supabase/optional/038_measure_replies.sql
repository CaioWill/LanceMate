-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA: não aplicada em servidor nenhum. Fica fora das migrações automáticas de propósito.
-- Exige 028 e 029. Quem foi avisado ou suspenso pode responder uma vez: aqui a equipe fica sabendo que a resposta chegou.
-- A resposta conta junto com as denúncias que esperam e sai da lista quando alguém marca como lida. Ninguém lê a resposta à medida da própria conta.
begin;
alter table lance_admin.measures add column reply_seen_at timestamptz, add column reply_seen_by uuid;
create index measures_unread_replies on lance_admin.measures(replied_at) where reply is not null and reply_seen_at is null;

create function public.lance_admin_measure_replies()
returns table (id uuid, person uuid, username text, kind text, reason text, created_at timestamptz, reply text, replied_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare
  identity uuid;
begin
  select a.actor into identity from lance_admin.require_access('reports.review') a;
  return query select m.id,m.target,p.username,m.kind,m.reason,m.created_at,m.reply,m.replied_at
    from lance_admin.measures m left join public.player_profiles p on p.player_id=m.target
    where m.reply is not null and m.reply_seen_at is null and m.target<>identity order by m.replied_at,m.id limit 50;
end
$$;

-- Marcar duas vezes, ou depois de outra pessoa, não é erro.
create function public.lance_admin_reply_seen(measure uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
begin
  select a.actor into identity from lance_admin.require_access('reports.review') a;
  update lance_admin.measures m set reply_seen_at=now(),reply_seen_by=identity
    where m.id=measure and m.target<>identity and m.reply is not null and m.reply_seen_at is null;
end
$$;

create or replace function public.lance_admin_pending()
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
    waiting_reports := waiting_reports+(select count(*) from lance_admin.measures m
      where m.reply is not null and m.reply_seen_at is null and m.target<>identity);
  end if;
  if 'community.review'=any(grants) then
    select count(*) into waiting_contributions from lance_admin.contributions c
      where c.state in ('received','reviewing') and c.author<>identity;
  end if;
  return jsonb_build_object('reports',waiting_reports,'contributions',waiting_contributions,
    'features',jsonb_build_array('names','find','queue','replies'));
end
$$;

revoke all on function public.lance_admin_measure_replies(),public.lance_admin_reply_seen(uuid) from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_measure_replies(),public.lance_admin_reply_seen(uuid) to authenticated;
commit;

-- Para voltar atrás: 038_measure_replies.down.sql
