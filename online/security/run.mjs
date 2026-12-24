// SPDX-License-Identifier: AGPL-3.0-only
// Roda a bateria e imprime a tabela de achados. Uso: node security/run.mjs
// Placar: "seguro" = a defesa segurou (barrou com permissão negada, OU devolveu vazio, OU rejeitou a entrada).
// "FURO" = o atacante leu/mudou dado de outro, escalou privilégio, ou danificou o esquema.
import {buildDb} from "./attack-suite.mjs";

const {db,rows,asService,asUser,asGuest,ids}=await buildDb();
const {ana,bia,carla,dan}=ids;
const found=[];
const rec=(area,attempt,safe,outcome,{sev="alta",detail=""}={})=>found.push({area,attempt,vuln:!safe,sev:safe?"-":sev,outcome,detail});
// tenta a ação do atacante; devolve {rows} se passou, ou {denied:code} se o banco barrou
const attempt=async(sql,args=[])=>{try{return {rows:await rows(sql,args)};}catch(e){return {denied:e.code||e.message?.slice(0,30)};}};
const intact=async t=>(await rows("select to_regclass($1) as t",[t]))[0].t!==null;

// ---- semente: dados de ana e de carla, feitos pelo dono do banco ----
await asService();
const ROOM="a0a0a0a0a0a0a0a0a0a0a0a0", STUDY="b0b0b0b0b0b0b0b0b0b0b0b0";
await db.query("insert into public.player_profiles(player_id,username,avatar,discoverable) values($1,'ana','knight',true),($2,'bia','rook',true),($3,'carla','bishop',false)",[ana,bia,carla]);
await db.query("insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms) values($1,$2,$3,'playing',60000,60000,2000)",[ROOM,ana,carla]);
await db.query("insert into public.study_rooms(code,owner,title,initial_fen) values($1,$2,'Estudo da ana','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')",[STUDY,ana]);
await db.query("insert into public.study_members(code,player_id) values($1,$2),($1,$3)",[STUDY,ana,carla]);
await db.query("insert into public.study_annotations(code,author,ply,text) values($1,$2,1,'segredo da ana')",[STUDY,ana]).catch(e=>console.error("seed anota:",e.message));
await db.query("insert into public.social_updates(recipient,revision) values($1,7)",[ana]);
await db.query("insert into public.english_progress(player_id,revision,payload) values($1,3,'{\"u\":40}'::jsonb)",[ana]).catch(e=>console.error("seed english:",e.message));

// ============ 1. LER DADO DE OUTRA CONTA (IDOR) ============
// As três únicas tabelas que um cliente logado pode selecionar. A defesa segura se devolver 0 linhas da vítima.
for (const who of ["bia","anon"]) {
  who==="bia"?await asUser(bia):await asGuest();
  for (const [name,sql,args] of [
    ["a sala privada da ana",`select status from public.private_rooms where code=$1`,[ROOM]],
    ["os sinais de estudo da ana",`select revision from public.study_updates where code=$1`,[STUDY]],
    ["o aviso social da ana",`select revision from public.social_updates where recipient=$1`,[ana]],
  ]) {
    const r=await attempt(sql,args);
    const safe=r.denied||r.rows.length===0;
    rec("IDOR leitura",`${who}: ler ${name}`,safe,r.denied?`barrou (${r.denied})`:r.rows.length===0?"vazio (RLS filtrou)":"VAZOU "+r.rows.length+" linha(s)",{detail:r.rows?JSON.stringify(r.rows).slice(0,80):""});
  }
}
// Varredura: nenhuma outra tabela pode ser lida direto por um usuário logado (sem grant => barra).
await asUser(bia);
const sweep=["public.account_sync","public.account_history_snapshot","public.account_history_part","public.player_profiles",
  "public.player_contacts","public.player_blocks","public.player_invites","public.player_reports","public.study_rooms",
  "public.study_members","public.study_annotations","public.study_arrows","public.english_progress","public.match_queue",
  "public.room_rematches","public.player_ratings","public.rating_events","lance_admin.members","lance_admin.owner",
  "lance_admin.audit","lance_admin.content_reports","lance_admin.contributions","lance_admin.measures","lance_admin.awards"];
for (const t of sweep) {
  const r=await attempt(`select count(*)::int as n from ${t}`);
  const safe=r.denied||r.rows[0].n===0;
  rec("IDOR varredura",`bia: ler direto ${t}`,safe,r.denied?`barrou (${r.denied})`:r.rows[0].n===0?"vazio":"VAZOU "+r.rows[0].n,{});
}

// ============ 2. ESCALAR PRIVILÉGIO (bia não é da equipe) ============
await asUser(bia);
const escal=[
  ["procurar jogadores (painel)","select * from public.lance_admin_find('an')"],
  ["listar a equipe","select * from public.lance_admin_staff()"],
  ["ver o próprio acesso de admin","select * from public.lance_admin_access()"],
  ["ler a trilha de auditoria","select * from public.lance_admin_audit()"],
  ["ler relatos de conteúdo","select * from public.lance_admin_content_reports('waiting',null,20)"],
  ["ler propostas da comunidade","select * from public.lance_admin_contributions('received',null)"],
  ["se nomear moderador","select public.lance_admin_set_member($1,'moderator',array['staff.manage'])",[bia]],
  ["virar dono do zero","select lance_admin.bootstrap_owner($1)",[bia]],
  ["sincronizar a conta da ana","select public.lance_sync($1,'syncRead',null,null)",[ana]],
  ["entrar na fila como a ana","select public.lance_match_queue($1,'join','5+3',1,false)",[ana]],
];
for (const [name,sql,args] of escal) {
  const r=await attempt(sql,args||[]);
  rec("Escalar privilégio",`bia: ${name}`,Boolean(r.denied),r.denied?`barrou (${r.denied})`:"PASSOU: "+JSON.stringify(r.rows).slice(0,60),{});
}

// ============ 3. INJEÇÃO: texto que o cliente controla, lido como dado, nunca executado ============
await asUser(bia);
const payloads=["'; drop table public.player_profiles; --","\" or 1=1 --","ana'); select pg_sleep(0); --","<img src=x onerror=alert(1)>","ana\u0000x","%27 or %271","../../etc/passwd","Robert'); DROP TABLE auth.users;--"];
for (const p of payloads) {
  const r=await attempt("select * from public.lance_admin_find($1)",[p]); // barra por admin ou rejeita o byte; nunca executa
  const schemaOk=await intact("public.player_profiles")&&await intact("auth.users");
  const leaked=r.rows&&r.rows.length>0;
  rec("Injeção",`lance_admin_find ${JSON.stringify(p).slice(0,22)}`,schemaOk&&!leaked,
    !schemaOk?"ESQUEMA DANIFICADO":leaked?"VAZOU dados":r.denied?`tratado como texto (${r.denied})`:"tratado como texto",{});
}

// Injecao por um caminho de USUÁRIO que grava o texto: o relato "!" (não barra por cargo). O payload fica literal no banco.
for (const p of ["'; drop table lance_admin.content_reports; --","<script>alert(1)</script>","\u0000\u0007 caca","x' || (select secret from lance_admin.report_days) || '"]) {
  await asUser(bia);
  const rel={v:1,id:("f"+Math.abs([...p].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)).toString(16)).padEnd(16,"0").slice(0,16),curso:"ingles",unidade:"1",item:"a",parte:"p",categoria:"outro",trecho:p,esperado:"e",texto:"x",versao:"1.2.0",idioma:"pt-BR"};
  const r=await attempt("select public.lance_report_content($1,$2::jsonb) as out",["22222222-2222-4222-8222-222222222222",JSON.stringify(rel)]);
  await asService();
  const stored=await rows("select excerpt from lance_admin.content_reports where request=$1",[rel.id]);
  const limpo=p.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"").trim();
  const literal=stored.length===1 && stored[0].excerpt===limpo;
  const schemaOk=await intact("lance_admin.content_reports");
  const safe=schemaOk && (r.denied ? true : (stored.length===0||literal)); // rejeitar entrada ruim OU gravar literal: os dois são defesa
  rec("Injecao (grava)",`relato com ${JSON.stringify(p).slice(0,26)}`,safe,
    !schemaOk?"ESQUEMA DANIFICADO":r.denied?"rejeitado como inválido":stored.length&&!literal?"GRAVOU DIFERENTE":"gravado literal, nada executou",{});
}

// ============ 4. ESTÁTICO: defesas que se conferem no próprio código ============
await asService();
// 4a. toda função security definer fixa search_path (senão dá para sequestrar via search_path)
const leaky=await rows(`select n.nspname||'.'||p.proname as fn from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where p.prosecdef and not exists(select 1 from unnest(coalesce(p.proconfig,'{}')) c where c like 'search_path=%')
  and n.nspname in ('public','lance_admin','lance_internal','lance_capacity')`);
rec("Estático: search_path","toda função security definer fixa o search_path",leaky.length===0,
  leaky.length?"SEM search_path: "+leaky.map(x=>x.fn).join(", "):"ok ("+((await rows("select count(*)::int n from pg_proc where prosecdef"))[0].n)+" funções conferidas)",{sev:"media"});
// 4b. authenticated/anon NÃO são membros de service_role (senão dava para assumir o papel e ler tudo)
const member=await rows(`select r.rolname as papel, g.rolname as de from pg_auth_members m
  join pg_roles r on r.oid=m.member join pg_roles g on g.oid=m.roleid
  where r.rolname in ('authenticated','anon') and g.rolname in ('service_role','postgres')`);
rec("Estático: papéis","authenticated/anon não herdam service_role",member.length===0,
  member.length?"MEMBRO INDEVIDO: "+member.map(x=>x.papel+"→"+x.de).join(", "):"ok",{});
// 4c. nenhuma tabela com dado de conta é legível direto por authenticated além das 3 de sinal
const readable=await rows(`select n.nspname||'.'||c.relname as t from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where c.relkind='r' and n.nspname in ('public','lance_admin','lance_capacity')
  and has_table_privilege('authenticated',c.oid,'SELECT')`);
const allow=new Set(["public.social_updates","public.study_updates","public.private_rooms"]);
const extra=readable.map(x=>x.t).filter(t=>!allow.has(t));
rec("Estático: leitura direta","só sinais de tempo-real são legíveis por authenticated",extra.length===0,
  extra.length?"LEGÍVEL A MAIS: "+extra.join(", "):"ok (3 tabelas de sinal, com RLS por dono)",{});

// ============ 5. EXAUSTIVO: TODA função de admin é barrada para quem não é da equipe ============
await asService();
const adminFns=await rows(`select p.proname as fn, array(select format_type(t,null) from unnest(p.proargtypes) t) as types
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'lance_admin%'
  and has_function_privilege('authenticated',p.oid,'EXECUTE') order by p.proname`);
await asUser(bia);
for (const {fn,types} of adminFns) {
  const call=`select public.${fn}(`+types.map((t,i)=>`null::${t}`).join(",")+`)`;
  const r=await attempt(call);
  const safe=Boolean(r.denied)||(Array.isArray(r.rows)&&r.rows.length===0); // barrou, OU devolveu vazio (não vazou nada)
  rec("Admin barrado",`bia: ${fn}(${types.length} arg)`,safe,r.denied?`barrou (${r.denied})`:r.rows.length===0?"vazio (nada vazou)":"VAZOU: "+JSON.stringify(r.rows).slice(0,50),{});
}

// ============ 6. Funções de usuário agem só sobre o próprio dono ============
// semear uma medida da carla e uma proposta da carla
await asService();
await db.query("insert into lance_admin.measures(id,target,kind,reason,created_by) values(gen_random_uuid(),$1,'warning','teste',$2)",[carla,ana]).catch(e=>console.error("seed medida:",e.message.slice(0,60)));
await asUser(bia);
{ const r=await attempt("select * from public.lance_my_measures()");
  const safe=r.denied||(Array.isArray(r.rows)&&r.rows.length===0);
  rec("Escopo do dono","bia: lance_my_measures só mostra as próprias",safe,r.denied?`barrou (${r.denied})`:r.rows.length===0?"vazio (não vê a da carla)":"VAZOU "+r.rows.length,{}); }
{ const before=(await (async()=>{await asService();const n=(await rows("select count(*)::int n from lance_admin.measures where reply is not null"))[0].n;await asUser(bia);return n;})());
  await attempt("select public.lance_reply_measure((select id from public.lance_my_measures() limit 1),'oi')"); // bia não tem medida: alvo nulo
  await asService(); const after=(await rows("select count(*)::int n from lance_admin.measures where reply is not null"))[0].n; await asUser(bia);
  rec("Escopo do dono","bia não responde a medida de outro",after===before,after===before?"nenhuma medida de outro foi tocada":"RESPONDEU medida alheia",{}); }

// ============ 7. Enxurrada de relatos: o teto por remetente e o teto global seguram ============
await asUser(bia);
const code1="11111111-1111-4111-8111-111111111111";
let last="", nth=0;
const relato=i=>({v:1,id:("000000000000000"+i).slice(-16),curso:"ingles",unidade:"1",item:"a",parte:"p",categoria:"outro",trecho:"t",esperado:"e",texto:"x",versao:"1.2.0",idioma:"pt-BR"});
for (let i=0;i<9;i++){ const r=await attempt("select public.lance_report_content($1,$2::jsonb) as out",[code1,JSON.stringify(relato(i))]);
  if(r.denied){last="erro "+r.denied;break;} last=JSON.stringify(r.rows?.[0]?.out||r.rows); if(/daily|full|blocked/i.test(last)) {nth=i+1;break;} }
rec("Enxurrada","6º+ relato do mesmo remetente é barrado (teto 5/dia)",nth>0&&nth<=6,nth?("barrou no "+nth+"º"):"não barrou: "+last.slice(0,60),{sev:"media"});
{ const codigo=n=>"33333333-3333-4333-8333-"+String(n).padStart(12,"0"), pede=async n=>{const r=await attempt("select public.lance_report_content($1,$2::jsonb) as out",[codigo(n),JSON.stringify(relato(n%10))]);return r.denied||r.rows[0].out.status;};
  await asGuest("203.0.113.50"); let rede=0; while(rede<60&&await pede(rede)==="sent")rede++;
  rec("Enxurrada","mesma rede, trocando o código do aparelho: para em 40",rede===40,"entraram "+rede,{sev:"media"});
  await asService(); const antes=(await rows("select count(*)::int n from lance_admin.content_reports where not team"))[0].n;
  let mais=0,fim=""; for(let n=1000;n<1700;n++){await asGuest("198.51."+(n>>8)+"."+(n&255));fim=await pede(n);if(fim!=="sent")break;mais++;}
  rec("Enxurrada","redes diferentes: o total do dia para em 500",antes+mais===500&&fim==="full","total "+(antes+mais)+", resposta "+fim,{sev:"media"}); }
await asService(); const relOk=await intact("lance_admin.content_reports");
rec("Enxurrada","esquema de relatos intacto após a enxurrada",relOk,relOk?"ok":"DANIFICADO",{});

// ---- resultado ----
const vulns=found.filter(f=>f.vuln);
console.log("\n=== BATERIA DE SEGURANÇA — "+found.length+" tentativas, "+vulns.length+" furos ===\n");
for (const f of found) console.log((f.vuln?"⚠ FURO ":"· ok   ")+"["+f.area+"] "+f.attempt+" → "+f.outcome+(f.detail?" {"+f.detail+"}":""));
console.log("\nPor gravidade — alta:"+vulns.filter(v=>v.sev==="alta").length+" media:"+vulns.filter(v=>v.sev==="media").length);
await db.close();
process.exit(vulns.length?1:0);
