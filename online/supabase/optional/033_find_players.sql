-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no projeto do LanceMate em 24/12/2026. Fica fora das migrações automáticas; quem monta o próprio servidor aplica à mão.
-- Procurar jogador enquanto se digita: nos amigos e na equipe. Exige 003 e 028.
-- Só aparece quem escolheu aparecer na procura, ou quem já é contato. Nunca o e-mail nem o código da conta para os outros jogadores.
-- Ordem: o nome igual, depois os que começam assim, depois os que têm isso no meio.
begin;
create function public.lance_find_players(actor uuid, typed text)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  wanted text := lower(btrim(typed));
begin
  if actor is null or wanted is null or wanted !~ '^[a-z0-9_]{1,24}$' then
    return '[]'::jsonb;
  end if;
  return coalesce((select jsonb_agg(to_jsonb(person) order by person.place,person.username) from (
    select p.username,p.avatar,
        case when c.first_id is null then null when c.accepted then 'friend' when c.requested_by=actor then 'sent' else 'received' end as state,
        case when p.username=wanted then 0 when pg_catalog.starts_with(p.username,wanted) then 1 else 2 end as place
      from public.player_profiles p left join public.player_contacts c
        on c.first_id=least(actor,p.player_id) and c.second_id=greatest(actor,p.player_id)
      where p.player_id<>actor and pg_catalog.strpos(p.username,wanted)>0 and (p.discoverable or c.first_id is not null)
        and not public.lance_players_blocked(actor,p.player_id)
      order by place,p.username limit 8) person),'[]'::jsonb);
end
$$;
revoke all on function public.lance_find_players(uuid,text) from public,anon,authenticated;
grant execute on function public.lance_find_players(uuid,text) to service_role;

-- A mesma procura para a equipe. Quem escolheu não aparecer só vem com o nome completo.
create or replace function public.lance_admin_find(name_start text)
returns table (user_id uuid, username text, avatar text, member_role text)
language plpgsql stable security definer set search_path = '' as $$
declare
  wanted text := lower(btrim(name_start));
begin
  perform 1 from lance_admin.require_access('staff.manage');
  if wanted is null or wanted !~ '^[a-z0-9_]{1,24}$' then
    return;
  end if;
  return query select p.player_id,p.username,p.avatar,
      case when exists(select 1 from lance_admin.owner o where o.user_id=p.player_id) then 'owner' else m.role end
    from public.player_profiles p left join lance_admin.members m on m.user_id=p.player_id
    where p.username=wanted or (p.discoverable and pg_catalog.strpos(p.username,wanted)>0)
    order by (p.username=wanted) desc,pg_catalog.starts_with(p.username,wanted) desc,p.username limit 10;
end
$$;
revoke all on function public.lance_admin_find(text) from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_find(text) to authenticated;
commit;

-- Para voltar atrás: 033_find_players.down.sql
