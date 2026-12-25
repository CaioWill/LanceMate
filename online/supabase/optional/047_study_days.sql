-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA: não aplicada em servidor nenhum. Fica fora das migrações automáticas de propósito.
-- Os dias em que a pessoa fez uma lição (xadrez ou inglês), na conta, para a sequência ficar igual em dois aparelhos.
-- Uma linha por conta, até 256 KiB. Só o servidor do app escreve; ninguém lê a cópia de outra conta. A linha some com a conta.
-- Quem junta os aparelhos é o app: aqui só se recusa a cópia feita sobre uma versão antiga. Não prova nada contra trapaça e não dá vantagem em jogo.
begin;
create table public.study_days (
  player_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision>0),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=262144),
  updated_at timestamptz not null default now()
);
alter table public.study_days enable row level security;
revoke all on public.study_days from public,anon,authenticated;
grant select,insert,update,delete on public.study_days to service_role;

create function public.lance_days_sync(actor uuid, command text, expected integer, progress jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.study_days%rowtype;
begin
  if actor is null or command is null or command not in ('daysRead','daysWrite','daysDelete') then
    return jsonb_build_object('error','Ação de sincronização inválida.');
  end if;
  if command<>'daysRead' then perform pg_catalog.pg_advisory_xact_lock(76047,hashtext(actor::text)); end if;
  select * into saved from public.study_days where player_id=actor;
  if command='daysRead' then
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at,'progress',saved.payload);
  end if;
  if expected is distinct from coalesce(saved.revision,0) then
    return jsonb_build_object('error','A cópia mudou em outro dispositivo. Compare novamente.');
  end if;
  if command='daysDelete' then
    -- A revisão continua a contar: um aparelho com a cópia antiga não a traz de volta sem perceber.
    update public.study_days set payload='{}'::jsonb,revision=revision+1,updated_at=now() where player_id=actor returning * into saved;
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at);
  end if;
  if jsonb_typeof(progress) is distinct from 'object' or progress->'v' is distinct from '1'::jsonb
    or jsonb_typeof(progress->'days') is distinct from 'object' or progress - array['v','from','days']<>'{}'::jsonb
    or coalesce(jsonb_typeof(progress->'from'),'number')<>'number' then
    return jsonb_build_object('error','Dias inválidos.');
  end if;
  if octet_length(progress::text)>262144 then
    return jsonb_build_object('error','Os dias passaram do limite da conta.');
  end if;
  -- Só dia e números entram: "2026-12-25": [curso, primeiro minuto, último minuto, fuso].
  if exists(select 1 from jsonb_each(progress->'days') d where d.key!~'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    or case when jsonb_typeof(d.value)='array' then jsonb_array_length(d.value)<>4
      or exists(select 1 from jsonb_array_elements(d.value) x where jsonb_typeof(x)<>'number') else true end) then
    return jsonb_build_object('error','Dias inválidos.');
  end if;
  insert into public.study_days(player_id,revision,payload) values(actor,1,progress)
    on conflict(player_id) do update set revision=study_days.revision+1,payload=excluded.payload,updated_at=now()
    returning * into saved;
  return jsonb_build_object('revision',saved.revision,'updated_at',saved.updated_at);
end
$$;
revoke all on function public.lance_days_sync(uuid,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_days_sync(uuid,text,integer,jsonb) to service_role;
commit;

-- Para voltar atrás: 047_study_days.down.sql
