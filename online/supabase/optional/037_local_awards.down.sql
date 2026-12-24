-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 037. Apaga a cópia das conquistas na conta; as de cada aparelho continuam nele.
begin;
drop function public.lance_awards_sync(uuid,text,integer,jsonb);
drop table public.local_awards;
commit;
