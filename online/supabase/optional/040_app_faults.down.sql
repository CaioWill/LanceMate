-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 040 e apaga os avisos de falha guardados. Relatos, contas e o resto continuam.
begin;
drop function public.lance_admin_faults_waiting();
drop function public.lance_admin_decide_faults(uuid[],text);
drop function public.lance_admin_test_runs();
drop function public.lance_admin_faults(text,text,integer);
drop function public.lance_report_fault(uuid,jsonb);
drop function lance_admin.prune_faults(date);
drop table lance_admin.fault_origins;
drop table lance_admin.faults;
drop table lance_admin.fault_reports;
notify pgrst, 'reload schema';
commit;
