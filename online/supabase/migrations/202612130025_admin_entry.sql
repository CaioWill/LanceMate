-- SPDX-License-Identifier: AGPL-3.0-only
-- Discover only the caller's eligible authenticators. Every administrative
-- read and decision still requires the checks in lance_admin.require_access.
create function public.lance_admin_entry()
returns table (factor_id uuid)
language sql stable security definer set search_path = '' as $$
  select f.id
    from auth.mfa_factors f
    join auth.sessions s on s.user_id=f.user_id
    where f.user_id=auth.uid()
      and s.id::text=auth.jwt()->>'session_id'
      and (s.not_after is null or s.not_after>statement_timestamp())
      and f.factor_type='totp' and f.status='verified'
      and (
        exists (select 1 from lance_admin.owner o where o.user_id=f.user_id)
        or exists (select 1 from lance_admin.members m where m.user_id=f.user_id
            and m.permissions && array['reports.review','community.review','audit.read'])
      )
    order by f.id;
$$;
revoke all on function public.lance_admin_entry() from public, anon, authenticated, service_role;
grant execute on function public.lance_admin_entry() to authenticated;
