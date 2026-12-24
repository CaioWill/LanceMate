-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 033: tira a procura dos amigos e devolve a da equipe ao jeito da 028. Nenhum dado se perde.
begin;
drop function public.lance_find_players(uuid,text);
create or replace function public.lance_admin_find(name_start text)
returns table (user_id uuid, username text, avatar text, member_role text)
language plpgsql stable security definer set search_path = '' as $$
declare
  wanted text := lower(btrim(name_start));
begin
  perform 1 from lance_admin.require_access('staff.manage');
  if wanted is null or wanted !~ '^[a-z0-9_]{3,24}$' then
    return;
  end if;
  return query select p.player_id,p.username,p.avatar,
      case when exists(select 1 from lance_admin.owner o where o.user_id=p.player_id) then 'owner' else m.role end
    from public.player_profiles p left join lance_admin.members m on m.user_id=p.player_id
    where p.username=wanted or (p.discoverable and starts_with(p.username,wanted))
    order by (p.username=wanted) desc,p.username limit 10;
end
$$;
commit;
