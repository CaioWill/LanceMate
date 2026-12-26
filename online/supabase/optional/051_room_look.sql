-- SPDX-License-Identifier: AGPL-3.0-only
-- Proposta. Exige 001 (salas), 003 (contatos e convites), 005 (revanche) e 034 (fila por força).
-- Uma partida online perguntava à função "rooms" a cada poucos segundos se algo mudou, e cada pergunta conta no limite de 500 mil por mês.
-- Esta olha direto no banco, que não conta. Quem participa já podia ler a linha da própria sala desde a 001: nada novo fica à vista.
-- Só olha: jogar, julgar o tempo esgotado e abrir a revanche continuam na função. Sem código, é a vez de quem espera na fila,
-- e a consulta mantém o lugar e abre a faixa de força, como a função faz. Quem não espera recebe os convites e os pedidos que tem.
begin;
create function public.lance_look(room text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  stamp bigint := (extract(epoch from clock_timestamp())*1000)::bigint;
  seen public.private_rooms%rowtype;
  ticket text;
begin
  if me is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  if lance_look.room is null then
    -- A fila guardava a partida achada mesmo depois do fim, e ela voltava à tela a cada visita.
    delete from public.match_queue q where q.player_id=me and q.room_code in (select r.code from public.private_rooms r where r.status='over');
    ticket:=public.lance_match_queue(me,'matchState',null,stamp,false);
    if ticket<>'idle' then return jsonb_build_object('queue',case when ticket='waiting' then ticket else 'found' end); end if;
    return jsonb_build_object('queue','idle',
      'invites',coalesce((select jsonb_agg(jsonb_build_object('code',i.code,'username',p.username,'increment_ms',r.increment_ms) order by i.created_at desc)
        from public.player_invites i join public.player_profiles p on p.player_id=i.sender
        join public.private_rooms r on r.code=i.code and r.status='waiting'
        where i.recipient=me and i.created_at>=now()-interval '1 day' and not public.lance_players_blocked(me,i.sender)),'[]'::jsonb),
      'requests',(select count(*) from public.player_contacts c where me in (c.first_id,c.second_id) and not c.accepted
        and c.requested_by<>me and not public.lance_players_blocked(me,c.requested_by)));
  end if;
  select * into seen from public.private_rooms r where r.code=lance_look.room and me in (r.white_id,r.black_id);
  if not found then return jsonb_build_object('missing',true); end if;
  return jsonb_build_object('server_now',stamp,'side',case when seen.white_id=me then 'w' else 'b' end,
      'occupied',jsonb_build_object('w',seen.white_id is not null,'b',seen.black_id is not null),
      'room',to_jsonb(seen)-'white_id'-'black_id')
    ||case when seen.status='over' and seen.result is not null and to_jsonb(seen)->>'simul_id' is null
      then jsonb_build_object('rematch',public.lance_rematch(me,seen.code,'status')->>'state') else '{}'::jsonb end;
end
$$;
revoke all on function public.lance_look(text) from public,anon,authenticated,service_role;
grant execute on function public.lance_look(text) to authenticated;
commit;

-- Para voltar atrás: 051_room_look.down.sql
