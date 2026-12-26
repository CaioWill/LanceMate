/* SPDX-License-Identifier: AGPL-3.0-only */
// Quanto uma partida online gasta do limite de chamadas do servidor, com o relógio acelerado: 20 minutos, dois jogadores.
// O lance não pode demorar mais, e o outro que caiu tem que aparecer quando o tempo dele acaba.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",host="https://testlance.supabase.co",code="1234567890abcdef12345678";
const users={white:"10000000-0000-4000-8000-000000000001",black:"10000000-0000-4000-8000-000000000002"},real=ms=>new Promise(ok=>setTimeout(ok,ms));
(async()=>{
  const {applyAction,clockAt,GameConflict}=await import("../online/supabase/functions/rooms/game.mjs"),{Chess}=await import("../online/node_modules/chess.js/dist/esm/chess.js");
  // Uma partida legal de 80 lances sem fim nem repetição, sempre a mesma.
  let seed=7,script;do {const chess=new Chess();script=[];while(script.length<80&&!chess.isGameOver()){const all=chess.moves({verbose:true}).filter(m=>!m.promotion),m=all[(seed=seed*16807%2147483647)%all.length];chess.move(m);script.push(m.from+m.to);}if(chess.isGameOver())script=[];}while(script.length<80);
  const t2=list=>list.reduce((all,{type})=>{all[type]=(all[type]??0)+1;return all;},{});
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  async function table({server051=true,live=true}={}){
    let now=1766700000000,game=null,queue=false,offered=null,busy=0;const log=[],sockets=new Map(),pages={},errors=[],gone=new Set();
    const tell=()=>{for(const [id,socket] of sockets)if(!gone.has(id))socket.send(JSON.stringify({topic:"realtime:lance-rooms",event:"postgres_changes",payload:{data:{record:{code,revision:game.revision}}}}));};
    const shown=(id,names)=>{const {white_id,black_id,...rest}=game;return {...rest,side:id===white_id?"w":"b",server_now:now,clock:clockAt(game,now),players:names?{w:{name:"white"},b:{name:"black"}}:undefined,occupied:{w:!!white_id,b:!!black_id}};};
    for(const id of ["white","black"]){
      const context=await browser.newContext({serviceWorkers:"block"}),page=pages[id]=await context.newPage();page.on("pageerror",e=>errors.push(e.message));await page.clock.install({time:now});
      await page.route("**/raw/online.json",r=>r.fulfill({json:{url:host,publishableKey:"sb_publishable_test_only_0000000000000",realtime:true}}));
      await page.routeWebSocket("wss://testlance.supabase.co/**",socket=>{
        if(!live)return socket.close();
        socket.onMessage(data=>{const m=JSON.parse(data);if(m.event==="heartbeat")return socket.send(JSON.stringify({topic:"phoenix",event:"phx_reply",ref:m.ref,payload:{status:"ok"}}));
          if(m.event!=="phx_join")return;if(/lance-rooms|lance-queue/.test(m.topic))sockets.set(id,socket);
          socket.send(JSON.stringify({topic:m.topic,event:"phx_reply",ref:m.ref,payload:{status:"ok",response:{postgres_changes:m.payload.config.postgres_changes.map((_,i)=>({id:i}))}}}));});});
      await page.route(host+"/**",async route=>{busy++;try{
        if(gone.has(id))return await route.abort();
        const url=new URL(route.request().url()),action=route.request().postDataJSON();
        if(url.pathname==="/rest/v1/rpc/lance_look"){
          log.push({id,type:"banco",now});if(!server051)return await route.fulfill({status:404,json:{code:"PGRST202"}});
          if(!action.room)return await route.fulfill({json:{queue:queue?"waiting":game?"found":"idle"}});
          const {white_id,black_id,...room}=game;return await route.fulfill({json:{room,side:id==="white"?"w":"b",server_now:now,occupied:{w:!!white_id,b:!!black_id},...(game.status==="over"?{rematch:offered?offered===id?"sent":"received":"none"}:{})}});
        }
        if(url.pathname!=="/functions/v1/rooms"||url.search)return await route.fulfill(url.pathname.startsWith("/rest/")?{status:404,json:{}}:{json:{revision:0,payload:{},progress:null}});
        log.push({id,type:action.type,now});
        if(action.type==="matchmake"){queue=true;return await route.fulfill({json:{queue:"waiting"}});}
        if(action.type==="matchState")return await route.fulfill({json:queue||!game?{queue:queue?"waiting":"idle"}:shown(id,true)});
        if(!["state","move","rematchOffer"].includes(action.type))return await route.fulfill({json:{}});
        if(action.type==="rematchOffer")offered=id;
        else try{const next=applyAction(game,users[id],action,now);if(next!==game){game=next;tell();await real(4);/* o aviso ao vivo chega antes da resposta */}}
        catch(e){if(e instanceof GameConflict)return await route.fulfill({status:409,json:{error:e.message}});throw e;}
        await route.fulfill({json:{...shown(id,action.details!==false),...(game.status==="over"?{rematch:offered?offered===id?"sent":"received":"none"}:{})}});
      }catch(e){if(!/closed|handled/.test(e.message))errors.push(e.message);}finally{busy--;}});
      await page.goto(base);await page.waitForFunction(()=>typeof historyReady!=="undefined"&&typeof roomSend==="function");
      await page.clock.pauseAt(now+=60000);
      await page.evaluate(id=>{selectTab("online",{network:"online"});onlineRoom.session={token:"a.b.c",userId:id};},users[id]);
    }
    const here=()=>Object.entries(pages).filter(([id])=>!gone.has(id)).map(x=>x[1]);
    // Uma fatia de tempo para todos, e o tempo de verdade só até a rede calar.
    const pass=async(ms,until)=>{for(let left=ms;left>0;left-=250){now+=250;await Promise.all(here().map(p=>p.clock.runFor(250)));await real(6);while(busy)await real(4);if(until&&await until())return ms-left+250;}return ms;};
    const start=async()=>{queue=false;game={code,white_id:users.white,black_id:users.black,status:"playing",revision:0,white_ms:600000,black_ms:600000,increment_ms:0,turn:"w",turn_since:now,moves:[],matchmaking:true,result:null,draw_offer:null};
      for(const p of Object.values(pages))await p.evaluate(code=>{onlineRoom.room=onlineRoom.position=null;void roomSend({type:"state",code});},code);await pass(3000);};
    return {pages,log,errors,gone,pass,start,sockets,queue:()=>{queue=true;},hide:(id,on)=>pages[id].evaluate(on=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>on});document.dispatchEvent(new Event("visibilitychange"));},on),
      count:(from=0)=>log.slice(from).filter(l=>!["banco","socialState"].includes(l.type)).length/* a consulta de convites é a da 050 */,kinds:(from=0)=>t2(log.slice(from)),banco:(from=0)=>log.slice(from).filter(l=>l.type==="banco").length,game:()=>game,close:()=>Promise.all(Object.values(pages).map(p=>p.context().close()))};
  }
  const report={};
  async function match(name,options){
    const t=await table(options);await t.start();const from=t.log.length,late=[];
    for(let i=0;i<script.length;i++){
      await t.pass(11000);const [me,other]=i%2?["black","white"]:["white","black"];
      const moved=t.pages[me].evaluate(uci=>roomSend({type:"move",uci}),script[i]);await t.pass(250);await moved;
      late.push(await t.pass(12000,()=>t.pages[other].evaluate(n=>onlineRoom.room.moves.length===n,i+1)));
      assert.equal(t.game().moves.length,i+1,"o lance "+(i+1)+" não foi: "+JSON.stringify([t.game().status,t.game().reason,t.game().white_ms,t.game().black_ms,late.slice(-3),t.errors,await t.pages[me].evaluate(()=>[onlineRoom.error,onlineRoom.connected])]));
    }
    // As pretas jogaram por último. As brancas somem: o tempo delas acaba, e as pretas precisam ver.
    const calls=t.count(from),kinds=t.kinds(from),left=t.game().white_ms;t.gone.add("white");const until=await t.pass(left+20000,()=>t.pages.black.evaluate(()=>onlineRoom.room.status==="over"));
    const over=await t.pages.black.evaluate(()=>[onlineRoom.room.status,onlineRoom.room.result,onlineRoom.error]);assert.deepEqual(over,["over","0-1",""]);
    const after=t.log.length;await t.pass(125000);
    report[name]={partida:calls,tipos:kinds,banco:t.banco(from),lance:Math.max(...late),queda:until-left,fim:t.count(after)};assert.deepEqual(t.errors,[]);await t.close();
  }
  await match("hoje",{});await match("servidor sem a 051",{server051:false});await match("sem aviso ao vivo",{live:false});
  // Parado: fila de 5 minutos, e a partida com a tela escondida.
  {const t=await table();t.queue();await t.pages.white.evaluate(()=>{void roomSend({type:"matchmake",speed:"rapid"});});await t.pass(1000);const from=t.log.length;await t.pass(300000);
    const gaps=t.log.slice(from).map((l,i,a)=>i?l.now-a[i-1].now:0);report.fila={chamadas:t.count(from),tipos:t.kinds(from),banco:t.banco(from),"maior intervalo":Math.max(...gaps)};assert(Math.max(...gaps)<40000,"o lugar na fila vence em 45 s");
    await t.start();await t.hide("white",true);await t.pass(1000);const mark=t.log.length;await t.pass(300000);report.escondida={chamadas:t.count(mark),tipos:t.kinds(mark),banco:t.banco(mark)};
    const back=t.log.length;await t.hide("white",false);await t.pass(500);assert(process.env.SO_MEDIR||t.log.slice(back).some(l=>l.id==="white"),"voltar à tela não olhou a partida");assert.deepEqual(t.errors,[]);await t.close();}
  console.log(JSON.stringify(report,null,1));
  if(!process.env.SO_MEDIR){
    for(const name of ["hoje","sem aviso ao vivo"])assert(report[name].partida<=82,name+": "+report[name].partida+" chamadas");
    assert(report["servidor sem a 051"].partida<=250);assert(report.hoje.lance<=750,"o lance demorou mais: "+report.hoje.lance);
    for(const name of ["hoje","servidor sem a 051","sem aviso ao vivo"])assert(report[name].queda<=2500,name+": a queda apareceu "+report[name].queda+" ms depois");
    assert(report.fila.chamadas===0&&report.escondida.chamadas===0);
  }
  await browser.close();console.log("PASS room-calls-browser");
})().catch(e=>{console.error(e);process.exit(1);});
