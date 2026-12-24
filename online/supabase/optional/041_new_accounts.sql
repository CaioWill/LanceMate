-- SPDX-License-Identifier: AGPL-3.0-only
-- Contas novas. Exige 019, 024 e 025. Fica fora das migrações automáticas de propósito.
-- Entra FECHADA: aplicar este arquivo não abre nada. Ordem certa, com prova entre um passo e outro:
--   1. este arquivo; 2. no painel, Authentication -> Hooks -> Before User Created -> lance_admin.before_user_created;
--   3. no painel, ligar "Allow new users to sign up" (com as regras fechadas, tudo continua recusado);
--   4. update lance_admin.signup_rules set google=true;   e, quando quiser,   set email=true;
-- Para fechar na hora, sem mexer no app: update lance_admin.signup_rules set google=false,email=false;
begin;

-- Uma linha só. Os tetos contam contas admitidas, não tentativas.
create table lance_admin.signup_rules (
  only_row boolean primary key default true check (only_row),
  google boolean not null default false,
  email boolean not null default false,
  hourly integer not null default 60 check (hourly between 0 and 10000),
  daily integer not null default 200 check (daily between 0 and 100000),
  email_hourly integer not null default 25 check (email_hourly between 0 and 10000),
  -- Uma escola ou uma operadora de celular sai toda pelo mesmo endereço: o teto por origem não pode ser curto demais.
  origin_hourly integer not null default 15 check (origin_hourly between 0 and 10000),
  origin_daily integer not null default 40 check (origin_daily between 0 and 100000),
  -- O banco do plano grátis tem 500 MB. Acima disto, nenhuma conta nova: sobra lugar para quem já entrou.
  full_at bigint not null default 350000000 check (full_at>0)
);
insert into lance_admin.signup_rules default values;

-- Para contar: quando, por qual jeito e um código embaralhado do endereço, com um segredo que muda e é apagado todo dia.
create table lance_admin.signup_days (day date primary key, secret bytea not null);
create table lance_admin.signup_admissions (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  provider text not null check (provider in ('google','email')),
  origin bytea,
  -- O e-mail, embaralhado do mesmo jeito: liga a admissão à conta que nasce logo depois.
  person bytea not null
);
create index signup_admissions_at on lance_admin.signup_admissions(at);

alter table lance_admin.signup_rules enable row level security;
alter table lance_admin.signup_days enable row level security;
alter table lance_admin.signup_admissions enable row level security;
revoke all on lance_admin.signup_rules,lance_admin.signup_days,lance_admin.signup_admissions
  from public,anon,authenticated,service_role;

create function lance_admin.signup_refused(status integer, reason text)
returns jsonb language sql immutable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('error',pg_catalog.jsonb_build_object('http_code',status,'message',reason));
$$;

-- Chamado pelo serviço de contas antes de criar alguém. Responde {} (pode) ou {error}. Um erro aqui dentro também recusa.
create function lance_admin.before_user_created(event jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  person jsonb := event->'user';
  way text := person->'app_metadata'->>'provider';
  address text := pg_catalog.lower(coalesce(person->>'email',''));
  extra jsonb := coalesce(person->'user_metadata','{}'::jsonb);
  rules lance_admin.signup_rules;
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  source text := nullif(event->'metadata'->>'ip_address','');
  code bytea;
  day_secret bytea;
  hour_ago timestamptz := now()-interval '1 hour';
  day_ago timestamptz := now()-interval '1 day';
begin
  select * into strict rules from lance_admin.signup_rules;
  if way is null or way not in ('google','email')
      or jsonb_typeof(person->'app_metadata'->'providers') is distinct from 'array'
      or person->'app_metadata'->'providers' <> jsonb_build_array(way)
      or coalesce(person->>'phone','')<>'' or (person->>'is_anonymous') is distinct from 'false'
      or address !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' or char_length(address)>254 then
    return lance_admin.signup_refused(403,'lance_signup_refused');
  end if;
  if way='google' then
    if not rules.google then return lance_admin.signup_refused(403,'lance_signup_closed'); end if;
    if (extra->>'email_verified') is distinct from 'true' or pg_catalog.lower(coalesce(extra->>'email',''))<>address then
      return lance_admin.signup_refused(403,'lance_signup_refused');
    end if;
  else
    if not rules.email then return lance_admin.signup_refused(403,'lance_signup_closed'); end if;
    -- O app não manda nada além de e-mail e senha.
    if extra<>'{}'::jsonb then return lance_admin.signup_refused(403,'lance_signup_refused'); end if;
  end if;

  -- Uma conta por vez até contar: dois pedidos juntos não passam do teto.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('lance_signup',0));
  delete from lance_admin.signup_days d where d.day<today;
  delete from lance_admin.signup_admissions a where a.at<now()-interval '2 days';
  insert into lance_admin.signup_days(day,secret)
    values(today,pg_catalog.decode(pg_catalog.replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'hex'))
    on conflict do nothing;
  select d.secret into strict day_secret from lance_admin.signup_days d where d.day=today;
  code := pg_catalog.sha256(day_secret||pg_catalog.convert_to(source,'UTF8'));
  if pg_catalog.pg_database_size(pg_catalog.current_database())>=rules.full_at
      or (select count(*) from lance_admin.signup_admissions a where a.at>hour_ago)>=rules.hourly
      or (select count(*) from lance_admin.signup_admissions a where a.at>day_ago)>=rules.daily
      or way='email' and (select count(*) from lance_admin.signup_admissions a where a.at>hour_ago and a.provider='email')>=rules.email_hourly
      or code is not null and ((select count(*) from lance_admin.signup_admissions a where a.at>hour_ago and a.origin=code)>=rules.origin_hourly
        or (select count(*) from lance_admin.signup_admissions a where a.at>day_ago and a.origin=code)>=rules.origin_daily) then
    return lance_admin.signup_refused(429,'lance_signup_busy');
  end if;
  insert into lance_admin.signup_admissions(provider,origin,person)
    values(way,code,pg_catalog.sha256(day_secret||pg_catalog.convert_to(address,'UTF8')));
  return '{}'::jsonb;
end;
$$;
revoke all on function lance_admin.signup_refused(integer,text) from public,anon,authenticated,service_role;
revoke all on function lance_admin.before_user_created(jsonb) from public,anon,authenticated,service_role;
grant usage on schema lance_admin to supabase_auth_admin;
grant execute on function lance_admin.before_user_created(jsonb) to supabase_auth_admin;

-- A 024 só aceitava o Google como vínculo pedido por quem já entrou. Agora aceita também uma conta que nasce com ele.
-- Continua proibido o que o serviço faria sozinho: juntar o Google a uma conta que já existe só porque o e-mail é igual.
-- A conferência roda no fim da transação, com o estado que vai valer.
create or replace function lance_admin.require_google_manual_link()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if row(old.provider, old.provider_id, old.user_id)
      is distinct from row(new.provider, new.provider_id, new.user_id) then
      raise exception 'Google identity cannot be reassigned' using errcode = '42501';
    end if;
    return null;
  end if;

  if exists (
    select 1
    from auth.flow_state as flow
    where flow.user_id = new.user_id
      and flow.linking_target_id = new.user_id
      and flow.provider_type = 'google'
      and flow.authentication_method = 'oauth'
      and flow.code_challenge_method = 's256'
      and flow.auth_code_issued_at is not null
      and flow.xmin = pg_catalog.pg_current_xact_id()::xid
  ) then
    return null;
  end if;

  -- Conta que nasce agora: sem senha, sem outro jeito de entrar, nunca usada, com o e-mail que o Google confirmou.
  -- Um cadastro por e-mail que ninguém confirmou também cabe aqui: o serviço já tirou a senha e a identidade antigas dele.
  if (select rules.google from lance_admin.signup_rules as rules)
    and (new.identity_data->>'email_verified') = 'true'
    and exists (
      select 1 from auth.users as person
      where person.id = new.user_id
        and pg_catalog.lower(person.email) = pg_catalog.lower(new.identity_data->>'email')
        and person.email_confirmed_at is not null
        and coalesce(person.encrypted_password,'') = ''
        and coalesce(person.phone,'') = ''
        and not person.is_anonymous and not person.is_sso_user)
    and not exists (select 1 from auth.identities as other
      where other.user_id = new.user_id and (other.provider, other.provider_id) is distinct from (new.provider, new.provider_id))
    and not exists (select 1 from auth.sessions as used where used.user_id = new.user_id)
    and not exists (select 1 from auth.mfa_factors as factor where factor.user_id = new.user_id) then
    return null;
  end if;

  -- O app lê esta palavra para explicar: entre com e-mail e senha e vincule.
  raise exception 'lance_account_exists' using errcode = '42501';
end;
$$;
revoke all on function lance_admin.require_google_manual_link() from public, anon, authenticated, service_role;

-- Segunda trava do e-mail e senha: se o gancho for desligado sem querer, ninguém entra em vez de entrar todo mundo.
-- Vale para quem se cadastra sozinho (o serviço acabou de mandar o código); contas e convites feitos no painel passam.
create function lance_admin.require_signup_admission()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from auth.users as person
    where person.id = new.user_id and person.email_confirmed_at is null
      and person.confirmation_sent_at is not null and person.invited_at is null
      and not exists (
        select 1 from lance_admin.signup_admissions as admitted, lance_admin.signup_days as d
        where admitted.provider = 'email' and admitted.at > now()-interval '5 minutes'
          and admitted.person = pg_catalog.sha256(d.secret||pg_catalog.convert_to(pg_catalog.lower(person.email),'UTF8')))
  ) then
    raise exception 'lance_signup_closed' using errcode = '42501';
  end if;
  return null;
end;
$$;
revoke all on function lance_admin.require_signup_admission() from public,anon,authenticated,service_role;
create constraint trigger lance_signup_admission
after insert on auth.identities
deferrable initially deferred
for each row
when (new.provider = 'email')
execute function lance_admin.require_signup_admission();

-- Cadastro por e-mail que ninguém confirmou em dois dias some: não ocupa lugar nem segura o e-mail de outra pessoa.
-- Convites e contas criadas no painel não entram.
create function lance_admin.prune_pending_accounts()
returns integer language plpgsql security definer set search_path = '' as $$
declare gone integer;
begin
  delete from auth.users as person
    where person.email_confirmed_at is null and person.phone_confirmed_at is null and person.last_sign_in_at is null
      and person.invited_at is null and person.confirmation_sent_at is not null
      and person.created_at < now()-interval '2 days';
  get diagnostics gone = row_count;
  return gone;
end;
$$;
revoke all on function lance_admin.prune_pending_accounts() from public,anon,authenticated,service_role;

commit;
