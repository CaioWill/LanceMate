-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 050. O app volta a perguntar pela função, mais devagar com a página fora da vista.
begin;
drop function if exists public.lance_waiting();
commit;
