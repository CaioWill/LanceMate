-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 029. Apaga o registro de avisos e suspensões: exporte antes se quiser guardar.
begin;
drop trigger guard_suspended_seat on public.private_rooms; drop trigger guard_suspended_queue on public.match_queue;
drop function public.lance_admin_measure(uuid,integer,text,uuid),public.lance_admin_lift(uuid,text),public.lance_admin_measures(uuid),
  public.lance_my_measures(),public.lance_reply_measure(uuid,text),lance_admin.guard_suspended_seat(),
  lance_admin.guard_suspended_queue(),lance_admin.suspended_until(uuid),lance_admin.rank(uuid);
drop table lance_admin.measures;
commit;
