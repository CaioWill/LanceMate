-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA: não aplicada em servidor nenhum. Fica fora das migrações automáticas de propósito.
-- O painel de capacidade passa a medir sozinho os pedidos ao servidor e as contas ativas, que antes o proprietário digitava.
-- A função "rooms" soma por amostra: um pedido em vinte grava vinte. Só um número por dia: nada de quem pediu.
-- O ciclo de cobrança do provedor não é conhecido aqui; a soma é dos últimos 30 dias. Precisa da 027.
begin;
create table lance_capacity.calls (day date primary key, amount bigint not null check(amount>=0));
alter table lance_capacity.calls enable row level security;
revoke all on lance_capacity.calls from public,anon,authenticated,service_role;

create function public.lance_count_calls(amount integer) returns void
language plpgsql security definer set search_path='' as $$
begin
  if amount is null or amount not between 1 and 1000 then raise exception using errcode='22023',message='Contagem inválida.'; end if;
  insert into lance_capacity.calls as c(day,amount) values((statement_timestamp() at time zone 'utc')::date,lance_count_calls.amount)
    on conflict(day) do update set amount=c.amount+excluded.amount;
end $$;
revoke all on function public.lance_count_calls(integer) from public,anon,authenticated;
grant execute on function public.lance_count_calls(integer) to service_role;

-- O que foi digitado na mão sai: a próxima coleta mede.
delete from lance_capacity.sample where resource_id in ('edge_invocations','mau');
update lance_capacity.resource set source_kind='local',window_kind='rolling',interval_minutes=60 where id in ('edge_invocations','mau');

create or replace function lance_capacity.collect_local() returns void
language plpgsql security definer set search_path='' as $$
declare r lance_capacity.resource; amount bigint; measured timestamptz:=statement_timestamp();
begin
 if not pg_catalog.pg_try_advisory_xact_lock(76012,1) then return; end if;
 delete from lance_capacity.calls where day<(measured at time zone 'utc')::date-60;
 for r in select * from lance_capacity.resource order by id loop
  if r.source_kind='local' and not exists(select 1 from lance_capacity.sample s where s.resource_id=r.id
      and s.observed_at>measured-make_interval(mins=>r.interval_minutes)) then
   case r.id
    when 'database' then select pg_catalog.pg_database_size(current_database()) into amount;
    when 'history_segments' then select used_bytes into amount from public.account_history_budget where singleton;
    when 'registered' then select count(*) into amount from auth.users;
    when 'postgres_connections' then select numbackends into amount from pg_catalog.pg_stat_database where datname=current_database();
    when 'player_logical_bytes' then
      select coalesce((select sum(octet_length(payload::text)) from public.account_sync),0)
       +coalesce((select used_bytes from public.account_history_budget where singleton),0)
       +coalesce((select sum(pg_catalog.pg_column_size(p)) from public.player_profiles p),0)
       +coalesce((select sum(pg_catalog.pg_column_size(u)) from auth.users u),0) into amount;
    when 'edge_invocations' then select coalesce(sum(c.amount),0) into amount from lance_capacity.calls c where c.day>(measured at time zone 'utc')::date-30;
    when 'mau' then select count(distinct s.user_id) into amount from auth.sessions s where greatest(s.updated_at,s.refreshed_at at time zone 'utc')>measured-interval '30 days';
    else amount:=null;
   end case;
   perform lance_capacity.put_sample(r.id,amount,measured,null,null,'local_sql');
  else perform lance_capacity.evaluate(r.id);
  end if;
 end loop;
end $$;
revoke all on function lance_capacity.collect_local() from public,anon,authenticated,service_role;
commit;

-- Para voltar atrás: 049_calls_count.down.sql
