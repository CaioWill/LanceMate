/* SPDX-License-Identifier: AGPL-3.0-only */
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { isIPv4 } from 'node:net';
import { performance } from 'node:perf_hooks';
import { lanAssets } from './lan-assets.mjs';
import { applyAction, clockAt, GameConflict } from './supabase/functions/rooms/game.mjs';

const root=await realpath(fileURLToPath(new URL('../app/',import.meta.url)));
const paces=new Map([['bullet',[60000,1000]],['blitz',[180000,2000]],['rapid',[600000,0]],['classic',[1800000,15000]]]);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.wasm':'application/wasm','.onnx':'application/octet-stream','.json':'application/json',
  '.css':'text/css; charset=utf-8','.woff2':'font/woff2','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png'};
const hour=3600000;
const randomHex=bytes=>randomBytes(bytes).toString('hex');
const now=()=>Math.trunc(performance.now());

function privateAddress(ip) {
  if (!isIPv4(ip)) return false;
  const [first,second]=ip.split('.').map(Number);
  return first===127||first===10||first===192&&second===168||first===172&&second>=16&&second<=31;
}
const addresses=Object.values(networkInterfaces()).flat().map(entry=>entry.address).filter(privateAddress);
const bind=process.argv[2], port=Number(process.argv[3]||8780);
if (!addresses.includes(bind)||!Number.isInteger(port)||port<1024||port>65535||process.argv.length>4) {
  process.stderr.write('Uso: node online/lan.mjs ENDEREÇO_LOCAL [PORTA]\nInterfaces privadas deste computador: '+addresses.join(', ')+'\n');
  process.exit(1);
}
const host=bind+':'+port;
const origin='http://'+host;
const sessions=new Map(), rooms=new Map();
const send=(response,status,value)=>response.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(value));

function prune(time) {
  for (const [id,session] of sessions) if (time-session.last>12*hour) sessions.delete(id);
  for (const [id,room] of rooms) {
    const age=time-(room.turn_since??room.updated);
    if (age>(room.status==='playing'?hour:room.status==='waiting'?1800000:hour)) rooms.delete(id);
  }
}
function view(room,user,time) {
  return {code:room.code,side:room.white_id===user?'w':'b',status:room.status,turn:room.turn,
    revision:room.revision,moves:room.moves,clock:clockAt(room,time),pace:room.pace,
    result:room.result,reason:room.reason,draw_offer:room.draw_offer,rematch:'unavailable'};
}
async function body(request) {
  const limit=4096;
  const declared=Number(request.headers['content-length']);
  if (!Number.isSafeInteger(declared)||declared<2||declared>limit||request.headers['content-type']!=='application/json') return null;
  let text='', bytes=0;
  for await (const chunk of request) {
    bytes+=chunk.length;
    if (bytes>limit) return null;
    text+=chunk;
  }
  try { return JSON.parse(text); } catch (_) { return null; }
}
async function game(request,response) {
  if (request.headers.origin!==origin) return send(response,403,{error:'Origem inválida.'});
  const action=await body(request);
  if (!action||typeof action.type!=='string') return send(response,400,{error:'Pedido inválido.'});
  const time=now();
  prune(time);
  if (action.type==='session') {
    if (sessions.size>=64) return send(response,429,{error:'Limite de sessões desta rede.'});
    const token=randomHex(24);
    sessions.set(token,{last:time});
    return send(response,200,{token});
  }
  const user=request.headers.authorization?.slice(7);
  const session=request.headers.authorization?.startsWith('Bearer ')&&sessions.get(user);
  if (!session) return send(response,401,{error:'Abra uma sessão local.'});
  session.last=time;
  if (action.type==='create') {
    if (!paces.has(action.speed)||!['w','b'].includes(action.side)) return send(response,400,{error:'Ritmo ou cor inválidos.'});
    const active=[...rooms.values()].filter(room=>room.status!=='over'&&(room.white_id===user||room.black_id===user));
    if (active.length||rooms.size>=64) return send(response,409,{error:'Já existe uma sala aberta ou o servidor atingiu o limite.'});
    const [base,increment_ms]=paces.get(action.speed);
    const room={code:randomHex(12),white_id:action.side==='w'?user:null,black_id:action.side==='b'?user:null,
      moves:[],white_ms:base,black_ms:base,increment_ms,turn:'w',turn_since:null,pace:action.speed,
      updated:time,revision:0,status:'waiting',draw_offer:null,result:null,reason:null};
    rooms.set(room.code,room);
    return send(response,200,view(room,user,time));
  }
  const room=rooms.get(action.code);
  if (!room) return send(response,404,{error:'Sala indisponível.'});
  const member=room.white_id===user||room.black_id===user;
  if (!member&&action.type!=='join') return send(response,404,{error:'Sala indisponível.'});
  if (!['join','state','cancel','resign','offer','accept','decline','move'].includes(action.type)) return send(response,400,{error:'Pedido inválido.'});
  if (!member&&[...rooms.values()].some(other=>other.status!=='over'&&(other.white_id===user||other.black_id===user))) {
    return send(response,409,{error:'Já existe uma sala aberta para esta sessão.'});
  }
  try {
    let next=applyAction(room,user,action,time);
    if (next!==room) {
      if (next.moves.length>=700&&next.status==='playing') {
        next={...next,status:'over',turn_since:null,result:null,reason:'Limite técnico de lances atingido.'};
      }
      rooms.set(room.code,{...next,updated:time});
    }
    return send(response,200,view(next,user,time));
  } catch (error) {
    if (!(error instanceof GameConflict)) throw error;
    return send(response,409,{error:error.message});
  }
}

const server=createServer({requestTimeout:5000,headersTimeout:5000,keepAliveTimeout:3000,maxHeaderSize:4096},async (request,response)=>{
  response.setHeader('X-Content-Type-Options','nosniff');
  response.setHeader('Referrer-Policy','no-referrer');
  response.setHeader('X-Frame-Options','SAMEORIGIN'); // the English course opens inside the app page
  try {
    if (request.headers.host!==host) return send(response,421,{error:'Use o endereço informado pelo servidor.'});
    const url=new URL(request.url,origin);
    if (url.origin!==origin) return send(response,404,{error:'Endereço indisponível.'});
    if (url.pathname==='/lan-api') {
      if (request.method==='GET') return send(response,200,{protocol:1});
      if (request.method==='POST') return await game(request,response);
    }
    if (!['GET','HEAD'].includes(request.method)) return send(response,405,{error:'Método inválido.'});
    const path=url.pathname==='/'?'/index.html':url.pathname;
    const type=mime[extname(path)];
    if (!type||!lanAssets.has(path)||path.includes('/.')||path==='/raw/online.json') return send(response,404,{error:'Arquivo indisponível.'});
    const expected=resolve(root,'.'+path);
    const file=await realpath(expected).catch(()=>null);
    if (file!==expected||!file?.startsWith(root+sep)) return send(response,404,{error:'Arquivo indisponível.'});
    const info=await stat(file);
    if (!info.isFile()) return send(response,404,{error:'Arquivo indisponível.'});
    response.writeHead(200,{'Content-Type':type,'Content-Length':info.size,'Cache-Control':'no-cache'});
    if (request.method==='HEAD') return response.end();
    const stream=createReadStream(file);
    response.once('close',()=>stream.destroy());
    stream.on('error',()=>response.destroy());
    stream.pipe(response);
  } catch (_) {
    if (response.headersSent) return response.destroy();
    send(response,500,{error:'Falha no servidor local.'});
  }
});
server.maxConnections=96;
server.listen(port,bind,()=>process.stdout.write('Rede local: '+origin+'/\n'));
