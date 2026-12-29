// SPDX-License-Identifier: AGPL-3.0-only
/* Um servidor de contas só para testes, neste computador: a função "rooms" de verdade (index.ts) com um banco pequeno e as migrações do projeto,
 * a leitura de sync_updates com a trava de cada pessoa e o aviso em tempo real. Nada sai daqui e nada fica guardado.
 *   node online/local-account-server.mjs PORTA      ou   import {startAccountServer}
 * O Node precisa ler TypeScript (process.features.typescript); se o seu não lê, use o do Electron com ELECTRON_RUN_AS_NODE=1.
 * Contas: ana@example.org, bia@example.org, carla@example.org; qualquer senha.
 * GET /__conta mostra quantas chamadas e quantos bytes cada pessoa gastou; POST /__controle {"off":true,"lose":1} derruba a rede ou perde respostas. */
import {createServer} from "node:http";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {register} from "node:module";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,init} from "./db-fixture.mjs";
import {ROOM_PROPOSALS,announcer,tables} from "./local-rooms.mjs";
import {openVault} from "./local-vault.mjs";

const PEOPLE={ana,bia,carla};
export async function startAccountServer({port=0,without=[],origins=[],rooms=false,files=false}={}) {
  const db=new PGlite();await init(db);
  for (const name of ["032_english_progress","037_local_awards","047_study_days","048_sync_updates",...rooms?ROOM_PROPOSALS:[]]) if (!without.includes(name.slice(0,3)))
    await db.exec(await readFile(new URL("./supabase/optional/"+name+".sql",import.meta.url),"utf8"));
  // O cofre só entra quando o teste pede: sem ele, o servidor é o de hoje.
  let vault=files&&!without.includes("048")?await openVault(db):null;
  const as=(role,id,sql,values)=>db.transaction(async tx=>{await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[id??""]);await tx.exec("set local role "+role);return tx.query(sql,values);});
  const userOf=token=>{const id=Buffer.from(String(token).split(".")[1]??"","base64url").toString();return Object.values(PEOPLE).includes(id)?id:null;};
  const client={
    auth:{getUser:async token=>{const id=userOf(token);return id?{data:{user:{id}},error:null}:{data:{user:null},error:{message:"invalid"}};}},
    async rpc(name,args) {
      if (!/^lance_[a-z_]+$/.test(name)) throw new Error("função estranha: "+name);
      const keys=Object.keys(args);
      try {return {data:(await as("service_role",null,"select public."+name+"("+keys.map((k,i)=>k+"=>$"+(i+1)).join(",")+") v",Object.values(args))).rows[0].v,error:null};}
      catch (error) {return {data:null,error:{code:error.code,message:error.message}};}
    },
    from:rooms?tables((sql,values)=>as("service_role",null,sql,values)):()=>{throw new Error("o servidor de testes só faz a sincronização");}
  };
  // A função de verdade, com o que o Deno e o pacote do Supabase dariam a ela.
  let handler;globalThis.__testClient=()=>client;
  globalThis.Deno={env:{get:name=>({SUPABASE_URL:"http://local",SUPABASE_SERVICE_ROLE_KEY:"s",SUPABASE_ANON_KEY:"a",LANCE_WEB_ORIGINS:["https://appassets.androidplatform.net",...origins].join(",")})[name]},serve:work=>{handler=work;}};
  register("data:text/javascript,"+encodeURIComponent('export async function resolve(name,context,next){if(name==="@supabase/supabase-js")return {url:"data:text/javascript,export const createClient=(...a)=>globalThis.__testClient(...a)",shortCircuit:true};return next(name,context);}'));
  await import("./supabase/functions/rooms/index.ts?"+Math.random());

  const state={off:false,limit:false,lose:0,slow:0,before:null},spent={},sockets=new Set(),log=[];
  const count=(id,what,n=1)=>{const x=spent[id??"sem conta"]??={};x[what]=(x[what]??0)+n;};
  const versions=async()=>new Map(without.includes("048")?[]:(await db.query("select * from public.sync_updates")).rows.map(row=>[row.player_id,row]));
  let known=await versions();const games=rooms?announcer(db,sockets):null;await games?.();
  async function tell() {
    const now=await versions();
    for (const [id,row] of now) if (JSON.stringify(row)!==JSON.stringify(known.get(id))) for (const socket of sockets) for (const [topic,filters] of socket.topics)
      if (socket.user===id&&filters.some(f=>f.table==="sync_updates"&&(!f.filter||f.filter==="player_id=eq."+id)&&(f.event==="*"||f.event===(known.has(id)?"UPDATE":"INSERT")))) {
        socket.send({topic,event:"postgres_changes",payload:{ids:[1],data:{schema:"public",table:"sync_updates",type:known.has(id)?"UPDATE":"INSERT",record:row,commit_timestamp:new Date().toISOString()}},ref:null});count(id,"avisos");
      }
    known=now;
  }
  const server=createServer(async(request,response)=>{
    const url=new URL(request.url,"http://local"),chunks=[];for await (const chunk of request) chunks.push(chunk);
    const body=Buffer.concat(chunks),origin=request.headers.origin??"*",cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, accept-profile, prefer","Access-Control-Allow-Methods":"GET, POST, PUT, OPTIONS"};
    const answer=(status,value)=>{const text=status===204?"":JSON.stringify(value);response.writeHead(status,{...cors,"Content-Type":"application/json","Content-Length":Buffer.byteLength(text)});response.end(text);return Buffer.byteLength(text);};
    try {
      if (url.pathname==="/__conta") return answer(200,{spent,log:log.slice(-200)});
      if (url.pathname==="/__controle") {Object.assign(state,JSON.parse(body.toString()));if (state.off) for (const socket of sockets) socket.end();return answer(200,{...state,before:null});}
      if (request.method==="OPTIONS") return answer(204,null);
      if (state.off) return request.socket.destroy();
      // O limite do plano acabou: o Supabase responde 402 a tudo, sem chegar ao banco.
      if (state.limit) {state.refused=(state.refused??0)+1;return answer(402,{message:"exceed_egress_quota"});}
      if (state.slow) await new Promise(ok=>setTimeout(ok,state.slow));
      const token=request.headers.authorization?.slice(7),id=token?userOf(token):null;
      if (url.pathname==="/auth/v1/token") {
        const data=JSON.parse(body.toString()),person=data.email?PEOPLE[data.email.split("@")[0]]:Object.values(PEOPLE).find(x=>data.refresh_token==="volta-"+x);
        if (!person) return answer(400,{error_code:"invalid_credentials"});
        const stamp=new Date().toISOString();
        return answer(200,{access_token:"teste."+Buffer.from(person).toString("base64url")+"."+Date.now(),refresh_token:"volta-"+person,expires_in:3600,user:{id:person,email:Object.keys(PEOPLE).find(k=>PEOPLE[k]===person)+"@example.org",created_at:"2026-01-01T00:00:00Z",last_sign_in_at:stamp,identities:[{provider:"email"}]}});
      }
      if (url.pathname==="/auth/v1/logout") return answer(204,null);
      if (vault) {
        const wanted=url.pathname.split("lance_vault_")[1]??(request.method==="GET"?"download":"upload");
        const early=state.cut===wanted&&!state.after, result=early?null:await vault.handle(request.method,url.pathname,id,body);
        if (early||result&&state.cut===wanted) {state.cut=null;await tell();return request.socket.destroy();}
        if (result) {
          const sent=result.file??Buffer.from(JSON.stringify(result.value??null));
          count(id,result.file?"arquivos baixados":wanted==="upload"?"arquivos enviados":"chamadas do cofre");count(id,"bytes enviados",body.length);count(id,"bytes baixados",sent.length);
          log.push({at:Date.now(),person:Object.keys(PEOPLE).find(k=>PEOPLE[k]===id),type:"vault "+wanted,up:body.length,down:sent.length,status:result.status});await tell();
          response.writeHead(result.status,{...cors,"Content-Type":result.file?"application/octet-stream":"application/json","Content-Length":sent.length});return response.end(sent);
        }
      }
      if (url.pathname==="/rest/v1/rpc/lance_sync_versions") {
        if (without.includes("048")) return answer(404,{code:"PGRST202",message:"not found"});
        if (!id) return answer(401,{code:"42501",message:"permission denied"});
        const {rows}=await as("authenticated",id,"select public.lance_sync_versions() v");
        count(id,"leituras");count(id,"bytes baixados",answer(200,rows[0]?.v??null));return;
      }
      if (url.pathname==="/rest/v1/sync_updates") {
        if (without.includes("048")) return answer(404,{code:"PGRST205",message:"not found"});
        const {rows}=await as(id?"authenticated":"anon",id,"select * from public.sync_updates"),asked=(url.searchParams.get("select")??"*").split(",");
        count(id,"leituras");count(id,"bytes baixados",answer(200,rows.map(row=>asked[0]==="*"?row:Object.fromEntries(asked.map(k=>[k,row[k]])))));return;
      }
      if (rooms&&/^\/rest\/v1\/rpc\/lance_(look|waiting)$/.test(url.pathname)) {
        if (!id) return answer(401,{code:"42501",message:"permission denied"});
        const args=JSON.parse(body.toString()||"{}"),keys=Object.keys(args),call=url.pathname.split("/").at(-1);if (keys.some(k=>!/^[a-z_]+$/.test(k))) return answer(400,{});
        const {rows}=await as("authenticated",id,"select public."+call+"("+keys.map((k,i)=>k+"=>$"+(i+1))+") v",Object.values(args));count(id,"leituras");await games();return answer(200,rows[0]?.v??null);
      }
      if (url.pathname==="/functions/v1/rooms") {
        const action=JSON.parse(body.toString()||"{}");
        if (rooms&&url.searchParams.get("sync")!=="1") {
          const result=await handler(new Request("http://local"+request.url,{method:"POST",headers:{...(request.headers.origin?{Origin:origin}:{}),Authorization:"Bearer "+token,"Content-Type":"application/json"},body})),text=await result.text();
          count(id,"chamadas");log.push({at:Date.now(),person:Object.keys(PEOPLE).find(k=>PEOPLE[k]===id),type:action.type,status:result.status});await games();
          if (state.loseRoom>0&&result.ok&&action.type==="move") {state.loseRoom--;return request.socket.destroy();}
          response.writeHead(result.status,{...cors,"Content-Type":"application/json","Content-Length":Buffer.byteLength(text)});return response.end(text);
        }
        if (url.searchParams.get("sync")!=="1") return action.type==="matchState"?answer(200,{queue:"idle"}):answer(404,{});
        if (/Write|Put|Commit|Delete/.test(action.type)&&state.before) {const work=state.before;state.before=null;await work();}
        const result=await handler(new Request("http://local"+request.url,{method:"POST",headers:{...(request.headers.origin?{Origin:origin}:{}),Authorization:"Bearer "+token,"Content-Type":"application/json"},body}));
        const text=await result.text();count(id,"chamadas");count(id,"bytes enviados",body.length);count(id,"bytes baixados",Buffer.byteLength(text));
        log.push({at:Date.now(),person:Object.keys(PEOPLE).find(k=>PEOPLE[k]===id),type:action.type,up:body.length,down:Buffer.byteLength(text),status:result.status});await tell();
        if (state.lose>0&&/Write|Commit/.test(action.type)) {state.lose--;return request.socket.destroy();}
        response.writeHead(result.status,{...cors,"Content-Type":"application/json","Content-Length":Buffer.byteLength(text)});return response.end(text);
      }
      return answer(404,{});
    } catch (error) {if (error.code==="42883") return answer(404,{code:"PGRST202",message:"not found"}); // uma proposta que este servidor não tem
      if (process.env.LANCE_SERVER_LOG) console.error(error);if (!response.headersSent) answer(500,{error:String(error.message)});}
  });
  // O tempo real do Supabase, só o que o app usa: entrar em um assunto, a batida do coração e o aviso de linha mudada.
  server.on("upgrade",(request,socket)=>{
    if (state.off||!request.url.startsWith("/realtime/v1/websocket")) return socket.destroy();
    socket.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+createHash("sha1").update(request.headers["sec-websocket-key"]+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64")+"\r\n\r\n");
    let data=Buffer.alloc(0);const connection={topics:new Map(),user:null,end:()=>socket.destroy(),send(value) {const text=Buffer.from(JSON.stringify(value)),head=text.length<126?Buffer.from([129,text.length]):Buffer.from([129,126,text.length>>8,text.length&255]);socket.write(Buffer.concat([head,text]));}};
    sockets.add(connection);const gone=()=>sockets.delete(connection);socket.on("close",gone);socket.on("error",gone);
    socket.on("data",chunk=>{
      data=Buffer.concat([data,chunk]);
      for (;;) {
        if (data.length<6) return;
        let size=data[1]&127,at=2;if (size===126) {size=data.readUInt16BE(2);at=4;} else if (size===127) return socket.destroy();
        if (data.length<at+4+size) return;
        const mask=data.subarray(at,at+4),text=Buffer.from(data.subarray(at+4,at+4+size)).map((x,i)=>x^mask[i&3]),kind=data[0]&15;data=data.subarray(at+4+size);
        if (kind===8) return socket.end();
        if (kind===9) {socket.write(Buffer.from([138,0]));continue;}
        const message=JSON.parse(text.toString());
        if (message.event==="phx_join") {
          connection.user=userOf(message.payload?.access_token);const filters=message.payload?.config?.postgres_changes??[];
          if (!connection.user) {connection.send({topic:message.topic,event:"phx_reply",payload:{status:"error",response:{}},ref:message.ref});continue;}
          connection.topics.set(message.topic,filters);connection.send({topic:message.topic,event:"phx_reply",payload:{status:"ok",response:{postgres_changes:filters.map((f,i)=>({...f,id:i+1}))}},ref:message.ref});count(connection.user,"conexões");
        } else {if (message.event==="phx_leave") connection.topics.delete(message.topic);connection.send({topic:message.topic,event:"phx_reply",payload:{status:"ok",response:{}},ref:message.ref});}
      }
    });
  });
  await new Promise(ok=>server.listen(port,"127.0.0.1",ok));
  return {get vault() {return vault;},url:"http://127.0.0.1:"+server.address().port,db,state,spent,log,sockets,people:PEOPLE,async close() {for (const s of sockets) s.end();server.closeAllConnections();await new Promise(ok=>server.close(ok));await db.close();}};
}
if (process.argv[1]&&import.meta.url.endsWith("/"+process.argv[1].split("/").at(-1))) {const s=await startAccountServer({port:+process.argv[2]||0,origins:process.argv.slice(3)});console.log("servidor de contas de teste em "+s.url);}
