-- SPDX-License-Identifier: AGPL-3.0-only
-- Quem apoia: o selo "Patrocinador", as duas conquistas, de onde veio cada doação e os avisos do GitHub Sponsors. Exige 035 e 044.
-- Fora das migrações automáticas de propósito. Nada aqui abre função nenhuma do app: é só reconhecimento.
-- Do pedido de selo ficam o caminho, o tipo e o dia, até a decisão. Do GitHub ficam um código embaralhado, o valor e a data. Nunca um nome.
begin;

-- ---- De onde veio, e o dólar
alter table lance_admin.support_settings
  -- reais por dólar, em décimos de milésimo (54321 = R$ 5,4321). Vazio: o dono ainda não disse, e nada em dólar soma.
  add column dollar integer check (dollar between 10000 and 1000000),
  add column github_at timestamptz,
  add column asks boolean not null default true;
alter table lance_admin.support_entries drop constraint support_entries_source_check;
alter table lance_admin.support_entries add constraint support_entries_source_check check (source in ('livepix','hand','github','undo')),
  add column way text check (way in ('pix','github','other')),
  add column usd bigint check (usd between 1 and 100000000),
  add column dollar integer;

-- Cada aviso do GitHub que contou, uma vez só. "entry" vazio: esperando o dono dizer quanto vale o dólar.
create table lance_admin.support_github (
  ref text primary key check (ref ~ '^[a-f0-9]{64}$'),
  usd bigint not null check (usd between 1 and 100000000),
  at timestamptz not null default now(),
  entry uuid unique references lance_admin.support_entries(id)
);
-- As doações mensais que estão valendo. O GitHub avisa quando começam, mudam e acabam, e não avisa a cada mês.
create table lance_admin.support_monthly (
  ref text primary key check (ref ~ '^[a-f0-9]{64}$'),
  usd bigint not null check (usd between 1 and 100000000),
  -- o último mês que já entrou
  counted date not null,
  ended_at timestamptz
);

-- ---- O selo
create table lance_admin.sponsors (
  player_id uuid primary key references auth.users(id) on delete cascade,
  until date,
  visible boolean not null default true
);
create table lance_admin.sponsor_requests (
  player_id uuid primary key references auth.users(id) on delete cascade,
  way text not null check (way in ('pix','card')),
  kind text not null check (kind in ('once','month')),
  day date not null,
  at timestamptz not null default now()
);
-- Só para o limite: quando a conta pediu, e mais nada. Some depois de 30 dias.
create table lance_admin.sponsor_asks (
  player_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index sponsor_asks_player on lance_admin.sponsor_asks(player_id,at);
alter table lance_admin.support_github enable row level security;
alter table lance_admin.support_monthly enable row level security;
alter table lance_admin.sponsors enable row level security;
alter table lance_admin.sponsor_requests enable row level security;
alter table lance_admin.sponsor_asks enable row level security;
revoke all on lance_admin.support_github,lance_admin.support_monthly,lance_admin.sponsors,lance_admin.sponsor_requests,lance_admin.sponsor_asks
  from public,anon,authenticated,service_role;

alter table lance_admin.awards drop constraint awards_award_check;
alter table lance_admin.awards add constraint awards_award_check
  check (award in ('online','competitivo','comunidade','qualidade','legado','pioneiro','apoiador','patrocinador'));

create function lance_admin.support_today()
returns date language sql stable set search_path = '' as $$ select (now() at time zone 'America/Sao_Paulo')::date; $$;

-- O da equipe vem primeiro: um nome mostra um selo só. Passou da data, some sozinho.
create or replace function lance_admin.badge(who uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case when exists(select 1 from lance_admin.owner o where o.user_id=who) then 'owner'
    when exists(select 1 from lance_admin.members m where m.user_id=who)
      then (select case when m.role='contributor' then 'contributor' else 'team' end from lance_admin.members m where m.user_id=who)
    when exists(select 1 from lance_admin.sponsors s where s.player_id=who and s.visible and s.until>=lance_admin.support_today()) then 'sponsor' end;
$$;

-- As duas conquistas chegam ao app pelo mesmo caminho das outras que o servidor confere.
alter function public.lance_recognition(uuid) rename to recognition_before_045;
alter function public.recognition_before_045(uuid) set schema lance_admin;
revoke all on function lance_admin.recognition_before_045(uuid) from public,anon,authenticated,service_role;
create function public.lance_recognition(actor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  answer jsonb := lance_admin.recognition_before_045(actor);
begin
  return jsonb_set(answer,'{counts}',(answer->'counts')||jsonb_build_object(
    'apoiador',case when answer->'awards' ? 'apoiador' then 1 else 0 end,'patrocinador',case when answer->'awards' ? 'patrocinador' then 1 else 0 end));
end
$$;

-- ---- Quem tem conta
create function lance_admin.sponsor_me()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not exists(select 1 from auth.users u where u.id=me and u.is_anonymous is not true) then
    raise exception using errcode='42501', message='Entre na sua conta.';
  end if;
  return me;
end
$$;

create function lance_admin.sponsor_state(me uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('open',s.asks and s.shown,
    'visible',coalesce((select p.visible from lance_admin.sponsors p where p.player_id=me),true),
    'until',(select p.until from lance_admin.sponsors p where p.player_id=me and p.until>=lance_admin.support_today()),
    'request',(select jsonb_build_object('way',r.way,'kind',r.kind,'day',r.day) from lance_admin.sponsor_requests r where r.player_id=me))
  from lance_admin.support_settings s;
$$;

create function public.lance_sponsor()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  return lance_admin.sponsor_state(lance_admin.sponsor_me());
end
$$;

create function public.lance_sponsor_ask(way text, kind text, day date)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := lance_admin.sponsor_me();
begin
  if way is null or way not in ('pix','card') or kind is null or kind not in ('once','month') or day is null
      or day not between lance_admin.support_today()-60 and lance_admin.support_today()+1 then
    raise exception using errcode='22023', message='Pedido inválido.';
  end if;
  if not (select s.asks and s.shown from lance_admin.support_settings s) then
    raise exception using errcode='P0409', message='Os pedidos estão fechados.';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(45045,hashtext(me::text));
  if exists(select 1 from lance_admin.sponsor_requests r where r.player_id=me) then
    raise exception using errcode='P0409', message='Já existe um pedido.';
  end if;
  delete from lance_admin.sponsor_asks a where a.at<now()-interval '30 days';
  if (select count(*) from lance_admin.sponsor_asks a where a.player_id=me)>=3 then
    raise exception using errcode='PT429', message='Muitos pedidos. Espere alguns dias.';
  end if;
  insert into lance_admin.sponsor_asks(player_id) values(me);
  insert into lance_admin.sponsor_requests(player_id,way,kind,day) values(me,$1,$2,$3);
  return lance_admin.sponsor_state(me);
end
$$;

create function public.lance_sponsor_cancel()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := lance_admin.sponsor_me();
begin
  delete from lance_admin.sponsor_requests r where r.player_id=me;
  return lance_admin.sponsor_state(me);
end
$$;

create function public.lance_sponsor_show(visible boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := lance_admin.sponsor_me();
begin
  if $1 is null then raise exception using errcode='22023', message='Escolha inválida.'; end if;
  insert into lance_admin.sponsors as s(player_id,visible) values(me,$1) on conflict (player_id) do update set visible=excluded.visible;
  return lance_admin.sponsor_state(me);
end
$$;

-- ---- Administração, só para o dono
alter function lance_admin.support_now() rename to support_now_before_045;
create function lance_admin.support_now()
returns jsonb language sql stable security definer set search_path = '' as $$
  select lance_admin.support_now_before_045()||jsonb_build_object(
    'entries',coalesce((select jsonb_agg(x.line) from (select jsonb_build_object('id',e.id,'source',e.source,'way',e.way,'usd',e.usd,'cents',e.cents,'at',e.at,
        'undone',exists(select 1 from lance_admin.support_entries u where u.undoes=e.id)) line
      from lance_admin.support_entries e where e.source<>'undo' order by e.at desc,e.id limit 30) x),'[]'::jsonb),
    'dollar',s.dollar,
    'github',jsonb_build_object('seen',s.github_at,
      'waiting',(select coalesce(sum(g.usd),0) from lance_admin.support_github g where g.entry is null),
      'monthly',(select count(*) from lance_admin.support_monthly m where m.ended_at is null),
      'due',(select count(*) from lance_admin.support_monthly m where m.ended_at is null and m.counted<s.open_month),
      'due_usd',(select coalesce(sum(m.usd),0) from lance_admin.support_monthly m where m.ended_at is null and m.counted<s.open_month)))
  from lance_admin.support_settings s;
$$;

create function lance_admin.support_reais(usd bigint, dollar integer)
returns bigint language sql immutable set search_path = '' as $$ select greatest(round(usd::numeric*dollar/10000)::bigint,1); $$;

-- "amount" em centavos: de real, ou de dólar quando veio do GitHub, e aí com a cotação daquele dia.
create function public.lance_admin_support_gift(way text, amount bigint, dollar integer, request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  if way is null or way not in ('pix','github','other') or amount is null or amount not between 1 and 100000000 or request is null
      or (way='github') is distinct from (dollar is not null) or dollar not between 10000 and 1000000 then
    raise exception using errcode='22023', message='Valor inválido.';
  end if;
  perform public.lance_admin_support_add(case when way='github' then lance_admin.support_reais($2,$3) else $2 end,request);
  update lance_admin.support_entries e set way=$1,usd=case when $1='github' then $2 end,dollar=$3 where e.ref='hand:'||request and e.way is null;
  return lance_admin.support_now();
end
$$;

-- O que chegou do GitHub antes de o dono dizer a cotação entra agora. O que já entrou fica com a cotação de quando entrou.
create function public.lance_admin_support_dollar(dollar integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
  item record;
begin
  if $1 is null or $1 not between 10000 and 1000000 then raise exception using errcode='22023', message='Cotação inválida.'; end if;
  perform lance_admin.support_close();
  update lance_admin.support_settings s set dollar=$1 where s.one;
  for item in select * from lance_admin.support_github g where g.entry is null for update loop
    perform lance_admin.support_github_in(item.ref,item.usd);
  end loop;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'support.dollar',identity,jsonb_build_object('dollar',$1));
  return lance_admin.support_now();
end
$$;

-- As mensais que ainda não entraram neste mês, depois de o dono conferir no GitHub. Tocar duas vezes soma uma só.
create function public.lance_admin_support_month()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
  opened date;
  rate integer;
  total integer;
begin
  perform lance_admin.support_close();
  select s.open_month,s.dollar into opened,rate from lance_admin.support_settings s for update;
  if rate is null then raise exception using errcode='22023', message='Falta a cotação.'; end if;
  insert into lance_admin.support_entries(source,ref,cents,month,way,usd,dollar)
    select 'github','github-month:'||left(m.ref,40)||':'||opened,lance_admin.support_reais(m.usd,rate),opened,'github',m.usd,rate
      from lance_admin.support_monthly m where m.ended_at is null and m.counted<opened on conflict (ref) do nothing;
  get diagnostics total = row_count;
  if total=0 then raise exception using errcode='P0409', message='As doações deste mês já entraram.'; end if;
  update lance_admin.support_monthly m set counted=opened where m.ended_at is null and m.counted<opened;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'support.month',identity,jsonb_build_object('total',total));
  return lance_admin.support_now();
end
$$;

create function lance_admin.sponsors_now()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('open',s.asks,
    'requests',coalesce((select jsonb_agg(x.line) from (select jsonb_build_object('person',r.player_id,'name',p.username,'way',r.way,'kind',r.kind,'day',r.day,
        'until',(select o.until from lance_admin.sponsors o where o.player_id=r.player_id)) line
      from lance_admin.sponsor_requests r left join public.player_profiles p on p.player_id=r.player_id order by r.at,r.player_id limit 50) x),'[]'::jsonb),
    -- Quem vence em 10 dias ou venceu há menos de 30.
    'ending',coalesce((select jsonb_agg(x.line) from (select jsonb_build_object('person',o.player_id,'name',p.username,'until',o.until) line
      from lance_admin.sponsors o left join public.player_profiles p on p.player_id=o.player_id
      where o.until between lance_admin.support_today()-30 and lance_admin.support_today()+10 order by o.until,o.player_id limit 50) x),'[]'::jsonb),
    'active',(select count(*) from lance_admin.sponsors o where o.until>=lance_admin.support_today()))
  from lance_admin.support_settings s;
$$;

-- Sem "stable": conferir o acesso trava uma linha, e a API abre as "stable" só para leitura.
create function public.lance_admin_sponsors()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform lance_admin.support_owner(false);
  delete from lance_admin.sponsor_asks a where a.at<now()-interval '30 days';
  return lance_admin.sponsors_now();
end
$$;

-- Confirma um pedido, ou dá direto. Sem "until" é só a conquista de quem apoiou uma vez. Com "until", também a de todo mês e o selo até o dia.
-- "asked": veio de um pedido. Se a pessoa desistiu nesse meio tempo, não ganha nada.
create function public.lance_admin_sponsor_give(person uuid, until date, asked boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  if person is null or $2 not between lance_admin.support_today() and lance_admin.support_today()+400 then
    raise exception using errcode='22023', message='Data inválida.';
  end if;
  if not exists(select 1 from auth.users u where u.id=person and u.is_anonymous is not true) then
    raise exception using errcode='P0404', message='Conta não encontrada.';
  end if;
  delete from lance_admin.sponsor_requests r where r.player_id=person;
  if asked and not found then raise exception using errcode='P0409', message='O pedido não existe mais.'; end if;
  insert into lance_admin.awards(player_id,award) values(person,'apoiador') on conflict do nothing;
  if $2 is not null then
    insert into lance_admin.awards(player_id,award) values(person,'patrocinador') on conflict do nothing;
    insert into lance_admin.sponsors as s(player_id,until) values(person,$2) on conflict (player_id) do update set until=excluded.until;
  end if;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'sponsor.give',person,'{}'::jsonb);
  return lance_admin.sponsors_now();
end
$$;

create function public.lance_admin_sponsor_refuse(person uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  delete from lance_admin.sponsor_requests r where r.player_id=person;
  if not found then raise exception using errcode='P0409', message='O pedido não existe mais.'; end if;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'sponsor.refuse',person,'{}'::jsonb);
  return lance_admin.sponsors_now();
end
$$;

-- "seen" é a data que a tela mostrava: dois toques renovam um mês só.
create function public.lance_admin_sponsor_renew(person uuid, seen date)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  update lance_admin.sponsors s set until=(greatest(s.until,lance_admin.support_today())+interval '1 month')::date where s.player_id=person and s.until=seen;
  if not found then raise exception using errcode='P0409', message='A data já tinha mudado.'; end if;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'sponsor.give',person,'{}'::jsonb);
  return lance_admin.sponsors_now();
end
$$;

-- Tira o selo antes da data. As conquistas ficam.
create function public.lance_admin_sponsor_end(person uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  update lance_admin.sponsors s set until=null where s.player_id=person and s.until is not null;
  if not found then raise exception using errcode='P0409', message='O selo já não estava valendo.'; end if;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'sponsor.end',person,'{}'::jsonb);
  return lance_admin.sponsors_now();
end
$$;

create function public.lance_admin_sponsor_open(open boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
begin
  if $1 is null then raise exception using errcode='22023', message='Escolha inválida.'; end if;
  update lance_admin.support_settings s set asks=$1 where s.one;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'sponsor.open',identity,jsonb_build_object('open',$1));
  return lance_admin.sponsors_now();
end
$$;

-- ---- Só para a função "support" do servidor
create function lance_admin.support_github_in(code text, value bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare
  made uuid;
begin
  insert into lance_admin.support_entries(source,ref,cents,month,way,usd,dollar)
    select 'github','github:'||code,lance_admin.support_reais(value,s.dollar),s.open_month,'github',value,s.dollar
      from lance_admin.support_settings s where s.dollar is not null on conflict (ref) do nothing returning id into made;
  update lance_admin.support_github g set entry=made where g.ref=code and made is not null;
end
$$;

-- "sponsorship" é a doação e "gift" é este pagamento, os dois embaralhados pela função. A assinatura do GitHub já foi conferida lá.
create function public.lance_support_github(event text, sponsorship text, gift text, usd bigint, monthly boolean, made_at timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare
  opened date;
begin
  perform lance_admin.support_close();
  -- Um aviso de cada vez.
  select s.open_month into opened from lance_admin.support_settings s for update;
  update lance_admin.support_settings s set github_at=now() where s.one;
  if event='ping' then return 'pong'; end if;
  if event is null or event not in ('created','tier_changed','cancelled') or sponsorship is null or sponsorship !~ '^[a-f0-9]{64}$'
      or usd is null or usd not between 1 and 100000000 or made_at is null or monthly is null or made_at>now()+interval '1 day' then
    raise exception using errcode='22023', message='Aviso inválido.';
  end if;
  if event='cancelled' then
    -- Guardada mesmo sem ter visto o começo: um "começou" antigo, reenviado depois, não a traz de volta.
    insert into lance_admin.support_monthly as m(ref,usd,counted,ended_at) values($2,$4,opened,now())
      on conflict (ref) do update set ended_at=now();
    return 'ended';
  end if;
  if event='tier_changed' then
    -- Só muda o valor dos próximos meses. O que foi cobrado na hora da troca o aviso não diz, e aqui não se inventa.
    if monthly then
      insert into lance_admin.support_monthly as m(ref,usd,counted) values($2,$4,opened) on conflict (ref) do update set usd=excluded.usd;
    end if;
    return 'changed';
  end if;
  if gift is null or gift !~ '^[a-f0-9]{64}$' then raise exception using errcode='22023', message='Aviso inválido.'; end if;
  if made_at<(select s.counts_from from lance_admin.support_settings s) then return 'old'; end if;
  insert into lance_admin.support_github(ref,usd) values($3,$4) on conflict (ref) do nothing;
  if not found then return 'repeated'; end if;
  perform lance_admin.support_github_in($3,$4);
  if monthly then
    insert into lance_admin.support_monthly as m(ref,usd,counted) values($2,$4,opened)
      on conflict (ref) do update set usd=excluded.usd,counted=excluded.counted,ended_at=null where m.ended_at is null or $6>m.ended_at;
  end if;
  return case when (select s.dollar from lance_admin.support_settings s) is null then 'waiting' else 'counted' end;
end
$$;

revoke all on function lance_admin.support_today(),lance_admin.sponsor_me(),lance_admin.sponsor_state(uuid),lance_admin.support_now(),
  lance_admin.support_now_before_045(),lance_admin.support_reais(bigint,integer),lance_admin.sponsors_now(),lance_admin.support_github_in(text,bigint)
  from public,anon,authenticated,service_role;
revoke all on function public.lance_recognition(uuid),public.lance_sponsor(),public.lance_sponsor_ask(text,text,date),public.lance_sponsor_cancel(),
  public.lance_sponsor_show(boolean),public.lance_admin_support_gift(text,bigint,integer,uuid),public.lance_admin_support_dollar(integer),
  public.lance_admin_support_month(),public.lance_admin_sponsors(),public.lance_admin_sponsor_give(uuid,date,boolean),public.lance_admin_sponsor_refuse(uuid),
  public.lance_admin_sponsor_renew(uuid,date),public.lance_admin_sponsor_end(uuid),public.lance_admin_sponsor_open(boolean),
  public.lance_support_github(text,text,text,bigint,boolean,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.lance_sponsor(),public.lance_sponsor_ask(text,text,date),public.lance_sponsor_cancel(),
  public.lance_sponsor_show(boolean),public.lance_admin_support_gift(text,bigint,integer,uuid),public.lance_admin_support_dollar(integer),
  public.lance_admin_support_month(),public.lance_admin_sponsors(),public.lance_admin_sponsor_give(uuid,date,boolean),public.lance_admin_sponsor_refuse(uuid),
  public.lance_admin_sponsor_renew(uuid,date),public.lance_admin_sponsor_end(uuid),public.lance_admin_sponsor_open(boolean) to authenticated;
grant execute on function public.lance_recognition(uuid),public.lance_support_github(text,text,text,bigint,boolean,timestamptz) to service_role;
commit;

-- Para voltar atrás: 045_sponsors.down.sql
