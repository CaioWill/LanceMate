-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 053. O app volta a usar só english_progress, como antes. Antes, esvazie o espaço "progresso" pela API do Storage:
-- pelo SQL os arquivos ficariam perdidos lá, ocupando lugar. Com algum arquivo dentro, este desfazer para e não muda nada.
begin;
do $$
begin
  if exists(select 1 from storage.objects where bucket_id='progresso') then
    raise exception 'Ainda há arquivos em "progresso". Esvazie pela API do Storage primeiro.';
  end if;
end
$$;
do $$ begin
  if to_regclass('cron.job') is not null then perform cron.unschedule(j.jobid) from cron.job j where j.jobname='lance-vault'; end if;
end $$;
drop policy "Cofre: grava só com licença" on storage.objects;
drop policy "Cofre: cada um lê o seu" on storage.objects;
drop function public.lance_vault_ticket(text,text,integer,integer,text),public.lance_vault_commit(text,integer,text[]),
  public.lance_vault_read(text,integer,boolean),public.lance_vault_clear(text,integer),public.lance_vault_sweep(uuid,integer),public.lance_vault_swept(text[]),public.lance_vault_sweep_ok(uuid);
drop schema lance_vault cascade;
create or replace function public.lance_sync_versions()
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('copy',coalesce(max(s.copy),0),'english',coalesce(max(s.english),0),'awards',coalesce(max(s.awards),0),'days',coalesce(max(s.days),0))
  from public.sync_updates s where s.player_id=(select auth.uid());
$$;
alter table public.sync_updates drop column vault;
commit;
-- O espaço vazio sai pela API do Storage (deleteBucket) ou pelo painel.
