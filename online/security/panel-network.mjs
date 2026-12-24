// SPDX-License-Identifier: AGPL-3.0-only
// O dono, com o código do autenticador, chama cada leitura do painel PELA API, num servidor descartável local. O teste do banco não
// tem a API, e por isso seis leituras que caíam sempre passaram na 1.2.0. Depois, as falhas do app: de fora e da equipe.
import {execFileSync} from "node:child_process";import {createHmac,randomBytes} from "node:crypto";
const S=process.env.LANCE_SUPABASE_CLI||"supabase",W=process.env.LANCE_SEG_WORKDIR||(process.env.HOME+"/.cache/lancemate-seg/proj");let fell=0;
const st=JSON.parse(execFileSync(S,["status","--workdir",W,"-o","json"],{encoding:"utf8",stdio:["ignore","pipe","ignore"]})),A=st.API_URL;
const sql=q=>execFileSync("psql",["-XqAt","postgresql://postgres:postgres@127.0.0.1:54992/postgres","-c",q],{encoding:"utf8"}).trim();
const api=async(p,b,j,k=st.ANON_KEY)=>{const r=await fetch(A+p,{method:"POST",headers:{apikey:k,"content-type":"application/json",...(j?{Authorization:"Bearer "+j}:{})},body:JSON.stringify(b)});return{s:r.status,b:await r.json().catch(()=>null)};};
const totp=s=>{let n=0,u=0;const o=[];for(const c of s.replace(/=+$/,"")){u=(u<<5)|"ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c);n+=5;if(n>=8){n-=8;o.push((u>>n)&255);}}const t=Buffer.alloc(8);t.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const h=createHmac("sha1",Buffer.from(o)).update(t).digest();return String((h.readUInt32BE(h.at(-1)&15)&0x7fffffff)%1e6).padStart(6,"0");};
const email="dono-"+randomBytes(4).toString("hex")+"@example.org",password=randomBytes(20).toString("base64url");
const u=(await api("/auth/v1/admin/users",{email,password,email_confirm:true},st.SERVICE_ROLE_KEY,st.SERVICE_ROLE_KEY)).b;
let j=(await api("/auth/v1/token?grant_type=password",{email,password})).b.access_token;
const f=(await api("/auth/v1/factors",{factor_type:"totp"},j)).b,c=(await api(`/auth/v1/factors/${f.id}/challenge`,{},j)).b;
j=(await api(`/auth/v1/factors/${f.id}/verify`,{challenge_id:c.id,code:totp(f.totp.secret)},j)).b.access_token;
if(sql("select count(*) from lance_admin.owner")==="0")sql(`select lance_admin.bootstrap_owner('${u.id}')`);
const vol=Object.fromEntries(sql("select proname||'='||provolatile::text from pg_proc where proname like 'lance_admin%' or proname like 'lance_my%'").split("\n").map(x=>x.split("=")));
for(const [n,b] of [["access",{}],["entry",{}],["pending",{}],["names",{ids:[u.id]}],["find",{name_start:"a"}],["staff",{}],["audit",{}],["reports",{}],["report_queue",{resolved:false}],["contributions",{}],["content_waiting",{}],["content_reports",{queue_state:"new",only_course:null,page:0}],["report_blocks",{}],["measures",{person:u.id}],["measure_replies",{}],["capacity",{}],["faults",{}],["faults",{queue_state:"resolved",only_version:"1.2.1",page:0}],["faults_waiting",{}],["test_runs",{}]]){
 const r=await api("/rest/v1/rpc/lance_admin_"+n,b,j);if(r.s!==200)fell++;console.log(r.s===200?"ok   ":"CAIU ",n,vol["lance_admin_"+n]==="s"?"(só leitura)":"",r.s,r.s===200?JSON.stringify(r.b).slice(0,120):(r.b?.code+" "+r.b?.message));}
for(const n of ["lance_my_measures"]){const r=await api("/rest/v1/rpc/"+n,{},j);if(r.s!==200)fell++;console.log(r.s===200?"ok   ":"CAIU ",n,r.s,r.s===200?"":r.b?.message);}

const day=new Date().toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"}),fault=(more={})=>({v:1,id:randomBytes(8).toString("hex"),origem:"use",versao:"1.2.1",aparelho:"teste",sistema:"",navegador:"Chrome 1",idioma:"pt-BR",falhas:[{tipo:"error",nome:"Error: x",onde:"core/a.js:1:2",detalhe:"",vezes:1,dia:day}],...more});
const who="d0000000-0000-4000-8000-000000000001",say=async(name,want,body,token)=>{const r=await api("/rest/v1/rpc/lance_report_fault",body,token),got=r.s===200?r.b.status:r.b?.code||r.s;if(got!==want)fell++;console.log(got===want?"ok   ":"CAIU ",name,got);};
await say("falha de fora entra","sent",{sender_code:who,report:fault()});
await say("teste do app de fora: recusado","42501",{sender_code:who,report:fault({origem:"test",passou:1,total:1,falhas:[]})});
await say("campo a mais: recusado","22023",{sender_code:who,report:fault({email:"a@b.c"})});
await say("teste do app da equipe entra","sent",{sender_code:who,report:fault({origem:"test",passou:66,total:66,falhas:[]})},j);
{const r=await api("/rest/v1/rpc/lance_admin_faults",{});if(r.s===200)fell++;console.log(r.s===200?"CAIU ":"ok   ","de fora não lê",r.s);}
{const r=await api("/rest/v1/rpc/lance_admin_faults",{},j),id=r.b?.[0]?.ids;const d=await api("/rest/v1/rpc/lance_admin_decide_faults",{targets:id,next_state:"resolved"},j);if(d.s!==200||d.b<1)fell++;console.log(d.s===200&&d.b>=1?"ok   ":"CAIU ","a equipe resolve",d.s,d.b);}
console.log(fell?fell+" caíram":"todas passaram");process.exitCode=fell?1:0;
