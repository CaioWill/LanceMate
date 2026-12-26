-- SPDX-License-Identifier: AGPL-3.0-only
-- PROPOSTA. Desfaz a 049: os dois números voltam a ser digitados. A função "rooms" ignora a falta do contador.
begin;
create or replace function lance_capacity.collect_local() returns void
language plpgsql security definer set search_path='' as $$
declare r lance_capacity.resource; amount bigint; measured timestamptz:=statement_timestamp();
begin
 if not pg_catalog.pg_try_advisory_xact_lock(76012,1) then return; end if;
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
    else amount:=null;
   end case;
   perform lance_capacity.put_sample(r.id,amount,measured,null,null,'local_sql');
  else perform lance_capacity.evaluate(r.id);
  end if;
 end loop;
end $$;
revoke all on function lance_capacity.collect_local() from public,anon,authenticated,service_role;
delete from lance_capacity.sample where resource_id in ('edge_invocations','mau');
update lance_capacity.resource set source_kind='manual',window_kind='billing',interval_minutes=1440 where id in ('edge_invocations','mau');
drop function public.lance_count_calls(integer);
drop table lance_capacity.calls;
commit;
