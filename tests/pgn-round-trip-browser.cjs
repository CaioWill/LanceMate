// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O PGN que entra e o que sai: comentários, variantes, data e nomes não se perdem, e a mesma partida não entra duas vezes.
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs"),assert=require("node:assert/strict"),{readFile}=require("node:fs/promises");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const file=`[Event "Rated Blitz game"]
[Site "https://lichess.org/abcd1234"]
[Date "2026.11.02"]
[White "fulano"]
[Black "beltrano"]
[Result "1-0"]
[WhiteElo "1510"]
[BlackElo "?"]
[TimeControl "180+2"]

{ Aula de quinta. } 1. e4 { [%eval 0.3] [%clk 0:03:00] } 1... e5 2. Nf3 Nc6 3. Bc4 Nd4?? { [%eval 0.1]
Erro: abre o jogo. } (3... Bc5 4. c3 { calmo } (4. b4 Bxb4) 4... Nf6) 4. Nxe5 $1 Qg5 ; e agora?
1-0
`;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await (await browser.newContext({serviceWorkers:"block",acceptDownloads:true})).newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");await page.evaluate(()=>historyReady);
    const games=()=>page.evaluate(async()=>(await savedHistory()).entries.map(x=>x.game));
    const send=async text=>{await openSettings(page,"settingsAccount");const status=page.locator("#pgnFileStatus");await status.evaluate(node=>{node.textContent="";});await page.locator("#pgnOpen").click();await page.locator("#localImport").setInputFiles({name:"a.pgn",mimeType:"application/x-chess-pgn",buffer:Buffer.from(text)});await page.waitForFunction(()=>/\S/.test(document.querySelector("#pgnFileStatus").textContent)&&!/Lendo/.test(document.querySelector("#pgnFileStatus").textContent));return status.innerText();};
    const out=async index=>{await page.evaluate(()=>selectTab("hist"));const save=page.waitForEvent("download");await page.locator(".history-dots").nth(index).click();await page.locator(".pgnExport").nth(index).click();return readFile(await (await save).path(),"utf8");};

    await send(file);let [game]=await games();
    assert.deepEqual(game.notes,{0:"Aula de quinta.",5:"(3... Bc5 4. c3 calmo (4. b4 Bxb4) 4... Nf6)",6:"Erro: abre o jogo.",8:"e agora?"},"os comentários do arquivo se perderam");
    // A mesma partida de novo: não repete, e diz.
    assert.match(await send(file),/já está/);assert.equal((await games()).length,1);
    // Quem importou antes sem os comentários recebe-os agora, sem perder o que escreveu.
    await page.evaluate(async()=>{await loadHistory();await updateHistoryGame(H[0],{notes:{6:"minha"}});});await send(file);assert.deepEqual((await games())[0].notes,{0:"Aula de quinta.",5:"(3... Bc5 4. c3 calmo (4. b4 Bxb4) 4... Nf6)",6:"minha",8:"e agora?"});
    // O que sai volta igual.
    const text=await out(0);assert.match(text,/\[Date "2026\.11\.02"\]/);assert.match(text,/\{minha\}/);await page.evaluate(async()=>{await loadHistory();await removeHistoryGame(H[0]);});
    await send(text);[game]=await games();assert.equal(game.notes[6],"minha");assert.equal(game.notes[0],"Aula de quinta.");assert.equal(game.d,"02/11/2026");assert.deepEqual(game.players,["fulano","beltrano"]);
    // A partida contra o app sai com os lados certos, a data e a força.
    await page.evaluate(async()=>{await addHistoryGame({d:"25/12/2026",playedAt:new Date(2026,11,25,20).getTime(),m:"bot",variant:"bot",bot:900,c:"b",r:"Pretas venceram",mv:["f3","e5","g4","Qh4#"],notes:{2:"g4} perde"},fav:0});});
    const mine=await out(0);assert.match(mine,/\[Date "2026\.12\.25"\]/);assert.match(mine,/\[White "Maia"\]\r?\n\[Black "Você"\]/);assert.match(mine,/\[WhiteElo "900"\]/);assert.match(mine,/\{g4\) perde\}/);assert.match(mine,/Qh4# 0-1\s*$/);
    // Quem abandona perde: o arquivo não pode sair sem resultado.
    await page.evaluate(async()=>{await addHistoryGame({d:"25/12/2026",playedAt:new Date(2026,11,25,21).getTime(),m:"bot",variant:"bot",bot:900,c:"b",r:"Abandono",mv:["e4","e5"],fav:0});});assert.match(await out(0),/\[Result "1-0"\][\s\S]*1-0\s*$/);
    // No repertório, cada variante entre parênteses vira uma linha para estudar, e o fim de cada etapa leva à próxima.
    assert.deepEqual(await page.evaluate(()=>pgnReader.lines("1. e4 e5 (1... c5 2. Nf3 (2. c3 d5) 2... d6) 2. Nf3 Nc6 *").map(moves=>moves.join(" "))),["e4 e5 Nf3 Nc6","e4 c5 c3 d5","e4 c5 Nf3 d6"]);
    await page.evaluate(()=>{selectTab("aprender");openLearn("repertoire");});
    await page.locator("#repCreate [name=title]").fill("Brancas");await page.locator("#repCreate button").click();
    await page.locator("#repLine [name=title]").fill("Italiana");await page.locator("#repLine [name=line]").fill("1. e4 e5 2. Nf3 Nc6 3. Bc4 (3. Bb5 a6)");await page.locator("#repLine button").first().click();
    await page.locator("[data-repertoire-study]").nth(1).waitFor();
    assert.deepEqual(await page.evaluate(()=>repertoireItems()[0].lines.map(line=>[line.title,line.moves.join(" ")])),[["Italiana","e4 e5 Nf3 Nc6 Bc4"],["Italiana · 2","e4 e5 Nf3 Nc6 Bb5 a6"]]);
    await page.locator("[data-repertoire-study]").first().click();
    const next=page.locator("#next"),practice=async()=>{for(let i=0;i<3;i++){await page.waitForFunction(()=>!lock);await page.evaluate(()=>lmove(L[i][0]));}await page.waitForFunction(()=>i>=L.length&&!document.querySelector("#next").hidden);};
    for(let i=0;i<5;i++)await next.click();assert.equal(await next.textContent(),"Praticar");await next.click();assert(await next.isHidden());
    await practice();assert.equal(await next.textContent(),"Repetir a linha");await next.click();await practice();assert.equal(await next.textContent(),"Fazer a Prova");
    assert.deepEqual(errors,[]);console.log("PASS PGN: comentários, variantes, data e nomes vão e voltam, e nada entra repetido");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
