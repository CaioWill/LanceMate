// SPDX-License-Identifier: AGPL-3.0-only
// Testa a PORTEIRA (a função do servidor) pela rede, num servidor descartável local, com login de verdade.
// A defesa segura se a função recusar token ausente/estragado/alheio e ação em sala de outro. Nada aqui toca o projeto real.
import {execFileSync} from "node:child_process";
import {createHmac,randomBytes} from "node:crypto";

const S=process.env.LANCE_SUPABASE_CLI||"supabase";
const st=JSON.parse(execFileSync(S,["status","--workdir",process.env.LANCE_SEG_WORKDIR||(process.env.HOME+"/.cache/lancemate-seg/proj"),"-o","json"],{encoding:"utf8"}));
const API=st.API_URL, ANON=st.ANON_KEY, SECRET=st.SERVICE_ROLE_KEY;
const found=[]; const rec=(a,s,o)=>found.push({a,vuln:!s,o});

function totp(secret){let bits=0,buf=0;const b=[];for(const c of secret.replace(/=+$/,"")){const v="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c);buf=(buf<<5)|v;bits+=5;if(bits>=8){bits-=8;b.push((buf>>bits)&255);}}const t=Buffer.alloc(8);t.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));const h=createHmac("sha1",Buffer.from(b)).update(t).digest();return String((h.readUInt32BE(h.at(-1)&15)&0x7fffffff)%1000000).padStart(6,"0");}
const authApi=(p,{key=ANON,jwt,body,method="POST"}={})=>fetch(API+"/auth/v1"+p,{method,headers:{apikey:key,...(jwt?{Authorization:"Bearer "+jwt}:{}),...(body?{"content-type":"application/json"}:{})},body:body&&JSON.stringify(body)}).then(async r=>({status:r.status,body:await r.json().catch(()=>null)}));
async function user(label){const email=`u-${label}-${randomBytes(4).toString("hex")}@example.org`,password=randomBytes(24).toString("base64url");
  await authApi("/admin/users",{key:SECRET,jwt:SECRET,body:{email,password,email_confirm:true}});
  const tok=(await authApi("/token?grant_type=password",{body:{email,password}})).body.access_token;
  const f=(await authApi("/factors",{jwt:tok,body:{factor_type:"totp"}})).body;
  const ch=(await authApi("/factors/"+f.id+"/challenge",{jwt:tok,body:{}})).body;
  const v=(await authApi("/factors/"+f.id+"/verify",{jwt:tok,body:{challenge_id:ch.id,code:totp(f.totp.secret)}})).body;
  return {email,password,token:v.access_token};}
const rooms=(opts)=>fetch(API+"/functions/v1/rooms",{method:opts.method||"POST",headers:{apikey:ANON,...(opts.jwt?{Authorization:"Bearer "+opts.jwt}:{}),...(opts.origin?{Origin:opts.origin}:{}),...(opts.body!==undefined?{"content-type":"application/json"}:{})},body:opts.body});
const call=async(jwt,action)=>{const r=await rooms({jwt,body:JSON.stringify(action)});return {status:r.status,body:await r.json().catch(()=>null)};};

const ana=await user("ana"), bia=await user("bia");

// 1. A porteira recusa quem não prova ser quem diz
rec("sem token: recusado",( await rooms({body:JSON.stringify({type:"ratingSummary"})})).status===401,"401 esperado");
rec("token lixo: recusado",(await rooms({jwt:"nao.e.um.token",body:JSON.stringify({type:"ratingSummary"})})).status===401,"401");
rec("token de outro projeto (anon como sessão): recusado",(await rooms({jwt:ANON,body:JSON.stringify({type:"ratingSummary"})})).status===401,"401");
rec("origem estranha: recusada",(await rooms({jwt:ana.token,origin:"https://mau.exemplo",body:JSON.stringify({type:"ratingSummary"})})).status===403,"403");
rec("método GET: recusado",(await rooms({jwt:ana.token,method:"GET"})).status===405,"405");
{ const big="x".repeat(5000); const r=await rooms({jwt:ana.token,body:JSON.stringify({type:"create",speed:"blitz",side:"w",lixo:big})}); rec("corpo grande demais: recusado",r.status===413,"413 (foi "+r.status+")"); }

// Sessão da ana com a validade vencida (assinada certo) e com assinatura de outra chave: as duas são recusadas.
{ const [,meio]=ana.token.split("."), dados=JSON.parse(Buffer.from(meio,"base64url")), agora=Math.floor(Date.now()/1000);
  const assina=(corpo,chave)=>{const p=o=>Buffer.from(JSON.stringify(o)).toString("base64url"),t=p({alg:"HS256",typ:"JWT"})+"."+p(corpo);return t+"."+createHmac("sha256",chave).update(t).digest("base64url");};
  const vence=n=>assina({...dados,iat:agora-7200,exp:agora+n},st.JWT_SECRET), pede=async jwt=>(await rooms({jwt,body:JSON.stringify({type:"ratingSummary"})})).status;
  const boa=await pede(vence(3600)); rec("conferência: a mesma sessão, na validade, entra",boa===200,"status "+boa);
  const velha=await pede(vence(-3600)); rec("sessão vencida: recusada",velha===401,"status "+velha);
  const falsa=await pede(assina({...dados,exp:agora+3600},"outra-chave-qualquer-com-mais-de-32-letras")); rec("assinatura de outra chave: recusada",falsa===401,"status "+falsa);
  await authApi("/logout?scope=global",{jwt:ana.token}); const saiu=await pede(ana.token); rec("sessão encerrada pela pessoa: recusada",saiu===401,"status "+saiu);
  ana.token=(await authApi("/token?grant_type=password",{body:{email:ana.email,password:ana.password}})).body.access_token; }

// 2. Token de verdade da ana funciona; a bia não age na sala da ana
const criada=await call(ana.token,{type:"create",speed:"blitz",side:"w"});
rec("ana cria sala com token válido",criada.status===201&&/^[0-9a-f]{24}$/.test(criada.body?.code||""),"status "+criada.status);
const code=criada.body?.code;
if (code) {
  const mexeu=await call(bia.token,{type:"cancel",code,revision:0});
  rec("bia NÃO cancela a sala da ana",mexeu.status>=400&&!mexeu.body?.deleted,"status "+mexeu.status+" "+JSON.stringify(mexeu.body).slice(0,40));
  const jogou=await call(bia.token,{type:"move",code,revision:0,uci:"e2e4"});
  rec("bia NÃO joga na sala da ana",jogou.status>=400,"status "+jogou.status);
  // a bia entra como adversária (permitido), mas não consegue jogar a vez da ana
  await call(bia.token,{type:"join",code,revision:0});
  const vezErrada=await call(bia.token,{type:"move",code,revision:1,uci:"e7e5"});
  rec("bia (preta) não joga fora da vez",vezErrada.status>=400,"status "+vezErrada.status);
}
// 3. Teto de 4 salas por conta
let last=0; for (let i=0;i<6;i++){const r=await call(ana.token,{type:"create",speed:"rapid",side:"w"});last=r.status;if(r.status===429)break;}
rec("5ª/6ª sala barrada (teto 4)",last===429,"status final "+last);

const vul=found.filter(f=>f.vuln);
console.log("\n=== PORTEIRA PELA REDE — "+found.length+" tentativas, "+vul.length+" furos ===");
for (const f of found) console.log((f.vuln?"⚠ FURO ":"· ok   ")+f.a+" → "+f.o);
process.exit(vul.length?1:0);
