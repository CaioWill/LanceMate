-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA: não aplicada em servidor nenhum. Fica fora das migrações automáticas de propósito.
-- Conquistas que o próprio aparelho confere (partidas locais, estudo, biblioteca e torneio), na conta, para ficarem iguais em dois aparelhos.
-- Uma linha por conta, até 128 KiB. Só o servidor do app escreve; ninguém lê a cópia de outra conta. A linha some com a conta.
-- Quem junta os aparelhos é o app: aqui só se recusa a cópia feita sobre uma versão antiga. Não prova nada contra trapaça e não dá vantagem em jogo.
begin;
create table public.local_awards (
  player_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision>0),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=131072),
  updated_at timestamptz not null default now()
);
alter table public.local_awards enable row level security;
revoke all on public.local_awards from public,anon,authenticated;
grant select,insert,update,delete on public.local_awards to service_role;

create function public.lance_awards_sync(actor uuid, command text, expected integer, progress jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.local_awards%rowtype;
begin
  if actor is null or command is null or command not in ('awardsRead','awardsWrite','awardsDelete') then
    return jsonb_build_object('error','Ação de sincronização inválida.');
  end if;
  if command<>'awardsRead' then perform pg_catalog.pg_advisory_xact_lock(76037,hashtext(actor::text)); end if;
  select * into saved from public.local_awards where player_id=actor;
  if command='awardsRead' then
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at,'progress',saved.payload);
  end if;
  if expected is distinct from coalesce(saved.revision,0) then
    return jsonb_build_object('error','A cópia mudou em outro dispositivo. Compare novamente.');
  end if;
  if command='awardsDelete' then
    -- A revisão continua a contar: um aparelho com a cópia antiga não a traz de volta sem perceber.
    update public.local_awards set payload='{}'::jsonb,revision=revision+1,updated_at=now() where player_id=actor returning * into saved;
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at);
  end if;
  if jsonb_typeof(progress) is distinct from 'object' or progress->'schema' is distinct from '1'::jsonb
    or jsonb_typeof(progress->'events') is distinct from 'array' or jsonb_typeof(progress->'awards') is distinct from 'array'
    or progress - array['schema','events','awards']<>'{}'::jsonb then
    return jsonb_build_object('error','Conquistas inválidas.');
  end if;
  if octet_length(progress::text)>131072 then
    return jsonb_build_object('error','As conquistas passaram do limite da conta.');
  end if;
  insert into public.local_awards(player_id,revision,payload) values(actor,1,progress)
    on conflict(player_id) do update set revision=local_awards.revision+1,payload=excluded.payload,updated_at=now()
    returning * into saved;
  return jsonb_build_object('revision',saved.revision,'updated_at',saved.updated_at);
end
$$;
revoke all on function public.lance_awards_sync(uuid,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_awards_sync(uuid,text,integer,jsonb) to service_role;
commit;

-- Para voltar atrás: 037_local_awards.down.sql
