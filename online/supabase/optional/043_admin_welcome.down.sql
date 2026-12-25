-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 043. O convite deixa de aparecer; quem já ligou o autenticador continua entrando.
drop function if exists public.lance_admin_invited();
