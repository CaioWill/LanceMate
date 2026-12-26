-- SPDX-License-Identifier: AGPL-3.0-only
-- Proposta. Exige 003 (contatos e convites). Não depende da 031 nem da 049.
-- Com o app aberto, saber de 3 em 3 minutos se chegou convite custava uma chamada de função, do limite de 500 mil por mês.
-- Esta pergunta vai direto ao banco, que não conta nesse limite, e a função só é chamada quando há algo novo.
-- A resposta traz só quantidades e uma marca que muda quando a lista muda, e só de quem pergunta.
begin;
create function public.lance_waiting()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  answer jsonb;
begin
  if me is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  select jsonb_build_object('invites',count(*),'invite_mark',left(md5(coalesce(string_agg(i.code,',' order by i.code),'')),12))
    into answer from public.player_invites i join public.private_rooms r on r.code=i.code
    where i.recipient=me and r.status='waiting' and i.created_at>=now()-interval '1 day' and not public.lance_players_blocked(me,i.sender);
  return answer||(select jsonb_build_object('contacts',count(*),
      'contact_mark',left(md5(coalesce(string_agg(c.requested_by::text,',' order by c.requested_by),'')),12))
    from public.player_contacts c where me in (c.first_id,c.second_id) and not c.accepted and c.requested_by<>me
      and not public.lance_players_blocked(me,c.requested_by));
end
$$;
revoke all on function public.lance_waiting() from public,anon,authenticated,service_role;
grant execute on function public.lance_waiting() to authenticated;
commit;

-- Para voltar atrás: 050_waiting_invites.down.sql
