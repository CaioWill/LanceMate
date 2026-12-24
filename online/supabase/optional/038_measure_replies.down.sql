-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 038 e devolve a contagem da 028. As respostas continuam guardadas; some só a marca de lida.
begin;
drop function public.lance_admin_measure_replies();
drop function public.lance_admin_reply_seen(uuid);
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
  end if;
  if 'community.review'=any(grants) then
    select count(*) into waiting_contributions from lance_admin.contributions c
      where c.state in ('received','reviewing') and c.author<>identity;
  end if;
  return jsonb_build_object('reports',waiting_reports,'contributions',waiting_contributions,
    'features',jsonb_build_array('names','find','queue'));
end
$$;
alter table lance_admin.measures drop column reply_seen_at, drop column reply_seen_by;
commit;
