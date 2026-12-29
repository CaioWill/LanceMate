-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 052. As contribuições continuam todas com a equipe; somem os votos e as autorizações para mostrar.
-- Antes, para guardar uma cópia: select * from lance_admin.contribution_public; select * from lance_admin.contribution_votes;
begin;
drop function if exists public.lance_share_contribution(uuid,boolean), public.lance_my_shared(), public.lance_community(boolean,integer),
  public.lance_vote(uuid,smallint), public.lance_admin_community(), public.lance_admin_show_contribution(uuid,boolean);
drop table if exists lance_admin.contribution_votes;
drop table if exists lance_admin.contribution_public;
commit;
