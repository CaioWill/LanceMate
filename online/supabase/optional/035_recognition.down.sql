-- SPDX-License-Identifier: AGPL-3.0-only
-- Desfaz a 035. Apaga as conquistas do servidor já ganhas; as do aparelho continuam.
begin;
drop function public.lance_badges(text[]),public.lance_recognition(uuid),lance_admin.badge(uuid);
drop table lance_admin.awards;
commit;
