-- SPDX-License-Identifier: AGPL-3.0-only
-- Seis leituras do painel conferem o acesso com uma trava de linha (FOR SHARE). A API abre transação só de leitura para
-- função STABLE, e nela a trava é proibida: elas caíam sempre com 25006. Passam a VOLATILE; o que cada uma faz não muda.
begin;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as nome from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.provolatile='s' and p.proname in ('lance_admin_pending','lance_admin_names','lance_admin_find',
      'lance_admin_report_queue','lance_admin_measures','lance_admin_measure_replies')
  loop execute 'alter function '||f.nome||' volatile'; end loop;
end $$;
notify pgrst, 'reload schema';
commit;
