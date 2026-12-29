-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 054. Nenhum nome, estudo, sugestão ou relato muda; some só a conferência e a lista de palavras.
begin;
drop trigger if exists clean_words_new on public.player_profiles;
drop trigger if exists clean_words_changed on public.player_profiles;
drop trigger if exists clean_words on public.study_rooms;
drop trigger if exists clean_words on public.study_annotations;
do $$ begin
  if to_regclass('lance_admin.contribution_public') is not null then
    drop trigger if exists clean_words on lance_admin.contribution_public;
  end if;
end $$;
drop function if exists public.lance_rude(text[]), public.lance_admin_rude(text[]), public.lance_admin_rude_names();
drop schema if exists lance_words cascade;
commit;
