-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no projeto do LanceMate em 24/12/2026. Fica fora das migrações automáticas; quem monta o próprio servidor aplica à mão.
-- Quem cuida das denúncias também procura jogador, para avisar ou suspender sem depender de uma denúncia. Exige 029 e 033.
-- O cargo de cada pessoa só aparece para quem cuida da equipe.
begin;
create or replace function public.lance_admin_find(name_start text)
returns table (user_id uuid, username text, avatar text, member_role text)
language plpgsql stable security definer set search_path = '' as $$
declare
  wanted text := lower(btrim(name_start));
  grants text[];
begin
  select a.permissions into grants from lance_admin.require_access(null) a;
  if not grants && array['staff.manage','reports.review'] then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if wanted is null or wanted !~ '^[a-z0-9_]{1,24}$' then
    return;
  end if;
  return query select p.player_id,p.username,p.avatar,
      case when not 'staff.manage'=any(grants) then null when exists(select 1 from lance_admin.owner o where o.user_id=p.player_id) then 'owner' else m.role end
    from public.player_profiles p left join lance_admin.members m on m.user_id=p.player_id
    where p.username=wanted or (p.discoverable and pg_catalog.strpos(p.username,wanted)>0)
    order by (p.username=wanted) desc,pg_catalog.starts_with(p.username,wanted) desc,p.username limit 10;
end
$$;
revoke all on function public.lance_admin_find(text) from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_find(text) to authenticated;
commit;

-- Para voltar atrás: 036_find_for_moderation.down.sql
