-- SPDX-License-Identifier: AGPL-3.0-only
-- Proposta. Exige 003 (perfis), 008 (estudos), 025 e 026 (acesso da equipe) e 052 (Comunidade).
-- O que outra pessoa lê não passa com palavrão: nome de jogador, título e nota de estudo, sugestão mostrada na Comunidade.
-- O que só a equipe lê (relatos) chega sempre; o painel pergunta aqui o que cobrir.
-- Nome que já existe não muda: a equipe vê a lista e decide. A lista de palavras fica só no servidor.
begin;
create schema lance_words;
revoke all on schema lance_words from public, anon, authenticated, service_role;

-- "pasta" vira p{1,}a{1,}s{1,}t{1,}a{1,}: letra a mais não escapa, e letra dobrada na lista continua exigida ("carro" não pega "caro").
create function lance_words.pattern(word text) returns text language plpgsql immutable set search_path = '' as $$
declare made text:=''; run text;
begin
  for run in select m[1] from pg_catalog.regexp_matches(word,'((.)\2*)','g') m loop
    made:=made||pg_catalog.left(run,1)||'{'||pg_catalog.length(run)||',}';
  end loop;
  return '^'||made||'$';
end
$$;
create function lance_words.squeeze(word text) returns text language sql immutable set search_path = '' as
  $$select pg_catalog.regexp_replace(word,'(.)\1+','\1','g')$$;
create table lance_words.list (
  word text primary key check (word ~ '^[a-z]{2,40}$'),
  squeezed text generated always as (lance_words.squeeze(word)) stored,
  pattern text generated always as (lance_words.pattern(word)) stored
);
create index list_squeezed on lance_words.list(squeezed);
alter table lance_words.list enable row level security;
revoke all on lance_words.list from public, anon, authenticated, service_role;

create function lance_words.listed(word text) returns boolean language sql stable set search_path = '' as $$
  select exists(select 1 from (values (word),(case when word ~ '^[a-z]{4,}s$' then pg_catalog.left(word,-1) end)) v(w)
    join lance_words.list l on l.squeezed=lance_words.squeeze(v.w) and v.w ~ l.pattern)
$$;

-- Sem acento, sem letra invisível, sem maiúscula; letra grega ou russa igual à nossa vira a nossa.
-- O "ñ" vira "ny", para "año" não virar "ano". Na lista, escreva "ny" no lugar dele.
create function lance_words.flat(body text) returns text language sql immutable set search_path = '' as $$
  select pg_catalog.translate(pg_catalog.lower(pg_catalog.regexp_replace(normalize(pg_catalog.replace(pg_catalog.replace(normalize(body,NFKC),'ñ','ny'),'Ñ','ny'),NFKD),
    '[\u0300-\u036f\u00ad\u061c\u115f\u1160\u180b-\u180f\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff]','','g')),'аеорсухіјѕκαορτυνıøł','aeopcyxijskaoptuviol')
$$;

-- Um pedaço sem espaço. Só palavra inteira: "p.a.s.t.a", "p4sta" e "pasta_99" contam; "pastagem" não.
create function lance_words.bad_piece(piece text) returns boolean language plpgsql stable set search_path = '' as $$
declare
  plain text:=lance_words.flat(piece);
  tries text[]:=pg_catalog.regexp_split_to_array(plain,'[^a-z]+')||pg_catalog.regexp_replace(plain,'[^a-z]','','g');
  other text;
begin
  -- Número no lugar de letra só vale com duas letras de verdade: "A55" é abertura, "455" é número.
  if plain ~ '[a-z].*[a-z]' then
    foreach other in array array[pg_catalog.translate(plain,'0134578@$!|','oieastbasii'),pg_catalog.translate(plain,'0134578@$!|','oleastbasll'),pg_catalog.translate(plain,'013456789@$!|','oieasbtbgasii')] loop
      tries:=tries||pg_catalog.regexp_split_to_array(other,'[^a-z]+')||pg_catalog.regexp_replace(other,'[^a-z]','','g');
    end loop;
  end if;
  -- Juntar o que a pontuação separa só vale de 4 letras para cima, ou 3 letras soltas: "c/u" é "cada um" em espanhol.
  return exists(select 1 from pg_catalog.unnest(tries) t(w)
    where t.w<>'' and (pg_catalog.length(t.w)>=4 or plain ~ '^[^a-z]*[a-z][^a-z]+[a-z][^a-z]+[a-z][^a-z]*$' or t.w=any(pg_catalog.regexp_split_to_array(pg_catalog.translate(plain,'0134578@$!|','oieastbasii'),'[^a-z]+'))
      or t.w=any(pg_catalog.regexp_split_to_array(plain,'[^a-z]+'))) and lance_words.listed(t.w));
end
$$;

-- Os trechos a cobrir, como a pessoa escreveu. Vazio: nada achado.
create function lance_words.found(body text) returns text[] language plpgsql stable set search_path = '' as $$
declare
  pieces text[]:=pg_catalog.regexp_split_to_array(coalesce(body,''),'\s+');
  bad text[]:='{}'; run text[]:='{}'; letters text:=''; here text; one text;
begin
  foreach here in array pieces||array[''::text] loop
    one:=pg_catalog.translate(pg_catalog.regexp_replace(lance_words.flat(here),'[^a-z0-9@$]','','g'),'0134578@$','oieastbas');
    if pg_catalog.length(one)=1 then
      run:=run||here;letters:=letters||one;
      continue;
    end if;
    -- "p a s t a": letras soltas em seguida, com 4 ou mais, também no meio de outras.
    if pg_catalog.length(letters)>=4 and exists(select 1 from lance_words.list l
        where pg_catalog.length(l.word)>=4 and pg_catalog.strpos(lance_words.squeeze(letters),l.squeezed)>0 and letters ~ pg_catalog.btrim(l.pattern,'^$')) then
      bad:=bad||run;
    end if;
    run:='{}';letters:='';
    if here<>'' and lance_words.bad_piece(here) then bad:=bad||here; end if;
  end loop;
  return array(select distinct b from pg_catalog.unnest(bad) b);
end
$$;

-- Nome de jogador não tem espaço: "reizorbo" e "seu_zorbo" juntam a palavra com outra. Só com estas palavras curtas em volta,
-- para não pegar o pedaço de uma palavra comum.
create function lance_words.bad_name(name text) returns boolean language plpgsql stable set search_path = '' as $$
declare
  plain text:=lance_words.flat(coalesce(name,''));
  before constant text:='^(filh[oa]|hij[oa]|vai|vais|sua|seu|sou|soy|eres|eu|que|uma?|un|una|da|de|la|el|na|no|os|as|you|your|the|my|im|mr|sr|dr|rei|king|gm|big|super|x+)*';
  after constant text:='s?(seu|sua|voce|vc|you|king|rei|gm|man|boy|girl|br|x+)*$';
  one text;
begin
  if lance_words.bad_piece(name) then return true; end if;
  foreach one in array array[pg_catalog.regexp_replace(plain,'[^a-z]','','g'),
      pg_catalog.regexp_replace(pg_catalog.translate(plain,'0134578@$!|','oieastbasii'),'[^a-z]','','g')] loop
    if pg_catalog.length(one)>=5 and exists(select 1 from lance_words.list l where pg_catalog.length(l.word)>=4
        and pg_catalog.strpos(lance_words.squeeze(one),l.squeezed)>0 and one ~ (before||pg_catalog.btrim(l.pattern,'^$')||after)) then return true; end if;
  end loop;
  return false;
end
$$;

create function lance_words.guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare body text;
begin
  -- Salvar o perfil sempre tenta criar primeiro: quem já tinha o nome continua podendo mudar o avatar e o resto.
  if tg_table_name='player_profiles' then
    if tg_op='INSERT' and exists(select 1 from public.player_profiles p where p.player_id=new.player_id and p.username=new.username) then
      return new;
    end if;
  end if;
  case tg_table_name
    when 'player_profiles' then body:=new.username;
    when 'study_rooms' then body:=new.title;
    when 'study_annotations' then body:=new.text;
    when 'contribution_public' then select c.title||' '||c.description into body from lance_admin.contributions c where c.id=new.contribution;
  end case;
  if lance_words.found(body)<>'{}' or tg_table_name='player_profiles' and lance_words.bad_name(body) then
    raise exception using errcode='P0451', message='Há palavrão no texto. Reescreva para enviar.';
  end if;
  return new;
end
$$;
create trigger clean_words_new before insert on public.player_profiles for each row execute function lance_words.guard();
create trigger clean_words_changed before update of username on public.player_profiles for each row
  when (new.username is distinct from old.username) execute function lance_words.guard();
create trigger clean_words before insert on public.study_rooms for each row execute function lance_words.guard();
create trigger clean_words before insert on public.study_annotations for each row execute function lance_words.guard();
create trigger clean_words before insert or update of shared on lance_admin.contribution_public for each row
  when (new.shared) execute function lance_words.guard();

-- O app pergunta antes de enviar uma sugestão que os outros vão ver. Quem barra de verdade são os gatilhos de cima.
create function public.lance_rude(texts text[]) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception using errcode='42501', message='Entre na sua conta.'; end if;
  if texts is null or pg_catalog.cardinality(texts)>4 or exists(select 1 from pg_catalog.unnest(texts) x where pg_catalog.length(x)>2000) then
    raise exception using errcode='22023', message='Pedido inválido.';
  end if;
  return exists(select 1 from pg_catalog.unnest(texts) x where lance_words.found(x)<>'{}');
end
$$;
-- Para o painel cobrir: devolve, para cada texto pedido, os trechos com palavrão.
create function public.lance_admin_rude(texts text[]) returns table(place integer,bad text[])
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access(null);
  if texts is null or pg_catalog.cardinality(texts)>200 or exists(select 1 from pg_catalog.unnest(texts) x where pg_catalog.length(x)>4000) then
    raise exception using errcode='22023', message='Pedido inválido.';
  end if;
  return query select t.n::integer,f.bad from pg_catalog.unnest(texts) with ordinality t(body,n)
    cross join lateral (select lance_words.found(t.body) as bad) f where f.bad<>'{}' order by t.n;
end
$$;
-- Nomes de antes do filtro: só aponta, não muda nada.
create function public.lance_admin_rude_names() returns table(user_id uuid,username text)
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from lance_admin.require_access('reports.review');
  return query select p.player_id,p.username from public.player_profiles p where lance_words.bad_name(p.username) order by p.username limit 50;
end
$$;
revoke all on all functions in schema lance_words from public, anon, authenticated, service_role;
revoke all on function public.lance_rude(text[]), public.lance_admin_rude(text[]), public.lance_admin_rude_names() from public, anon, authenticated, service_role;
grant execute on function public.lance_rude(text[]), public.lance_admin_rude(text[]), public.lance_admin_rude_names() to authenticated;
commit;

-- Para voltar atrás: 054_clean_words.down.sql
