-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 048. Nenhuma cópia é tocada: só sai o aviso de que uma delas mudou.
begin;
drop trigger sync_copy_changed on public.account_sync;
drop trigger sync_english_changed on public.english_progress;
drop trigger sync_awards_changed on public.local_awards;
drop trigger sync_days_changed on public.study_days;
drop function public.lance_sync_versions();
drop function lance_internal.signal_sync_update();
drop table public.sync_updates;
commit;
