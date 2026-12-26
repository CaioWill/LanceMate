/* SPDX-License-Identifier: AGPL-3.0-only */
let roomRealtime=null;
let roomRealtimeRetry=null;

function roomRealtimeClose() {
  if (!roomRealtime) return;
  const {socket,heartbeat,deadline}=roomRealtime;
  roomRealtime=null;
  clearInterval(heartbeat);
  clearTimeout(deadline);
  socket.close();
}

function roomRealtimeRoom(code) {
  if (sharedStudy.active) return sharedStudy.room?.code===code?sharedStudy.room:null;
  if (onlineRoom.simultaneous) return onlineRoom.simultaneous.find(board=>board.room.code===code)?.room;
  return onlineRoom.room?.code===code?onlineRoom.room:null;
}

function roomRealtimeTarget(state) {
  const studying=sharedStudy.active;
  const userId=state.session.userId;
  if (socialInbox?.open&&userId&&!studying&&!state.room&&!state.queued) {
    return {topic:"realtime:lance-social", filters:["INSERT","UPDATE"].map(event=>({
      event,schema:"public",table:"social_updates",filter:"recipient=eq."+userId
    })), accepts:record=>record?.recipient===userId};
  }
  if (!studying&&state.queued) {
    if (!userId) return null;
    return {topic:"realtime:lance-queue", filters:["white_id","black_id"].map(seat=>({
      event:"INSERT",schema:"public",table:"private_rooms",filter:seat+"=eq."+userId
    })), accepts:record=>record?.matchmaking===true&&record.status==="playing"&&
      (record.white_id===userId||record.black_id===userId)};
  }
  const rooms=studying?[sharedStudy.room]:(state.simultaneous?.map(board=>board.room)??[state.room]);
  if (!rooms.some(room=>room&&(studying?!room.closed:room.status!=="over"))||
      !rooms.every(room=>/^[0-9a-f]{24}$/.test(room?.code))) return null;
  const table=studying?"study_updates":"private_rooms";
  return {topic:studying?"realtime:lance-study":"realtime:lance-rooms", filters:rooms.map(room=>({
    event:"UPDATE",schema:"public",table,filter:"code=eq."+room.code
  })), accepts:record=>{
    const room=roomRealtimeRoom(record?.code);
    return room&&Number.isSafeInteger(record.revision)&&record.revision>room.revision;
  }};
}

// What the line announced and the answer to one's own move already brought is not news.
function roomRealtimeNews() {
  const line=roomRealtime;
  if (line?.dirty&&line.news&&!line.accepts(line.news)) line.dirty=false;
  return line?.dirty===true;
}

function roomRealtimeUpdate() {
  const state=onlineRoom;
  const token=state.session?.token;
  const studying=sharedStudy.active;
  const target=tab==="online"&&!state.lan&&state.config?.realtime&&
    typeof WebSocket==="function"&&token&&navigator.onLine?roomRealtimeTarget(state):null;
  if (!target) {roomRealtimeClose();return;}
  const {topic,filters,accepts}=target;
  const subscription=topic+":"+filters.map(filter=>filter.filter).join(",");
  if (roomRealtime?.subscription===subscription&&roomRealtime.token===token) return;
  roomRealtimeClose();
  if (roomRealtimeRetry?.subscription===subscription&&performance.now()<roomRealtimeRetry.until) return;

  const url=new URL("/realtime/v1/websocket",state.config.url);
  url.protocol="wss:";
  url.search=new URLSearchParams({apikey:state.config.key,vsn:"1.0.0"});
  let socket;
  try {socket=new WebSocket(url);} catch (_) {
    roomRealtimeRetry={subscription,until:performance.now()+30000};
    return;
  }
  const connection={socket,subscription,topic,token,accepts,news:null,ready:false,dirty:false,heartbeat:0,deadline:0};
  roomRealtime=connection;
  let counter=1, outstanding="";
  const send=(topic,event,payload,ref)=>socket.send(JSON.stringify({topic,event,payload,ref}));
  const schedule=()=>{
    if (topic==="realtime:lance-social") socialSchedule();
    else if (studying) {
      if (!sharedStudy.task) studySchedule();
    } else if (!state.pending) roomSchedule();
  };
  const disconnected=()=>{
    if (roomRealtime!==connection) return;
    roomRealtimeRetry={subscription,until:performance.now()+30000};
    roomRealtimeClose();
    schedule();
  };
  socket.addEventListener("close",disconnected);
  socket.addEventListener("open",()=>{
    if (roomRealtime!==connection) return;
    send(topic,"phx_join",{access_token:token, config:{
      broadcast:{ack:false,self:false},presence:{enabled:false},
      postgres_changes:filters
    }},"1");
    connection.heartbeat=setInterval(()=>{
      if (outstanding||socket.readyState!==WebSocket.OPEN) {disconnected();return;}
      outstanding=String(++counter);
      send("phoenix","heartbeat",{},outstanding);
    },25000);
  });
  connection.deadline=setTimeout(disconnected,10000);
  socket.addEventListener("message",({data})=>{
    if (roomRealtime!==connection||typeof data!=="string"||data.length>65536) return;
    let message;
    try {message=JSON.parse(data);} catch (_) {return;}
    if (message?.topic==="phoenix"&&message.event==="phx_reply"&&message.ref===outstanding) outstanding="";
    if (message?.topic!==topic) return;
    if (message.event==="phx_error"||message.event==="phx_close") {disconnected();return;}
    if (message.event==="phx_reply"&&message.ref==="1") {
      if (message.payload?.status!=="ok"||
          message.payload.response?.postgres_changes?.length!==filters.length) {disconnected();return;}
      clearTimeout(connection.deadline);
      connection.ready=true;
      connection.dirty=true;
      connection.news=null;
    } else if (message.event==="postgres_changes"&&connection.ready) {
      // Treat replication as an invalidation. The Edge Function returns the authoritative state.
      const record=message.payload?.data?.record;
      if (!accepts(record)) return;
      // Something still to be asked for another reason stays asked.
      connection.news=connection.dirty?null:record;
      connection.dirty=true;
    } else return;
    schedule();
  });
}
