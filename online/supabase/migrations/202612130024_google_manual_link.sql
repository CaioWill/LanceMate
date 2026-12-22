-- SPDX-License-Identifier: AGPL-3.0-only
-- Depends on the Auth callback committing the new identity and its PKCE flow
-- together. The Google provider must stay disabled until this is tested on Auth.
begin;

create function lance_admin.require_google_manual_link()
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

create constraint trigger lance_google_manual_link
after insert on auth.identities
deferrable initially deferred
for each row
when (new.provider = 'google')
execute function lance_admin.require_google_manual_link();

create trigger lance_google_identity_binding
after update of provider, provider_id, user_id on auth.identities
for each row
when (old.provider = 'google' or new.provider = 'google')
execute function lance_admin.require_google_manual_link();

commit;
