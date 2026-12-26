-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 051. O app volta a perguntar pela função, mais devagar enquanto o aviso ao vivo funciona.
begin;
drop function if exists public.lance_look(text);
commit;
