-- SPDX-License-Identifier: AGPL-3.0-only
-- Tira a 045: selos, pedidos, as duas conquistas e os avisos do GitHub. As metas e as doações que já entraram ficam, sem dizer de onde vieram.
begin;
drop function public.lance_sponsor(),public.lance_sponsor_ask(text,text,date),public.lance_sponsor_cancel(),public.lance_sponsor_show(boolean),
  public.lance_admin_support_gift(text,bigint,integer,uuid),public.lance_admin_support_dollar(integer),public.lance_admin_support_month(),
  public.lance_admin_sponsors(),public.lance_admin_sponsor_give(uuid,date,boolean),public.lance_admin_sponsor_refuse(uuid),
  public.lance_admin_sponsor_renew(uuid,date),public.lance_admin_sponsor_end(uuid),public.lance_admin_sponsor_open(boolean),
  public.lance_support_github(text,text,text,bigint,boolean,timestamptz),public.lance_recognition(uuid);
alter function lance_admin.recognition_before_045(uuid) set schema public;
alter function public.recognition_before_045(uuid) rename to lance_recognition;
grant execute on function public.lance_recognition(uuid) to service_role;
create or replace function lance_admin.badge(who uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case when exists(select 1 from lance_admin.owner o where o.user_id=who) then 'owner'
    else (select case when m.role='contributor' then 'contributor' else 'team' end from lance_admin.members m where m.user_id=who) end;
$$;
drop function lance_admin.support_now();
alter function lance_admin.support_now_before_045() rename to support_now;
drop function lance_admin.sponsors_now(),lance_admin.sponsor_state(uuid),lance_admin.sponsor_me(),lance_admin.support_github_in(text,bigint),
  lance_admin.support_reais(bigint,integer),lance_admin.support_today();
delete from lance_admin.awards a where a.award in ('apoiador','patrocinador');
alter table lance_admin.awards drop constraint awards_award_check;
alter table lance_admin.awards add constraint awards_award_check check (award in ('online','competitivo','comunidade','qualidade','legado','pioneiro'));
drop table lance_admin.sponsor_asks,lance_admin.sponsor_requests,lance_admin.sponsors,lance_admin.support_monthly,lance_admin.support_github;
alter table lance_admin.support_entries drop constraint support_entries_source_check;
-- O dinheiro que veio do GitHub continua na conta, como somado à mão.
update lance_admin.support_entries e set source='hand' where e.source='github';
alter table lance_admin.support_entries add constraint support_entries_source_check check (source in ('livepix','hand','undo')),
  drop column way,drop column usd,drop column dollar;
alter table lance_admin.support_settings drop column dollar,drop column github_at,drop column asks;
commit;
