-- SPDX-License-Identifier: AGPL-3.0-only
-- Requires optional/041_new_accounts.sql and pg_cron. Removes sign-ups by email that nobody confirmed in two days.
select cron.schedule('lance-pending-accounts','23 * * * *','select lance_admin.prune_pending_accounts()');
