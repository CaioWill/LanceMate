-- SPDX-License-Identifier: AGPL-3.0-only
-- Requires optional/046_dollar_rate.sql and pg_cron. Asks the Central Bank of Brazil what a dollar is worth, once a day, after it closes the rate (about 13:10 in Brasília).
-- From 14:07 to 21:07 in Brasília: the first answer of the day ends it, and the others only try again after a failure. Only two dates are sent.
create extension if not exists http with schema extensions;
select cron.schedule('lance-dollar','7 17-23,0 * * *','select lance_admin.support_rate_read()');
