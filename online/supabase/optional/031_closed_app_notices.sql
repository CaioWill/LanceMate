-- SPDX-License-Identifier: AGPL-3.0-only
-- Aplicada no servidor do LanceMate em 24/12/2026: não aplique de novo ali. Fica fora das migrações automáticas de propósito.
-- Exige 003 (contatos e convites). Não depende da 028, 029 nem 030.
-- Avisos com o app fechado: o celular pergunta de tempos em tempos quantos convites e pedidos de contato esperam.
-- Ele usa um código próprio, que só serve para isso. O acesso da conta nunca é usado nem renovado em segundo plano.
-- A resposta traz só quantidades e uma marca que muda quando a lista muda; nenhum nome, sala ou conta.
begin;
create table lance_admin.notice_codes (
  seal bytea primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  used_at timestamptz not null default now()
);
create index notice_codes_owner on lance_admin.notice_codes(owner,created_at);
alter table lance_admin.notice_codes enable row level security;
revoke all on lance_admin.notice_codes from public,anon,authenticated,service_role;

-- The server keeps only the seal of the code. Five devices for each account; the oldest leaves.
create function public.lance_notice_code()
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  fresh text;
begin
  if me is null then
    raise exception using errcode='42501', message='Entre com sua conta.';
  end if;
  fresh := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('lance_notice_code '||me::text,0));
  delete from lance_admin.notice_codes c where c.used_at<now()-interval '90 days';
  delete from lance_admin.notice_codes c where c.owner=me and c.seal not in
    (select k.seal from lance_admin.notice_codes k where k.owner=me order by k.created_at desc,k.seal limit 4);
  insert into lance_admin.notice_codes(seal,owner) values(sha256(convert_to(fresh,'UTF8')),me);
  return fresh;
end
$$;

-- Whoever has the code can cancel it, also after leaving the account.
create function public.lance_notice_forget(code text)
returns void language sql security definer set search_path = '' as $$
  delete from lance_admin.notice_codes c where c.seal=sha256(convert_to(coalesce(code,''),'UTF8'));
$$;

-- null = this code is not valid any more, so the phone stops asking.
create function public.lance_notice_counts(code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid;
  answer jsonb;
begin
  if code is null or code !~ '^[a-f0-9]{64}$' then return null; end if;
  select c.owner into me from lance_admin.notice_codes c where c.seal=sha256(convert_to(code,'UTF8'));
  if me is null then return null; end if;
  update lance_admin.notice_codes c set used_at=now()
    where c.seal=sha256(convert_to(code,'UTF8')) and c.used_at<now()-interval '1 day';
  select jsonb_build_object('invites',count(*),'invite_mark',left(md5(coalesce(string_agg(i.code,',' order by i.code),'')),12))
    into answer from public.player_invites i join public.private_rooms r on r.code=i.code
    where i.recipient=me and r.status='waiting' and i.created_at>=now()-interval '1 day' and not public.lance_players_blocked(me,i.sender);
  return answer||(select jsonb_build_object('contacts',count(*),
      'contact_mark',left(md5(coalesce(string_agg(c.requested_by::text,',' order by c.requested_by),'')),12))
    from public.player_contacts c where me in (c.first_id,c.second_id) and not c.accepted and c.requested_by<>me
      and not public.lance_players_blocked(me,c.requested_by));
end
$$;
revoke all on function public.lance_notice_code(),public.lance_notice_forget(text),public.lance_notice_counts(text)
  from public,anon,authenticated,service_role;
grant execute on function public.lance_notice_code() to authenticated;
grant execute on function public.lance_notice_forget(text),public.lance_notice_counts(text) to anon,authenticated;
commit;

-- Para voltar atrás: 031_closed_app_notices.down.sql
