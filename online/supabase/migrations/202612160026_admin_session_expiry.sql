-- Proposta local; numeracao de migracao reservada a Integracao.
create or replace function lance_admin.require_access(capability text, recent_totp boolean default false)
returns table (actor uuid, member_role text, permissions text[])
language plpgsql security definer set search_path = '' as $$
declare
  claims jsonb := auth.jwt();
  identity uuid := auth.uid();
  session_id uuid;
begin
  if identity is null or claims->>'aal' is distinct from 'aal2' or
      not coalesce(claims->>'session_id' ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$',false) then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  session_id := (claims->>'session_id')::uuid;
  if recent_totp and not pg_catalog.jsonb_path_exists(
      claims,'$.amr[*] ? (@.method == "totp" && @.timestamp >= $oldest && @.timestamp <= $now)',
      pg_catalog.jsonb_build_object('oldest',extract(epoch from statement_timestamp())-300,
          'now',extract(epoch from statement_timestamp()))) then
    raise exception using errcode='42501', message='Confirme novamente com o autenticador.';
  end if;

  -- Serialize protected operations with membership changes. Deleting the Auth
  -- session waits for an authorized operation already holding its row lock.
  perform pg_catalog.pg_advisory_xact_lock_shared(1790492369);
  perform 1 from auth.sessions s where s.id=session_id and s.user_id=identity
    and (s.not_after is null or s.not_after>statement_timestamp()) for share;
  if not found then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if not exists(select 1 from auth.mfa_factors f
      where f.user_id=identity and f.factor_type='totp' and f.status='verified') then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
  if exists(select 1 from lance_admin.owner o where o.user_id=identity) and
      (capability is null or capability=any(lance_admin.role_limit('owner'))) then
    return query select identity,'owner'::text,lance_admin.role_limit('owner');
    return;
  end if;

  return query select identity,m.role,m.permissions from lance_admin.members m
    where m.user_id=identity and (capability is null or capability=any(m.permissions));
  if not found then
    raise exception using errcode='42501', message='Acesso administrativo indisponível.';
  end if;
end
$$;
