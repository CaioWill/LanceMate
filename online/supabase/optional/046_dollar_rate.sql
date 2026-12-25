-- SPDX-License-Identifier: AGPL-3.0-only
-- A cotação do dólar sozinha: uma vez por dia, a PTAX de venda do Banco Central, que é oficial e sem chave. Exige 045.
-- Quem chama todo dia é ops/schedule-dollar.sql. Sem ele, ou sem resposta, continua valendo a última boa.
-- Fora das migrações automáticas de propósito.
begin;

alter table lance_admin.support_settings
  -- "dollar", da 045, é a que vale agora. Aqui: se é a automática, e de que dia ela é. Sem dia: guardada antes desta migração.
  add column rate_auto boolean not null default true,
  add column rate_day date,
  -- a última boa do Banco Central, também enquanto vale a escrita à mão, e quando ele respondeu
  add column bank_rate integer check (bank_rate between 10000 and 1000000),
  add column bank_day date,
  add column bank_at timestamptz,
  -- a que ele mandou e foi recusada por ser muito diferente. Só para o dono ver.
  add column odd_rate numeric(16,4),
  add column odd_day date;

-- Passa a valer para as próximas, e entra o que esperava uma cotação. O que já entrou não muda.
create function lance_admin.support_rate_use(rate integer, day date, auto boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  item record;
begin
  perform lance_admin.support_close();
  update lance_admin.support_settings s set dollar=$1,rate_day=$2,rate_auto=$3 where s.one;
  for item in select * from lance_admin.support_github g where g.entry is null for update loop
    perform lance_admin.support_github_in(item.ref,item.usd);
  end loop;
end
$$;

create function lance_admin.support_rate_near(rate numeric, known integer)
returns boolean language sql immutable set search_path = '' as $$ select coalesce(abs(rate-known)<=known*0.15,false); $$;

-- Lê a resposta do Banco Central. Torta, vazia, zero, velha ou a mais de 15% da que se conhece: não muda nada.
create function lance_admin.support_rate_take(answer text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  now_is lance_admin.support_settings;
  item jsonb;
  rate numeric;
  day date;
begin
  begin
    select x.value into item from jsonb_array_elements(answer::jsonb->'value') x order by x.value->>'dataHoraCotacao' desc limit 1;
    if item is null then return 'empty'; end if;
    if jsonb_typeof(item->'cotacaoVenda') is distinct from 'number' or (item->>'dataHoraCotacao') !~ '^\d{4}-\d\d-\d\d ' then return 'bad'; end if;
    rate := round((item->>'cotacaoVenda')::numeric*10000);
    day := left(item->>'dataHoraCotacao',10)::date;
  exception when others then return 'bad';
  end;
  if day is null or day not between lance_admin.support_today()-20 and lance_admin.support_today() then return 'bad'; end if;
  select * into now_is from lance_admin.support_settings s where s.one for update;
  if day<now_is.bank_day then return 'old'; end if;
  -- Perto da última do Banco Central ou da que o dono escreveu: assim ele resolve uma mudança grande de verdade.
  if rate not between 10000 and 1000000 or (coalesce(now_is.bank_rate,now_is.dollar) is not null
      and not lance_admin.support_rate_near(rate,now_is.bank_rate) and not lance_admin.support_rate_near(rate,now_is.dollar)) then
    update lance_admin.support_settings s set odd_rate=least(greatest(rate/10000,-1000000),1000000),odd_day=day,bank_at=now() where s.one;
    return 'odd';
  end if;
  update lance_admin.support_settings s set bank_rate=rate::integer,bank_day=day,bank_at=now(),odd_rate=null,odd_day=null where s.one;
  if now_is.rate_auto then perform lance_admin.support_rate_use(rate::integer,day,true); end if;
  return 'ok';
end
$$;

-- Uma vez por dia. As outras chamadas do mesmo dia só servem se o Banco Central não respondeu na primeira.
-- Pede os últimos 15 dias e fica com o mais novo: em fim de semana e feriado, é o último dia útil. Só as datas saem daqui.
create function lance_admin.support_rate_read()
returns text language plpgsql security definer set search_path = '' as $$
declare
  today date := lance_admin.support_today();
  code integer;
  content text;
begin
  if exists(select 1 from lance_admin.support_settings s where (s.bank_at at time zone 'America/Sao_Paulo')::date=today) then return 'done'; end if;
  begin
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS','20000');
    select r.status,r.content into code,content from extensions.http_get('https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/'
      ||'CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial=%27'||to_char(today-15,'MM-DD-YYYY')
      ||'%27&@dataFinalCotacao=%27'||to_char(today,'MM-DD-YYYY')||'%27&$orderby=dataHoraCotacao%20desc&$top=1&$format=json&$select=cotacaoVenda,dataHoraCotacao') r;
  exception when others then
    raise warning 'lance-dollar: %',sqlerrm;
    return 'failed';
  end;
  if code is distinct from 200 or content is null or length(content)>20000 then
    raise warning 'lance-dollar: resposta %',code;
    return 'failed';
  end if;
  return lance_admin.support_rate_take(content);
end
$$;

alter function lance_admin.support_now() rename to support_now_before_046;
create function lance_admin.support_now()
returns jsonb language sql stable security definer set search_path = '' as $$
  select lance_admin.support_now_before_046()||jsonb_build_object('rate',jsonb_build_object('auto',s.rate_auto,'bank',s.rate_auto and s.bank_rate is not null,
      'day',s.rate_day,'last',s.bank_rate,'last_day',s.bank_day,'seen',s.bank_at,'odd',s.odd_rate,'odd_day',s.odd_day))
  from lance_admin.support_settings s;
$$;

-- Escrita à mão: vale até o dono voltar para a automática.
alter function public.lance_admin_support_dollar(integer) rename to support_dollar_before_046;
alter function public.support_dollar_before_046(integer) set schema lance_admin;
create function public.lance_admin_support_dollar(dollar integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform lance_admin.support_owner(true);
  perform lance_admin.support_dollar_before_046($1);
  update lance_admin.support_settings s set rate_auto=false,rate_day=lance_admin.support_today() where s.one;
  return lance_admin.support_now();
end
$$;

create function public.lance_admin_support_rate()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  identity uuid := lance_admin.support_owner(true);
  now_is lance_admin.support_settings;
begin
  select * into now_is from lance_admin.support_settings s where s.one for update;
  if now_is.rate_auto then return lance_admin.support_now(); end if;
  -- Sem nenhuma do Banco Central ainda, a escrita à mão continua até a primeira chegar.
  if now_is.bank_rate is null then update lance_admin.support_settings s set rate_auto=true where s.one;
  else perform lance_admin.support_rate_use(now_is.bank_rate,now_is.bank_day,true); end if;
  insert into lance_admin.audit(actor,action,subject,details) values(identity,'support.rate',identity,'{}'::jsonb);
  return lance_admin.support_now();
end
$$;

revoke all on function lance_admin.support_rate_use(integer,date,boolean),lance_admin.support_rate_near(numeric,integer),lance_admin.support_rate_take(text),
  lance_admin.support_rate_read(),lance_admin.support_now(),lance_admin.support_now_before_046(),lance_admin.support_dollar_before_046(integer)
  from public,anon,authenticated,service_role;
revoke all on function public.lance_admin_support_dollar(integer),public.lance_admin_support_rate() from public,anon,authenticated,service_role;
grant execute on function public.lance_admin_support_dollar(integer),public.lance_admin_support_rate() to authenticated;
commit;

-- Para voltar atrás: 046_dollar_rate.down.sql
