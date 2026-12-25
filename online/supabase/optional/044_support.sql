-- SPDX-License-Identifier: AGPL-3.0-only
-- Apoiar o LanceMate: metas, quanto já entrou e o aviso do LivePix. Exige 019, 026 e 030. Fora das migrações automáticas de propósito.
-- De cada doação ficam só o identificador, o valor e a data. Nunca o nome, a mensagem ou qualquer dado de quem doou.
-- O dinheiro do mês enche uma meta de cada vez, na ordem delas. O que passar de todas fica para o mês seguinte.
begin;

create table lance_admin.support_settings (
  one boolean primary key default true check (one),
  shown boolean not null default true,
  revision integer not null default 1,
  -- o mês em aberto e o que sobrou (ou faltou, por devolução) dos meses fechados, em centavos
  open_month date not null default date_trunc('month',now() at time zone 'America/Sao_Paulo')::date,
  carry bigint not null default 0,
  -- a doação de teste de 24/12/2026 não conta
  counts_from timestamptz not null default '2026-12-25 00:00:00-03',
  -- LivePix: que tipo de aviso soma (um só, para a mesma doação não entrar duas vezes) e a chave do endereço do aviso
  source text check (source in ('payment','message')),
  notice_key text not null default replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),
  connected_at timestamptz,
  -- passe da API, reaproveitado até vencer: pedir demais pode suspender a conta
  token text,
  token_until timestamptz,
  token_asked_at timestamptz,
  token_day date,
  token_asks integer not null default 0,
  look_minute timestamptz,
  looks integer not null default 0
);
insert into lance_admin.support_settings default values;

create table lance_admin.support_goals (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9]{2,20}$'),
  name text not null check (char_length(name) between 1 and 40),
  kind text not null check (kind in ('month','once')),
  target bigint not null check (target between 100 and 100000000),
  place integer not null,
  -- só para "uma vez só": o que os meses fechados já puseram nela
  kept bigint not null default 0 check (kept>=0),
  gone boolean not null default false
);
-- Preços de 24/12/2026: Supabase Pro 25 dólares por mês, Play Store 25 dólares uma vez, Claude 100 dólares por mês, com o imposto do cartão.
insert into lance_admin.support_goals(key,name,kind,target,place) values
  ('server','Servidor','month',15000,1),('play','Entrar na Play Store','once',15000,2),('claude','Assinatura do Claude','month',59000,3);

create table lance_admin.support_entries (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('livepix','hand','undo')),
  ref text not null unique check (char_length(ref)<=80),
  cents bigint not null check (cents<>0 and abs(cents)<=100000000),
  month date not null,
  at timestamptz not null default now(),
  undoes uuid unique references lance_admin.support_entries(id),
  check ((source='undo')=(undoes is not null)),
  check ((source='undo')=(cents<0))
);
create index support_entries_month on lance_admin.support_entries(month,at desc);

-- Quantas leituras cada rede fez neste minuto. O endereço vira um código embaralhado com o segredo do dia.
create unlogged table lance_admin.support_reads (
  code bytea primary key,
  minute timestamptz not null,
  total integer not null
);

alter table lance_admin.support_settings enable row level security;
alter table lance_admin.support_goals enable row level security;
alter table lance_admin.support_entries enable row level security;
alter table lance_admin.support_reads enable row level security;
revoke all on lance_admin.support_settings,lance_admin.support_goals,lance_admin.support_entries,lance_admin.support_reads
  from public,anon,authenticated,service_role;

-- Como o dinheiro do mês em aberto se divide agora.
create function lance_admin.support_split()
returns table (id uuid, raised bigint, given bigint, rest bigint) language plpgsql stable security definer set search_path = '' as $$
declare
  goal lance_admin.support_goals;
  pool bigint;
begin
  select s.carry+coalesce((select sum(e.cents) from lance_admin.support_entries e where e.month=s.open_month),0)
    into pool from lance_admin.support_settings s;
  for goal in select * from lance_admin.support_goals g where not g.gone order by g.place,g.id loop
    id := goal.id;
    given := least(greatest(pool,0),greatest(goal.target-(case when goal.kind='once' then goal.kept else 0 end),0));
    raised := least(goal.target,given+case when goal.kind='once' then goal.kept else 0 end);
    pool := pool-given;
    rest := pool;
    return next;
  end loop;
end
$$;

-- Fecha os meses que passaram, com as metas como estavam: mudar uma meta depois não reescreve o passado.
create function lance_admin.support_close()
returns void language plpgsql security definer set search_path = '' as $$
declare
  now_month date := date_trunc('month',now() at time zone 'America/Sao_Paulo')::date;
  goal record;
  pool bigint;
begin
  if (select s.open_month from lance_admin.support_settings s)>=now_month then return; end if;
  perform 1 from lance_admin.support_settings for update;
  while (select s.open_month from lance_admin.support_settings s)<now_month loop
    select s.carry+coalesce((select sum(e.cents) from lance_admin.support_entries e where e.month=s.open_month),0)
      into pool from lance_admin.support_settings s;
    for goal in select * from lance_admin.support_split() loop
      pool := pool-goal.given;
      update lance_admin.support_goals g set kept=g.kept+goal.given where g.id=goal.id and g.kind='once';
    end loop;
    update lance_admin.support_settings s set carry=pool,open_month=(s.open_month+interval '1 month')::date where s.one;
  end loop;
end
$$;

-- O que qualquer pessoa vê: as metas e os totais. Nada de doação por doação.
create function public.lance_support()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  headers jsonb := nullif(current_setting('request.headers',true),'')::jsonb;
  origin text := coalesce(headers->>'cf-connecting-ip',btrim(split_part(headers->>'x-forwarded-for',',',1)),'');
  origin_code bytea;
  times integer;
begin
  insert into lance_admin.report_days(day,secret)
    values(today,uuid_send(gen_random_uuid())||uuid_send(gen_random_uuid())) on conflict do nothing;
  select sha256(d.secret||convert_to('support:'||origin,'UTF8')) into origin_code from lance_admin.report_days d where d.day=today;
  insert into lance_admin.support_reads as r(code,minute,total) values(origin_code,date_trunc('minute',now()),1)
    on conflict (code) do update set total=case when r.minute=excluded.minute then r.total+1 else 1 end,minute=excluded.minute
    returning r.total into times;
  if times=1 then
    delete from lance_admin.support_reads r where r.minute<now()-interval '10 minutes';
  elsif times>30 then
    raise exception using errcode='PT429', message='Muitos pedidos. Espere um minuto.';
  end if;
  perform lance_admin.support_close();
  return (select case when not s.shown then jsonb_build_object('shown',false,'started',false,'goals','[]'::jsonb) else
    jsonb_build_object('shown',true,
      'started',s.carry+coalesce((select sum(e.cents) from lance_admin.support_entries e where e.month=s.open_month),0)>0,
      'goals',coalesce((select jsonb_agg(jsonb_build_object('key',g.key,'name',g.name,'kind',g.kind,'target',g.target,'raised',p.raised) order by g.place,g.id)
        from lance_admin.support_goals g join lance_admin.support_split() p on p.id=g.id),'[]'::jsonb)) end
    from lance_admin.support_settings s);
end
$$;

-- ---- Administração, só para o dono
create function lance_admin.support_owner(recent boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
begin
  select a.actor into identity from lance_admin.require_access('staff.manage',recent) a where a.member_role='owner';
  if identity is null then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  return identity;
end
$$;

create function lance_admin.support_now()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('shown',s.shown,'revision',s.revision,'month',s.open_month,'carry',s.carry,
    'raised',coalesce((select sum(e.cents) from lance_admin.support_entries e where e.month=s.open_month),0),
    'connected',s.connected_at,
    'goals',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'key',g.key,'name',g.name,'kind',g.kind,'target',g.target,'raised',p.raised) order by g.place,g.id)
      from lance_admin.support_goals g join lance_admin.support_split() p on p.id=g.id),'[]'::jsonb),
    'entries',coalesce((select jsonb_agg(x.line) from (select jsonb_build_object('id',e.id,'source',e.source,'cents',e.cents,'at',e.at,
        'undone',exists(select 1 from lance_admin.support_entries u where u.undoes=e.id)) line
      from lance_admin.support_entries e where e.source<>'undo' order by e.at desc,e.id limit 30) x),'[]'::jsonb))
  from lance_admin.support_settings s;
$$;

create function public.lance_admin_support()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform lance_admin.support_owner(false);
  perform lance_admin.support_close();
  return lance_admin.support_now();
end
$$;

-- Guarda a tela inteira de uma vez: se está à vista e a lista de metas, na ordem. Meta que não vier sai da lista.
create function public.lance_admin_support_save(seen integer, visible boolean, list jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
  before jsonb;
  item jsonb;
  old lance_admin.support_goals;
  spot integer := 0;
  kept_ids uuid[] := '{}';
  made uuid;
begin
  if seen is null or visible is null or jsonb_typeof(list) is distinct from 'array' or octet_length(list::text)>8000 then
    raise exception using errcode='22023', message='Metas inválidas.';
  end if;
  if jsonb_array_length(list)>8 then raise exception using errcode='22023', message='Metas inválidas.'; end if;
  perform lance_admin.support_close();
  if (select s.revision from lance_admin.support_settings s for update)<>seen then
    raise exception using errcode='P0409', message='As metas mudaram antes.';
  end if;
  before := lance_admin.support_now()-'entries';
  for item in select x from jsonb_array_elements(list) x loop
    spot := spot+1;
    if jsonb_typeof(item)<>'object' or jsonb_typeof(item->'name') is distinct from 'string' or jsonb_typeof(item->'kind') is distinct from 'string'
        or coalesce(item->>'kind','') not in ('month','once') or jsonb_typeof(item->'target') is distinct from 'number'
        or coalesce(item->>'target','') !~ '^[0-9]{3,9}$' or (item->>'target')::bigint not between 100 and 100000000
        or char_length(btrim(item->>'name')) not between 1 and 40 or item->>'name' ~ '[[:cntrl:]]'
        or coalesce(item->>'id','') !~ '^([a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12})?$' then
      raise exception using errcode='22023', message='Metas inválidas.';
    end if;
    if coalesce(item->>'id','')='' then
      insert into lance_admin.support_goals(key,name,kind,target,place)
        values('g'||substr(replace(gen_random_uuid()::text,'-',''),1,12),btrim(item->>'name'),item->>'kind',(item->>'target')::bigint,spot) returning id into made;
    else
      select * into old from lance_admin.support_goals g where g.id=(item->>'id')::uuid and not g.gone;
      if not found or old.id=any(kept_ids) then raise exception using errcode='22023', message='Metas inválidas.'; end if;
      made := old.id;
      update lance_admin.support_goals g set name=btrim(item->>'name'),kind=item->>'kind',target=(item->>'target')::bigint,place=spot,
        -- O app traduz o nome das três primeiras metas. Com outro nome, vale o que o dono escreveu.
        key=case when g.name<>btrim(item->>'name') and g.key in ('server','play','claude') then 'g'||substr(replace(gen_random_uuid()::text,'-',''),1,12) else g.key end
        where g.id=old.id;
    end if;
    kept_ids := kept_ids||made;
  end loop;
  update lance_admin.support_goals g set gone=true where not g.gone and g.id<>all(kept_ids);
  update lance_admin.support_settings s set shown=visible,revision=s.revision+1 where s.one;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'support.goals',identity,jsonb_build_object('before',before,'after',lance_admin.support_now()-'entries'));
  return lance_admin.support_now();
end
$$;

-- Doação que chegou por outro caminho. "request" é sorteado pela tela: tocar duas vezes soma uma só.
create function public.lance_admin_support_add(cents bigint, request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
  amount alias for $1;
  made uuid;
begin
  if amount is null or amount not between 1 and 100000000 or request is null then
    raise exception using errcode='22023', message='Valor inválido.';
  end if;
  perform lance_admin.support_close();
  insert into lance_admin.support_entries(source,ref,cents,month)
    select 'hand','hand:'||request,amount,s.open_month from lance_admin.support_settings s on conflict (ref) do nothing returning id into made;
  if made is not null then
    insert into lance_admin.audit(actor,action,subject,details) values(identity,'support.add',identity,jsonb_build_object('entry',made,'cents',amount));
  end if;
  return lance_admin.support_now();
end
$$;

-- Devolução ou engano: entra um valor contrário no mês de agora. Os meses fechados ficam como estavam.
create function public.lance_admin_support_undo(entry uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
  old lance_admin.support_entries;
  made uuid;
begin
  perform lance_admin.support_close();
  select * into old from lance_admin.support_entries e where e.id=entry and e.source<>'undo';
  if not found then raise exception using errcode='P0404', message='Doação não encontrada.'; end if;
  insert into lance_admin.support_entries(source,ref,cents,month,undoes)
    select 'undo','undo:'||old.id,-old.cents,s.open_month,old.id from lance_admin.support_settings s on conflict do nothing returning id into made;
  if made is null then raise exception using errcode='P0409', message='Esta doação já foi desfeita.'; end if;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'support.undo',identity,jsonb_build_object('entry',old.id,'cents',old.cents));
  return lance_admin.support_now();
end
$$;

-- A função "support" pergunta isto em nome de quem tocou em Ligar, antes de falar com o LivePix.
create function public.lance_admin_support_connect()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  -- O LivePix pode pedir para esperar, e a tela tenta de novo sozinha: no histórico fica uma linha só.
  insert into lance_admin.audit(actor,action,subject,details) select identity,'support.connect',identity,'{}'::jsonb
    where not exists(select 1 from lance_admin.audit a where a.actor=identity and a.action='support.connect' and a.at>now()-interval '10 minutes');
  return true;
end
$$;

-- ---- Só para a função "support" do servidor
create function public.lance_support_link()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('key',s.notice_key,'source',s.source) from lance_admin.support_settings s;
$$;

-- Guarda onde a doação aparece assim que descobre, e com "done" diz que os avisos estão ligados.
create function public.lance_support_linked(kind text,done boolean)
returns void language sql security definer set search_path = '' as $$
  update lance_admin.support_settings s set source=coalesce(s.source,kind),connected_at=case when done then now() else s.connected_at end where s.one;
$$;

-- No máximo 60 consultas por minuto ao LivePix, mesmo se alguém descobrir o endereço do aviso.
create function public.lance_support_look()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  times integer;
begin
  update lance_admin.support_settings s set
    looks=case when s.look_minute=date_trunc('minute',now()) then least(s.looks+1,1000) else 1 end,look_minute=date_trunc('minute',now()) where s.one
    returning s.looks into times;
  return times<=60;
end
$$;

-- O passe guardado, ou a vez de pedir outro: um pedido a cada 20 segundos e 40 por dia, para todas as cópias da função juntas.
create function public.lance_support_token()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s lance_admin.support_settings;
  today date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  select * into strict s from lance_admin.support_settings for update;
  if s.token is not null and s.token_until>now()+interval '60 seconds' then return jsonb_build_object('token',s.token); end if;
  if s.token_asked_at>now()-interval '20 seconds' or s.token_day=today and s.token_asks>=40 then return jsonb_build_object('wait',true); end if;
  update lance_admin.support_settings set token=null,token_until=null,token_asked_at=now(),
    token_asks=case when token_day=today then token_asks+1 else 1 end,token_day=today where one;
  return jsonb_build_object('ask',true);
end
$$;

create function public.lance_support_keep(pass text, seconds integer)
returns void language sql security definer set search_path = '' as $$
  update lance_admin.support_settings set token=pass,
    token_until=case when pass is null then null else now()+make_interval(secs=>least(greatest(seconds,0),86400)) end where one;
$$;

-- Devolve: counted (somou), repeated (já estava aqui) ou old (de antes de a tela existir).
create function public.lance_support_record(donation text, cents bigint, made_at timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare
  amount alias for $2;
  kept uuid;
begin
  if donation is null or donation !~ '^[A-Za-z0-9_-]{8,64}$' or amount is null or amount not between 1 and 100000000 or made_at is null then
    raise exception using errcode='22023', message='Doação inválida.';
  end if;
  if made_at<(select s.counts_from from lance_admin.support_settings s) then return 'old'; end if;
  perform lance_admin.support_close();
  insert into lance_admin.support_entries(source,ref,cents,month)
    select 'livepix','livepix:'||donation,amount,s.open_month from lance_admin.support_settings s on conflict (ref) do nothing returning id into kept;
  return case when kept is null then 'repeated' else 'counted' end;
end
$$;

revoke all on function lance_admin.support_split(),lance_admin.support_close(),lance_admin.support_owner(boolean),lance_admin.support_now()
  from public,anon,authenticated,service_role;
revoke all on function public.lance_support(),public.lance_admin_support(),public.lance_admin_support_save(integer,boolean,jsonb),
  public.lance_admin_support_add(bigint,uuid),public.lance_admin_support_undo(uuid),public.lance_admin_support_connect(),
  public.lance_support_link(),public.lance_support_linked(text,boolean),public.lance_support_look(),public.lance_support_token(),
  public.lance_support_keep(text,integer),public.lance_support_record(text,bigint,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.lance_support() to anon,authenticated;
grant execute on function public.lance_admin_support(),public.lance_admin_support_save(integer,boolean,jsonb),
  public.lance_admin_support_add(bigint,uuid),public.lance_admin_support_undo(uuid),public.lance_admin_support_connect() to authenticated;
grant execute on function public.lance_support_link(),public.lance_support_linked(text,boolean),public.lance_support_look(),public.lance_support_token(),
  public.lance_support_keep(text,integer),public.lance_support_record(text,bigint,timestamptz) to service_role;
commit;

-- Para voltar atrás: 044_support.down.sql
