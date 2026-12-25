-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 047. Apaga a cópia dos dias de estudo na conta; os de cada aparelho continuam nele.
begin;
drop function public.lance_days_sync(uuid,text,integer,jsonb);
drop table public.study_days;
commit;
