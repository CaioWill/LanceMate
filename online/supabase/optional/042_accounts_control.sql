-- SPDX-License-Identifier: AGPL-3.0-only
-- Contas novas no painel do dono, e o freio da cópia do progresso. Exige 032 e 041. Fora das migrações automáticas de propósito.
-- Não abre nem fecha nada: mostra como está, e só o dono muda, com o código do autenticador.
begin;

-- Cada conta pode guardar até 1 MB de progresso. Perto do fim do banco, a cópia que cresce espera; ler, diminuir e apagar continuam.
-- O progresso segue no aparelho.
alter table lance_admin.signup_rules add column pause_at bigint not null default 420000000 check (pause_at>0);

create function lance_admin.pause_growing_copy()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op='UPDATE' then
    if octet_length(new.payload::text)<=octet_length(old.payload::text) then return null; end if;
  end if;
  if pg_catalog.pg_database_size(pg_catalog.current_database())>=(select r.pause_at from lance_admin.signup_rules r) then
    raise exception using errcode='P0001', message='A cópia na conta está em pausa.';
  end if;
  return null;
end
$$;
create trigger lance_pause_copy after insert or update of payload on public.account_sync
  for each row execute function lance_admin.pause_growing_copy();
create trigger lance_pause_copy after insert or update of payload on public.english_progress
  for each row execute function lance_admin.pause_growing_copy();

create function lance_admin.signups_now()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('google',r.google,'email',r.email,
    'today',(select count(*) from auth.users u where u.email_confirmed_at is not null
      and u.created_at>=pg_catalog.date_trunc('day',now(),'America/Sao_Paulo')),
    'hour',(select count(*) from lance_admin.signup_admissions a where a.at>now()-interval '1 hour'),'hourly',r.hourly,
    'day',(select count(*) from lance_admin.signup_admissions a where a.at>now()-interval '1 day'),'daily',r.daily,
    'email_hour',(select count(*) from lance_admin.signup_admissions a where a.at>now()-interval '1 hour' and a.provider='email'),'email_hourly',r.email_hourly,
    'full',pg_catalog.pg_database_size(pg_catalog.current_database())>=r.full_at)
  from lance_admin.signup_rules r;
$$;

create function public.lance_admin_signups()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('staff.manage') a where a.member_role='owner';
  if not found then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  return lance_admin.signups_now();
end
$$;

-- Diz como quer deixar cada jeito e como estava na tela: se outra pessoa mudou antes, nada muda.
create function public.lance_admin_signups_set(open_google boolean, open_email boolean, seen_google boolean, seen_email boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid;
  rules lance_admin.signup_rules;
begin
  select a.actor into identity from lance_admin.require_access('staff.manage',true) a where a.member_role='owner';
  if identity is null then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if open_google is null or open_email is null or seen_google is null or seen_email is null then
    raise exception using errcode='22023', message='Escolha inválida.';
  end if;
  select * into strict rules from lance_admin.signup_rules for update;
  -- Fechar vale sempre: numa pressa, a tela pode estar velha.
  if (open_google or open_email) and (rules.google,rules.email) is distinct from (seen_google,seen_email) then
    raise exception using errcode='P0409', message='O cadastro mudou antes.';
  end if;
  update lance_admin.signup_rules set google=open_google,email=open_email;
  insert into lance_admin.audit(actor,action,subject,details)
    values(identity,'signup.rules',identity,jsonb_build_object('before',jsonb_build_object('google',rules.google,'email',rules.email),
      'after',jsonb_build_object('google',open_google,'email',open_email)));
  return lance_admin.signups_now();
end
$$;

revoke all on function lance_admin.pause_growing_copy(),lance_admin.signups_now() from public,anon,authenticated,service_role;
revoke all on function public.lance_admin_signups(),public.lance_admin_signups_set(boolean,boolean,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_signups(),public.lance_admin_signups_set(boolean,boolean,boolean,boolean) to authenticated;
commit;

-- Para voltar atrás: 042_accounts_control.down.sql
