// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Uma simultânea pela internet: o app fecha no meio e, na volta, os tabuleiros estão lá. Os relógios correm no servidor, então o app precisa lembrar.
if (!process.features.typescript) {
  const {spawnSync}=require("node:child_process"),run=process.env.LANCE_TS_NODE||process.env.LANCE_ELECTRON;
  if (!run) {console.error("FAIL este Node não lê TypeScript: diga outro em LANCE_TS_NODE");process.exit(1);}
  process.exit(spawnSync(run,["--no-warnings",__filename,...process.argv.slice(2)],{stdio:"inherit",env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}}).status??1);
}
const assert=require("node:assert/strict"),{openDevices}=require("./account-sync-devices.cjs");
(async()=>{
  const o=await openDevices({rooms:true}),a=await o.device("quem abre"),b=await o.device("quem foi convidado");
  try {
    await a.signIn("ana");await b.signIn("bia");
    await a.page.evaluate(()=>{selectTab("jogar");document.querySelector("#playOpenArena").click();});await a.page.locator("#arenaSimulOnline").click();await a.page.locator("#simulCreate").click();
    await a.page.waitForFunction(()=>onlineRoom.simultaneous?.length===2);const codes=await a.page.evaluate(()=>onlineRoom.simultaneous.map(b=>b.room.code));
    const play=(d,uci)=>d.page.evaluate(uci=>roomSend({type:"move",uci}),uci),boards=()=>a.page.evaluate(()=>onlineRoom.simultaneous?.map(b=>[b.room.status,b.room.moves.join(" ")]));
    const sees=(d,test,value)=>d.page.waitForFunction(test,value,{timeout:15000});
    await b.page.evaluate(code=>{selectTab("online");return roomSend({type:"join",revision:0,code});},codes[0]);
    await sees(a,()=>onlineRoom.simultaneous[0].room.status==="playing");await play(a,"e2e4");await sees(b,()=>onlineRoom.room?.moves.length===1);
    // Fechou no meio da vez do outro, que joga enquanto isso.
    await a.reopen();await play(b,"e7e5");
    await a.page.waitForFunction(()=>Boolean(onlineRoom.session));await a.page.evaluate(()=>selectTab("jogar"));
    await a.page.getByText("Partida em andamento",{exact:true}).or(a.page.getByText("Partida online aberta",{exact:true})).first().waitFor();
    await a.page.evaluate(()=>selectTab("online"));await sees(a,()=>onlineRoom.simultaneous?.length===2);assert.deepEqual(await boards(),[["playing","e2e4 e7e5"],["waiting",""]]);
    // O convidado de um tabuleiro volta para a partida dele, e não para um painel que não é dele.
    await b.reopen();await b.page.waitForFunction(()=>Boolean(onlineRoom.session));await b.page.evaluate(()=>selectTab("online"));
    await sees(b,()=>onlineRoom.room?.moves.length===2);assert.equal(await b.page.evaluate(()=>onlineRoom.simultaneous),null);
    // Fechar o painel não esquece o que está aberto; acabado um tabuleiro, o outro ainda chama de volta.
    await play(a,"g1f3");await sees(b,()=>onlineRoom.room.moves.length===3&&!roomBusy());await b.page.evaluate(()=>roomSend({type:"resign"}));await sees(a,()=>onlineRoom.simultaneous[0].room.status==="over");
    await require("./navigation-helpers.cjs").closeEndCard(a.page);await a.page.locator("#simulClose").click();assert.equal(await a.page.evaluate(()=>roomWaits()),true);
    await a.reopen();await a.page.waitForFunction(()=>Boolean(onlineRoom.session));await a.page.evaluate(()=>selectTab("online"));await sees(a,()=>onlineRoom.simultaneous?.length===2);
    // Tudo acabado, nada mais chama.
    await sees(a,()=>!roomBusy());await a.page.evaluate(code=>{roomPosition(onlineRoom.simultaneous.find(b=>b.room.code===code));return roomSend({type:"cancel"});},codes[1]);
    await sees(a,()=>onlineRoom.simultaneous.every(b=>b.room.status==="over"));assert.equal(await a.page.evaluate(()=>roomWaits()),false);
    assert.deepEqual(o.errors,[]);console.log("PASS a simultânea volta depois de fechar o app, e só enquanto há tabuleiro aberto");
  } catch (error) {
    for (const d of o.all) console.log(d.name,JSON.stringify(await d.page.evaluate(()=>[tab,onlineRoom.error,onlineRoom.connected,onlineRoom.room?.status,onlineRoom.room?.moves,onlineRoom.simultaneous?.map(b=>b.room.status+b.room.moves)]).catch(()=>null)));throw error;
  } finally {await o.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
