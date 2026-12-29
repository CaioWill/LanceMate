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

/* A friend's call is known in a second, on any page. The database says that something changed for this account, and the list is asked
   once. The line that is already open for the copy in the account carries it; only without that copy does it open one of its own.
   A game over the internet has its own line and goes first: what arrives meanwhile is asked by notifications.js. */
const socialWatch=(()=>{
  const TOPIC="realtime:lance-social";
  let own=null, retry=0, soon=0, carried=false;
  const drop=()=>{if (!own) return;const {socket,beat,limit}=own;own=null;clearInterval(beat);clearTimeout(limit);socket.close();};
  function join(send,user,token) {
    carried=false;
    send(TOPIC,"phx_join",{access_token:token,config:{broadcast:{ack:false,self:false},presence:{enabled:false},
      postgres_changes:["INSERT","UPDATE"].map(event=>({event,schema:"public",table:"social_updates",filter:"recipient=eq."+user}))}},"social");
  }
  // True when the message was for here, whatever it said.
  function hears(message,user) {
    if (message?.topic!==TOPIC) return false;
    const joined=message.event==="phx_reply"&&message.ref==="social"&&message.payload?.status==="ok";
    if (joined) carried=true;
    else if (/^phx_(error|close)$/.test(message.event)) carried=false;
    if (joined||carried&&message.event==="postgres_changes"&&message.payload?.data?.record?.recipient===user) {
      clearTimeout(soon);soon=setTimeout(()=>{void notifications.social({now:true});if (socialInbox?.open&&!roomRealtime) void refreshSocial(socialInbox,true);},200);
    }
    return true;
  }
  // Opens the own line, or closes it when it is not needed. After a loss it waits half a minute, unless the internet has just come back.
  function keep({fresh=false}={}) {
    if (fresh) retry=0;
    const state=onlineRoom, session=state.session, user=session?.userId;
    if (!user||state.lan||!state.config?.realtime||typeof WebSocket!=="function"||!navigator.onLine||document.hidden||roomRealtime||
        accountSync.on()||!notifications.settings().categories.invite) return drop();
    if (own?.token===session.token||performance.now()<retry) return;
    drop();
    const url=new URL("/realtime/v1/websocket",state.config.url);url.protocol="wss:";url.search=new URLSearchParams({apikey:state.config.key,vsn:"1.0.0"});
    let socket,count=1,outstanding="";carried=false;
    try {socket=new WebSocket(url);} catch (_) {retry=performance.now()+30000;return;}
    const here=own={socket,token:session.token,beat:0,limit:0}, send=(topic,event,payload,ref)=>socket.send(JSON.stringify({topic,event,payload,ref}));
    const lost=()=>{if (own!==here) return;retry=performance.now()+30000;carried=false;drop();};
    here.limit=setTimeout(lost,10000);
    socket.addEventListener("close",lost);
    socket.addEventListener("open",()=>{
      if (own!==here) return;
      join(send,user,session.token);
      here.beat=setInterval(()=>{if (outstanding||socket.readyState!==WebSocket.OPEN) return lost();outstanding=String(++count);send("phoenix","heartbeat",{},outstanding);},25000);
    });
    socket.addEventListener("message",({data})=>{
      if (own!==here||typeof data!=="string"||data.length>65536) return;
      let message;try {message=JSON.parse(data);} catch (_) {return;}
      if (message?.topic==="phoenix"&&message.event==="phx_reply"&&message.ref===outstanding) outstanding="";
      if (!hears(message,user)) return;
      if (carried) clearTimeout(here.limit);else if (/^phx_(reply|error|close)$/.test(message.event)) lost();
    });
  }
  return {join,hears,keep,get ready() {return carried&&Boolean(own||accountSync.state().line);}};
})();
