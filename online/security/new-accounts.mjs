// SPDX-License-Identifier: AGPL-3.0-only
// Contas novas contra o serviço de contas de verdade, num servidor descartável local com a 041 e o gancho Before User Created.
// O Google não tem como ser imitado: a cópia local troca 'google' por 'gitlab' na 024 e na 041, que aceita um servidor de mentira
// e passa pelo mesmo caminho no serviço. Como subir: README.md. Nunca aponte para o projeto real.
import {execFileSync} from "node:child_process";
import {createHash,randomBytes} from "node:crypto";
import {createServer} from "node:http";

const S=process.env.LANCE_SUPABASE_CLI||"supabase",W=process.env.LANCE_SEG_WORKDIR,PROVIDER="gitlab",BACK="http://127.0.0.1:3000/volta";
const st=JSON.parse(execFileSync(S,["status","--workdir",W,"-o","json"],{encoding:"utf8"}));
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(st.API_URL)) throw new Error("só servidor local");
const API=st.API_URL,ANON=st.ANON_KEY,SECRET=st.SERVICE_ROLE_KEY,MAIL=process.env.LANCE_SEG_MAIL||"http://127.0.0.1:54994";
const sql=text=>execFileSync("psql",[st.DB_URL,"-X","-qAtc",text],{encoding:"utf8"}).trim();
const found=[],rec=(what,safe,seen)=>found.push({what,safe:Boolean(safe),seen:String(seen).slice(0,140)});
const api=async(path,{key=ANON,jwt,body,method=body?"POST":"GET"}={})=>{
  const r=await fetch(API+path,{method,redirect:"manual",headers:{apikey:key,...(jwt?{Authorization:"Bearer "+jwt}:{}),...(body?{"content-type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
  return {status:r.status,where:r.headers.get("location"),body:await r.json().catch(()=>null)};
};
const mail=label=>"u-"+label+"-"+randomBytes(4).toString("hex")+"@example.org",secret=()=>randomBytes(18).toString("base64url");
const rules=text=>sql("update lance_admin.signup_rules set "+text),count=()=>Number(sql("select count(*) from auth.users"));
const clear=()=>sql("delete from lance_admin.signup_admissions");
const inbox=async(address,tries=40)=>{
  for (let k=0;k<tries;k++) {
    const list=(await (await fetch(MAIL+"/api/v1/search?query="+encodeURIComponent("to:"+address))).json()).messages||[];
    if (list.length) return (await (await fetch(MAIL+"/api/v1/message/"+list[0].ID)).json()).HTML.match(/>(\d{6})</)?.[1];
    await new Promise(done=>setTimeout(done,250));
  }
  return null;
};
// The other provider: each person is known by the code that comes back.
const people=new Map(),provider=createServer((request,response)=>{
  const answer=json=>{response.setHeader("content-type","application/json");response.end(JSON.stringify(json));};
  if (request.url.startsWith("/oauth/token")) {let sent="";request.on("data",part=>sent+=part);request.on("end",()=>answer({access_token:new URLSearchParams(sent).get("code"),token_type:"bearer",expires_in:600}));return;}
  const person=people.get((request.headers.authorization||"").replace(/^Bearer /i,""));
  if (request.url.startsWith("/api/v4/user/emails")) return answer([]);
  if (request.url.startsWith("/api/v4/user")) return answer({id:person.id,email:person.email,name:"Pessoa",confirmed_at:person.verified?"2026-01-01T00:00:00Z":null});
  response.statusCode=404;response.end();
});
await new Promise(done=>provider.listen(54995,"0.0.0.0",done));
let next=1000;
const external=(email,verified=true)=>{const person={id:++next,email,verified,code:"p"+next+randomBytes(8).toString("hex")};people.set(person.code,person);return person;};
async function enter(person,{jwt}={}) {
  const verifier=randomBytes(32).toString("base64url"),challenge=createHash("sha256").update(verifier).digest("base64url");
  const query=new URLSearchParams({provider:PROVIDER,redirect_to:BACK,code_challenge:challenge,code_challenge_method:"s256"});
  let target;
  if (jwt) {query.set("skip_http_redirect","true");target=(await api("/auth/v1/user/identities/authorize?"+query,{jwt})).body?.url;}
  else target=(await api("/auth/v1/authorize?"+query)).where;
  if (!target) return {refused:"authorize"};
  const back=await api("/auth/v1/callback?code="+person.code+"&state="+encodeURIComponent(new URL(target).searchParams.get("state")));
  const url=back.where?new URL(back.where):null,code=url?.searchParams.get("code");
  if (!code) return {refused:url?url.search:"status "+back.status+" "+JSON.stringify(back.body)};
  const session=await api("/auth/v1/token?grant_type=pkce",{body:{auth_code:code,code_verifier:verifier}});
  return session.status===200?{session:session.body}:{refused:JSON.stringify(session.body)};
}
const signup=(email,password,more={})=>api("/auth/v1/signup",{body:{email,password,...more}});
const said=r=>r.status+" "+(r.body?.msg||r.body?.message||r.body?.error_code||"");

if (process.argv.includes("--sem-gancho")) {
  // O mesmo servidor com o gancho desligado por engano e as regras abertas: o e-mail e senha para, não abre.
  sql("delete from auth.users");rules("google=false,email=true");
  const x=await signup(mail("sem-gancho"),secret());rec("sem o gancho: cadastro por e-mail recusado",x.status>=400&&count()===0,said(x));
  const o=await api("/auth/v1/otp",{body:{email:mail("sem-gancho"),create_user:true}});rec("sem o gancho: código por e-mail não cria conta",o.status>=400&&count()===0,said(o));
  const a=await api("/auth/v1/signup",{body:{data:{}}});found.push({what:"(o painel precisa manter desligado) entrada anônima sem o gancho",safe:true,seen:said(a)});sql("delete from auth.users");
  const g=await enter(external(mail("sem-gancho")));rec("sem o gancho: Google fechado continua fechado",g.refused&&count()===0,g.refused);
  provider.close();
  for (const f of found) console.log((f.safe?"  ok   ":" FURO  ")+f.what+"  ["+f.seen+"]");
  process.exit(found.some(f=>!f.safe)?1:0);
}

// ---- 1. A 041 entra fechada: com o cadastro ligado no serviço, ninguém entra
sql("delete from auth.users");clear();rules("google=false,email=false,hourly=1000,daily=1000,email_hourly=1000,origin_hourly=1000,origin_daily=1000");
let r=await signup(mail("fechado"),secret());rec("fechado: e-mail recusado",r.status===403&&/lance_signup_closed/.test(said(r)),said(r));
let e=await enter(external(mail("fechado")));rec("fechado: Google recusado",e.refused&&/lance_signup_closed/.test(e.refused),e.refused);
rec("fechado: nenhuma conta nasceu",count()===0,count());

// ---- 2. Só Google
rules("google=true");
r=await signup(mail("so-google"),secret());rec("só Google: e-mail e senha pela API recusados",r.status===403,said(r));
r=await api("/auth/v1/otp",{body:{email:mail("otp"),create_user:true}});rec("só Google: código por e-mail não cria conta",r.status>=400,said(r));
r=await api("/auth/v1/signup",{body:{data:{}}});rec("anônimo recusado",r.status===403,said(r));
r=await api("/auth/v1/signup",{body:{phone:"5511999990000",password:secret()}});rec("telefone recusado",r.status>=400,said(r));
rec("nenhuma conta por esses caminhos",count()===0,count());
const gina=external(mail("gina"));e=await enter(gina);
rec("Google novo cria uma conta e entra",e.session?.user?.email===gina.email&&count()===1,e.refused||count());
const ginaId=e.session?.user?.id;e=await enter(gina);
rec("a mesma pessoa volta para a mesma conta",e.session?.user?.id===ginaId&&count()===1,e.refused||count());
e=await enter(external(mail("sem-prova"),false));rec("Google com e-mail não confirmado: recusado",e.refused&&count()===1,e.refused);
sql("update lance_admin.signup_rules set google=false");e=await enter(gina);rec("fechar de novo não tranca quem já tem conta",e.session?.user?.id===ginaId,e.refused||"entrou");rules("google=true");

// ---- 3. E-mail e senha, com código
rules("email=true");
const eva=mail("eva"),evaPass=secret();r=await signup(eva,evaPass);
rec("cadastro por e-mail não entra sem o código",r.status===200&&!r.body.access_token,said(r));
r=await api("/auth/v1/token?grant_type=password",{body:{email:eva,password:evaPass}});rec("antes do código a senha não entra",r.status===400,said(r));
const code=await inbox(eva);rec("o código de 6 números chega",/^\d{6}$/.test(code||""),code?"chegou":"não chegou");
r=await api("/auth/v1/verify",{body:{email:eva,token:code==="000000"?"111111":"000000",type:"signup"}});rec("código errado recusado",r.status===403,said(r));
r=await api("/auth/v1/verify",{body:{email:eva,token:code,type:"signup"}});rec("código certo confirma",r.status===200&&r.body.user?.email===eva,said(r));
const evaToken=r.body.access_token,evaId=r.body.user?.id;
r=await api("/auth/v1/verify",{body:{email:eva,token:code,type:"signup"}});rec("o mesmo código não vale duas vezes",r.status===403,said(r));
r=await signup(mail("dados"),secret(),{data:{papel:"dono"}});rec("dados a mais no cadastro: recusado",r.status===403,said(r));

// ---- 4. E-mail que já tem conta
const again=await signup(eva,secret()),fresh=await signup(mail("nova"),secret()),keys=x=>Object.keys(x.body||{}).sort().join();
rec("repetir o e-mail responde igual a um novo",again.status===fresh.status&&keys(again)===keys(fresh),again.status+"/"+fresh.status+" "+(keys(again)===keys(fresh)));
r=await api("/auth/v1/token?grant_type=password",{body:{email:eva,password:evaPass}});rec("e a senha antiga continua valendo",r.status===200,said(r));
e=await enter(external(eva));rec("Google com o e-mail de uma conta: não junta sozinho",/lance_account_exists/.test(e.refused)&&sql("select count(*) from auth.identities where user_id='"+evaId+"'")==="1",e.refused);
const own=external(eva);e=await enter(own,{jwt:r.body.access_token});rec("quem já entrou vincula o Google de propósito",e.session?.user?.id===evaId,e.refused||"vinculou");
e=await enter(own);rec("e depois entra pelo Google na mesma conta",e.session?.user?.id===evaId,e.refused||"entrou");

// ---- 5. Um estranho começa um cadastro com o e-mail da vítima e a senha dele
const vera=mail("vera"),evil=secret(),good=secret();await signup(vera,evil);
await signup(vera,good);
const veraCode=await inbox(vera);r=await api("/auth/v1/verify",{body:{email:vera,token:veraCode,type:"signup"}});
const thief=await api("/auth/v1/token?grant_type=password",{body:{email:vera,password:evil}});
found.push({what:"(o que o app precisa resolver) depois do código, a senha guardada é a do estranho",safe:true,seen:thief.status===200?"sim, por isso o app grava a senha de novo":"não"});
const fixed=await api("/auth/v1/user",{method:"PUT",jwt:r.body.access_token,body:{password:good}});
rec("o app grava a senha da vítima",fixed.status===200,said(fixed));
r=await api("/auth/v1/token?grant_type=password",{body:{email:vera,password:evil}});rec("a senha do estranho deixa de entrar",r.status===400,said(r));
const stolen=thief.body?.refresh_token?await api("/auth/v1/token?grant_type=refresh_token",{body:{refresh_token:thief.body.refresh_token}}):{status:400};
rec("e a entrada que ele já tinha cai",stolen.status>=400,said(stolen));
const gil=mail("gil");await signup(gil,evil);e=await enter(external(gil));
rec("se a vítima vem pelo Google, a conta é dela e a senha do estranho some",e.session?.user?.email===gil&&(await api("/auth/v1/token?grant_type=password",{body:{email:gil,password:evil}})).status===400,e.refused||"entrou");

// ---- 6. Tetos
clear();rules("email_hourly=2");let answers=[];for (let k=0;k<4;k++) answers.push((await signup(mail("teto"+k),secret())).status);
rec("teto de e-mails por hora",answers.join()==="200,200,429,429",answers);
clear();rules("email_hourly=1000,hourly=5");answers=(await Promise.all(Array.from({length:12},(_,k)=>signup(mail("junto"+k),secret())))).map(x=>x.status);
rec("doze pedidos ao mesmo tempo não passam do teto",answers.filter(x=>x===200).length===5&&answers.filter(x=>x===429).length===7,answers);
clear();rules("hourly=1000,origin_hourly=3");answers=[];for (let k=0;k<5;k++) answers.push((await signup(mail("origem"+k),secret())).status);
rec("teto por endereço de origem",answers.join()==="200,200,200,429,429",answers);
rec("o endereço não fica guardado",sql("select count(*) from lance_admin.signup_admissions where octet_length(origin)=32")==="3","só o código embaralhado");
clear();rules("origin_hourly=1000,daily=0");e=await enter(external(mail("dia")));rec("teto do dia também vale para o Google",e.refused&&/lance_signup_busy/.test(e.refused),e.refused);rules("daily=1000");

// ---- 7. O gancho com defeito recusa
sql("alter table lance_admin.signup_rules rename to signup_rules_off");const before=count();
r=await signup(mail("defeito"),secret());e=await enter(external(mail("defeito")));
rec("gancho com defeito: recusa os dois jeitos",r.status>=400&&e.refused&&count()===before,said(r)+" | "+e.refused);
sql("alter table lance_admin.signup_rules_off rename to signup_rules");

// ---- 7b. Conta criada no painel pelo dono continua possível, com ou sem confirmação
for (const confirmed of [true,false]) {
  r=await api("/auth/v1/admin/users",{key:SECRET,jwt:SECRET,body:{email:mail("painel"),password:secret(),email_confirm:confirmed}});
  rec("conta feita pelo dono no painel, "+(confirmed?"":"não ")+"confirmada",r.status===200,said(r));
}

// ---- 8. A conta nova não vê nem mexe em nada dos outros
const novo=(await enter(external(mail("curioso")))).session.access_token,rpc=(name,body={},jwt=novo)=>api("/rest/v1/rpc/"+name,{jwt,body});
const open=[];
for (const table of sql("select string_agg(table_name,',') from information_schema.tables where table_schema='public' and table_type='BASE TABLE'").split(",")) {
  const read=await api("/rest/v1/"+table+"?select=*&limit=3",{jwt:novo});if (read.status===200&&read.body.length) open.push(table);
  const written=await api("/rest/v1/"+table,{jwt:novo,body:{}});if (written.status<300) open.push("escreve "+table);
}
rec("nenhuma tabela aberta para conta nova",!open.length,open.join()||"todas fechadas ou vazias");
const panel=[];
for (const name of sql("select string_agg(distinct p.proname,',') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'lance_admin_%'").split(",")) {
  const x=await rpc(name);if (x.status===200&&!(["lance_admin_entry","lance_admin_invited"].includes(name)&&Array.isArray(x.body)&&!x.body.length)) panel.push(name+" "+JSON.stringify(x.body).slice(0,40));
}
rec("nenhuma operação do painel responde",!panel.length,panel.join(" | ")||"todas recusadas");
r=await rpc("lance_admin_entry");rec("e a entrada do painel não aparece",r.status===200&&Array.isArray(r.body)&&!r.body.length,r.status+" "+JSON.stringify(r.body));
for (const path of ["/rest/v1/signup_rules","/rest/v1/rpc/before_user_created","/rest/v1/rpc/prune_pending_accounts"]) {
  r=await api(path,{jwt:novo,...(path.includes("rpc")?{body:{event:{}}}:{})});rec("regras do cadastro fora de alcance: "+path,r.status>=400,r.status);
}
r=await api("/auth/v1/admin/users",{jwt:novo});rec("lista de contas recusada",r.status>=400,r.status);

// ---- 9. Limpeza e fim da conta
const old=mail("velho");await signup(old,secret());sql("update auth.users set created_at=now()-interval '3 days' where email_confirmed_at is null");
// A conta que o dono criou no painel sem confirmar não tem código enviado: fica.
const waiting=Number(sql("select count(*) from auth.users where email_confirmed_at is null and confirmation_sent_at is not null")),ready=count()-waiting;
const gone=Number(sql("select lance_admin.prune_pending_accounts()"));
rec("a limpeza tira só quem nunca confirmou",waiting>0&&gone===waiting&&Number(sql("select count(*) from auth.users"))===ready,gone+" de "+waiting+", ficaram "+ready);

provider.close();
for (const f of found) console.log((f.safe?"  ok   ":" FURO  ")+f.what+"  ["+f.seen+"]");
const bad=found.filter(f=>!f.safe).length;console.log(found.length+" provas, "+bad+" furos");process.exit(bad?1:0);
