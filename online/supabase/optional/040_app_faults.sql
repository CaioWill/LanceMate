-- SPDX-License-Identifier: AGPL-3.0-only
-- Fica fora das migrações automáticas de propósito. Exige 019, 022, 025, 026 e 030 (as leituras do painel já nascem VOLATILE, como na 039).
-- O app conta à equipe quando algo dá errado: testes do app que a equipe roda, erros de tela e fechamentos inesperados.
-- Quem está de fora só acrescenta. Fica guardado: um número aleatório só para isto, a versão do app, o modelo do aparelho, o Android e o
-- ponto do programa que falhou. Nunca nome, conta, e-mail, partida, texto digitado ou voz. O endereço de rede vira um código
-- embaralhado com um segredo do dia, só para conter abuso, e some no dia seguinte.
begin;

create table lance_admin.fault_reports (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null,
  request text not null check (request ~ '^[a-f0-9]{16}$'),
  team boolean not null,
  source text not null check (source in ('test','use')),
  -- só nos testes do app: quantos itens passaram e quantos rodaram
  passed integer check (passed between 0 and 500),
  total integer check (total between 0 and 500),
  app_version text not null check (app_version ~ '^[0-9A-Za-z.+-]{1,20}$'),
  device text not null check (char_length(device)<=60),
  system text not null check (char_length(system)<=30),
  browser text not null check (char_length(browser)<=30),
  language text not null check (language in ('pt-BR','en','es')),
  received_at timestamptz not null default now(),
  unique (sender,request),
  check ((source='test')=(passed is not null and total is not null)),
  check (passed<=total)
);
create index fault_reports_newest on lance_admin.fault_reports(received_at);

create table lance_admin.faults (
  id uuid primary key default gen_random_uuid(),
  report uuid not null references lance_admin.fault_reports(id) on delete cascade,
  kind text not null check (kind in ('test','error','promise','file','closed','frozen','screen')),
  name text not null check (char_length(name) between 1 and 160),
  place text not null check (char_length(place)<=160),
  detail text not null check (char_length(detail)<=600),
  times integer not null check (times between 1 and 9999),
  seen_on date not null,
  state text not null default 'new' check (state in ('new','resolved')),
  decided_at timestamptz,
  check ((state='new')=(decided_at is null))
);
create index faults_report on lance_admin.faults(report);
create index faults_same on lance_admin.faults(state,kind,name,place);

create table lance_admin.fault_origins (
  day date not null references lance_admin.report_days(day) on delete cascade,
  code bytea not null,
  total integer not null,
  primary key (day,code)
);

alter table lance_admin.fault_reports enable row level security;
alter table lance_admin.faults enable row level security;
alter table lance_admin.fault_origins enable row level security;
revoke all on lance_admin.fault_reports,lance_admin.faults,lance_admin.fault_origins from public,anon,authenticated,service_role;

-- Tudo some depois de 90 dias.
create function lance_admin.prune_faults(today date)
returns void language sql security definer set search_path = '' as $$
  delete from lance_admin.fault_reports r where r.received_at<now()-interval '90 days';
  delete from lance_admin.report_days d where d.day<today;
$$;

-- Devolve: sent (recebido), repeated (já estava aqui), daily (os 10 de hoje acabaram) ou full (limite geral ou da rede hoje).
create function public.lance_report_fault(sender_code uuid, report jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := auth.uid();
  staff boolean;
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  day_start timestamptz := (today::timestamp at time zone 'America/Sao_Paulo');
  field text;
  item jsonb;
  headers jsonb;
  origin text;
  origin_code bytea;
  origin_total integer;
  kept uuid;
begin
  if sender_code is null or report is null or jsonb_typeof(report)<>'object' or octet_length(report::text)>24000
      or exists(select 1 from jsonb_object_keys(report) k where k not in
        ('v','id','origem','passou','total','versao','aparelho','sistema','navegador','idioma','falhas'))
      or report->'v' is distinct from '1'::jsonb or replace(report::text,'\\','') ~ '\\u00(0[0-8bcef]|1[0-9a-f])' then
    raise exception using errcode='22023', message='Aviso inválido.';
  end if;
  foreach field in array array['id','origem','versao','aparelho','sistema','navegador','idioma'] loop
    if jsonb_typeof(report->field) is distinct from 'string' then
      raise exception using errcode='22023', message='Aviso inválido.';
    end if;
  end loop;
  if (report ? 'passou')<>(report->>'origem'='test') or (report ? 'total')<>(report->>'origem'='test')
      or report ? 'passou' and (coalesce(report->>'passou','') !~ '^[0-9]{1,3}$' or coalesce(report->>'total','') !~ '^[0-9]{1,3}$')
      or jsonb_typeof(report->'falhas') is distinct from 'array' then
    raise exception using errcode='22023', message='Aviso inválido.';
  end if;
  if jsonb_array_length(report->'falhas') not between (case when report->>'origem'='test' then 0 else 1 end) and 20 then
    raise exception using errcode='22023', message='Aviso inválido.';
  end if;
  for item in select x from jsonb_array_elements(report->'falhas') x loop
    if jsonb_typeof(item)<>'object' or exists(select 1 from jsonb_object_keys(item) k where k not in ('tipo','nome','onde','detalhe','vezes','dia'))
        or jsonb_typeof(item->'tipo') is distinct from 'string' or jsonb_typeof(item->'nome') is distinct from 'string'
        or jsonb_typeof(item->'onde') is distinct from 'string' or jsonb_typeof(item->'detalhe') is distinct from 'string'
        or (item->>'tipo'='test')<>(report->>'origem'='test')
        or coalesce(item->>'vezes','') !~ '^[1-9][0-9]{0,3}$' or coalesce(item->>'dia','') !~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then
      raise exception using errcode='22023', message='Aviso inválido.';
    end if;
  end loop;

  perform pg_catalog.pg_advisory_xact_lock(1790492372);
  perform lance_admin.prune_faults(today);
  if exists(select 1 from lance_admin.fault_reports r where r.sender=sender_code and r.request=report->>'id') then
    return jsonb_build_object('status','repeated');
  end if;
  staff := identity is not null and (exists(select 1 from lance_admin.owner o where o.user_id=identity)
    or exists(select 1 from lance_admin.members m where m.user_id=identity));
  -- Os testes do app são da equipe: de fora, não entram.
  if report->>'origem'='test' and not staff then
    raise exception using errcode='42501', message='Sem acesso.';
  end if;
  if 100<=(select count(*) from lance_admin.fault_reports r where r.sender=sender_code and r.received_at>=day_start) then
    return jsonb_build_object('status','daily');
  end if;
  if not staff then
    if 10<=(select count(*) from lance_admin.fault_reports r where r.sender=sender_code and r.received_at>=day_start) then
      return jsonb_build_object('status','daily');
    end if;
    if 500<=(select count(*) from lance_admin.fault_reports r where not r.team and r.received_at>=day_start) then
      return jsonb_build_object('status','full');
    end if;
    headers := nullif(current_setting('request.headers',true),'')::jsonb;
    origin := coalesce(headers->>'cf-connecting-ip',btrim(split_part(headers->>'x-forwarded-for',',',1)),'');
    insert into lance_admin.report_days(day,secret)
      values(today,uuid_send(gen_random_uuid())||uuid_send(gen_random_uuid())) on conflict do nothing;
    select sha256(d.secret||convert_to('fault:'||origin,'UTF8')) into origin_code from lance_admin.report_days d where d.day=today;
    insert into lance_admin.fault_origins as o(day,code,total) values(today,origin_code,1)
      on conflict (day,code) do update set total=o.total+1 returning o.total into origin_total;
    if origin_total>40 then
      return jsonb_build_object('status','full');
    end if;
  end if;

  begin
    insert into lance_admin.fault_reports(sender,request,team,source,passed,total,app_version,device,system,browser,language)
      values(sender_code,report->>'id',staff,report->>'origem',(report->>'passou')::integer,(report->>'total')::integer,report->>'versao',
        btrim(report->>'aparelho'),btrim(report->>'sistema'),btrim(report->>'navegador'),report->>'idioma') returning id into kept;
    insert into lance_admin.faults(report,kind,name,place,detail,times,seen_on)
      select kept,x->>'tipo',btrim(x->>'nome'),btrim(x->>'onde'),btrim(x->>'detalhe'),(x->>'vezes')::integer,
        -- o relógio do aparelho pode estar errado: nunca depois de amanhã nem antes de 90 dias
        least(greatest((x->>'dia')::date,today-90),today+1)
        from jsonb_array_elements(report->'falhas') x;
  exception when check_violation or not_null_violation or datetime_field_overflow or invalid_datetime_format then
    raise exception using errcode='22023', message='Aviso inválido.';
  end;
  return jsonb_build_object('status','sent');
end
$$;

-- Falhas iguais juntas, as que mais gente viu primeiro. O número de quem mandou nunca sai daqui, só quantos foram.
create function public.lance_admin_faults(queue_state text default 'new', only_version text default null, page integer default 0)
returns table (kind text, name text, place text, total bigint, people bigint, first_on date, last_on date, versions text[], devices text[], samples jsonb, ids uuid[])
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  if queue_state is null or queue_state not in ('new','resolved') or page is null or page not between 0 and 1000
      or only_version is not null and char_length(only_version)>20 then
    raise exception using errcode='22023', message='Consulta inválida.';
  end if;
  perform lance_admin.prune_faults((now() at time zone 'America/Sao_Paulo')::date);
  return query
    with grouped as (
      select f.kind,f.name,f.place,sum(f.times)::bigint as total,count(distinct r.sender) as people,min(f.seen_on) as first_on,max(f.seen_on) as last_on,
          (array_agg(distinct r.app_version))[1:20] as versions,(array_agg(distinct concat_ws(' · ',nullif(r.device,''),nullif(r.system,''))))[1:20] as devices,
          (array_agg(f.id order by r.received_at desc,f.id))[1:200] as ids
        from lance_admin.faults f join lance_admin.fault_reports r on r.id=f.report
        where f.state=queue_state and (only_version is null or r.app_version=only_version)
        group by f.kind,f.name,f.place order by people desc,total desc,last_on desc,f.kind,f.name,f.place limit 25 offset page*25
    )
    select g.kind,g.name,g.place,g.total,g.people,g.first_on,g.last_on,g.versions,g.devices,
      (select jsonb_agg(to_jsonb(x)) from (
        select f.detail,f.times,f.seen_on,r.app_version,r.device,r.system,r.browser,r.team
          from lance_admin.faults f join lance_admin.fault_reports r on r.id=f.report
          where f.id=any(g.ids) order by r.received_at desc,f.id limit 5) x),g.ids
      from grouped g order by g.people desc,g.total desc,g.last_on desc,g.kind,g.name,g.place;
end
$$;

-- Os últimos testes do app que a equipe rodou, também os que passaram inteiros.
create function public.lance_admin_test_runs()
returns table (received_at timestamptz, app_version text, device text, system text, passed integer, total integer, failed text[])
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  return query select r.received_at,r.app_version,r.device,r.system,r.passed,r.total,
      coalesce((select array_agg(f.name order by f.name) from lance_admin.faults f where f.report=r.id),array[]::text[])
    from lance_admin.fault_reports r where r.source='test' order by r.received_at desc limit 30;
end
$$;

create function public.lance_admin_decide_faults(targets uuid[], next_state text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  changed integer;
begin
  select a.actor into identity from lance_admin.require_access('community.review') a;
  if targets is null or cardinality(targets) not between 1 and 200 or array_position(targets,null) is not null
      or next_state is null or next_state not in ('new','resolved') then
    raise exception using errcode='22023', message='Decisão inválida.';
  end if;
  update lance_admin.faults f set state=next_state,decided_at=case when next_state<>'new' then now() end
    where f.id=any(targets) and f.state<>next_state;
  get diagnostics changed = row_count;
  if changed>0 then
    insert into lance_admin.audit(actor,action,subject,details)
      values(identity,'fault.review',targets[1],jsonb_build_object('state',next_state,'total',changed));
  end if;
  return changed;
end
$$;

create function public.lance_admin_faults_waiting()
returns bigint language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  return (select count(*) from (select distinct f.kind,f.name,f.place from lance_admin.faults f where f.state='new') x);
end
$$;

revoke all on function lance_admin.prune_faults(date),public.lance_report_fault(uuid,jsonb),public.lance_admin_faults(text,text,integer),
  public.lance_admin_test_runs(),public.lance_admin_decide_faults(uuid[],text),public.lance_admin_faults_waiting() from public,anon,authenticated,service_role;
grant execute on function public.lance_report_fault(uuid,jsonb) to anon,authenticated;
grant execute on function public.lance_admin_faults(text,text,integer),public.lance_admin_test_runs(),public.lance_admin_decide_faults(uuid[],text),
  public.lance_admin_faults_waiting() to authenticated;
notify pgrst, 'reload schema';
commit;
