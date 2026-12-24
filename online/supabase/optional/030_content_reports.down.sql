-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 030. Apaga os relatos recebidos e os bloqueios: copie antes o que quiser guardar. O histórico da equipe continua.
begin;
drop function public.lance_report_content(uuid,jsonb),public.lance_admin_content_reports(text,text,integer),
  public.lance_admin_decide_content(uuid[],text),public.lance_admin_block_reporter(uuid,text,integer),
  public.lance_admin_unblock_reporter(uuid),public.lance_admin_report_blocks(),public.lance_admin_content_waiting(),
  lance_admin.prune_content_reports(date);
drop table lance_admin.report_origins,lance_admin.report_days,lance_admin.report_blocks,lance_admin.content_reports;
commit;
