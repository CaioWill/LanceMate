-- SPDX-License-Identifier: AGPL-3.0-only
-- Tira a 044 inteira, com a lista de doações. O app volta a mostrar a tela sem barras. Antes, apague a função "support" e o aviso no LivePix.
begin;
drop function public.lance_support(),public.lance_admin_support(),public.lance_admin_support_save(integer,boolean,jsonb),
  public.lance_admin_support_add(bigint,uuid),public.lance_admin_support_undo(uuid),public.lance_admin_support_connect(),
  public.lance_support_link(),public.lance_support_linked(text,boolean),public.lance_support_look(),public.lance_support_token(),
  public.lance_support_keep(text,integer),public.lance_support_record(text,bigint,timestamptz);
drop function lance_admin.support_now(),lance_admin.support_close(),lance_admin.support_split(),lance_admin.support_owner(boolean);
drop table lance_admin.support_reads,lance_admin.support_entries,lance_admin.support_goals,lance_admin.support_settings;
commit;
