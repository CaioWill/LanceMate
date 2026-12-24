-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no projeto do LanceMate em 24/12/2026. Fica fora das migrações automáticas; quem monta o próprio servidor aplica à mão.
-- Conquistas que só o servidor pode conferir, e o distintivo de quem é da equipe. Exige 003, 004, 019 e 022.
-- Uma conquista ganha fica guardada: não some se a partida antiga for apagada, e é a mesma em todo aparelho.
-- Só a função "rooms" chama as duas, sempre com a conta que ela já conferiu. O distintivo diz "dono", "equipe" ou "colaborador", nunca as permissões.
begin;
create table lance_admin.awards (
  player_id uuid not null references auth.users(id) on delete cascade,
  award text not null check (award in ('online','competitivo','comunidade','qualidade','legado','pioneiro')),
  earned_at timestamptz not null default now(),
  primary key (player_id,award)
);
create index awards_kind on lance_admin.awards(award);
alter table lance_admin.awards enable row level security;
revoke all on lance_admin.awards from public,anon,authenticated,service_role;

create function lance_admin.badge(who uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case when exists(select 1 from lance_admin.owner o where o.user_id=who) then 'owner'
    else (select case when m.role='contributor' then 'contributor' else 'team' end from lance_admin.members m where m.user_id=who) end;
$$;

create function public.lance_recognition(actor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := actor;
  games integer;
  rivals integer;
  rated integer;
  done integer;
  care integer;
  counts jsonb;
begin
  if me is null then
    raise exception using errcode='22023', message='Conta inválida.';
  end if;
  -- Dez lances no total e dois adversários: abrir e desistir com a mesma pessoa não conta.
  select count(*),count(distinct case when r.white_id=me then r.black_id else r.white_id end) into games,rivals from public.private_rooms r
    where me in (r.white_id,r.black_id) and r.white_id is not null and r.black_id is not null and r.white_id<>r.black_id
      and r.status='over' and r.result is not null and cardinality(r.moves)>=10;
  select coalesce(sum(p.games),0) into rated from public.player_ratings p where p.player_id=me;
  select count(*),count(*) filter (where c.category in ('accessibility','bug','testing')) into done,care
    from lance_admin.contributions c where c.author=me and c.state='implemented';
  counts := jsonb_build_object('online',case when rivals<2 then least(games,4) else games end,'competitivo',rated,
    'comunidade',done,'qualidade',care,'legado',done,'pioneiro',0);
  insert into lance_admin.awards(player_id,award)
    select me,goal.award from (values ('online',5),('competitivo',3),('comunidade',1),('qualidade',1),('legado',3)) goal(award,total)
      where (counts->>goal.award)::integer>=goal.total on conflict do nothing;
  -- As primeiras 300 contas com perfil. A trava impede que duas ocupem o mesmo lugar.
  if exists(select 1 from public.player_profiles p where p.player_id=me)
      and not exists(select 1 from lance_admin.awards a where a.player_id=me and a.award='pioneiro') then
    perform pg_catalog.pg_advisory_xact_lock(1790492375);
    insert into lance_admin.awards(player_id,award) select me,'pioneiro'
      where (select count(*) from lance_admin.awards a where a.award='pioneiro')<300 on conflict do nothing;
  end if;
  return jsonb_build_object('badge',lance_admin.badge(me),'counts',counts,
    'awards',(select coalesce(jsonb_object_agg(a.award,a.earned_at),'{}'::jsonb) from lance_admin.awards a where a.player_id=me));
end
$$;

-- Para a função "rooms" pôr o distintivo ao lado dos nomes que ela já mostra.
create function public.lance_badges(names text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(p.username,lance_admin.badge(p.player_id)) filter (where lance_admin.badge(p.player_id) is not null),'{}'::jsonb)
    from public.player_profiles p where p.username=any(names[1:600]);
$$;

revoke all on function lance_admin.badge(uuid),public.lance_recognition(uuid),public.lance_badges(text[]) from public,anon,authenticated,service_role;
grant execute on function public.lance_recognition(uuid),public.lance_badges(text[]) to service_role;
commit;

-- Para voltar atrás: 035_recognition.down.sql
