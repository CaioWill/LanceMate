// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// "Importar do Lichess ou Chess.com" against recorded shapes of the two public services: nothing leaves this computer.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openHistory,openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const DAY=86400000,now=Date.now(),date=at=>new Date(at).toISOString().slice(0,10).replaceAll("-",".");
const LINES=["e4 e5 Nf3 Nc6 Bb5 a6","d4 d5 c4 e6 Nc3 Nf6","c4 e5 Nc3 Nf6 g3 d5","e4 c5 Nf3 d6 d4 cxd4","Nf3 d5 g3 Nf6 Bg2 e6"].map(line=>line.split(" "));
const pgn=(white,black,result,at,line,more="")=>`[Event "Teste"]\n[Site "?"]\n[Date "${date(at)}"]\n[White "${white}"]\n[Black "${black}"]\n[Result "${result}"]\n${more}\n`+
  line.map((san,index)=>(index%2?"":index/2+1+". ")+san+" {[%clk 0:05:00]}").join(" ")+" "+result+"\n";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try{
    const context=await browser.newContext({viewport:{width:320,height:640},serviceWorkers:"block"}),asked=[];let reply="ok",release;
    const cors={"Access-Control-Allow-Origin":"*"};
    await context.route(url=>url.origin!==new URL(base).origin,async route=>{
      const request=route.request(),url=new URL(request.url());asked.push(url.href);
      assert.ok(["https://lichess.org","https://api.chess.com"].includes(url.origin),url.href);
      assert.ok(!request.headers().authorization&&!request.headers().cookie&&!request.headers().referer);
      if(reply==="offline")return route.abort();
      if(reply==="busy")return route.fulfill({status:429,headers:cors,body:""});
      if(reply==="slow")await new Promise(done=>{release=done;});
      if(url.pathname.includes("ninguem"))return route.fulfill({status:404,headers:cors,contentType:"application/json",body:"{}"});
      if(url.origin==="https://lichess.org")return route.fulfill({headers:cors,contentType:"application/x-chess-pgn",body:[pgn("Ana_1","Bia","1-0",now-DAY,LINES[0]),pgn("Caio","ana_1","1-0",now-2*DAY,LINES[1]),
        pgn("Ana_1","Davi","0-1",now-3*DAY,LINES[2],'[Variant "Crazyhouse"]\n')].join("\n\n")}).catch(()=>{});
      const month=at=>new Date(at).toISOString().slice(0,7).replace("-","/");
      if(url.pathname.endsWith("/archives"))return route.fulfill({headers:cors,json:{archives:["https://outro.example/pub/player/x/games/2015/01",...new Set([now-40*DAY,now].map(at=>"https://outro.example/x/"+month(at)))]}});
      const row=(at,line,rules="chess")=>({end_time:Math.floor(at/1000),rules,pgn:pgn("Ana_1","Eva "+at,"1/2-1/2",at,line)});
      return route.fulfill({headers:cors,json:{games:url.pathname.endsWith(month(now))?[row(now-9000,LINES[3]),row(now-5000,LINES[4]),row(now-4000,LINES[4],"chess960")]:[row(now-40*DAY,LINES[1])]}});
    });
    const page=await context.newPage(),errors=[];page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,base);await openHistory(page);
    assert.deepEqual(asked,[],"nothing is asked before the tap");
    const status=page.locator("#onlineGamesStatus"),submit=page.locator("#onlineGames [type=submit]");
    const open=async()=>{if(!await page.locator("#historyOnline").isVisible())await page.locator("[data-history-fold=bring] > summary").click();await page.locator("#historyOnline").click();await page.locator("#onlineGames[open]").waitFor();};
    const says=async text=>page.waitForFunction(text=>document.querySelector("#onlineGamesStatus")?.textContent.includes(text),text);
    const games=()=>page.evaluate(()=>H.map(game=>[game.players.join("-"),game.mine??null,game.r,game.mv.length]));
    await open();
    for(const name of ["","a","ana maria","../x","ana?max=1"]){await page.locator("#onlineGames [name=name]").fill(name);await submit.click();await says("Escreva o nome");}
    assert.deepEqual(asked,[]);
    const name=page.locator("#onlineGames [name=name]");
    await name.fill("ninguem");await submit.click();await says("Ninguém com esse nome em Lichess");
    reply="offline";await name.fill("Ana_1");await submit.click();await says("Não deu para falar com Lichess");
    // Cancel while waiting leaves the history as it was.
    reply="slow";await submit.click();await says("Procurando em Lichess");await page.locator("#onlineGamesClose").click();await says("Busca cancelada");release();
    assert.deepEqual(await games(),[]);
    reply="ok";await submit.click();await says("Partidas novas: 2. Não deu para ler: 1.");
    assert.match(asked.at(-1),/^https:\/\/lichess\.org\/api\/games\/user\/Ana_1\?max=30&since=\d{13}&perfType=/);
    assert.deepEqual(await games(),[["Ana_1-Bia","w","Brancas venceram",6],["Caio-ana_1","b","Brancas venceram",6]]);
    // Analysis from the same button, with the real engine; the review list and the tutor then count them.
    await submit.click();
    await page.waitForFunction(()=>H.length===2&&H.every(validAnalysis),null,{timeout:120000});
    await page.waitForFunction(()=>!document.querySelector("#onlineGames"));
    // The same search again adds nothing.
    await openHistory(page);await open();assert.equal(await name.inputValue(),"Ana_1");await submit.click();await says("Partidas novas: 0. Já estavam salvas: 2.");
    assert.equal((await games()).length,2);
    // Chess.com: newest month first, other rules left out, addresses in the answer are not followed.
    asked.length=0;await page.locator("#onlineGames input[value=chesscom]").check();await page.locator("#onlineGames [name=use]").uncheck();
    await submit.click();await says("Partidas novas: 3.");
    assert.ok(asked.length>=2&&asked.every(url=>url.startsWith("https://api.chess.com/pub/player/ana_1/games/"))&&!asked.some(url=>url.includes("2015")),asked.join());
    assert.deepEqual((await games()).filter(row=>row[1]===null).length,3,"without the training choice no side is chosen");
    // Asked again for training: the saved ones receive the side instead of being repeated.
    await page.locator("#onlineGames [name=use]").check();await submit.click();await says("Já estavam salvas: 3.");
    assert.equal((await games()).filter(row=>row[1]==="w").length,4);
    // The limit of the service is respected for a minute without asking again.
    reply="busy";await submit.click();await says("Chess.com pediu uma pausa");const count=asked.length;reply="ok";await submit.click();await says("Chess.com pediu uma pausa");assert.equal(asked.length,count);
    await page.locator("#onlineGamesClose").click();await page.waitForFunction(()=>document.activeElement.id==="historyOnline");
    await page.reload();await page.evaluate(()=>historyReady);assert.equal(await page.evaluate(()=>H.length),5,"kept after reopening");
    // Fits in the three languages and closes with Escape.
    for(const language of ["en","es"]){
      await page.evaluate(language=>{localStorage.setItem("lcLanguage",language);localStorage.setItem("lclang",language);uiLanguage=language;selectTab("hist");},language);
      await page.locator("#historyOnline").waitFor({state:"attached"});await open();
      assert.ok(await page.evaluate(()=>{const dialog=document.querySelector("#onlineGames");return dialog.scrollWidth<=dialog.clientWidth&&[...dialog.querySelectorAll("button,select,input[type=text]")].every(item=>item.getBoundingClientRect().height>=44);}));
      assert.equal(await page.locator("#onlineGames h2").textContent(),language==="en"?"Import from Lichess or Chess.com":"Importar de Lichess o Chess.com");
      await page.keyboard.press("Escape");await page.waitForFunction(()=>!document.querySelector("#onlineGames"));
    }
    assert.deepEqual(errors,[]);
    console.log("Importar do Lichess ou Chess.com: dois sites, cancelar, limite, repetidas, cor do jogador, análise real, três idiomas e só os dois endereços.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
