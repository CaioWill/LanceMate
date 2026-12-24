// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O estudo do xadrez é do aparelho, com ou sem conta: salva sem esperar a conta ser conferida, salva sem internet,
// continua à vista ao entrar e ao sair, e o tutor segue ligado. O que a 1.0.1 guardou separado, na conta, é juntado uma vez.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{adminServer,signedApp}=require("./admin-fixture.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const {context,page,errors,login}=await signedApp(browser,openWorkspace,base,adminServer(),{stay:true});
    const settle=()=>page.waitForFunction(()=>guidePending.size===0);
    const ending=id=>page.evaluate(async id=>{
      openLearn("endings");await openGuide("ending",id,{card:0});
      while(!studio.guide.ended){const card=studio.guide.cards[studio.guide.index];if(card.k==="ask")studioMove(g.moves({verbose:true}).find(move=>move.san===Object.keys(card.ok)[0]));guideCard(studio.guide.index+1);}
      window.lanceNativeBack();return document.body.innerText.includes("Não foi possível salvar");
    },id);
    const puzzle=index=>page.evaluate(async index=>{const [id,fen,rating,total,tree,theme="mate"]=puzzlePool("all")[index];await registerPuzzle({id,fen,rating,total,tree,theme,marks:["correct"],studyAuthority:playerStudy.capture()});return id;},index);
    const opening=key=>page.evaluate(key=>recordTraining("openings",Date.now(),{key,progress:{...pp(key),ver:1,pr:2,pv:1}}),key);
    const state=()=>page.evaluate(()=>({done:STUDIES.filter(study=>guideDone("ending",study.id)).map(study=>study.id).sort(),puzzles:[...puzzleResultList(puzzleProgress())].length,rating:puzzleProgress().rating,
      opening:openingProgress("siciliana:base").pv,notes:notebookItems().map(item=>item.title).sort(),repertoires:repertoireItems().map(group=>group.title).sort(),tutor:playerStudy.available(),
      week:trainingTotals().active??null,plan:playerStudy.plan().trainingMinutes}));

    // Sem conta: um final, um puzzle e uma abertura.
    assert.equal(await ending("dama"),false);await settle();await puzzle(0);assert.equal(await opening("siciliana:base"),true);
    const alone=await state();assert.deepEqual([alone.done,alone.puzzles,alone.opening,alone.tutor],[["dama"],1,1,true]);

    // Entrou: nada some, o tutor continua, e o que estuda agora salva sem abrir Conquistas nem jogar antes.
    await login();assert.equal(await page.evaluate(()=>playerIdentity.describe().accountVerified),false,"the account was not checked in this visit");
    assert.deepEqual(await state(),alone,"opening the account must not hide the study");
    assert.equal(await ending("torre"),false,"no save error");await settle();await puzzle(1);
    assert.deepEqual((await state()).done,["dama","torre"]);assert.equal((await state()).puzzles,2);
    assert.equal(await page.evaluate(()=>Object.keys(syncLocalGroup("training",[]).lcPuzzles.results).length),2,"the copy for the account takes the study made with it");

    // Sem internet, com a conta aberta: continua salvando, e quem está no meio de um estudo continua nele.
    await page.evaluate(async()=>{openLearn("endings");await openGuide("ending","philidor",{card:1});});
    await context.setOffline(true);await page.waitForTimeout(300);
    assert.deepEqual(await page.evaluate(()=>[studio?.guide?.id,studio?.guide?.index]),["philidor",1],"losing the network must not close the study");
    assert.equal(await ending("philidor"),false);await settle();await puzzle(2);await context.setOffline(false);
    await page.reload();await page.evaluate(async()=>{await historyReady;await playerStudy.ensure();});await page.waitForFunction(()=>onlineRoom.session);await page.waitForTimeout(400);
    const kept=await state();assert.deepEqual([kept.done,kept.puzzles,kept.opening,kept.tutor],[["dama","philidor","torre"],3,1,true],"everything is still there after closing the app");

    // Com uma Arena esperando na aba dela, ou uma partida online que já acabou, estudar também salva, e o tutor continua.
    await page.evaluate(()=>selectTab("arena"));await page.locator("#appMain button:visible",{hasText:/^Começar$/}).first().click();await page.waitForFunction(()=>arena.session);
    assert.equal(await page.evaluate(()=>playerStudy.available()),false,"no tutor over an Arena on the screen");
    assert.equal(await ending("bispo-canto"),false,"no save error with an Arena open");await settle();assert.equal(await page.evaluate(()=>playerStudy.available()),true);
    await page.evaluate(()=>{arena.session=null;onlineRoom.room={status:"playing"};});assert.equal(await page.evaluate(()=>playerStudy.available()),false,"no tutor during a game against a person");
    await page.evaluate(()=>{onlineRoom.room={status:"over"};});assert.equal(await page.evaluate(()=>playerStudy.available()),true);
    assert.equal(await page.evaluate(async()=>{await playerStudy.saveCurriculum("ending:cavalo-canto",{at:0,doneAt:Date.now()});onlineRoom.room=null;return guideDone("ending","cavalo-canto");}),true);
    kept.done.push("bispo-canto","cavalo-canto");kept.done.sort();
    // Saiu da conta: o estudo é o mesmo.
    const key=await page.evaluate(()=>[onlineRoom.config.url+"|"+onlineRoom.session.userId]);
    await page.evaluate(()=>{onlineRoom.session=null;});await page.waitForTimeout(300);assert.deepEqual(await state(),kept);

    // A 1.0.1 guardava em separado o que era estudado com a conta. Entra uma vez no do aparelho; o registro antigo fica como estava.
    const old=await page.evaluate(async([account])=>{
      const installation=JSON.parse(localStorage.getItem("lcIdentityScopeV1")).installation,owner={installation,kind:"account",key:account},now=Date.now(),day=trainingDate(now);
      const note=(id,title,updatedAt)=>({id:id.repeat(32),title,fen:new Chess().fen(),note:"",question:"",updatedAt});
      writeSaved("lcNotebook",[note("a","Minha nota nova",now),note("b","Só do aparelho",now)]);
      const [solved,both]=[puzzlePool("all")[40][0],puzzlePool("all")[0][0]];
      const row={revision:7,source:null,value:{schema:1,owner,plan:{trainingMinutes:"40",trainingConfigured:"yes",learnEntry:"path"},curriculum:{"ending:lucena":{at:0,doneAt:now-5e8,lastAt:now-5e8,box:1,due:now+1e8},"ending:dama":{at:0,doneAt:now-9e8,lastAt:now-9e8,box:0,due:now-1e8}}},
        personal:{notebook:[note("a","Minha nota velha",now-1000),note("c","Da conta",now-2000)],repertoire:[{id:"rep-"+"d".repeat(24),title:"Repertório da conta",color:"w",lines:[{id:"rep-"+"e".repeat(24),title:"Linha",moves:["e4","e5"]}]}],
          puzzles:{rating:1500,results:{[solved]:{solved:true,solvedAt:now-1e7,at:now-1e7,theme:"mate",step:1,due:now+1e9},[both]:{solved:false,at:now-1e9,theme:"mate",step:-1,due:1}}},
          library:{"0":{last:4,openedAt:now-1e7,notes:{"2":"da conta"},answered:true,answeredAt:now-1e7}},openings:{"siciliana:base":{ver:1,pr:1,pv:0},"francesa:base":{ver:1,pr:2,pv:1,streak:2,due:now+1e8}},training:{[day]:{endings:2},estragado:1}}};
      await historyStore.studyTransaction("readwrite",state=>historyRequest(state.put(row,"study:i021:lcStudyScopeV1:"+encodeURIComponent(JSON.stringify([installation,"account",account])))));
      return JSON.stringify(row);
    },key);
    const accountRow=()=>page.evaluate(async([account])=>JSON.stringify(await historyStore.studyTransaction("readonly",state=>historyRequest(state.get("study:i021:lcStudyScopeV1:"+encodeURIComponent(JSON.stringify([JSON.parse(localStorage.getItem("lcIdentityScopeV1")).installation,"account",account])))))),key);
    const before=await state();
    await login();await page.waitForFunction(()=>guideDone("ending","lucena"));
    const joined=await state();
    assert.deepEqual(joined.done,[...before.done,"lucena"].sort());assert.equal(joined.puzzles,before.puzzles+1);assert.equal(joined.rating,before.rating,"the rating of who has more puzzles stays");
    assert.deepEqual(joined.notes,["Da conta","Minha nota nova","Só do aparelho"]);assert.deepEqual(joined.repertoires,["Repertório da conta"]);assert.equal(joined.plan,"40");
    assert.deepEqual(await page.evaluate(()=>[openingProgress("siciliana:base").pv,openingProgress("siciliana:base").pr,openingProgress("francesa:base").streak,libraryState["0"].notes["2"],puzzleResult(progressData,puzzlePool("all")[0][0]).solved]),[1,2,2,"da conta",true],"what went further stays");
    assert.equal(await accountRow(),old,"the old record is not touched");
    // De novo, e depois de recarregar: não dobra nem traz de volta o que a pessoa apagou.
    await page.evaluate(()=>writeSaved("lcNotebook",[]));await page.evaluate(()=>{const session=onlineRoom.session;onlineRoom.session=null;onlineRoom.session=session;});await page.waitForTimeout(500);
    await page.reload();await page.evaluate(async()=>{await historyReady;await playerStudy.ensure();});await page.waitForFunction(()=>onlineRoom.session);await page.waitForTimeout(500);
    assert.deepEqual(await state(),{...joined,notes:[]});

    // Memória cheia no meio da junção: a tela fica igual ao que foi gravado e o próximo puzzle salva; o resto entra na próxima vez.
    // Outra aba aberta recebe o que foi juntado, em vez de gravar o repertório velho por cima.
    {
      const {context,page,errors,login}=await signedApp(browser,openWorkspace,base,adminServer(),{stay:true});
      const boot=target=>target.evaluate(async()=>{await historyReady;await playerStudy.ensure();});
      const live=target=>target.evaluate(()=>[progressData,libraryState,repertoires,P].map((value,index)=>JSON.stringify(value)===JSON.stringify(readSaved(["lcPuzzles","lcLibrary","lcRepertoire","lc"][index],null)??value)));
      const save=(target,index)=>target.evaluate(async index=>{const [id,fen,rating,total,tree,theme="mate"]=puzzlePool("all")[index];try{await registerPuzzle({id,fen,rating,total,tree,theme,marks:["correct"],studyAuthority:playerStudy.capture()});return true;}catch(error){return error.message;}},index);
      await boot(page);await login();
      const account=await page.evaluate(()=>onlineRoom.config.url+"|"+onlineRoom.session.userId);
      await page.evaluate(()=>roomLogout());
      await page.evaluate(async([old,account])=>{
        const row=JSON.parse(old),installation=JSON.parse(localStorage.getItem("lcIdentityScopeV1")).installation,owner={installation,kind:"account",key:account};row.value.owner=owner;
        await historyStore.studyTransaction("readwrite",state=>historyRequest(state.put(row,"study:i021:lcStudyScopeV1:"+encodeURIComponent(JSON.stringify([installation,"account",account])))));
        const real=Storage.prototype.setItem;window.memoryBack=()=>{Storage.prototype.setItem=real;};
        Storage.prototype.setItem=function(key,value){if(key==="lcLibrary"){window.memoryFull=true;throw new DOMException("full","QuotaExceededError");}return real.call(this,key,value);};
      },[old,account]);
      const second=await context.newPage();await openWorkspace(second,base);await boot(second);
      await login();await page.waitForFunction(()=>window.memoryFull);await page.waitForTimeout(300);
      assert.deepEqual(await live(page),[true,true,true,true],"what the screens use is what was saved");
      await page.evaluate(()=>memoryBack());assert.equal(await save(page,60),true,"the next puzzle is saved in the same visit");
      await page.reload();await boot(page);await page.waitForFunction(()=>guideDone("ending","lucena")&&libraryState["0"]?.notes?.["2"]==="da conta");
      await second.waitForFunction(()=>repertoires.length===1);assert.deepEqual(await live(second),[true,true,true,true],"the other tab gets what was joined");
      assert.equal(await save(second,61),true);
      await second.evaluate(()=>storeRepertoires([...repertoireItems(),{id:"rep-"+"f".repeat(24),title:"Da outra aba",color:"b",lines:[]}]));
      await page.reload();await boot(page);assert.deepEqual(await page.evaluate(()=>repertoireItems().map(group=>group.title).sort()),["Da outra aba","Repertório da conta"]);
      assert.deepEqual(errors,[]);await context.close();
    }

    // Uma cópia de segurança feita na 1.0.1 com a conta aberta volta em qualquer aparelho, com o que estava na conta.
    const restored=await page.evaluate(async old=>{
      const row=JSON.parse(old);delete row.personal.training.estragado;const values={lcStudyScope:row.value,lcStudyPersonal:{schema:1,owner:row.value.owner,data:row.personal},lcNotebook:null,lcPuzzles:null,lc:null,lcLibrary:null,lcRepertoire:null};
      const file=validateLocalBackupFile(JSON.stringify({app:"Lance Certo",format:1,created:new Date().toISOString(),values:{...Object.fromEntries(DATA_KEYS.filter(key=>key!=="lcEnglish").map(key=>[key,key==="lch"?[]:null])),...values}}));
      await restoreData(file.values,await (await requireSavedHistory()).revision());
      return [readSaved("lcNotebook",[]).map(item=>item.title).sort(),readSaved("lcPuzzles",{}).rating,Object.keys(readSaved("lcPuzzles",{}).results).length,guideDone("ending","lucena"),guideDone("ending","torre")];
    },old);
    assert.deepEqual(restored,[["Da conta","Minha nota velha"],1500,2,true,false]);
    // Estudou com o relógio um ano adiantado e depois acertou: as revisões aparecem agora, e não daqui a um ano. O que está certo não muda.
    const clock=await page.evaluate(async()=>{
      const now=Date.now(),year=365*864e5;
      await playerStudy.saveCurriculum("ending:lucena",{at:0,doneAt:now+year,lastAt:now+year,box:1,due:now+year+7*864e5},playerStudy.capture());
      await playerStudy.saveCurriculum("ending:vancura",{at:0,doneAt:now,lastAt:now,box:1,due:now+7*864e5},playerStudy.capture());
      const data={results:{a:{solved:true,theme:"mate",step:1,due:now+year},b:{solved:true,theme:"mate",step:3,due:now+180*864e5},c:{solved:false,theme:"mate",step:-1,due:now-1}}};
      return [guideDueList().map(study=>study.id).filter(id=>["lucena","vancura"].includes(id)),duePuzzleIds(data).map(([id])=>id).sort(),reviewDue(undefined),reviewDue(null)];
    });
    assert.deepEqual(clock,[["lucena"],["a","c"],false,false]);
    assert.deepEqual(errors,[]);await context.close();
    console.log("Estudo com conta: salva sem conferência e sem internet, continua à vista, tutor ligado, registro antigo juntado uma vez, cópia antiga aceita.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
