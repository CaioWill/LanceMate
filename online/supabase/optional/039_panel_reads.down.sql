-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 039: as seis leituras voltam a STABLE (e a cair pela API).
begin;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as nome from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.provolatile='v' and p.proname in ('lance_admin_pending','lance_admin_names','lance_admin_find',
      'lance_admin_report_queue','lance_admin_measures','lance_admin_measure_replies')
  loop execute 'alter function '||f.nome||' stable'; end loop;
end $$;
notify pgrst, 'reload schema';
commit;
