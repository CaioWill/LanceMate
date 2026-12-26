// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos com a mesma conta ficam iguais sozinhos: sem botão, sem recarregar, e sem mexer em quem está jogando. Diz os segundos de cada coisa.
const {syncDevices,phone,tablet}=require("./sync-devices.cjs"),assert=require("node:assert/strict");
(async()=>{
  const x=await syncDevices(),{device,enter,until,answer,calm,play,equal,server}=x,times={};
  const a=await device("celular",phone),b=await device("tablet",tablet);
  for(const p of [a,b])await p.evaluate(()=>{window.stamp=1;});
  // 1. quem tem progresso é perguntado uma vez; o aparelho novo recebe tudo sem pergunta
  const kept=async(p,words,open=true)=>{if(open)await p.evaluate(()=>selectTab("hist"));await until(p,w=>document.querySelector("#hl .history-heading p")?.textContent===w,words,"o Histórico diz: "+words);};
  const first=await play(a,["e4","e5","Nf3","Nc6"]);await kept(a,"Suas partidas, guardadas neste aparelho.");await enter(a);await answer(a,"Guardar seu progresso na conta?","Guardar");await calm(a);
  await enter(b);times["aparelho novo"]=await until(b,id=>H.some(g=>AccountMerge.gameId(g)===id),first,"a primeira partida");await calm(b);await equal(a,b);
  assert.equal(await b.locator("dialog[open]").count(),0,"o aparelho vazio não pergunta nada");
  // o Histórico diz onde as partidas estão, também para quem já estava nele
  assert.equal(await a.evaluate(()=>tab),"hist");await kept(a,"Suas partidas, guardadas na sua conta.",false);await kept(b,"Suas partidas, guardadas na sua conta.");
  for(const p of [a,b])await p.evaluate(()=>selectTab("aprender"));
  await until(a,()=>accountSync.state().line,null,"tempo real");await until(b,()=>accountSync.state().line,null,"tempo real");
  // 2. cada coisa feita em um aparece no outro
  const timed=async(name,from,to,act,arg,test,value)=>{const got=await from.evaluate(act,arg);times[name]=await until(to,test,value===undefined?got:value,name);};
  const second=await play(b,["d4","d5","c4"],"Pretas venceram");times.partida=await until(a,id=>H.some(g=>AccountMerge.gameId(g)===id),second,"partida");
  await timed("anotação na partida",a,b,async id=>{const game=H.find(g=>AccountMerge.gameId(g)===id);await updateHistoryPosition(game,"notes",1,"plano do centro");return id;},second,id=>H.find(g=>AccountMerge.gameId(g)===id)?.notes?.[1]==="plano do centro");
  await timed("puzzle",b,a,()=>{const [id,fen,rating,total,tree,theme]=PUZZLES[0];registerPuzzle({id,fen,rating,total,tree,theme,marks:["correct"]});return id;},null,id=>Boolean(puzzleResult(progressData,id)?.solved));
  await timed("Caderno",a,b,async()=>{await saveNotebookItems([{id:"a".repeat(32),fen:new Chess().fen(),title:"Final",note:"torre atrás",question:"",updatedAt:Date.now()}],playerStudy.capture());},null,()=>notebookItems()[0]?.note==="torre atrás",null);
  await timed("aula",b,a,async()=>{const id=Object.keys(CURRICULUM_LESSONS)[0];await playerStudy.saveCurriculum(id,{practiceAt:Date.now()});return id;},null,id=>playerStudy.curriculum(id).practiceAt>0);
  await timed("tabuleiro",a,b,()=>{prefs.board=BOARD_PALETTES[2].id;savePrefs(null);applyPrefs();return prefs.board;},null,v=>prefs.board===v);
  await timed("dia de estudo",b,a,()=>{studyDays.done("chess");},null,()=>studyDays.own()!==null,null);
  await timed("inglês",a,b,()=>{writeSaved("lcEnglish",{v:2,began:true,unit:"1",reports:[],cards:{},steps:{},quiz:{},extra:{},M:{v:2,pts:{},done:{"1.A1":{ok:true,ts:Date.now(),times:1}},log:[],hist:{},n:1,back:{},days:{}}});syncTouch("english");},null,()=>Boolean(readSaved("lcEnglish",null)?.M?.done?.["1.A1"]),null);
  await calm(a);await calm(b);await equal(a,b);
  // 3. apagar vale nos dois, e não volta
  await a.evaluate(id=>removeHistoryGame(H.find(g=>AccountMerge.gameId(g)===id)),first);await until(b,id=>!H.some(g=>AccountMerge.gameId(g)===id),first,"partida apagada");await calm(b);await equal(a,b);
  // 4. no meio de um puzzle nada entra; o que é feito ali vai; ao sair, entra sozinho
  await b.evaluate(()=>{selectTab("aprender");openLearn("puzzles");startPuzzleEntry(PUZZLES[1]);});assert(await b.evaluate(()=>Boolean(puzzle)));
  const third=await play(a,["c4","e5"]);await until(b,()=>accountSync.state().waiting,null,"esperando o puzzle acabar");assert.equal(await b.evaluate(id=>H.some(g=>AccountMerge.gameId(g)===id),third),false);
  await b.evaluate(()=>openLearn("home"));times["depois do puzzle"]=await until(b,id=>H.some(g=>AccountMerge.gameId(g)===id),third,"entra depois do puzzle");
  // 5. sem internet: os dois fazem coisas, e ao voltar se juntam
  for(const p of [a,b]){p.off=true;await p.context().setOffline(true);}
  const n1=await play(a,["f4"]),n2=await play(b,["g3","g6"]);await a.waitForTimeout(3500);assert.match(await a.evaluate(()=>accountSync.says()),/Sem internet/);
  for(const p of [a,b]){p.off=false;await p.context().setOffline(false);}
  for(const p of [a,b])for(const id of [n1,n2])times["volta da internet"]=await until(p,id=>H.some(g=>AccountMerge.gameId(g)===id),id,"depois da internet",25000);
  await until(a,()=>accountSync.state().status==="done",null,"calmo");await a.waitForTimeout(4000);const all=await equal(a,b);assert.equal(all.rating[0],5,"cada partida conta uma vez no rating");
  // 6. parado, ninguém conversa com o servidor
  const calls=()=>server.log.length,before=calls();await a.waitForTimeout(8000);assert.equal(calls(),before,"parado e ainda pedindo: "+JSON.stringify(server.log.slice(before)));
  // 7. abrir de novo com tudo igual não chama a função
  await a.reload();await until(a,()=>typeof accountSync==="object"&&accountSync.state().status==="done",null,"abre de novo");assert.equal(calls(),before,"abrir sem novidade chamou a função: "+JSON.stringify(server.log.slice(before)));
  assert.equal(await b.evaluate(()=>window.stamp),1,"recarregou a página");
  console.log(Object.entries(times).map(([k,v])=>k+" "+(v/1000).toFixed(1)+" s").join(" · "));console.log(JSON.stringify(server.spent));
  await x.done();console.log("PASS account-sync-browser");
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
