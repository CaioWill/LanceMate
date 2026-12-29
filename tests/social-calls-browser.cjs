// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O convite de um amigo chega em segundos, em qualquer tela, também no horário de silêncio (sem som) e na volta da internet; e para de contar quando
// é respondido. Duas janelas com contas fictícias e as regras de verdade do servidor, no banco deste computador. Mede e imprime os tempos.
if (!process.features.typescript) {
  const {spawnSync}=require("node:child_process"),run=process.env.LANCE_TS_NODE||process.env.LANCE_ELECTRON;
  if (!run) {console.error("FAIL este Node não lê TypeScript: diga outro em LANCE_TS_NODE");process.exit(1);}
  process.exit(spawnSync(run,["--no-warnings",__filename,...process.argv.slice(2)],{stdio:"inherit",env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}}).status??1);
}
const assert=require("node:assert/strict"),{openDevices}=require("./account-sync-devices.cjs");
(async()=>{
  const o=await openDevices({rooms:true}),a=await o.device("ana"),b=await o.device("bia"),times={};
  const ask=(d,action)=>d.page.evaluate(action=>roomAuthorized("/functions/v1/rooms",action,AbortSignal.timeout(12000),onlineRoom.session,true),action);
  const wait=(d,test,value,ms=15000)=>d.page.waitForFunction(test,value,{timeout:ms,polling:50});
  const calls=d=>d.page.evaluate(()=>["invite","contact"].map(kind=>{const node=document.querySelector('[data-social-count="'+kind+'"]');return node.hidden?0:Number(node.textContent);}));
  const invite=()=>ask(a,{type:"friendInvite",username:"bia_teste",side:"w",speed:"blitz"});
  try {
    for (const [d,name] of [[a,"ana"],[b,"bia"]]) {await d.signIn(name);await ask(d,{type:"profileSave",username:name+"_teste",avatar:"pawn",discoverable:true,revision:0}).catch(async()=>ask(d,{type:"profileSave",username:name+"_teste",avatar:"pawn",discoverable:true}));}
    await b.page.evaluate(()=>{notifications.configure({quiet:false});selectTab("aprender");});
    await wait(b,()=>socialWatch.ready);
    // Pedido de amizade: na tela de quem está aprendendo, com a conta no ícone de Mais. Sem nome, porque os nomes vêm desligados.
    let t=Date.now();await ask(a,{type:"friendRequest",username:"bia_teste"});await wait(b,()=>document.querySelector("#noticeBanner"));times["pedido de amizade"]=Date.now()-t;
    assert.doesNotMatch(await b.page.locator("#noticeBanner").innerText(),/ana_teste/);assert.deepEqual(await calls(b),[0,1]);
    await ask(b,{type:"friendAccept",username:"ana_teste"});await wait(b,()=>document.querySelector('[data-social-count="contact"]').hidden);
    assert.match(await b.page.evaluate(()=>{notifications.openCenter();const text=document.querySelector("#noticeCenter .notice-list").innerText;document.querySelector("#noticeCenter").close();return text;}),/Solicitação de contato respondida\s+Esta solicitação não espera mais resposta/);
    // Convite, no horário de silêncio, com os nomes ligados.
    await b.page.evaluate(()=>{appNotice.drop(()=>true);notifications.configure({quiet:true,quietFrom:"00:00",quietTo:"23:59",details:true});});
    const rang=await b.page.evaluate(()=>{window.rang=0;for (const kind of [window.AudioContext,window.Audio].filter(Boolean)) {const play=kind.prototype.play??kind.prototype.createOscillator;if (kind.prototype.play) kind.prototype.play=function(){window.rang++;return play.call(this);};else kind.prototype.createOscillator=function(){window.rang++;return play.call(this);};}return 0;});assert.equal(rang,0);
    t=Date.now();const first=await invite();await wait(b,()=>document.querySelector("#noticeBanner"));times["convite no silêncio"]=Date.now()-t;
    assert.match(await b.page.locator("#noticeBanner").innerText(),/@ana_teste convidou você/);assert.deepEqual(await calls(b),[1,0]);assert.equal(await b.page.evaluate(()=>window.rang),0,"sem som");
    if (process.env.EVIDENCE) await b.page.screenshot({path:process.env.EVIDENCE+"/convite.png"});
    // O mesmo convite não volta a cada pergunta; recusar tira a conta na hora, e a lista fala no passado.
    await b.page.evaluate(()=>{appNotice.drop(()=>true);return notifications.social({now:true});});assert.equal(await b.page.locator("#noticeBanner").count(),0);
    await b.page.evaluate(()=>selectTab("online",{newMatch:true}));await b.page.locator("#lobbyInvites").getByRole("button",{name:"Recusar"}).click();await wait(b,()=>document.querySelector('[data-social-count="invite"]').hidden);
    assert.match(await b.page.evaluate(()=>notifications.list().map(item=>[item.type,item.over,item.read].join()).join(" ")),/^invite,true,true contact,true,true$/);
    await ask(a,{type:"cancel",code:first.code,revision:first.revision}).catch(()=>{});
    // Quem convidou desiste: some sozinho de quem foi chamado.
    await b.page.evaluate(()=>selectTab("more"));const second=await invite();await wait(b,()=>!document.querySelector('[data-social-count="invite"]').hidden);
    t=Date.now();await ask(a,{type:"cancel",code:second.code,revision:second.revision});await wait(b,()=>document.querySelector('[data-social-count="invite"]').hidden);times["convite retirado"]=Date.now()-t;
    // Sem internet na hora do convite: aparece assim que ela volta.
    await b.offline(true);const third=await invite();await b.page.waitForTimeout(1500);assert.deepEqual(await calls(b),[0,0]);
    t=Date.now();await b.offline(false);await wait(b,()=>!document.querySelector('[data-social-count="invite"]').hidden,null,20000);times["na volta da internet"]=Date.now()-t;
    await ask(a,{type:"cancel",code:third.code,revision:third.revision});await wait(b,()=>document.querySelector('[data-social-count="invite"]').hidden,null,40000);
    // Com a cópia na conta desligada, uma linha própria, e uma só.
    await b.page.evaluate(()=>accountSync.turn(false));await wait(b,()=>socialWatch.ready);
    t=Date.now();const fourth=await invite();await wait(b,()=>!document.querySelector('[data-social-count="invite"]').hidden);times["sem a cópia na conta"]=Date.now()-t;
    assert.equal([...o.server.sockets].filter(socket=>socket.user===o.server.people.bia).length,1,"uma linha só");
    await ask(a,{type:"cancel",code:fourth.code,revision:fourth.revision});await wait(b,()=>document.querySelector('[data-social-count="invite"]').hidden);
    // Uma partida por convite: quem foi convidado aparece pelo nome, e o lance que não chegou fica escrito ao lado do relógio.
    await a.page.evaluate(()=>{appNotice.drop(()=>true);selectTab("online",{newMatch:true});});
    await a.page.evaluate(()=>void socialPlay({type:"friendInvite",username:"bia_teste",side:"b",speed:"rapid"},"bia_teste"));await wait(a,()=>onlineRoom.room?.status==="waiting"&&!roomBusy());
    assert.match(await a.page.locator("#roomControls").innerText(),/Convite enviado a @bia_teste[^]*vale até amanhã às \d\d:\d\d/);assert.match(await a.page.locator("#playerTop").innerText(),/bia_teste/);
    // Girar o aparelho na sala leva o título para o lugar de cada posição.
    const heading=()=>a.page.evaluate(()=>document.querySelector("#gameFocusHeader").parentElement.id);assert.equal(await heading(),"sidePanel");
    await a.page.setViewportSize({width:832,height:384});await wait(a,()=>document.querySelector("#gameFocusHeader").parentElement.id==="appMain");await a.page.setViewportSize({width:390,height:800});await wait(a,()=>document.querySelector("#gameFocusHeader").parentElement.id==="sidePanel");
    // Quem convidou foi fazer outra coisa: nada fala de relógio enquanto ninguém entrou, e a entrada do outro chega onde a pessoa está.
    const played=await a.page.evaluate(()=>onlineRoom.room.code);await a.page.evaluate(()=>{selectTab("aprender");notifications.configure({quiet:true,quietFrom:"00:00",quietTo:"23:59"});});
    assert.match(await a.page.locator("#openMatch").innerText(),/Sala esperando o outro jogador[^]*o app avisa você/);
    t=Date.now();await b.page.evaluate(code=>void socialPlay({type:"join",revision:0,code}),played);
    await a.page.locator("#noticeBanner").getByText("Um adversário entrou na sala.").waitFor({timeout:15000});times["o amigo entrou"]=Date.now()-t;assert.match(await a.page.locator("#openMatch").innerText(),/Partida online aberta/);
    await a.page.locator("#noticeBanner .app-notice-open").click();await wait(a,()=>tab==="online"&&onlineRoom.room?.status==="playing"&&onlineRoom.room.players?.w?.username==="bia_teste");
    await wait(b,()=>roomCanMove());await b.offline(true);await b.page.evaluate(()=>roomSend({type:"move",uci:"g1f3"}));
    assert.match(await b.page.locator("#playerBottom").innerText(),/Cf3 não enviado/);assert.equal(await b.page.evaluate(()=>roomCanMove()),false,"sem conferir a posição não se joga");
    await b.offline(false);await wait(b,()=>roomCanMove());assert.match(await b.page.locator("#roomControls").innerText(),/Cf3 não chegou ao servidor\. Jogue de novo\./);
    // Chegou, mas a resposta se perdeu: o tabuleiro mostra o lance, e nada pede para jogar outra vez.
    o.server.state.loseRoom=1;await b.page.evaluate(()=>roomSend({type:"move",uci:"g1f3"}));await wait(b,()=>onlineRoom.connected&&onlineRoom.room.moves.length===1);
    assert.doesNotMatch(await b.page.locator("#appMain").innerText(),/Cf3 não/);
    await b.page.evaluate(()=>roomSend({type:"resign"}));await b.page.evaluate(()=>{boardCard.hide();document.querySelector("#roomExit")?.click();selectTab("more");});
    // Parado, não pergunta nada à função do servidor, que é a que tem limite no mês.
    const before=o.server.log.length;await b.page.waitForTimeout(12000);assert.deepEqual(o.server.log.slice(before).filter(item=>item.person==="bia").map(item=>item.type),[]);
    // Sem a linha ao vivo, a pergunta ao banco resolve em até meio minuto.
    await b.page.evaluate(()=>{window.WebSocket=undefined;dispatchEvent(new Event("offline"));});
    t=Date.now();await invite();await wait(b,()=>!document.querySelector('[data-social-count="invite"]').hidden,null,40000);times["sem linha ao vivo"]=Date.now()-t;
    for (const [name,ms] of Object.entries(times)) if (name!=="sem linha ao vivo") assert(ms<(name==="o amigo entrou"?14000:10000),name+" "+ms);assert(times["sem linha ao vivo"]<37000);
    assert.deepEqual(o.errors,[]);console.log("OK convites: "+Object.entries(times).map(([name,ms])=>name+" "+(ms/1000).toFixed(1)+" s").join(" · "));
  } finally {await o.done?.().catch(()=>{});await o.browser?.close().catch(()=>{});await o.server?.close().catch(()=>{});}
})().then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
