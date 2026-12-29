/* SPDX-License-Identifier: AGPL-3.0-only */
import { handleStudy, studyActions } from "./study.mjs";
import { createClient } from "@supabase/supabase-js";
import { applyAction, forgotten, GameConflict, clockAt } from "./game.mjs";
import { handleContributions } from "./contributions.mjs";
import { handleDeleteAccount } from "./delete-account.mjs";
import { handleSweep } from "./vault-files.mjs";

const origins = (Deno.env.get("LANCE_WEB_ORIGINS") || "").split(",").map(s => s.trim()).filter(Boolean);
const url=Deno.env.get("SUPABASE_URL")!;
const secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const publicKey=Deno.env.get("SUPABASE_ANON_KEY");
const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
const limits = {bullet:60000,blitz:180000,rapid:600000,classic:1800000} as const;
const increments={bullet:1000,blitz:2000,rapid:0,classic:15000} as const;

const rematchCommands:Record<string,string>={rematchOffer:"offer",rematchAccept:"accept",rematchDecline:"decline"};

const socialActions=new Set(["socialState","profileSave","friendRequest","friendAccept","friendRemove","friendInvite",
  "playerBlock","playerUnblock","opponentBlock","opponentReport","inviteDecline"]);

// The badge of who is in the team, beside the names already shown. Without proposal 035 there is none.
async function badged<T extends {username?:string}|null>(players:T[]) {
  const names=players.flatMap(player=>player?.username?[player.username]:[]);
  if (!names.length) return players;
  const {data}=await admin.rpc("lance_badges",{names});
  return players.map(player=>player?.username&&data?.[player.username]?{...player,badge:data[player.username]}:player);
}

async function roomNames(room:Record<string,unknown>) {
  const ids=[room.white_id,room.black_id].filter((id):id is string=>typeof id==="string");
  if (!ids.length) return {};
  const {data}=await admin.from("player_profiles").select("player_id,username,avatar").in("player_id",ids);
  const profile=(id:unknown)=>{
    const player=data?.find(row=>row.player_id===id);
    return player?{username:player.username,avatar:player.avatar}:null;
  };
  const [w,b]=await badged([profile(room.white_id),profile(room.black_id)]);
  return {w,b};
}

async function readBody(request:Request,limit:number) {
  const reader=request.body?.getReader();
  if (!reader) return "";
  const bytes=new Uint8Array(limit);
  let used=0;
  try {
    for (;;) {
      const chunk=await reader.read();
      if (chunk.done) return new TextDecoder().decode(bytes.subarray(0,used));
      if (used+chunk.value.length>bytes.length) {
        await reader.cancel();
        return null;
      }
      bytes.set(chunk.value,used);
      used+=chunk.value.length;
    }
  } finally {
    reader.releaseLock();
  }
}

/* Every request counts for the monthly limit of the provider, refused ones too. One in twenty writes down twenty, after the answer,
   and never delays or breaks it. Without proposal 049 nothing is written. */
const COUNTED=20;
function countCall() {
  if (Math.random()*COUNTED>=1) return;
  const writing=admin.rpc("lance_count_calls",{amount:COUNTED}).then(()=>{},()=>{});
  (globalThis as {EdgeRuntime?:{waitUntil(work:PromiseLike<unknown>):void}}).EdgeRuntime?.waitUntil(writing);
}

Deno.serve(async request=>{
  if (request.method!=="OPTIONS") countCall(); // the provider does not charge the question the browser asks before
  const origin=request.headers.get("Origin")||"";
  const headers: Record<string,string>={"Cache-Control":"no-store","Vary":"Origin"};
  if (origins.includes(origin)) {
    headers["Access-Control-Allow-Origin"]=origin;
    headers["Access-Control-Allow-Methods"]="POST, OPTIONS";
    headers["Access-Control-Allow-Headers"]="authorization, apikey, content-type";
  }
  const json=(value:unknown,status=200)=>Response.json(value,{status,headers});
  if (origin&&!origins.includes(origin)) return json({error:"Origem não autorizada."},403);
  if (request.method==="OPTIONS") return new Response(null,{status:204,headers});
  if (request.method!=="POST") return json({error:"Método inválido."},405);
  if (!origin&&new URL(request.url).searchParams.get("sweep")==="1") {
    const {status,data}=await handleSweep(admin,request.headers.get("X-Lance-Sweep"));
    return json(data,status);
  }
  const token=request.headers.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) return json({error:"Sessão necessária."},401);
  const {data:{user},error:authError}=await admin.auth.getUser(token);
  if (authError||!user) return json({error:"Sessão inválida."},401);
  const query=new URL(request.url).searchParams;
  const syncRequest=query.get("sync")==="1";
  const communityRequest=query.get("community")==="1";
  if (syncRequest&&communityRequest) return json({error:"Ação inválida."},400);
  const message=await readBody(request,syncRequest?512*1024+4096:communityRequest?14*1024:3000);
  if (message===null) return json({error:"Solicitação excede o limite."},413);
  let action;
  try { action=JSON.parse(message); } catch { return json({error:"JSON inválido."},400); }
  if (!action||typeof action.type!=="string") return json({error:"Ação inválida."},400);
  if (communityRequest) {
    if (!publicKey) return json({error:"Contribuições indisponíveis."},503);
    const client=createClient(url,publicKey,{global:{headers:{Authorization:"Bearer "+token}},
      auth:{persistSession:false,autoRefreshToken:false}});
    const {status,body}=await handleContributions(client,action);
    return json(body,status);
  }
  if (syncRequest) {
    const segment=action.type;
    const validUpload=(value:unknown)=>typeof value==="string"&&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
    const syncVersions={historyDelta:1,historyReadDelta:1,historySegments:1,historyReuse:1,notebook:1};
    if (segment==="syncHistoryPlan"||segment==="syncHistoryCommitReuse") {
      const plan=segment==="syncHistoryPlan";
      if (!Number.isSafeInteger(action.revision)||action.revision<1||action.revision>=2147483647||
          (!plan&&!validUpload(action.upload))) {
        return json({error:"Parte do histórico inválida."},400);
      }
      const {data,error}=await admin.rpc("lance_sync_history_reuse",{
        actor:user.id,expected:action.revision,upload:plan?null:action.upload,
        reused:plan?null:action.reused??null,changes:plan?null:action.changes??null
      });
      if (error) return json({error:"Cópia na conta indisponível."},503);
      if (data?.error) return json({error:data.error},409);
      return json({...data,...syncVersions});
    }
    if (["syncHistoryBegin","syncHistoryPut","syncHistoryCommit","syncHistoryAbort","syncHistoryPart"].includes(segment)) {
      const ranged=(value:unknown,min:number,max:number)=>typeof value==="number"&&
        Number.isSafeInteger(value)&&value>=min&&value<=max;
      const readPart=segment==="syncHistoryPart", abort=segment==="syncHistoryAbort";
      if ((!abort&&!ranged(action.revision,0,2147483646))||
          (!readPart&&!validUpload(action.upload))||
          ((readPart||segment==="syncHistoryPut")&&!ranged(action.part,0,63))||
          (segment==="syncHistoryBegin"&&(!ranged(action.parts,0,64)||!ranged(action.games,0,2147483647)))) {
        return json({error:"Parte do histórico inválida."},400);
      }
      const {data,error}=await admin.rpc("lance_sync_history_segment",{
        actor:user.id,command:segment,expected:abort?null:action.revision,upload:readPart?null:action.upload,
        part_no:readPart||segment==="syncHistoryPut"?action.part:null,
        total_parts:segment==="syncHistoryBegin"?action.parts:null,
        total_games:segment==="syncHistoryBegin"?action.games:null,
        items:segment==="syncHistoryPut"?action.items??null:segment==="syncHistoryCommit"?action.changes??null:null
      });
      if (error?.code==="P0001"&&error.message==="A capacidade compartilhada de sincronização foi atingida.") {
        return json({error:error.message},409);
      }
      if (error) return json({error:"Cópia na conta indisponível."},503);
      if (data?.error) return json({error:data.error},409);
      return json(segment==="syncHistoryCommit"?{...data,...syncVersions}:data);
    }
    // English (032) the achievements the device checks (037) and the days of study (047) have a row of their own. Without the proposal the server only says it is not there yet.
    const own=/^(english|awards|days)(Read|Write|Delete)$/.exec(action.type);
    if (own) {
      const reading=own[2]==="Read";
      if (!reading&&(!Number.isSafeInteger(action.revision)||action.revision<0||action.revision>=2147483647))
        return json({error:"Revisão inválida."},400);
      const {data,error}=await admin.rpc("lance_"+own[1]+"_sync",{actor:user.id,command:action.type,
        expected:reading?null:action.revision,progress:own[2]==="Write"?action.progress??null:null});
      if (error?.code==="PGRST202"||error?.code==="42883") return json({missing:true});
      if (error) return json({error:"Cópia na conta indisponível."},503);
      if (data?.error) return json({error:data.error},409);
      return json(data);
    }
    if (!["syncRead","syncReadSince","syncWrite","syncDelete","syncWriteHistoryDelta"].includes(action.type))
      return json({error:"Ação de sincronização inválida."},400);
    const read=action.type==="syncRead";
    if (!read&&(!Number.isSafeInteger(action.revision)||action.revision<0||action.revision>=2147483647))
      return json({error:"Revisão inválida."},400);
    const incremental=action.type==="syncWriteHistoryDelta";
    let {data,error}=await (action.type==="syncReadSince"?admin.rpc("lance_sync_read_since",{
      actor:user.id,known:action.revision
    }):incremental?admin.rpc("lance_sync_write_recorded",{
      actor:user.id,expected:action.revision,delta:action.delta,changes:action.changes
    }):admin.rpc("lance_sync",{
      actor:user.id,command:action.type,expected:read?null:action.revision,
      changes:action.type==="syncWrite"?action.changes:null
    }));
    if (!error&&action.type==="syncReadSince"&&action.notebook!==1&&Object.hasOwn(data?.patch?.changes??{},"notebook")) {
      ({data,error}=await admin.rpc("lance_sync",{actor:user.id,command:"syncRead",expected:null,changes:null}));
    }
    if (error) return json({error:"Cópia na conta indisponível."},503);
    if (data?.error) return json({error:data.error},409);
    return json({...data,...syncVersions});
  }
  if (action.type==="deleteAccount") {
    const result=await handleDeleteAccount({user,action,admin,passwordClient:publicKey?()=>
      createClient(url,publicKey,{auth:{persistSession:false,autoRefreshToken:false}}):null});
    return json(result.data,result.status);
  }
  if (studyActions.has(action.type)) {
    const result=await handleStudy(admin,user.id,action);
    return json(result.data,result.status);
  }
  const now=Date.now();
  const presentation=async (room:Record<string,unknown>,names=true)=>{
    const side=room.white_id===user.id?"w":room.black_id===user.id?"b":null;
    const {white_id,black_id,...publicState}=room;
    const players=names?await roomNames(room):undefined;
    let ratings;
    if (room.rated===true&&room.status==="over") {
      const {data}=await admin.from("rating_events").select("white_before,black_before,white_after,black_after")
        .eq("code",room.code).maybeSingle();
      ratings=data;
    }
    return {...publicState,side,server_now:now,clock:clockAt(room,now),players,ratings,
      rematch:room.simul_id?"unavailable":undefined,
      occupied:{w:Boolean(white_id),b:Boolean(black_id)}};
  };
  const saveRoom=async (room:Record<string,unknown>,next:Record<string,unknown>)=>{
    const changes={...next};
    if (changes.white_id===room.white_id&&changes.black_id===room.black_id) {
      delete changes.white_id;
      delete changes.black_id;
    }
    return await admin.from("private_rooms").update(changes)
      .eq("code",room.code).eq("revision",room.revision).select().maybeSingle();
  };
  // An account keeps four open rooms. The forgotten ones only counted as open because nobody looked at them again.
  if (["create","simulCreate"].includes(action.type)) {
    const {data:open}=await admin.from("private_rooms").select("*")
      .or("white_id.eq."+user.id+",black_id.eq."+user.id).in("status",["waiting","playing"]).limit(20);
    if ((open?.length??0)>=4) for (const room of open!) {
      const closed=forgotten(room,now);
      if (closed) await saveRoom(room,closed);
    }
  }
  if (action.type==="simulCreate"||action.type==="simulState") {
    const create=action.type==="simulCreate";
    if (create&&!Array.isArray(action.boards)) return json({error:"Tabuleiros inválidos."},400);
    const {data,error}=await admin.rpc("lance_simultaneous",{actor:user.id,boards:create?action.boards:null});
    if (error) return json({error:"Simultânea indisponível."},503);
    if (data.error) return json({error:data.error},409);
    const boards=await Promise.all(data.rooms.map(async (room:Record<string,unknown>)=>{
      const next=applyAction(room,user.id,{type:"state"},now);
      if (next===room) return presentation(room,false);
      const {data:updated,error}=await saveRoom(room,next);
      if (error) return null;
      return presentation(updated||room,false);
    }));
    if (boards.includes(null)) return json({error:"Não foi possível atualizar a simultânea."},503);
    return json({boards},create?201:200);
  }
  if (action.type==="ratingSummary") {
    const {data,error}=await admin.from("player_ratings").select("pace,rating,deviation,games").eq("player_id",user.id);
    if (error) return json({error:"Ratings indisponíveis."},503);
    return json({ratings:data});
  }
  if (action.type==="recognition") {
    const {data,error}=await admin.rpc("lance_recognition",{actor:user.id});
    if (error?.code==="PGRST202"||error?.code==="42883") return json({missing:true});
    if (error) return json({error:"Não foi possível conferir as conquistas."},503);
    return json(data);
  }
  if (action.type==="playerFind") {
    if (typeof action.name!=="string"||action.name.length>24) return json({error:"Nome inválido."},400);
    const {data,error}=await admin.rpc("lance_find_players",{actor:user.id,typed:action.name});
    if (error) return json({error:"A procura está indisponível."},503);
    return json({players:await badged(data)});
  }
  if (socialActions.has(action.type)) {
    const {data,error}=await admin.rpc("lance_social",{actor:user.id,command:action.type,args:action});
    if (error?.code==="P0451") return json({error:"Há palavrão no nome. Escolha outro."},409);
    if (error) return json({error:"Não foi possível concluir a ação social."},503);
    if (typeof data?.error==="string") return json({error:data.error},409);
    if (action.type==="friendInvite") {
      const {data:invited,error:inviteError}=await admin.from("private_rooms").select("*")
        .eq("code",data.code).maybeSingle();
      if (inviteError||!invited) return json({error:"Convite indisponível."},503);
      return json(await presentation(invited),201);
    }
    if (action.type==="socialState") {
      const [profile,...contacts]=await badged([data.profile,...data.contacts]);
      return json({...data,profile,contacts});
    }
    return json(data);
  }
  if (["matchmake","matchState","matchCancel"].includes(action.type)) {
    const pace=action.type==="matchmake"?String(action.speed):null;
    if (pace!==null&&!Object.hasOwn(limits,pace)) return json({error:"Ritmo inválido."},400);
    const {data:ticket,error}=await admin.rpc("lance_match_queue",{
      actor:user.id,command:action.type,pace,stamp:now,competitive:action.competitive===true
    });
    if (error) return json({error:"Fila indisponível."},503);
    if (ticket==="profile_required") return json({error:"Crie um perfil antes de entrar na fila competitiva."},409);
    if (ticket==="waiting"||ticket==="idle") return json({queue:ticket});
    const {data:matched,error:matchError}=await admin.from("private_rooms").select("*").eq("code",ticket).single();
    if (matchError||!matched||![matched.white_id,matched.black_id].includes(user.id)) {
      return json({error:"Partida indisponível."},503);
    }
    return json(await presentation(matched));
  }
  if (action.type==="create") {
    const speed=String(action.speed) as keyof typeof limits;
    if (!Object.hasOwn(limits,speed)) return json({error:"Ritmo inválido."},400);
    if (action.side!=="w"&&action.side!=="b") return json({error:"Cor inválida."},400);
    const {count,error:countError}=await admin.from("private_rooms").select("code",{head:true,count:"exact"})
      .or("white_id.eq."+user.id+",black_id.eq."+user.id).in("status",["waiting","playing"]);
    if (countError||count===null) return json({error:"Não foi possível verificar salas."},503);
    if (count>=4) return json({error:"Você já tem quatro salas abertas."},429);
    const code=crypto.randomUUID().replaceAll("-","").slice(0,24);
    const owner=action.side==="w"?{white_id:user.id}:{black_id:user.id};
    const {data,error}=await admin.from("private_rooms").insert({...owner,code,
      white_ms:limits[speed],black_ms:limits[speed],increment_ms:increments[speed]}).select().single();
    return error?json({error:"Não foi possível criar a sala."},503):json(await presentation(data),201);
  }
  if (typeof action.code!=="string"||!/^[0-9a-f]{24}$/.test(action.code)) return json({error:"Convite inválido."},400);
  const rematch=async (command:string)=>admin.rpc("lance_rematch",{actor:user.id,original:action.code,command});
  const openRematch=async (code:string)=>{
    const {data}=await admin.from("private_rooms").select("*").eq("code",code).maybeSingle();
    return data&&[data.white_id,data.black_id].includes(user.id)?data:null;
  };
  if (Object.hasOwn(rematchCommands,action.type)) {
    const original=await openRematch(action.code);
    if (!original||original.simul_id) return json({error:"Revanche indisponível."},409);
    const {data,error}=await rematch(rematchCommands[action.type]);
    if (error) return json({error:"Não foi possível atualizar a revanche."},503);
    if (data.error) return json({error:data.error},409);
    const selected=await openRematch(data.next_code||action.code);
    if (!selected) return json({error:"Revanche indisponível."},409);
    return json({...await presentation(selected,Boolean(data.next_code)),rematch:data.next_code?undefined:data.state});
  }
  const {data:room,error}=await admin.from("private_rooms").select("*").eq("code",action.code).maybeSingle();
  if (error) return json({error:"Não foi possível consultar a sala."},503);
  if (!room) return json({error:"Sala indisponível."},404);
  let next;
  try { next=applyAction(room,user.id,action,now); }
  catch (e) { return json({error:e instanceof GameConflict?e.message:"Não foi possível aplicar a ação."},409); }
  if (next===room) {
    const state=await presentation(room,action.details!==false);
    if (action.type==="state"&&room.status==="over"&&room.result&&!room.simul_id) {
      const {data}=await rematch("status");
      if (data?.next_code) {
        const successor=await openRematch(data.next_code);
        if (successor) return json(await presentation(successor));
      }
      return json({...state,rematch:data?.state});
    }
    return json(state);
  }
  const {data:changed,error:updateError}=await saveRoom(room,next);
  if (updateError?.code==="P0409") return json({error:"Convite indisponível."},409);
  if (updateError) return json({error:"Não foi possível gravar a partida."},503);
  if (!changed) return json({error:"Outra atualização chegou antes. Atualize a posição."},409);
  return json(await presentation(changed,action.type==="join"||action.details!==false));
});
