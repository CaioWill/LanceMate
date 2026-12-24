-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 041. Antes: no painel, desligue "Allow new users to sign up" e depois o gancho Before User Created.
-- As contas já criadas continuam funcionando; o Google volta a servir só para vincular.
begin;
create or replace function lance_admin.require_google_manual_link()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if row(old.provider, old.provider_id, old.user_id)
      is distinct from row(new.provider, new.provider_id, new.user_id) then
      raise exception 'Google identity cannot be reassigned' using errcode = '42501';
    end if;
    return null;
  end if;

  -- A pending flow or a flow committed by a concurrent callback is insufficient.
  -- Only the current Auth transaction may supply both the identity and the proof.
  if not exists (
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
    raise exception 'Google identity requires authenticated PKCE linking' using errcode = '42501';
  end if;

  return null;
end;
$$;
revoke all on function lance_admin.require_google_manual_link() from public, anon, authenticated, service_role;
drop trigger lance_signup_admission on auth.identities;
drop function lance_admin.require_signup_admission();
drop function lance_admin.prune_pending_accounts();
drop function lance_admin.before_user_created(jsonb);
drop function lance_admin.signup_refused(integer,text);
revoke usage on schema lance_admin from supabase_auth_admin;
drop table lance_admin.signup_admissions,lance_admin.signup_days,lance_admin.signup_rules;
commit;
