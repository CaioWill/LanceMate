-- SPDX-License-Identifier: AGPL-3.0-only
-- Tira o cartão do painel e o freio da cópia. O cadastro fica como estava. Rode antes de tirar a 041.
begin;
drop trigger lance_pause_copy on public.account_sync;
drop trigger lance_pause_copy on public.english_progress;
drop function public.lance_admin_signups_set(boolean,boolean,boolean,boolean);
drop function public.lance_admin_signups();
drop function lance_admin.signups_now();
drop function lance_admin.pause_growing_copy();
alter table lance_admin.signup_rules drop column pause_at;
commit;
