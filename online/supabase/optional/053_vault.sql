-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA: não aplicada em servidor nenhum. Fica fora das migrações automáticas de propósito.
-- O cofre: o progresso grande mora em arquivos comprimidos no Storage, e o banco guarda só quais arquivos valem.
-- Exige a 048 (avisos de mudança) e o serviço Storage. Não toca em english_progress: quem tem app antigo continua nela.
--
--   ticket  autorizado, ainda não vale     live   vale
--   reserve o completo anterior e as mudanças dele, por 7 dias     trash  a limpeza apaga
--
-- O app grava e lê os arquivos direto no Storage, com a sessão da pessoa, e só onde tem licença. Ninguém troca nem apaga pelo app.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('progresso','progresso',false,4000000,array['application/octet-stream']);

create schema lance_vault;
revoke all on schema lance_vault from public;
-- Uma linha só. O plano grátis tem 1 GB de arquivos: com 900 MB, nenhuma cópia nova entra, e o que já está lá continua.
create table lance_vault.rules (
  only_row boolean primary key default true check (only_row),
  account_max bigint not null default 8000000 check (account_max>0),
  file_max integer not null default 4000000 check (file_max>0),
  tickets smallint not null default 12 check (tickets>0),
  total_max bigint not null default 900000000 check (total_max>=0),
  used bigint not null default 0 check (used>=0),
  -- a senha da limpeza de hora em hora: só o banco e a função do servidor a conhecem
  sweep_key uuid not null default gen_random_uuid()
);
insert into lance_vault.rules default values;
create table lance_vault.head (
  player_id uuid not null references auth.users(id) on delete cascade,
  area text not null check (area in ('english','chess')),
  revision integer not null default 0 check (revision>=0),
  primary key (player_id,area)
);
-- Quando a conta sai, a linha fica sem dono até a limpeza apagar o arquivo dela.
create table lance_vault.file (
  path text primary key,
  player_id uuid references auth.users(id) on delete set null,
  area text not null check (area in ('english','chess')),
  kind text not null check (kind in ('base','delta','block')),
  format smallint not null check (format between 1 and 1000),
  bytes integer not null check (bytes>0),
  sha256 bytea not null check (octet_length(sha256)=32),
  state text not null default 'ticket' check (state in ('ticket','live','reserve','trash')),
  revision integer,
  until timestamptz
);
create index file_owner on lance_vault.file(player_id,area,state);
create index file_sweep on lance_vault.file(until) where until is not null;
alter table lance_vault.rules enable row level security;
alter table lance_vault.head enable row level security;
alter table lance_vault.file enable row level security;

-- A soma de tudo, para o freio geral.
create function lance_vault.count_bytes() returns trigger language plpgsql security definer set search_path='' as $$
begin
  update lance_vault.rules set used=greatest(0,used+case when tg_op='DELETE' then -old.bytes else new.bytes end) where only_row;
  return null;
end
$$;
create trigger count_bytes after insert or delete on lance_vault.file for each row execute function lance_vault.count_bytes();

-- Avisa os outros aparelhos pela linha de números que eles já escutam (048).
alter table public.sync_updates add column vault integer not null default 0;
create function lance_vault.signal() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.area='english' then
    insert into public.sync_updates as s(player_id,vault) values(new.player_id,new.revision)
      on conflict (player_id) do update set vault=excluded.vault where s.vault is distinct from excluded.vault;
  end if;
  return null;
end
$$;
create trigger vault_changed after insert or update of revision on lance_vault.head for each row execute function lance_vault.signal();
-- now: a hora certa, para o aparelho que está com a data errada não brigar com os outros.
create or replace function public.lance_sync_versions()
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('copy',coalesce(max(s.copy),0),'english',coalesce(max(s.english),0),'awards',coalesce(max(s.awards),0),'days',coalesce(max(s.days),0),'vault',coalesce(max(s.vault),0),
    'now',floor(extract(epoch from now())*1000)::bigint)
  from public.sync_updates s where s.player_id=(select auth.uid());
$$;

-- Quem é, e uma conta de cada vez: dois aparelhos da mesma pessoa esperam um pelo outro.
create function lance_vault.enter() returns uuid language plpgsql security definer set search_path='' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception using errcode='42501', message='Entre na sua conta.';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(76020,pg_catalog.hashtext(me::text));
  return me;
end
$$;
-- Quanto há para juntar: tamanho do completo, quantas mudanças vieram depois dele e o tamanho delas.
create function lance_vault.pile(who uuid, place text) returns jsonb language sql stable security definer set search_path='' as $$
  with live as (select f.kind,f.bytes,f.revision from lance_vault.file f where f.player_id=who and f.area=place and f.state='live'),
    base as (select l.bytes,l.revision from live l where l.kind='base')
  select jsonb_build_object('base',coalesce((select b.bytes from base b),0),'deltas',count(*),'bytes',coalesce(sum(l.bytes),0))
  from live l where l.kind='delta' and l.revision>coalesce((select b.revision from base b),0);
$$;

-- 1. Licença para enviar um arquivo, por 15 minutos. Em rede ruim cada tentativa que cai deixa uma para trás: por isso cabem várias.
create function public.lance_vault_ticket(area text, kind text, format integer, bytes integer, sha256 text)
returns text language plpgsql security definer set search_path='' as $$
declare
  me uuid := lance_vault.enter();
  r lance_vault.rules;
  mine bigint;
  waiting integer;
  name text;
begin
  select * into strict r from lance_vault.rules;
  -- A que venceu não segura lugar: a limpeza leva o que tiver subido com ela.
  update lance_vault.file f set state='trash' where f.player_id=me and f.state='ticket' and f.until<=now();
  -- Pelo tamanho que o Storage viu: uma licença de 1 byte não esconde um arquivo de 4 MB.
  select coalesce(sum(greatest(f.bytes,coalesce((o.metadata->>'size')::bigint,0))),0),count(*) filter (where f.state='ticket') into mine,waiting
    from lance_vault.file f left join storage.objects o on o.bucket_id='progresso' and o.name=f.path where f.player_id=me;
  if bytes is null or bytes not between 1 and r.file_max or sha256 is null or sha256!~'^[0-9a-f]{64}$' then
    raise exception using errcode='22023', message='Arquivo inválido.';
  end if;
  if waiting>=r.tickets then
    raise exception using errcode='PT429', message='Limite temporário. Aguarde um pouco.';
  end if;
  if mine+bytes>r.account_max then
    raise exception using errcode='PT413', message='A conta está cheia.';
  end if;
  if r.used+bytes>r.total_max then
    raise exception using errcode='PT402', message='O servidor chegou ao limite por agora.';
  end if;
  name := me::text||'/'||area||'/'||pg_catalog.gen_random_uuid()::text;
  insert into lance_vault.file(path,player_id,area,kind,format,bytes,sha256,until)
    values(name,me,area,kind,format,bytes,pg_catalog.decode(sha256,'hex'),now()+interval '15 minutes');
  return name;
end
$$;

-- 2. Faz valer, se ninguém gravou antes. Tudo ou nada.
create function public.lance_vault_commit(area text, expected integer, paths text[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me uuid := lance_vault.enter();
  place text := area;
  current integer;
  found_files integer;
  fresh boolean;
  change boolean;
begin
  insert into lance_vault.head(player_id,area) values(me,place) on conflict do nothing;
  select h.revision into current from lance_vault.head h where h.player_id=me and h.area=place for update;
  if expected is distinct from current then
    raise exception using errcode='PT409', message='A cópia mudou em outro dispositivo.';
  end if;
  -- Cada arquivo tem de ter chegado, ser desta conta e ter o tamanho combinado. Quem escreve o tamanho é o Storage, e não o app.
  select count(*),bool_or(f.kind='base'),bool_or(f.kind='delta') into found_files,fresh,change
    from lance_vault.file f join storage.objects o on o.bucket_id='progresso' and o.name=f.path and (o.metadata->>'size')::bigint=f.bytes
    where f.path=any(paths) and f.player_id=me and f.area=place and f.state='ticket' and f.until>now();
  if found_files=0 or found_files is distinct from cardinality(paths) then
    raise exception using errcode='22023', message='Arquivo ausente ou diferente.';
  end if;
  if change and not fresh and not exists(select 1 from lance_vault.file f where f.player_id=me and f.area=place and f.state='live' and f.kind='base') then
    raise exception using errcode='P0410', message='Falta o arquivo completo.';
  end if;
  if fresh then
    update lance_vault.file f set state='trash',until=now() where f.player_id=me and f.area=place and f.state='reserve';
    update lance_vault.file f set state='reserve',until=now()+interval '7 days'
      where f.player_id=me and f.area=place and f.state='live' and f.kind in ('base','delta');
  end if;
  update lance_vault.file f set state='live',revision=current+1,until=null where f.path=any(paths);
  update lance_vault.head h set revision=current+1 where h.player_id=me and h.area=place;
  return jsonb_build_object('revision',current+1,'pile',lance_vault.pile(me,place));
end
$$;

-- 3. O que falta baixar, a partir do que o aparelho já tem. reserve: também o completo anterior, para refazer um arquivo estragado.
create function public.lance_vault_read(area text, known integer default 0, reserve boolean default false)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'revision',coalesce((select h.revision from lance_vault.head h where h.player_id=(select auth.uid()) and h.area=lance_vault_read.area),0),
    'pile',lance_vault.pile((select auth.uid()),lance_vault_read.area),
    'files',coalesce((select jsonb_agg(jsonb_build_object('path',f.path,'kind',f.kind,'format',f.format,'bytes',f.bytes,
        'sha256',pg_catalog.encode(f.sha256,'hex'),'revision',f.revision) order by f.revision,f.kind)
      from lance_vault.file f where f.player_id=(select auth.uid()) and f.area=lance_vault_read.area and f.revision>coalesce(known,0)
        and (f.state='live' or reserve and f.state='reserve')),'[]'::jsonb));
$$;

-- 4. Apagar a cópia da conta. A revisão continua a contar: um aparelho parado não traz a cópia de volta sem perceber.
create function public.lance_vault_clear(area text, expected integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me uuid := lance_vault.enter();
  place text := area;
  current integer;
begin
  select h.revision into current from lance_vault.head h where h.player_id=me and h.area=place for update;
  if expected is distinct from coalesce(current,0) then
    raise exception using errcode='PT409', message='A cópia mudou em outro dispositivo.';
  end if;
  update lance_vault.file f set state='trash',until=now() where f.player_id=me and f.area=place and f.state<>'trash';
  update lance_vault.head h set revision=current+1 where h.player_id=me and h.area=place;
  return jsonb_build_object('revision',coalesce(current+1,0));
end
$$;

-- 5. A limpeza, só para o servidor. Primeiro a lista; o arquivo sai pela API do Storage; e só então a linha.
create function public.lance_vault_sweep(actor uuid default null, most integer default 200)
returns setof text language sql stable security definer set search_path='' as $$
  (select f.path from lance_vault.file f
    where case when actor is null then f.player_id is null or f.state<>'live' and f.until<now()-interval '10 minutes' else f.player_id=actor end
    order by f.until nulls last limit most)
  union
  -- Arquivo sem linha nenhuma: sobra de um envio que chegou depois da limpeza.
  (select o.name from storage.objects o where actor is null and o.bucket_id='progresso' and o.created_at<now()-interval '2 hours'
    and not exists(select 1 from lance_vault.file f where f.path=o.name) limit most);
$$;
create function public.lance_vault_sweep_ok(key uuid)
returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from lance_vault.rules r where r.sweep_key=key); $$;
create function public.lance_vault_swept(paths text[])
returns integer language plpgsql security definer set search_path='' as $$
declare
  gone integer;
begin
  -- Só a linha cujo arquivo já não existe.
  delete from lance_vault.file f where f.path=any(paths) and not exists(select 1 from storage.objects o where o.bucket_id='progresso' and o.name=f.path);
  get diagnostics gone=row_count;
  return gone;
end
$$;

-- size: o tamanho que o Storage anuncia antes de receber e mede depois. Sem ele, nada entra: uma licença de 1 byte não abre lugar para 4 MB.
create function lance_vault.may_put(name text, size bigint) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from lance_vault.file f where f.path=name and f.player_id=(select auth.uid()) and f.state='ticket' and f.until>now() and f.bytes=size);
$$;
create function lance_vault.may_get(name text) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from lance_vault.file f where f.path=name and f.player_id=(select auth.uid()) and f.state in ('ticket','live','reserve'));
$$;
-- Só o envio simples: com um endereço assinado de envio daria para trocar, depois, um arquivo que já vale.
create policy "Cofre: grava só com licença" on storage.objects for insert to authenticated
  with check (bucket_id='progresso' and storage.operation()='storage.object.upload'
    and lance_vault.may_put(name,coalesce(metadata->>'size',metadata->>'contentLength')::bigint));
create policy "Cofre: cada um lê o seu" on storage.objects for select to authenticated
  using (bucket_id='progresso' and lance_vault.may_get(name));
-- Sem política de troca nem de apagar.

revoke all on all tables in schema lance_vault from public,anon,authenticated,service_role;
revoke all on all functions in schema lance_vault from public,anon,authenticated,service_role;
grant usage on schema lance_vault to authenticated;
grant execute on function lance_vault.may_put(text,bigint),lance_vault.may_get(text) to authenticated;
revoke all on function public.lance_vault_ticket(text,text,integer,integer,text),public.lance_vault_commit(text,integer,text[]),
  public.lance_vault_read(text,integer,boolean),public.lance_vault_clear(text,integer),public.lance_vault_sweep(uuid,integer),public.lance_vault_swept(text[]),public.lance_vault_sweep_ok(uuid)
  from public,anon,authenticated,service_role;
grant execute on function public.lance_vault_ticket(text,text,integer,integer,text),public.lance_vault_commit(text,integer,text[]),
  public.lance_vault_read(text,integer,boolean),public.lance_vault_clear(text,integer) to authenticated;
grant execute on function public.lance_vault_sweep(uuid,integer),public.lance_vault_swept(text[]),public.lance_vault_sweep_ok(uuid) to service_role;
commit;

-- Para voltar atrás: 053_vault.down.sql
