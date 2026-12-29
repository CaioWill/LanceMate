const {acceptQuestions,closeEndCard,openOnlineRooms,openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const host="https://testlance.supabase.co";
const code="1234567890abcdef12345678";
const publishableKey="sb_publishable_test_only_0000000000000";
const users={white:"10000000-0000-4000-8000-000000000001",black:"10000000-0000-4000-8000-000000000002"};
(async()=>{
 const {applyAction,clockAt,GameConflict}=await import("../online/supabase/functions/rooms/game.mjs");
 const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
 let game, waiting, matchCode, transient=false, full=false;
 const errors=[];
 const sockets=new Map();
 const auth=new Map();
 let declinedToken="",rejectRefresh=false,acceptedOffers=0;
 const changed=()=>{
   const message=JSON.stringify({topic:"realtime:lance-rooms",event:"postgres_changes",
     payload:{data:{record:{code,revision:game.revision,moves:["a1a8"]}}}});
   for (const socket of sockets.values()) socket.send(message);
 };
 try {
 async function player(id) {
   const login={revision:0};
   const access=()=>id+"-"+login.revision;
   const refresh=()=>id+"-renew-"+login.revision;
   const session=()=>({access_token:access(),refresh_token:refresh(),expires_in:3600,user:{id:users[id]}});
   auth.set(id,login);
   const context=await browser.newContext({serviceWorkers:"block"});
   const page=await context.newPage();
   page.on("pageerror",e=>errors.push(e.message));
   await page.route("**/raw/online.json",route=>route.fulfill({json:{url:host,publishableKey,realtime:true}}));
   await page.routeWebSocket("wss://testlance.supabase.co/realtime/v1/websocket?*",socket=>{
     socket.onClose(()=>{if (sockets.get(id)===socket) sockets.delete(id);});
     socket.onMessage(data=>{
       const message=JSON.parse(data);
       if (message.event==="phx_join") {
         assert.equal(message.payload.access_token,access());
         const filters=message.payload.config.postgres_changes;
         if (message.topic==="realtime:lance-queue") {
           assert.deepEqual(filters,["white_id","black_id"].map(seat=>({
             event:"INSERT",schema:"public",table:"private_rooms",filter:seat+"=eq."+users[id]
           })));
         } else if (message.topic==="realtime:lance-social") { // the calls of friends: over the line of the account, or one of its own outside a game
           assert.deepEqual(filters,["INSERT","UPDATE"].map(event=>({event,schema:"public",table:"social_updates",filter:"recipient=eq."+users[id]})));
           return socket.send(JSON.stringify({topic:message.topic,event:"phx_reply",ref:message.ref,payload:{status:"ok",response:{}}}));
         } else if (message.topic==="realtime:lance-sync") { // the line of the account: only its own numbers, and it leaves when a game begins
           assert.deepEqual(filters,["INSERT","UPDATE"].map(event=>({event,schema:"public",table:"sync_updates",filter:"player_id=eq."+users[id]})));
           return socket.send(JSON.stringify({topic:message.topic,event:"phx_reply",ref:message.ref,payload:{status:"ok",response:{}}}));
         } else {
           assert.equal(message.topic,"realtime:lance-rooms");
           assert.deepEqual(filters,[{event:"UPDATE",schema:"public",table:"private_rooms",filter:"code=eq."+code}]);
         }
         sockets.set(id,socket);
         socket.send(JSON.stringify({topic:message.topic,event:"phx_reply",ref:message.ref,
           payload:{status:"ok",response:{postgres_changes:filters.map((_,index)=>({id:index+1}))}}}));
       }
     });
   });
   await page.route(host+"/**",async route=>{
     const url=new URL(route.request().url()), action=route.request().postDataJSON();
     if (url.pathname==="/auth/v1/token") {
       if (url.searchParams.get("grant_type")==="refresh_token") {
         assert.deepEqual(action,{refresh_token:refresh()});
         assert.equal(route.request().headers().authorization,undefined);
         if (rejectRefresh&&id==="black") return route.fulfill({status:400,json:{}});
         login.revision++;
       }
       return route.fulfill({json:session()});
     }
     const bearer=route.request().headers().authorization;
     if (bearer==="Bearer "+declinedToken) return route.fulfill({status:401,json:{}});
     assert.equal(bearer,"Bearer "+access());
     assert.equal(route.request().headers().apikey,publishableKey);
     if (url.pathname==="/auth/v1/logout") {
       assert.equal(url.search,"?scope=local");
       assert.deepEqual(action,{});
       return route.fulfill({status:204});
     }
     // The server of today: no warnings or suspensions.
     if (/\/rpc\/lance_admin_(?:entry|invited)$/.test(url.pathname)) return route.fulfill({json:[]});
     if (/\/rpc\/lance_(my_measures|look|waiting)$/.test(url.pathname)) return route.fulfill({status:404,json:{}});
     // The account syncs by itself: here it has nothing, and nothing of this device goes before the person says so.
     if (url.pathname==="/rest/v1/rpc/lance_sync_versions") return route.fulfill({json:{copy:0,english:0,awards:0,days:0}});
     if (url.search==="?sync=1") {
       assert.match(action.type,/Read$/,"nada podia ir sem perguntar: "+action.type);
       return route.fulfill({json:action.type==="syncRead"?{revision:0,payload:{}}:{revision:0,progress:null}});
     }
     if (action.type==="ratingSummary") {
       return route.fulfill({json:{ratings:[{pace:"rapid",rating:1420,games:9,deviation:82}]}});
     }
     if (transient&&id==="white"&&action.type==="state") return route.abort();
     const now=Date.now();
     if (action.type==="matchCancel"&&!matchCode) {
       if (waiting===id) waiting=null;
       return route.fulfill({json:{queue:"idle"}});
     }
     if (action.type==="matchState"&&!matchCode) return route.fulfill({json:{queue:waiting===id?"waiting":"idle"}});
     if (action.type==="matchmake") {
       assert.equal(action.speed,"rapid");
       if (!waiting) { waiting=id; return route.fulfill({json:{queue:"waiting"}}); }
       matchCode=code;
       game={code,white_id:waiting,black_id:id,status:"playing",revision:0,
         white_ms:600000,black_ms:600000,increment_ms:0,turn:"w",turn_since:now,moves:[],matchmaking:true};
       sockets.get(waiting)?.send(JSON.stringify({topic:"realtime:lance-queue",event:"postgres_changes",
         payload:{data:{record:{white_id:users[waiting],black_id:users[id],matchmaking:true,status:"playing",
           code:"ignore-the-event-room-code"}}}}));
     } else if (action.type==="socialState") return route.fulfill({json:{profile:null,contacts:[],invites:[],blocked:[]}});
     else if (action.type==="matchState"||action.type==="matchCancel") {
       assert.equal(game.code,matchCode);
     } else if (action.type==="create"&&full) {full=false;return route.fulfill({status:429,json:{error:"Você já tem quatro salas abertas."}});
     } else if (action.type==="create") game={code, white_id:id, black_id:null,status:"waiting",revision:0,
       white_ms:600000,black_ms:600000,increment_ms:0,turn:"w",turn_since:null,moves:[]};
     else {
       assert.equal(action.code,code);
       try {
         game=applyAction(game,id,action,now);
         if (action.type==="offer") acceptedOffers++;
       }
       catch (error) {
         if (error instanceof GameConflict) return route.fulfill({status:409,json:{error:error.message}});
         throw error;
       }
     }
     const {white_id,black_id,...present}=game;
     return route.fulfill({json:{...present,side:id===white_id?"w":"b",clock:clockAt(game,now)}});
   });
   await openWorkspace(page,base);
   if (id==="black") {
     await openSettings(page);
     await page.getByRole("navigation",{name:"Seções de configurações"}).getByRole("button",{name:"Conta e dados"}).click();
     assert(["settingsAccount","ttl"].includes(await page.evaluate(()=>document.activeElement.id)));
     await page.locator("#settingsOpenAccount").click();
     await page.getByRole("heading",{name:"Entrar",exact:true}).waitFor();
   } else {
     await page.locator('[data-t="jogar"]').click();
     await openOnlineRooms(page);
   }
   await page.locator('[name=email]').fill(id+"@example.org");
   await page.locator('[name=password]').fill("setup-test-only");
   await page.locator("#roomLogin button[type=submit]").click();
   if (id==="black") {
     const hub=page.getByRole("region",{name:"Conta e dados"});
     await hub.getByRole("button",{name:"Sincronização"}).waitFor();
     assert.equal(await page.locator("#matchFind").count(),0);
     const accountGroup=await page.locator("#settingsNav").isVisible()?"#settingsNav":'[data-t="more"]';
     assert.equal(await page.locator(accountGroup).getAttribute("aria-current"),"page");
     for (const [width,height] of [[360,740],[800,1200],[1180,780]]) {
       await page.setViewportSize({width,height});
       assert(await hub.evaluate(node=>node.scrollWidth===node.clientWidth&&
         [...node.querySelectorAll("button")].every(button=>button.getBoundingClientRect().height>=44)));
     }
     await hub.getByRole("button",{name:"Ratings competitivos"}).press("Enter");
     const ratings=page.getByRole("dialog",{name:"Ratings competitivos"});
     await ratings.getByText(/1420.*9 partidas/).waitFor();
     await ratings.getByRole("button",{name:"Voltar"}).click();
     await hub.getByRole("button",{name:"Histórico"}).click();
     assert.equal(await page.locator("#ttl").textContent(),"Histórico");
     assert(await page.locator("#ttl").evaluate(node=>node===document.activeElement));
     await openSettings(page,"settingsAccount");
     await page.locator("#settingsOpenAccount").click();
     await hub.waitFor();
     assert.equal(await page.locator("#roomLogin").count(),0);
     await page.locator("#roomBack").click();
     await page.locator("#settingsOpenAccount").waitFor();
     await page.locator('[data-t="jogar"]').click();
     await openOnlineRooms(page);
   }
   await page.locator("#matchFind").waitFor();
   const lobby=page.locator(".online-lobby");
   for (const [width,height] of [[360,740],[800,1200],[1180,780]]) {
     await page.setViewportSize({width,height});
     await page.evaluate(()=>document.fonts.ready);
     const sizes=await lobby.evaluate(node=>({width:node.clientWidth,scroll:node.scrollWidth,
       height:[...node.querySelectorAll(".online-choice")].map(choice=>choice.getBoundingClientRect().height)}));
     assert(sizes.width===sizes.scroll&&sizes.height.every(size=>size>=44),JSON.stringify({id,width,height,sizes}));
     if (id==="white"&&process.env.LANCE_LOBBY_REVIEW_DIR) {
       await page.screenshot({path:process.env.LANCE_LOBBY_REVIEW_DIR+"/"+width+".png"});
     }
   }
   return page;
 }
 const white=await player("white"),black=await player("black");
 const logout=black.waitForResponse(response=>response.url()===host+"/auth/v1/logout?scope=local");
 // Leaving the account is in the place of the account, not in the lobby.
 assert.equal(await black.locator("#roomLogout").count(),0);
 await black.evaluate(()=>selectTab("online",{account:true}));
 await black.locator("#roomLogout").click();
 await black.locator("#roomLogin").waitFor();
 assert.equal((await logout).status(),204);
 assert.equal(await black.evaluate(()=>onlineRoom.session),null);
 assert.equal(await white.evaluate(()=>!!onlineRoom.session),true);
 await black.locator('[data-t="jogar"]').click();
 await black.locator('[data-network="online"]').click();
 await black.getByText("Depois de entrar, você escolhe o ritmo e busca um adversário.",{exact:true}).waitFor();
 await black.locator('[name=email]').fill("black@example.org");
 await black.locator('[name=password]').fill("setup-test-only");
 await black.locator("#roomLogin button[type=submit]").click();
 await black.locator("#matchFind").waitFor();
 assert.equal(await black.locator("#matchCancel").count(),0);
 for (const page of [white,black]) {
   await page.locator("#roomOptions summary").click();
 }
 // The limit of the person comes with its reason: waiting would not solve it.
 full=true;await white.locator("#roomOptions").evaluate(node=>{node.open=true;});await white.locator("#roomCreate").click();await white.getByText("Você já tem quatro salas abertas.").first().waitFor();
 await white.locator("#roomCreate").click();
 assert.equal(await white.locator("#roomCode").textContent(),code);
 assert.deepEqual(await white.locator("#roomCode").evaluate((node,code)=>{node.click();return [getSelection().toString().replace(/\s/g,""),node.children.length];},code),[code,6]); // six groups to read, one code to select
 // O código tem de estar à vista, com um botão para copiar, e a mensagem inteira pode ser colada.
 await white.locator("#roomInviteCopy").click();
 await white.waitForFunction(()=>/copi/.test(document.querySelector("#roomInviteStatus")?.textContent));
 assert(await white.locator("#roomCode").evaluate(node=>{const box=node.getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight;}));
 await black.locator("#roomOptions").evaluate(node=>{node.open=true;});
 await black.locator("#roomInput").fill("Jogue comigo: cole o código "+code.toUpperCase()+". https://example.org/");
 assert.equal(await black.locator("#roomInput").inputValue(),code);
 await white.waitForFunction(()=>roomRealtime?.ready&&!onlineRoom.pending);
 await black.locator("#roomInput").fill("1234 5678 90AB CDEF-1234 5678");assert.equal(await black.locator("#roomInput").inputValue(),code,"lido em voz alta, em grupos");
 await black.locator("#roomInput").fill(code);
 await black.locator("#roomJoin button").click();
 await black.waitForFunction(()=>onlineRoom.room?.status==="playing");
 changed();
 await white.waitForFunction(()=>roomCanMove(),null,{timeout:4000});
 // Aberta do fim do lobby, a partida começa do alto: o tabuleiro inteiro aparece. Com os dois dentro, o código some.
 for (const page of [white,black]) assert.equal(await page.evaluate(()=>document.querySelector("#appMain").scrollTop),0);
 assert.equal(await black.locator("#roomCode").count(),0);
 // Sem internet a tela diz na hora, sem esperar um pedido falhar.
 await black.evaluate(()=>window.dispatchEvent(new Event("offline")));
 assert.match(await black.locator("#roomGameState").textContent(),/Reconectando/);
 await black.evaluate(()=>window.dispatchEvent(new Event("online")));
 await black.waitForFunction(()=>onlineRoom.connected);
 assert.equal(await white.locator("#gameFocusTitle").textContent(),"Sala privada casual");
 assert.equal(await white.locator("#clockBottom").getAttribute("data-color"),"w");
 assert.equal(await black.locator("#clockBottom").getAttribute("data-color"),"b");
 assert(await white.locator("#clockBottom").isVisible());
 assert.equal(await white.locator("#appNav").isVisible(),false);
 // Nada a fazer no tabuleiro aqui: sem três pontos. A seta do alto sai sem desistir e a partida espera aberta.
 assert.equal(await white.locator("#workspaceOptions").isVisible(),false);
 assert(await white.locator("#gameFocusBack").isVisible());
 await white.evaluate(async()=>{
   const session=onlineRoom.session;
   session.expiresAt=0;
   await Promise.all([
     roomSend({type:"state"}),
     roomAuthorized("/functions/v1/rooms",{type:"state",code:onlineRoom.room.code},
       AbortSignal.timeout(12000),session)
   ]);
 });
 assert.equal(auth.get("white").revision,1);
 await white.waitForFunction(()=>roomRealtime?.ready&&roomRealtime.token===onlineRoom.session.token);
 const sq=(page,square)=>page.locator('#board [aria-label="'+square+'"],#board [aria-label^="'+square+' "]');
 await black.evaluate(()=>{prefs.premove="on";});
 await sq(black,"e7").click(); await sq(black,"e5").click();
 await black.locator("#cancelPremove").waitFor();
 await sq(white,"e2").click(); await sq(white,"e4").click();
 await white.waitForFunction(()=>onlineRoom.room?.moves[0]==="e2e4");
 await black.waitForFunction(()=>roomRealtime?.ready&&!onlineRoom.pending);
 changed();
 await black.waitForFunction(()=>onlineRoom.room?.moves[1]==="e7e5"&&!onlineRoom.pending,null,{timeout:4000});
 assert.deepEqual(game.moves,["e2e4","e7e5"]);
 assert.equal(await black.evaluate(()=>g.get("e4").type),"p");
 assert.equal(await black.evaluate(()=>roomCanMove()),false);
 if (!await black.locator("#gameScore").evaluate(node=>node.open)) await black.locator("#gameScore summary").click(); // on the computer it opens by itself
 const score=black.getByRole("table",{name:"Lances da partida"});
 assert.deepEqual(await score.locator("tbody td").allTextContents(),["e4","e5"]);
 assert.equal(await score.locator("button,a").count(),0);
 changed();
 await white.waitForFunction(()=>roomCanMove());
 // This one is carried by the mouse: an online game answers to it as to a tap.
 for (const [square,act] of [["g1","down"],["f3","up"]]) {
   await sq(white,square).scrollIntoViewIfNeeded();const box=await sq(white,square).boundingBox();
   await white.mouse.move(box.x+box.width/2,box.y+box.height/2,{steps:5});
   if (act==="up") assert.equal(await white.locator("#board .dragging-piece").count(),1);await white.mouse[act]();
 }
 await white.waitForFunction(()=>onlineRoom.room?.moves[2]==="g1f3");
 changed();
 await black.waitForFunction(()=>roomCanMove());
 declinedToken="black-0";
 await black.locator('[data-room-action="offer"]').click();
 await black.waitForFunction(()=>onlineRoom.room.draw_offer==="b");
 assert.equal(auth.get("black").revision,1);
 assert.equal(acceptedOffers,1);
 transient=true;
 sockets.get("white").close();
 await white.waitForFunction(()=>!roomRealtime&&!onlineRoom.connected&&!onlineRoom.pending,null,{timeout:9000});
 assert.match(await white.locator("#roomStatus").textContent(),/Conexão interrompida/);
 transient=false;
 // O botão de tentar de novo só aparece sem conexão: com ela, as novidades chegam sozinhas.
 await white.locator("#roomRefresh").click();await white.waitForFunction(()=>onlineRoom.connected&&!document.querySelector("#roomRefresh"));
 await white.locator('[data-room-action="accept"]').click();
 await white.waitForFunction(()=>onlineRoom.room?.status==="over");
 assert.equal(await white.evaluate(()=>onlineRoom.room.result),"1/2-1/2");
 assert.match(await white.locator("#roomGameState").textContent(),/^Empate · acordo/);
 // A partida pela internet fica no histórico, uma vez só, e se revê dali mesmo.
 await white.locator("#roomReview").waitFor();
 assert.deepEqual(await white.evaluate(()=>H.map(x=>[x.variant,x.mine,x.r,x.time,x.mv.length,x.finish.reason])),[["online","w","Empate","Rápida",3,"Acordo"]]);
 await acceptQuestions(white,false);await acceptQuestions(black,false); // nothing goes to the account in this test
 await closeEndCard(white);
 await white.locator("#roomExit").click();
 await black.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
 await closeEndCard(black);
 await black.locator("#roomExit").click();
 await white.locator(".online-choice").filter({hasText:"Blitz"}).click();
 await white.locator(".online-choice").filter({hasText:"Competitiva"}).click();
 await white.locator('[data-t="jogar"]').click();
 await openOnlineRooms(white);
 assert(await white.locator('[name=onlinePace][value=blitz]').isChecked());
 assert(await white.locator('[name=onlineMode][value=ranked]').isChecked());
 assert.deepEqual(await white.evaluate(()=>readSaved("lcOnlineLobby",{})),{speed:"blitz",competitive:true});
 await white.locator(".online-choice").filter({hasText:"Rápida"}).click();
 await white.locator(".online-choice").filter({hasText:"Casual"}).click();
 await white.locator("#matchFind").click();
 await white.waitForFunction(()=>onlineRoom.queued&&roomRealtime?.ready&&!onlineRoom.pending);
 await white.locator("#matchCancel").click();
 await white.waitForFunction(()=>!onlineRoom.queued&&!roomRealtime&&!onlineRoom.pending);
 await white.locator("#matchFind").click();
 await white.locator("#matchCancel").waitFor();
 await white.waitForFunction(()=>onlineRoom.queued&&roomRealtime?.ready&&!roomRealtime.dirty&&!onlineRoom.pending);
 await white.evaluate(()=>clearTimeout(onlineRoom.poll));
 await black.locator("#matchFind").click();
 await black.waitForFunction(()=>onlineRoom.room?.matchmaking);
 await white.waitForFunction(()=>onlineRoom.room?.matchmaking,null,{timeout:4000});
 assert.equal(await white.evaluate(()=>onlineRoom.room?.code),await black.evaluate(()=>onlineRoom.room?.code));
 assert.equal(await white.locator("#roomCode").count(),0);
 await sq(white,"d2").click(); await sq(white,"d4").click();
 await white.waitForFunction(()=>onlineRoom.room?.moves[0]==="d2d4");
 await black.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
 await black.waitForFunction(()=>onlineRoom.room?.moves[0]==="d2d4");
 declinedToken="black-1";
 rejectRefresh=true;
 await black.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
 await black.locator("#roomLogin").waitFor();
 assert.equal(await black.evaluate(()=>roomRemembered()),code);
 assert.match(await black.locator("#roomStatus").textContent(),/Sua sessão expirou/);
 assert.deepEqual(errors,[]);
 console.log("Duas janelas: sala, lance antecipado, reconexão, renovação de sessão, empate, cancelamento da fila e entrada por Realtime em partida casual.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
