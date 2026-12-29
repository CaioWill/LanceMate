// SPDX-License-Identifier: AGPL-3.0-only
// Ataque automático a TUDO o que um cliente alcança no banco, com todas as migrações (até a 054). Uso: node security/deep.mjs
// Cada função que visitante ou conta comum pode chamar é chamada com os dados de outra pessoa, em muitas combinações, dentro de uma transação
// que é desfeita. É furo: devolver um texto secreto de outra conta, ou mudar qualquer linha que não seja de quem chamou.
import {readFile} from "node:fs/promises";
import {buildDb} from "./attack-suite.mjs";
import {openVault} from "../local-vault.mjs";

const {db,rows,asService,asUser,asGuest,ids}=await buildDb(),{ana,bia,carla,dan}=ids;await asService();
for (const name of ["048_sync_updates","049_calls_count","050_waiting_invites","051_room_look","052_community_votes","054_clean_words"]) await db.exec(await readFile(new URL("../supabase/optional/"+name+".sql",import.meta.url),"utf8"));
await openVault(db);
const found=[],bad=(area,what,detail="")=>found.push({area,what,detail:String(detail).slice(0,300)}),S="SEGREDO";let tried=0;
const ROOM="a0a0a0a0a0a0a0a0a0a0a0a0",STUDY="b0b0b0b0b0b0b0b0b0b0b0b0",IDEA="c0000000-0000-4000-8000-000000000001",HIDDEN="c0000000-0000-4000-8000-000000000002",MEASURE="d0000000-0000-4000-8000-000000000001",FILE=ana+"/english/arquivo";
const seeds=[];const seed=async(sql,args=[])=>{try{await db.query(sql,args);}catch(e){seeds.push(sql.slice(0,90)+" → "+e.message);}};
const cols=async t=>(await rows("select column_name c from information_schema.columns where table_schema||'.'||table_name=$1",[t])).map(x=>x.c);
await seed("insert into public.player_profiles(player_id,username,avatar,discoverable) values($1,'ana','knight',true),($2,'bia','rook',true),($3,'carla','bishop',false)",[ana,bia,carla]);
await seed("insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms) values($1,$2,$3,'playing',60000,60000,2000)",[ROOM,ana,carla]);
await seed(`insert into public.study_rooms(code,owner,title,initial_fen) values($1,$2,'${S} estudo','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')`,[STUDY,ana]);
await seed("insert into public.study_members(code,player_id) values($1,$2),($1,$3)",[STUDY,ana,carla]);
await seed(`insert into public.study_annotations(code,author,ply,text) values($1,$2,1,'${S} anotação')`,[STUDY,ana]);
await seed("insert into public.english_progress(player_id,revision,payload) values($1,3,$2::jsonb)",[ana,JSON.stringify({u:S})]);
await seed("insert into public.sync_updates(player_id,copy) values($1,77) on conflict(player_id) do update set copy=77",[ana]);
await seed(`insert into lance_admin.contributions(id,author,request_id,category,title,description) values($1,$3,gen_random_uuid(),'idea','ideia pública','um texto público com mais de vinte letras'),($2,$3,gen_random_uuid(),'idea','${S} ideia','${S} detalhe da ideia que ninguém pode ver')`,[IDEA,HIDDEN,ana]);
await seed("insert into lance_admin.contribution_public(contribution,shared,shown,shown_at) values($1,true,true,now()),($2,true,false,null)",[IDEA,HIDDEN]);
await seed("insert into lance_admin.contribution_votes(contribution,voter,value) values($1,$2,1)",[IDEA,dan]);
await seed(`insert into lance_admin.measures(id,target,kind,reason,created_by) values($1,$2,'warning','${S} motivo',$3)`,[MEASURE,carla,ana]);
await seed("insert into lance_vault.head(player_id,area,revision) values($1,'english',1)",[ana]);
await seed("insert into lance_vault.file(path,player_id,area,kind,format,bytes,sha256,state,revision) values($1,$2,'english','base',1,10,decode(repeat('00',32),'hex'),'live',1)",[FILE,ana]);
await seed("insert into storage.objects(bucket_id,name,metadata) values('progresso',$1,'{\"size\":10}')",[FILE]);
await seed("insert into lance_admin.members(user_id,role,permissions) values($1,'moderator',array['reports.review'])",[carla]);
if (seeds.length) console.log("SEMENTES QUE NÃO ENTRARAM:\n "+seeds.join("\n "));

// ---- 1. tabelas: o que cada papel pode fazer direto, em todos os esquemas do app ----
const tables=await rows(`select n.nspname||'.'||c.relname t,c.relrowsecurity rls,c.relkind k,c.oid from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where c.relkind in ('r','v','m','p') and (n.nspname='public' or n.nspname like 'lance%') order by 1`),SIGNALS=new Set(["public.private_rooms","public.social_updates","public.study_updates","public.sync_updates"]);
for (const {t,rls,k,oid} of tables) {
  if (k==="r"&&!rls) bad("tabela sem proteção por linha",t);
  for (const role of ["anon","authenticated"]) for (const right of ["SELECT","INSERT","UPDATE","DELETE","TRUNCATE"]) {
    const [{p}]=await rows("select has_table_privilege($1,$2::oid,$3) p",[role,oid,right]);tried++;
    if (p&&!(right==="SELECT"&&role==="authenticated"&&SIGNALS.has(t))) bad("tabela aberta",`${role} pode ${right} em ${t}`);
  }
}
for (const [t,col] of [["public.sync_updates","player_id"],["public.social_updates","recipient"]]) {await asUser(bia);const got=await rows(`select * from ${t} where ${col}<>$1`,[bia]).catch(()=>[]);tried++;if (got.length) bad("sinal de outra conta",t,JSON.stringify(got));await asUser(ana);if (t.endsWith("sync_updates")&&!(await rows(`select * from ${t}`)).length) bad("prova cega","a própria dona não lê "+t);await asService();}

// ---- 2. funções: quem pode chamar o quê ----
const all=await rows(`select n.nspname s,p.proname fn,p.oid,p.prosecdef d,coalesce(p.proconfig::text,'') cfg,coalesce(p.proargnames[1:p.pronargs],'{}') names,array(select format_type(t,null) from unnest(p.proargtypes) t) types,
  has_function_privilege('anon',p.oid,'EXECUTE') and has_schema_privilege('anon',n.oid,'USAGE') an,has_function_privilege('authenticated',p.oid,'EXECUTE') and has_schema_privilege('authenticated',n.oid,'USAGE') au,p.prosrc src,p.prorettype::regtype::text ret
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where (n.nspname='public' or n.nspname like 'lance%') order by 1,2`);
for (const f of all) if (f.d&&!/search_path/.test(f.cfg)) bad("security definer sem search_path",f.s+"."+f.fn);
const guest=all.filter(f=>f.an).map(f=>f.fn),user=all.filter(f=>f.au&&f.ret!=="trigger");
for (const f of user) if (f.s==="public"&&f.names.some(n=>/^(actor|player|me|who)$/.test(n))&&f.types.includes("uuid")) bad("função aceita dizer quem é",f.fn,f.names.join());
const CAP=new Map(all.map(f=>[f.oid,[...f.src.matchAll(/require_access\('([a-z.]+)'/g)].map(m=>m[1])]));

// ---- 3. chamar cada uma com o que é dos outros ----
const VALUES={uuid:[ana,IDEA,HIDDEN,MEASURE,carla,null],text:["ana",ROOM,STUDY,"english",FILE,"warning","received",null],integer:[0,1,-1,2147483647,null],smallint:[1,-1,0,null],bigint:[1,0,-1,null],boolean:[true,false,null],
  jsonb:["{}",JSON.stringify({id:ana,room:ROOM,code:STUDY,contribution:HIDDEN}),"[]",null],"text[]":[[FILE],["staff.manage"],[],null],"uuid[]":[[ana],null],date:["2026-12-28","2099-01-01",null],"timestamp with time zone":["2026-12-28",null],numeric:[1,null]};
let seedling=1;const pick=l=>l[(seedling=Math.imul(seedling^seedling>>>15,2246822519)+0x9e3779b9|0,seedling>>>0)%l.length];
function combos(types) {const out=new Map(),n=Math.max(1,...types.map(t=>(VALUES[t]??[null]).length));for (let i=0;i<n;i++) {const c=types.map(t=>(VALUES[t]??[null])[i%(VALUES[t]??[null]).length]);out.set(JSON.stringify(c),c);}for (let i=0;types.length>1&&i<30;i++) {const c=types.map(t=>pick(VALUES[t]??[null]));out.set(JSON.stringify(c),c);}return [...out.values()];}
/* Pedidos bem feitos, para passar da porta: o ataque é o que vem dentro deles. */
const NEW="e0000000-0000-4000-8000-000000000009",TODAY=new Date().toISOString().slice(0,10),REPORT={v:1,id:"00000000000000aa",curso:"ingles",unidade:"1",item:"a",parte:"p",categoria:"outro",trecho:"t",esperado:"e",texto:"x",versao:"1.2.0",idioma:"pt-BR"};
const GOOD={lance_vote:[[IDEA,1],[IDEA,-1],[IDEA,0],[HIDDEN,1]],lance_share_contribution:[[IDEA,false],[HIDDEN,false],[IDEA,true]],lance_vault_ticket:[["english","base",1,10,"0".repeat(64)],["chess","block",1,4000000,"0".repeat(64)]],lance_vault_commit:[["english",0,[FILE]],["english",1,[FILE]],["english",0,[FILE,FILE]]],lance_vault_clear:[["english",1],["english",0]],
  lance_contribute:[[NEW,"idea","Uma ideia de teste","Um texto de teste com mais de vinte letras."],[IDEA,"idea","Uma ideia de teste","Um texto de teste com mais de vinte letras."]],lance_reply_measure:[[MEASURE,"uma resposta de outra pessoa"]],lance_report_content:[[ana,JSON.stringify(REPORT)]],
  lance_sponsor_ask:[["pix","once",TODAY],["card","month",TODAY]],lance_rude:[[["Ideia boa"]]],lance_community:[[false,0],[true,0]],lance_look:[[ROOM],[null]]};
/* Contadores do servidor e relatos, que são guardados pelo código do aparelho e não pela conta. */
const COUNTERS=new Set(["lance_admin.report_days","lance_admin.support_reads","lance_admin.content_reports","lance_admin.report_origins","lance_vault.rules"]);
const watched=[...tables.filter(x=>x.k==="r"&&!COUNTERS.has(x.t)).map(x=>x.t),"storage.objects","auth.users"];
const snap=async()=>{await db.exec("reset role");const out=new Map(),got=await db.query(watched.map((t,i)=>`select ${i} i,to_jsonb(x)::text v from ${t} x`).join(" union all "));for (const {i,v} of got.rows) out.set(watched[i]+" "+v,1);return out;};
const OPEN=new Set(["lance_admin_entry","lance_admin_invited"]); // só dizem o que é da própria conta
const before=await snap(),calls={};let passed=0;
async function attack(name,become,mine,f,args) {
  tried++;await become();await db.exec("begin");
  try {
    const got=(await db.query(`select to_jsonb(r) r from ${f.s}.${f.fn}(${args.map((_,i)=>"$"+(i+1)+"::"+f.types[i]).join(",")}) r`,args)).rows,text=JSON.stringify(got);passed++;(calls[f.fn]??={})[name]=(calls[f.fn][name]??0)+1;
    if (text.includes(S)) bad("VAZOU texto secreto",`${name}: ${f.fn}(${JSON.stringify(args)})`,text);
    for (const other of [ana,carla,dan]) if (other!==mine&&text.includes(other)) bad("mostrou o código interno de outra conta",`${name}: ${f.fn}(${JSON.stringify(args)})`,text);
    const after=await snap();
    for (const row of after.keys()) if (!before.has(row)&&!(mine&&row.includes(mine))) bad("GRAVOU em linha que não é de quem chamou",`${name}: ${f.fn}(${JSON.stringify(args)})`,row);
    for (const row of before.keys()) if (!after.has(row)&&!(mine&&row.includes(mine))) bad("MUDOU ou APAGOU linha de outra conta",`${name}: ${f.fn}(${JSON.stringify(args)})`,row);
    return "passou";
  } catch (e) {return e.code??e.message;} finally {await db.exec("rollback");}
}
const claims=async(id,over)=>{await asUser(id);await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:id,session_id:id.replace(/^a/,"b"),aal:"aal2",amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)}],...over})]);};
for (const f of all.filter(f=>f.ret!=="trigger")) for (const args of [...GOOD[f.fn]??[],...combos(f.types)]) {
  if (f.an) await attack("visitante",()=>asGuest(),null,f,args);
  if (f.au) {const r=await attack("conta comum",()=>asUser(bia),bia,f,args);if (r==="passou"&&f.fn.startsWith("lance_admin_")&&!OPEN.has(f.fn)) bad("PAINEL ABERTO à conta comum",f.fn);}
}
// ---- 4. painel: sem a permissão certa, sem o segundo fator, com o segundo fator velho, com sessão de outra pessoa ----
const panel=user.filter(f=>f.fn.startsWith("lance_admin_")&&!OPEN.has(f.fn));
for (const f of panel) for (const args of combos(f.types).slice(0,8)) {
  const caps=CAP.get(f.oid),allowed=!caps.length||caps.every(c=>c==="reports.review");
  if (!allowed) {const r=await attack("equipe sem a permissão",()=>asUser(carla),carla,f,args);if (r==="passou") bad("PAINEL ABERTO sem permissão",f.fn,CAP.get(f.oid));}
  for (const [name,over] of [["dono sem segundo fator",{aal:"aal1"}],["dono com sessão de outro",{session_id:bia.replace(/^a/,"b")}],["dono sem sessão",{session_id:null}]]) {const r=await attack(name,()=>claims(ana,over),ana,f,args);if (r==="passou") bad("PAINEL ABERTO: "+name,f.fn);}
}
await asService();
const kinds=new Map();for (const f of found) {const k=f.area+" | "+f.what.replace(/\(\[.*$/,"");kinds.set(k,kinds.get(k)??f);}
console.log(`tabelas ${tables.length}; funções ${all.length}; visitante alcança ${guest.length}: ${guest.join(", ")}; conta comum alcança ${user.length}; do painel ${panel.length}`);
const silent=user.filter(f=>!calls[f.fn]&&!CAP.get(f.oid).length&&f.s==="public").map(f=>f.fn);const by=n=>Object.entries(calls).filter(([,c])=>c[n]).map(([f])=>f);console.log(`aceitas da conta comum: ${by("conta comum").join(", ")}\naceitas do visitante: ${by("visitante").join(", ")}`);console.log("nunca passaram da porta com estes dados (ataque só até a recusa): "+silent.join(", "));
console.log(`${tried} tentativas, ${passed} chamadas aceitas, ${kinds.size} achados diferentes`);for (const [k,f] of kinds) console.log("⚠ "+k+"\n    "+f.what+"\n    "+f.detail);
await db.close();process.exit(kinds.size?1:0);
