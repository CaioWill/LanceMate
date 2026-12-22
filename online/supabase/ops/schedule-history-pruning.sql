-- SPDX-License-Identifier: AGPL-3.0-only
create extension if not exists pg_cron;
select cron.schedule('lance-history-prune', '* * * * *', $job$
  select public.lance_prune_expired_history();
  delete from cron.job_run_details
  where jobid=(select jobid from cron.job where jobname='lance-history-prune' and username=current_user)
    and status in ('succeeded','failed') and end_time<now()-interval '7 days';
$job$);
