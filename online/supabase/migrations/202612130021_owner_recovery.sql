-- SPDX-License-Identifier: AGPL-3.0-only
alter table lance_admin.audit alter column actor drop not null;
alter table lance_admin.audit add constraint audit_actor_required
  check (actor is not null or action='owner.recover');

-- This recovery operation runs only through the project database operator.
-- Supabase Auth supplies the proof that the replacement account is controlled.
create function lance_admin.recover_owner(expected_owner uuid, replacement uuid, incident text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  current_owner uuid;
begin
  if expected_owner is null or replacement is null or replacement=expected_owner
      or incident is null or incident !~ '^[A-Z0-9][A-Z0-9-]{5,63}$' then
    raise exception using errcode='22023', message='Identidades ou referência de recuperação inválidas.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(1790492369);
  select user_id into current_owner from lance_admin.owner where singleton;
  if current_owner is distinct from expected_owner then
    raise exception using errcode='P0409', message='A propriedade mudou ou ainda não foi atribuída.';
  end if;

  perform 1 from auth.sessions s
    join auth.mfa_factors f on f.id=s.factor_id and f.user_id=s.user_id
    join auth.mfa_amr_claims c on c.session_id=s.id and c.authentication_method='totp'
    where s.user_id=replacement and s.aal='aal2'
      and (s.not_after is null or s.not_after>statement_timestamp())
      and f.factor_type='totp' and f.status='verified'
      and c.updated_at between statement_timestamp()-interval '5 minutes' and statement_timestamp()
    for share of s,f,c;
  if not found then
    raise exception using errcode='42501', message='A conta substituta precisa de uma sessão recente com TOTP.';
  end if;

  -- Remove all delegated permissions for both accounts before changing ownership.
  delete from lance_admin.members where user_id in (expected_owner,replacement);
  update lance_admin.owner set user_id=replacement where singleton;
  insert into lance_admin.audit(actor,action,subject,details)
    values(null,'owner.recover',replacement,jsonb_build_object(
      'previous_owner',expected_owner,'incident',incident,'database_role',session_user));
end
$$;
revoke all on function lance_admin.recover_owner(uuid,uuid,text)
  from public, anon, authenticated, service_role;
