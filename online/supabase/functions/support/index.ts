/* SPDX-License-Identifier: AGPL-3.0-only */
import { createClient } from "@supabase/supabase-js";
import { guarded, handleConnect, handleGithub, handleNotice } from "./support.mjs";

const origins=(Deno.env.get("LANCE_WEB_ORIGINS")||"").split(",").map(s=>s.trim()).filter(Boolean);
const url=Deno.env.get("SUPABASE_URL")!, publicKey=Deno.env.get("SUPABASE_ANON_KEY")!;
const options={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,options);
const client={id:Deno.env.get("LIVEPIX_CLIENT_ID")||"",secret:Deno.env.get("LIVEPIX_CLIENT_SECRET")||""};
const rpc=async(name:string,args={})=>{const {data,error}=await admin.rpc(name,args);if(error)throw new Error("database");return data;};

async function readBody(request:Request,limit:number) {
  const reader=request.body?.getReader();
  if (!reader) return "";
  const bytes=new Uint8Array(limit);
  let used=0;
  for (;;) {
    const chunk=await reader.read();
    if (chunk.done) return new TextDecoder().decode(bytes.subarray(0,used));
    if (used+chunk.value.length>limit) {await reader.cancel();return null;}
    bytes.set(chunk.value,used);used+=chunk.value.length;
  }
}

Deno.serve(async request=>{
  const origin=request.headers.get("Origin")||"", headers:Record<string,string>={"Cache-Control":"no-store","Vary":"Origin"};
  if (origins.includes(origin)) Object.assign(headers,{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type"});
  const json=({status,body}:{status:number,body:unknown})=>Response.json(body,{status,headers});
  if (origin&&!origins.includes(origin)) return json({status:403,body:{error:"Origem não autorizada."}});
  if (request.method==="OPTIONS") return new Response(null,{status:204,headers});
  if (request.method!=="POST") return json({status:405,body:{error:"Método inválido."}});
  const key=new URL(request.url).pathname.match(/\/support\/([^/]+)$/)?.[1];
  // GitHub describes both accounts in each notice, so its notices are longer.
  const github=key==="github",text=await readBody(request,github?65536:4096);
  if (text===null) return json({status:413,body:{error:"Solicitação excede o limite."}});
  if (github) return json(await guarded(()=>handleGithub({signature:request.headers.get("X-Hub-Signature-256"),text,secret:Deno.env.get("GITHUB_SPONSORS_SECRET")||"",rpc})));
  if (key) return json(await guarded(()=>handleNotice({key,text,rpc,client,fetch})));
  // Without a key, only the owner, from the Administration.
  const token=request.headers.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return json({status:401,body:{error:"Sessão necessária."}});
  const person=createClient(url,publicKey,{...options,global:{headers:{Authorization:"Bearer "+token}}});
  const allowed=async()=>(await person.rpc("lance_admin_support_connect")).data===true;
  return json(await guarded(()=>handleConnect({allowed,address:(Deno.env.get("LANCE_SUPPORT_ADDRESS")||url+"/functions/v1/support"),rpc,client,fetch})));
});
