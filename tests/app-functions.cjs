// SPDX-License-Identifier: AGPL-3.0-only
/* Small functions of the page, taken from it by name and run alone: node tests/app-functions.cjs */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=file=>fs.readFileSync(path.join(__dirname,"../app",file),"utf8");
const take=(text,name)=>{const at=text.search(new RegExp("^(async )?function "+name+"\\(","m"));assert(at>=0,name);return text.slice(at,text.indexOf("\n}",at)+2);};
(async()=>{
  { // a variation that ends the game says it in the language of the app
    const words={"Xeque-mate":"Checkmate","Brancas venceram":"White wins","Pretas venceram":"Black wins","Empate":"Draw","Afogamento":"Stalemate"},shown=[];
    const say=(w,t)=>{const c=vm.createContext({g:{game_over:()=>true},tab:"rev",endInfo:()=>({w,t}),uiText:x=>words[x]??x,msg:x=>shown.push(x),draw(){},finishMatch(){throw Error("not here");}});vm.runInContext(take(read("index.html"),"over")+";over('Good move.')",c);return shown.pop();};
    assert.equal(say("w","Xeque-mate"),"Good move.<br><b>Checkmate</b> · White wins");assert.equal(say("b","Xeque-mate"),"Good move.<br><b>Checkmate</b> · Black wins");assert.equal(say(null,"Afogamento"),"Good move.<br><b>Stalemate</b> · Draw");
  }
  { // opening the online screen twice keeps one clock
    const running=new Set();let id=0;
    const c=vm.createContext({tab:"online",onlineRoom:{epoch:1,config:{},lan:false,accountView:true},window:{},roomRender(){},roomClocks(){},setInterval:()=>{running.add(++id);return id;},clearInterval:x=>running.delete(x)});
    c.onlineRoom.accountView=false;c.onlineRoom.simulSetup=true;c.onlineRoom.session=null;
    await vm.runInContext(take(read("core/rooms.js"),"roomOpen")+";roomOpen().then(()=>roomOpen())",c);assert.equal(running.size,1,"clocks running: "+running.size);
  }
  { // a move played while the app is only asking for news goes out; the late news does not undo it
    const sent=[],room=(revision,turn)=>({code:"c",status:"playing",side:"w",turn,revision}),state={session:{},epoch:1,pending:false,connected:true,error:"",simultaneous:null,room:room(4,"w")};
    const wait=()=>new Promise(done=>setImmediate(done));
    const c=vm.createContext({onlineRoom:state,tab:"online",sharedStudy:{},AbortController,setTimeout:()=>0,clearTimeout(){},roomRealtime:null,roomRender(){},roomSchedule(){},roomTime:()=>1e5,takePremove:()=>null,errorKey:x=>x.message,
      roomBoard:data=>({room:data}),roomPosition:({room})=>{state.room=room;state.connected=true;},
      roomAuthorized:(path,request,signal)=>new Promise((yes,no)=>{sent.push({request,yes});signal.addEventListener("abort",()=>no(Object.assign(new Error("x"),{name:"AbortError"})));})});
    const code=read("core/rooms.js"),helpers=[...code.matchAll(/^const (ROOM_LOOKS|roomBusy)=.*$/gm)].map(m=>m[0]).join("\n");
    vm.runInContext([helpers,"let roomLeaving=false,roomLookMissing=true;",...["roomStopLooking","roomCanMove","roomLook","roomSend","roomLogout","leaveAccount"].filter(name=>code.includes("function "+name+"(")).map(name=>take(code,name))].join("\n"),c);
    c.roomSend({type:"state"});assert.equal(c.roomCanMove(),true,"the board answers while the app asks for news");await wait();
    c.roomSend({type:"move",uci:"e2e4"});assert.deepEqual(sent.map(x=>x.request.type),["state","move"],"the move goes out");
    assert.equal(c.roomCanMove(),false,"one move at a time");c.roomSend({type:"move",uci:"d2d4"});c.roomSend({type:"state"});assert.equal(sent.length,2,"nothing passes in front of a move");
    sent[0].yes(room(4,"w"));await wait();assert.equal(state.pending,true);assert.equal(state.error,"");
    sent[1].yes(room(5,"b"));await wait();assert.equal(state.room.revision,5);assert.equal(state.pending,false);assert.equal(state.error,"");
    // Going back to a room by its code is not just asking: nothing cuts it.
    c.roomSend({type:"state",code:"c"});await wait();c.roomSend({type:"matchmake"});assert.equal(sent.length,3);
    // Signing out in the middle of a question leaves nothing stuck: the next person can sign in.
    Object.assign(c,{stopGoogleAccount(){},accountSession:{signOut(){}},roomRealtimeClose(){},roomRemember(){},roomFetch:async()=>{},AbortSignal,accountSync:{key:()=>null,mine:()=>false}});
    await c.roomLogout();await wait();assert.equal(state.pending,false,"signed out, nothing pending");assert.equal(state.error,"");
  }
  console.log("Funções da página: fim da variante traduzido, um relógio só nas salas e nenhum lance perdido durante a consulta.");
})().catch(error=>{console.error(error);process.exitCode=1;});
