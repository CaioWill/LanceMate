-- SPDX-License-Identifier: AGPL-3.0-only
-- Requires optional/027_capacity.sql and pg_cron. Measures the local counters every 15 minutes; it calls no outside service.
select cron.schedule('lance-capacity','7-59/15 * * * *','select lance_capacity.collect_local()');
