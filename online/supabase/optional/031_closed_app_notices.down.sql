-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 031. Nada se perde: só saem os códigos dos celulares, que param de perguntar sozinhos.
begin;
drop function public.lance_notice_counts(text),public.lance_notice_forget(text),public.lance_notice_code();
drop table lance_admin.notice_codes;
commit;
