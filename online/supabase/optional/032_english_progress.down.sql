-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 032. Apaga a cópia do inglês na conta; o progresso de cada aparelho continua nele.
begin;
drop function public.lance_english_sync(uuid,text,integer,jsonb);
drop table public.english_progress;
commit;
