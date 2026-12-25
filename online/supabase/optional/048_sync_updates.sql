-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA: não aplicada em servidor nenhum. Fica fora das migrações automáticas de propósito.
-- Uma linha por conta com o número de versão de cada cópia (aparelho, inglês, conquistas e dias), para o outro aparelho saber
-- o que mudou sem baixar nada. Só números: nenhum dado do estudo. Cada pessoa lê a própria linha; só os gatilhos escrevem.
-- Precisa da 032, da 037 e da 047. A linha some com a conta.
begin;
create table public.sync_updates (
  -- A chave é sorteada: o aviso de linha apagada leva a chave a quem escuta, e ela não pode dizer de quem era.
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null unique references auth.users(id) on delete cascade,
  copy integer not null default 0,
  english integer not null default 0,
  awards integer not null default 0,
  days integer not null default 0
);
alter table public.sync_updates enable row level security;
revoke all on public.sync_updates from public,anon,authenticated;
grant select on public.sync_updates to authenticated;
create policy "Account reads its own copy versions" on public.sync_updates
  for select to authenticated using (player_id=(select auth.uid()));

-- O nome da coluna vem do gatilho, escrito aqui embaixo, e nunca de quem usa o app.
create function lance_internal.signal_sync_update()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  execute format('insert into public.sync_updates as s(player_id,%1$I) values($1,$2)
    on conflict(player_id) do update set %1$I=excluded.%1$I where s.%1$I is distinct from excluded.%1$I',tg_argv[0])
    using new.player_id,new.revision;
  return null;
end;
$$;
revoke all on function lance_internal.signal_sync_update() from public,anon,authenticated;

create trigger sync_copy_changed after insert or update of revision on public.account_sync
  for each row execute function lance_internal.signal_sync_update('copy');
create trigger sync_english_changed after insert or update of revision on public.english_progress
  for each row execute function lance_internal.signal_sync_update('english');
create trigger sync_awards_changed after insert or update of revision on public.local_awards
  for each row execute function lance_internal.signal_sync_update('awards');
create trigger sync_days_changed after insert or update of revision on public.study_days
  for each row execute function lance_internal.signal_sync_update('days');

-- O que o app pergunta ao abrir e ao voltar: os quatro números da própria pessoa, ou zeros. Lê com a permissão de quem chama.
create function public.lance_sync_versions()
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('copy',coalesce(max(s.copy),0),'english',coalesce(max(s.english),0),'awards',coalesce(max(s.awards),0),'days',coalesce(max(s.days),0))
  from public.sync_updates s where s.player_id=(select auth.uid());
$$;
revoke all on function public.lance_sync_versions() from public,anon,authenticated;
grant execute on function public.lance_sync_versions() to authenticated;

insert into public.sync_updates(player_id,copy,english,awards,days)
  select u.id,coalesce(c.revision,0),coalesce(e.revision,0),coalesce(a.revision,0),coalesce(d.revision,0)
  from auth.users u
  left join public.account_sync c on c.player_id=u.id
  left join public.english_progress e on e.player_id=u.id
  left join public.local_awards a on a.player_id=u.id
  left join public.study_days d on d.player_id=u.id
  where coalesce(c.player_id,e.player_id,a.player_id,d.player_id) is not null
  on conflict(player_id) do nothing;

alter publication supabase_realtime add table public.sync_updates;
commit;

-- Para voltar atrás: 048_sync_updates.down.sql
