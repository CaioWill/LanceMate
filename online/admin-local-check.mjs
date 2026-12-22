// SPDX-License-Identifier: AGPL-3.0-only
// Integration check for a disposable local Supabase project. Never run on production.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHmac,randomBytes,randomUUID} from "node:crypto";
import {handleContributions} from "./supabase/functions/rooms/contributions.mjs";

const origin = "http://127.0.0.1:54981";
const workdir = process.argv[2];
if (!workdir) throw new Error("Informe o diretório da instância Supabase descartável.");
const cli = process.env.LANCE_SUPABASE_CLI || "supabase";
const container = "supabase_db_lance-admin-auth-local";
const config = JSON.parse(execFileSync(cli,["status","--workdir",workdir,"-o","json"],{
  encoding:"utf8",stdio:["ignore","pipe","ignore"]
}));
assert.equal(config.API_URL,origin,"O ensaio precisa usar a porta fixa do Supabase descartável");
const apiKey = config.PUBLISHABLE_KEY;
const adminKey = config.SECRET_KEY;
assert.match(apiKey,/^sb_publishable_/);
assert.match(adminKey,/^sb_secret_/);

function sql(statement) {
  return execFileSync("docker",["exec","-i",container,"psql","-qAt","-v","ON_ERROR_STOP=1","-U","postgres"],{
    input:statement,encoding:"utf8",stdio:["pipe","pipe","pipe"]
  }).trim();
}

async function call(path,{jwt,body,method="POST",status,key=apiKey,rpcResult=false}={}) {
  const headers={apikey:key};
  if (jwt) headers.Authorization="Bearer " + jwt;
  if (body !== undefined) headers["content-type"]="application/json";
  const res=await fetch(origin+path,{method,headers,body:JSON.stringify(body),redirect:"error",
    signal:AbortSignal.timeout(10000)});
  const raw=await res.text();
  const result=raw?JSON.parse(raw):null;
  if (rpcResult) return res.ok?{data:result}:{error:result};
  if (status) assert.equal(res.status,status,path+" "+(result?.code ?? result?.error_code ?? ""));
  else assert(res.ok, path+" HTTP "+res.status+" "+(result?.code ?? result?.error_code ?? ""));
  return result;
}

const rpc=(name,jwt,body={},status) => call("/rest/v1/rpc/lance_admin_"+name,{jwt,body,status});
const auth=(path,options) => call("/auth/v1"+path,options);
const community=(jwt,action)=>handleContributions({rpc:(name,body)=>call("/rest/v1/rpc/"+name,{jwt,body,rpcResult:true})},action);

function totp(secret) {
  let bits=0, buffer=0;
  const bytes=[];
  for(const c of secret.replace(/=+$/,"")) {
    const value="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c);
    assert(value>=0,"Formato da chave TOTP inesperado");
    buffer=(buffer<<5)|value; bits+=5;
    if(bits>=8) { bits-=8; bytes.push((buffer>>bits)&255); }
  }
  const time=Buffer.alloc(8);
  time.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
  const hash=createHmac("sha1",Buffer.from(bytes)).update(time).digest();
  const value=hash.readUInt32BE(hash.at(-1)&15)&0x7fffffff;
  return String(value%1000000).padStart(6,"0");
}

async function createUser(label) {
  const email=`lc-${label}-${randomBytes(5).toString("hex")}@example.org`;
  const password=randomBytes(32).toString("base64url");
  const {id}=await auth("/admin/users",{key:adminKey,body:{email,password,email_confirm:true}});
  assert.match(id,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  const passwordToken=(await auth("/token?grant_type=password",{body:{email,password}})).access_token;
  return {id,email,password,passwordToken};
}

async function enroll(user) {
  const factor=await auth("/factors",{jwt:user.passwordToken,body:{factor_type:"totp"}});
  const path="/factors/"+factor.id;
  const challenge=await auth(path+"/challenge",{jwt:user.passwordToken,body:{}});
  const result=await auth(path+"/verify",{jwt:user.passwordToken,body:{
    challenge_id:challenge.id,code:totp(factor.totp.secret)
  }});
  user.token=result.access_token;
  user.factorId=factor.id;
  assert.equal(result.user?.id,user.id,"O TOTP deve renovar a sessão do mesmo jogador.");
  assert(Boolean(result.refresh_token),"O TOTP deve entregar o token de renovação.");
  const session=await auth("/user",{method:"GET",jwt:user.token});
  assert(session.factors.some(f=>f.id===factor.id && f.factor_type==="totp" && f.status==="verified"));
}

try {
  assert.equal(sql("select count(*) from lance_admin.owner;"),"0","Use uma instância descartável nova");
  const owner=await createUser("owner");
  const candidate=await createUser("candidate");
  const third=await createUser("reviewer");
  await rpc("access",owner.passwordToken,{},403);
  await enroll(owner);
  await enroll(candidate);
  await enroll(third);
  sql(`select lance_admin.bootstrap_owner('${owner.id}');`);
  const [access]=await rpc("access",owner.token);
  assert.equal(access.member_role,"owner");
  const ownerLogin=await auth("/token?grant_type=password",{body:{email:owner.email,password:owner.password}});
  assert.deepEqual(await rpc("entry",ownerLogin.access_token),[{factor_id:owner.factorId}]);
  await rpc("reports",ownerLogin.access_token,{},403);
  assert.deepEqual(await rpc("entry",candidate.token),[]);
  await rpc("access",candidate.token,{},403);
  await rpc("set_member",owner.token,{target:third.id,new_role:"moderator",grants:["reports.review"]});
  assert.deepEqual(await rpc("reports",third.token),[]);
  await rpc("set_member",third.token,{target:third.id,new_role:"administrator",grants:["audit.read"]},403);
  await rpc("audit",third.token,{},403);

  const game="000000000000000000000001";
  const caseId=sql(`insert into public.private_rooms(code,white_id,black_id,status,white_ms,black_ms,increment_ms,turn_since)
    values('${game}','${third.id}','${candidate.id}','playing',60000,60000,0,10);
    insert into public.player_reports(code,reporter,reported,category,note)
    values('${game}','${third.id}','${candidate.id}','other','Caso descartável') returning case_id;`);
  const [report]=await rpc("reports",third.token);
  assert.equal(report.case_id,caseId);
  assert.equal(report.reporter,undefined);
  assert.equal(await rpc("review_report",third.token,{
    target_case:caseId,expected_revision:0,resolution:"dismissed",explanation:"Conferência em teste local"
  }),1);
  assert.equal((await rpc("report_history",third.token,{target_case:caseId}))[0].decision,"dismissed");
  const contribution={type:"communitySubmit",request:randomUUID(),category:"idea",title:"Melhorar o estudo",
    description:"Permitir consultar a última posição estudada."};
  const submission=await community(candidate.passwordToken,contribution);
  assert.equal(submission.status,201);
  assert.deepEqual(await community(candidate.passwordToken,contribution),submission);
  assert.deepEqual(await community(third.passwordToken,{type:"communityList"}),{status:200,body:{items:[]}});
  await rpc("contributions",third.token,{},403);
  await rpc("set_member",owner.token,{target:third.id,new_role:"moderator",grants:["reports.review","community.review"]});
  const [item]=await rpc("contributions",third.token);
  assert.equal(item.id,submission.body.id);
  assert.equal(item.author,undefined);
  assert.equal(await rpc("review_contribution",third.token,{
    target:item.id,expected_revision:0,next_state:"reviewing",reply:"Em avaliação pela equipe."
  }),1);
  const [mine]=(await community(candidate.passwordToken,{type:"communityList"})).body.items;
  assert.deepEqual([mine.id,mine.state,mine.response],[item.id,"reviewing","Em avaliação pela equipe."]);
  await rpc("set_member",owner.token,{target:third.id,new_role:null,grants:[]});
  await rpc("reports",third.token,{},403);
  assert.deepEqual(await rpc("entry",third.token),[]);
  sql(`select lance_admin.recover_owner('${owner.id}','${candidate.id}','OPS-LOCAL-01');`);
  await rpc("access",owner.token,{},403);
  assert.equal((await rpc("access",candidate.token))[0].member_role,"owner");
  assert.equal((await rpc("audit",candidate.token))[0].action,"owner.recover");
  await auth("/logout?scope=local",{jwt:candidate.token});
  await rpc("audit",candidate.token,{},403);
  console.log("Supabase local: TOTP, AAL2, delegação, triagem, contribuições, recuperação, revogação e auditoria passaram.");
} catch (error) {
  // Do not include database output, response bodies, access tokens or local keys.
  console.error(error instanceof assert.AssertionError ? error.message : "Falha operacional no ensaio local.");
  process.exitCode=1;
}
