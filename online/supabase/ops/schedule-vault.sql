-- SPDX-License-Identifier: AGPL-3.0-only
-- Requires optional/053_vault.sql, pg_cron, http and the function "rooms" with vault-files.mjs. Write the address of the project in place of PROJECT.
-- Every hour, only when there is something to throw away: files replaced, licences that expired, reserves older than 7 days and accounts that left.
create extension if not exists http with schema extensions;
select cron.schedule('lance-vault','23 * * * *',$$
  select r.status from extensions.http(('POST','https://PROJECT.supabase.co/functions/v1/rooms?sweep=1',
    array[extensions.http_header('X-Lance-Sweep',(select v.sweep_key::text from lance_vault.rules v))],'application/json','{}')::extensions.http_request) r
  where exists(select 1 from public.lance_vault_sweep(null,1))
$$);
