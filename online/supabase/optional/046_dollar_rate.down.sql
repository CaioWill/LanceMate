-- SPDX-License-Identifier: AGPL-3.0-only
-- Tira a 046: a cotação volta a ser só a escrita à mão. A que valia continua valendo, e o que já entrou não muda.
begin;
do $$
begin
  if to_regclass('cron.job') is not null then perform cron.unschedule(j.jobid) from cron.job j where j.jobname='lance-dollar'; end if;
end
$$;
drop function public.lance_admin_support_rate(),public.lance_admin_support_dollar(integer);
alter function lance_admin.support_dollar_before_046(integer) set schema public;
alter function public.support_dollar_before_046(integer) rename to lance_admin_support_dollar;
grant execute on function public.lance_admin_support_dollar(integer) to authenticated;
drop function lance_admin.support_now();
alter function lance_admin.support_now_before_046() rename to support_now;
drop function lance_admin.support_rate_read(),lance_admin.support_rate_take(text),lance_admin.support_rate_near(numeric,integer),lance_admin.support_rate_use(integer,date,boolean);
alter table lance_admin.support_settings drop column rate_auto,drop column rate_day,drop column bank_rate,drop column bank_day,drop column bank_at,
  drop column odd_rate,drop column odd_day;
commit;
-- A extensão "http" fica instalada, sem uso. Para tirar também: drop extension http;
