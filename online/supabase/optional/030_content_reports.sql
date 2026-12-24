-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no servidor do LanceMate em 24/12/2026: não aplique de novo ali. Fica fora das migrações automáticas de propósito.
-- Exige 019, 022, 025 e 026. Funciona com ou sem a 028.
-- Relatos de problema no conteúdo (xadrez e inglês), de quem tem ou não tem conta.
-- Quem está de fora só consegue acrescentar: ninguém lê, muda ou apaga, nem o próprio relato.
-- O que fica guardado de quem mandou: um número aleatório que o app cria só para os relatos. Não há nome, conta, e-mail,
-- aparelho nem endereço. Para conter abuso, o endereço vira um código embaralhado com um segredo que muda e é apagado todo dia.
begin;

create table lance_admin.content_reports (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null,
  request text not null check (request ~ '^[a-f0-9]{16}$'),
  team boolean not null,
  course text not null check (course in ('xadrez','ingles')),
  unit text not null check (char_length(unit)<=8),
  item text not null check (char_length(item) between 1 and 160),
  part text not null check (char_length(part)<=160),
  category text not null check (category in ('resposta','portugues','ingles','desenho','som','outro',
    'texto','traducao','conceito','posicao','solucao','incompleto','acessibilidade','creditos')),
  excerpt text not null check (char_length(excerpt)<=300),
  expected text not null check (char_length(expected)<=300),
  note text not null check (char_length(note)<=500),
  answer text check (char_length(answer) between 1 and 300),
  app_version text not null check (char_length(app_version)<=20),
  language text not null check (language in ('pt-BR','en','es')),
  received_at timestamptz not null default now(),
  state text not null default 'new' check (state in ('new','resolved','declined')),
  decided_at timestamptz,
  unique (sender,request),
  -- A resposta do aluno só existe quando ele disse que ela estava certa.
  check (answer is null or category='resposta'),
  check ((state='new')=(decided_at is null))
);
create index content_reports_queue on lance_admin.content_reports(state,course,item,part);
create index content_reports_newest on lance_admin.content_reports(received_at);
create index content_reports_decided on lance_admin.content_reports(decided_at) where decided_at is not null;

create table lance_admin.report_blocks (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null unique,
  reason text not null check (char_length(reason) between 1 and 300),
  until timestamptz,
  created_at timestamptz not null default now()
);

create table lance_admin.report_days (
  day date primary key,
  secret bytea not null
);
create table lance_admin.report_origins (
  day date not null references lance_admin.report_days(day) on delete cascade,
  code bytea not null,
  total integer not null,
  primary key (day,code)
);

alter table lance_admin.content_reports enable row level security;
alter table lance_admin.report_blocks enable row level security;
alter table lance_admin.report_days enable row level security;
alter table lance_admin.report_origins enable row level security;
revoke all on lance_admin.content_reports,lance_admin.report_blocks,lance_admin.report_days,lance_admin.report_origins
  from public,anon,authenticated,service_role;

-- O que já foi resolvido some depois de 180 dias; os códigos de origem, no dia seguinte.
create function lance_admin.prune_content_reports(today date)
returns void language sql security definer set search_path = '' as $$
  delete from lance_admin.content_reports r where r.decided_at<now()-interval '180 days';
  delete from lance_admin.report_days d where d.day<today;
  delete from lance_admin.report_blocks b where b.until<now()-interval '180 days';
$$;

-- Devolve: sent (recebido), repeated (já estava aqui), daily (os 5 de hoje acabaram), full (limite geral de hoje) ou blocked.
create function public.lance_report_content(sender_code uuid, report jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := auth.uid();
  staff boolean;
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  day_start timestamptz := (today::timestamp at time zone 'America/Sao_Paulo');
  field text;
  headers jsonb;
  origin text;
  origin_code bytea;
  origin_total integer;
  blocked lance_admin.report_blocks;
begin
  if sender_code is null or report is null or jsonb_typeof(report)<>'object' or octet_length(report::text)>12000
      or exists(select 1 from jsonb_object_keys(report) k where k not in
        ('v','id','curso','unidade','item','parte','categoria','trecho','esperado','texto','resposta','versao','idioma'))
      or report->'v' is distinct from '1'::jsonb then
    raise exception using errcode='22023', message='Relato inválido.';
  end if;
  foreach field in array array['id','curso','unidade','item','parte','categoria','trecho','esperado','texto','versao','idioma'] loop
    if jsonb_typeof(report->field) is distinct from 'string' then
      raise exception using errcode='22023', message='Relato inválido.';
    end if;
  end loop;
  if report ? 'resposta' and jsonb_typeof(report->'resposta')<>'string' or replace(report::text,'\\','') ~ '\\u00(0[0-8bcef]|1[0-9a-f])' then
    raise exception using errcode='22023', message='Relato inválido.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(1790492371);
  perform lance_admin.prune_content_reports(today);
  if exists(select 1 from lance_admin.content_reports r where r.sender=sender_code and r.request=report->>'id') then
    return jsonb_build_object('status','repeated');
  end if;
  staff := identity is not null and (exists(select 1 from lance_admin.owner o where o.user_id=identity)
    or exists(select 1 from lance_admin.members m where m.user_id=identity));
  if not staff then
    select b.* into blocked from lance_admin.report_blocks b
      where b.sender=sender_code and (b.until is null or b.until>now());
    if found then
      return jsonb_build_object('status','blocked','until',blocked.until);
    end if;
    if 5<=(select count(*) from lance_admin.content_reports r
        where r.sender=sender_code and not r.team and r.received_at>=day_start) then
      return jsonb_build_object('status','daily');
    end if;
    if 500<=(select count(*) from lance_admin.content_reports r where not r.team and r.received_at>=day_start) then
      return jsonb_build_object('status','full');
    end if;
    -- Trocar o número aleatório não basta para mandar sem fim: a mesma rede tem 40 por dia, o bastante para uma escola.
    headers := nullif(current_setting('request.headers',true),'')::jsonb;
    origin := coalesce(headers->>'cf-connecting-ip',btrim(split_part(headers->>'x-forwarded-for',',',1)),'');
    insert into lance_admin.report_days(day,secret)
      values(today,uuid_send(gen_random_uuid())||uuid_send(gen_random_uuid())) on conflict do nothing;
    select sha256(d.secret||convert_to(origin,'UTF8')) into origin_code from lance_admin.report_days d where d.day=today;
    insert into lance_admin.report_origins as o(day,code,total) values(today,origin_code,1)
      on conflict (day,code) do update set total=o.total+1 returning o.total into origin_total;
    if origin_total>40 then
      return jsonb_build_object('status','full');
    end if;
  end if;

  begin
    insert into lance_admin.content_reports(sender,request,team,course,unit,item,part,category,excerpt,expected,note,answer,app_version,language)
      values(sender_code,report->>'id',staff,report->>'curso',report->>'unidade',btrim(report->>'item'),report->>'parte',
        report->>'categoria',btrim(report->>'trecho'),btrim(report->>'esperado'),btrim(report->>'texto'),
        nullif(btrim(report->>'resposta'),''),report->>'versao',report->>'idioma');
  exception when check_violation or not_null_violation then
    raise exception using errcode='22023', message='Relato inválido.';
  end;
  return jsonb_build_object('status','sent');
end
$$;

-- Um item por linha, os mais repetidos primeiro. O número de quem mandou nunca sai daqui: só quantos relatos a mesma pessoa fez.
create function public.lance_admin_content_reports(queue_state text default 'new', only_course text default null, page integer default 0)
returns table (course text, unit text, item text, part text, total bigint, people bigint, last_at timestamptz, reports jsonb)
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  if queue_state is null or queue_state not in ('new','resolved','declined') or page is null or page not between 0 and 1000
      or only_course is not null and only_course not in ('xadrez','ingles') then
    raise exception using errcode='22023', message='Consulta inválida.';
  end if;
  perform lance_admin.prune_content_reports((now() at time zone 'America/Sao_Paulo')::date);
  return query
    with grouped as (
      select r.course,max(r.unit) as unit,r.item,r.part,count(*) as total,count(distinct r.sender) as people,max(r.received_at) as last_at
        from lance_admin.content_reports r where r.state=queue_state and (only_course is null or r.course=only_course)
        group by r.course,r.item,r.part order by total desc,last_at desc,r.course,r.item,r.part limit 25 offset page*25
    )
    select g.course,g.unit,g.item,g.part,g.total,g.people,g.last_at,
      (select jsonb_agg(to_jsonb(x) order by x.received_at desc,x.id) from (
        select r.id,r.category,r.excerpt,r.expected,r.note,r.answer,r.app_version,r.language,r.received_at,r.team,
          (select count(*) from lance_admin.content_reports s where s.sender=r.sender) as same_person,
          b.id as block_id,b.until as blocked_until
          from lance_admin.content_reports r left join lance_admin.report_blocks b
            on b.sender=r.sender and (b.until is null or b.until>now())
          where r.state=queue_state and (r.course,r.item,r.part)=(g.course,g.item,g.part)
          order by r.received_at desc,r.id limit 30) x)
      from grouped g order by g.total desc,g.last_at desc,g.course,g.item,g.part;
end
$$;

-- Resolver, dizer que não procede ou reabrir, um ou vários de uma vez. Dá para desfazer, então não pede o autenticador de novo.
create function public.lance_admin_decide_content(targets uuid[], next_state text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  changed integer;
begin
  select a.actor into identity from lance_admin.require_access('community.review') a;
  if targets is null or cardinality(targets) not between 1 and 200 or array_position(targets,null) is not null
      or next_state is null or next_state not in ('new','resolved','declined') then
    raise exception using errcode='22023', message='Decisão inválida.';
  end if;
  update lance_admin.content_reports r set state=next_state,decided_at=case when next_state<>'new' then now() end
    where r.id=any(targets) and r.state<>next_state;
  get diagnostics changed = row_count;
  if changed>0 then
    insert into lance_admin.audit(actor,action,subject,details)
      values(identity,'content.review',targets[1],jsonb_build_object('state',next_state,'total',changed));
  end if;
  return changed;
end
$$;

-- Só impede novos relatos. Estudar, jogar e a conta continuam iguais. Nunca é automático.
create function public.lance_admin_block_reporter(target uuid, reason text, days integer default null)
returns uuid language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  identity uuid;
  origin lance_admin.content_reports;
  explanation text := btrim(lance_admin_block_reporter.reason);
  block uuid;
begin
  select a.actor into identity from lance_admin.require_access('community.review',true) a;
  if explanation is null or char_length(explanation) not between 1 and 300 or lance_admin_block_reporter.days not between 1 and 365 then
    raise exception using errcode='22023', message='Confira o motivo e o prazo.';
  end if;
  select r.* into origin from lance_admin.content_reports r where r.id=target;
  if not found then
    raise exception using errcode='P0404', message='Relato indisponível.';
  end if;
  if origin.team then
    raise exception using errcode='P0422', message='Este relato é da equipe.';
  end if;
  insert into lance_admin.report_blocks(sender,reason,until) values(origin.sender,explanation,now()+make_interval(days=>lance_admin_block_reporter.days))
    on conflict (sender) do update set reason=excluded.reason,until=excluded.until,created_at=now() returning id into block;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'content.block',block,jsonb_build_object('reason',explanation,'days',lance_admin_block_reporter.days));
  return block;
end
$$;

create function public.lance_admin_unblock_reporter(target uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
begin
  select a.actor into identity from lance_admin.require_access('community.review',true) a;
  delete from lance_admin.report_blocks b where b.id=target;
  if not found then return false; end if;
  insert into lance_admin.audit(actor,action,subject) values(identity,'content.unblock',target);
  return true;
end
$$;

create function public.lance_admin_report_blocks()
returns table (id uuid, reason text, until timestamptz, created_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  return query select b.id,b.reason,b.until,b.created_at from lance_admin.report_blocks b
    where b.until is null or b.until>now() order by b.created_at desc limit 200;
end
$$;

create function public.lance_admin_content_waiting()
returns bigint language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('community.review');
  return (select count(*) from lance_admin.content_reports r where r.state='new');
end
$$;

revoke all on function lance_admin.prune_content_reports(date),public.lance_report_content(uuid,jsonb),
  public.lance_admin_content_reports(text,text,integer),public.lance_admin_decide_content(uuid[],text),
  public.lance_admin_block_reporter(uuid,text,integer),public.lance_admin_unblock_reporter(uuid),
  public.lance_admin_report_blocks(),public.lance_admin_content_waiting() from public,anon,authenticated,service_role;
grant execute on function public.lance_report_content(uuid,jsonb) to anon,authenticated;
grant execute on function public.lance_admin_content_reports(text,text,integer),public.lance_admin_decide_content(uuid[],text),
  public.lance_admin_block_reporter(uuid,text,integer),public.lance_admin_unblock_reporter(uuid),
  public.lance_admin_report_blocks(),public.lance_admin_content_waiting() to authenticated;
commit;
