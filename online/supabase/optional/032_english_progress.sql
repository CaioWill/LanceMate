-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no servidor do LanceMate em 24/12/2026: não aplique de novo ali. Fica fora das migrações automáticas de propósito.
-- Progresso do curso de inglês na conta, separado da cópia do xadrez.
-- Uma linha por conta, até 512 KiB. Só o servidor do app escreve; ninguém lê a cópia de outra conta.
-- A linha some com a conta. Quem junta os aparelhos é o app: aqui só se recusa a cópia feita sobre uma versão antiga.
begin;
create table public.english_progress (
  player_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision>0),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=524288),
  updated_at timestamptz not null default now()
);
alter table public.english_progress enable row level security;
revoke all on public.english_progress from public,anon,authenticated;
grant select,insert,update,delete on public.english_progress to service_role;

create function public.lance_english_sync(actor uuid, command text, expected integer, progress jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  saved public.english_progress%rowtype;
begin
  if actor is null or command is null or command not in ('englishRead','englishWrite','englishDelete') then
    return jsonb_build_object('error','Ação de sincronização inválida.');
  end if;
  if command<>'englishRead' then perform pg_catalog.pg_advisory_xact_lock(76012,hashtext(actor::text)); end if;
  select * into saved from public.english_progress where player_id=actor;
  if command='englishRead' then
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at,'progress',saved.payload);
  end if;
  if expected is distinct from coalesce(saved.revision,0) then
    return jsonb_build_object('error','A cópia mudou em outro dispositivo. Compare novamente.');
  end if;
  if command='englishDelete' then
    -- A revisão continua a contar: um aparelho com a cópia antiga não a traz de volta sem perceber.
    update public.english_progress set payload='{}'::jsonb,revision=revision+1,updated_at=now() where player_id=actor returning * into saved;
    return jsonb_build_object('revision',coalesce(saved.revision,0),'updated_at',saved.updated_at);
  end if;
  if jsonb_typeof(progress) is distinct from 'object' or progress->'v' is distinct from '2'::jsonb
    or progress - array['v','unit','began','M','steps','quiz','cards','extra','short','ref','book','serie','fala','contest']<>'{}'::jsonb then
    return jsonb_build_object('error','Progresso do inglês inválido.');
  end if;
  if octet_length(progress::text)>524288 then
    return jsonb_build_object('error','A cópia excede o limite de 512 KiB por conta.');
  end if;
  insert into public.english_progress(player_id,revision,payload) values(actor,1,progress)
    on conflict(player_id) do update set revision=english_progress.revision+1,payload=excluded.payload,updated_at=now()
    returning * into saved;
  return jsonb_build_object('revision',saved.revision,'updated_at',saved.updated_at);
end
$$;
revoke all on function public.lance_english_sync(uuid,text,integer,jsonb) from public,anon,authenticated;
grant execute on function public.lance_english_sync(uuid,text,integer,jsonb) to service_role;
commit;

-- Para voltar atrás: 032_english_progress.down.sql
