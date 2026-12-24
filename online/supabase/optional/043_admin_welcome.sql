-- SPDX-License-Identifier: AGPL-3.0-only
-- Quem acabou de entrar para a equipe e ainda não ligou o autenticador. Exige 025. Fora das migrações automáticas de propósito.
-- Só diz à própria pessoa qual é o papel dela, para o app mostrar o convite. Não dá acesso a nada: ler e decidir continuam em
-- lance_admin.require_access, que pede o autenticador confirmado na sessão.
create function public.lance_admin_invited()
returns table (member_role text) language sql stable security definer set search_path = '' as $$
  select m.role
    from lance_admin.members m
    where m.user_id=auth.uid()
      and m.permissions && array['reports.review','community.review','audit.read']
      and exists (select 1 from auth.sessions s where s.user_id=m.user_id and s.id::text=auth.jwt()->>'session_id'
        and (s.not_after is null or s.not_after>statement_timestamp()))
      and not exists (select 1 from auth.mfa_factors f where f.user_id=m.user_id and f.factor_type='totp' and f.status='verified');
$$;
revoke all on function public.lance_admin_invited() from public, anon, authenticated, service_role;
grant execute on function public.lance_admin_invited() to authenticated;

-- Para voltar atrás: 043_admin_welcome.down.sql
