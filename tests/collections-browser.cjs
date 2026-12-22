const {goToAppTab,openSettings,openWorkspace,openLearnSection}=require("./navigation-helpers.cjs");
/* SPDX-License-Identifier: AGPL-3.0-only */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const asset=name=>path.join(__dirname,"../app/collections",name+".json");
const puzzlePack="taticas-lichess-v1", gamesPack="xadrez-classico-v1";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const context=await browser.newContext();
  const page=await context.newPage(),errors=[];
  page.on("pageerror",error=>errors.push(error));
  const openCenter=async()=>{
    await goToAppTab(page,"aprender");
    await openLearnSection(page,"collections");
  };
  const card=(heading)=>page.locator("#collectionList article").filter({hasText:heading});
  try {
    await openWorkspace(page,base);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await openCenter();
    const tactics=card("Táticas do Lichess"), games=card("Xadrez clássico");
    const bad=fs.readFileSync(asset(puzzlePack));
    bad[8]^=1;
    await page.route("**/collections/"+puzzlePack+".json",route=>route.fulfill({contentType:"application/json",body:bad}));
    await tactics.getByRole("button",{name:"Baixar"}).click();
    await page.waitForFunction(()=>document.querySelector("#collectionNotice").textContent.includes("SHA-256 falhou"));
    assert.equal(await page.evaluate(key=>localStorage.getItem("lcCollection:"+key),puzzlePack),null);
    await page.unroute("**/collections/"+puzzlePack+".json");
    await tactics.getByRole("button",{name:"Baixar"}).click();
    await tactics.getByRole("button",{name:"Abrir"}).waitFor();
    await games.locator("input").setInputFiles(asset(gamesPack));
    await games.getByRole("button",{name:"Abrir"}).waitFor();

    await context.setOffline(true);
    await page.reload();
    await openCenter();
    await tactics.getByRole("button",{name:"Abrir"}).click();
    assert.equal(await page.locator("#filterCollection").inputValue(),puzzlePack);
    const selected=await page.evaluate(()=>puzzlePool()[0][2]);
    await page.locator("#filterMinRating").fill("2000");
    await page.locator("#filterMaxRating").fill("1999");
    await page.locator('[data-level="random"]').click();
    await page.getByText(/Informe uma faixa válida de rating/).waitFor();
    await page.locator("#filterMinRating").fill(String(selected));
    await page.locator("#filterMaxRating").fill(String(selected));
    await page.locator('[data-level="random"]').click();
    assert.equal(await page.evaluate(()=>puzzle.rating),selected);
    const id=await page.evaluate(()=>puzzle.id);
    assert(await page.evaluate(puzzleId=>collectionItems("puzzles").some(entry=>entry[0]===puzzleId),id));
    const complete=async()=>{
      while (!await page.evaluate(()=>puzzle.done)) {
        await page.waitForFunction(()=>!lock);
        await page.evaluate(()=>{
          const key=Object.keys(puzzle.node)[0];
          submitMove(g.moves({verbose:true}).find(move=>moveCode(move)===key));
        });
      }
    };
    await complete();
    const initial=await page.evaluate(()=>({rating:progressData.rating,attempt:progressData.results[puzzle.id]}));
    assert(initial.attempt.due>Date.now());
    await page.evaluate(()=>{progressData.results[puzzle.id].due=1;writeSaved("lcPuzzles",progressData);});
    await page.locator("#backToLearnList").click();
    await page.getByRole("button",{name:/Revisar puzzles/}).click();
    assert.equal(await page.evaluate(()=>puzzle.id),id);
    await complete();
    assert.equal(await page.evaluate(()=>progressData.rating),initial.rating);
    assert.equal(await page.evaluate(()=>progressData.results[puzzle.id].step),initial.attempt.step+1);
    assert.equal(await page.evaluate(()=>trainingTotals().today.counts.puzzles),2);

    const acceptedMate=await page.evaluate(()=>{
      const fen="7k/5Q2/7K/8/8/8/8/8 w - - 0 1";
      const mates=new Chess(fen).moves({verbose:true}).filter(move=>move.san.endsWith("#"));
      if (mates.length<2) return false;
      openLearn("puzzles");
      startPuzzle({id:"qMate",fen,rating:1000,total:1,tree:{[moveCode(mates[0])]:null},theme:"mate"});
      submitMove(mates[1]);
      return puzzle.done&&g.in_checkmate()&&puzzle.marks[0]==="correct";
    });
    assert(acceptedMate,"O motor de regras deve aceitar um segundo mate legal fora da árvore cadastrada.");

    await page.evaluate(()=>{
      const fen="7k/8/5K2/8/8/8/5Q2/8 w - - 0 1";
      startPuzzle({id:"alternate-in-two",fen,rating:1500,total:2,
        tree:{f6f7:["h8h7",{f2h4:null}]},theme:"mate"});
      submitMove(g.moves({verbose:true}).find(move=>move.san==="Qa7"));
    });
    await page.waitForFunction(()=>!lock&&g.history().length===2);
    assert.deepEqual(await page.evaluate(()=>g.history()),["Qa7","Kg8"]);
    await complete();
    assert.deepEqual(await page.evaluate(()=>[g.in_checkmate(),puzzle.marks]),[true,["correct","correct"]]);

    await goToAppTab(page,"aprender");
    await openLearnSection(page,"masters");
    await page.locator("#libraryTopic").selectOption("endgames");
    await openCenter();
    await games.getByRole("button",{name:"Abrir"}).click();
    assert.equal(await page.locator("#libraryTopic").inputValue(),"all");
    await page.locator("#libraryTopic").selectOption("attack");
    await page.getByRole("button",{name:/Réti × Tartakower/}).click();
    await page.locator("#libraryExercise").click();
    await page.evaluate(()=>submitMove(g.moves({verbose:true}).find(move=>move.san==="Qd8+")));
    await page.getByText("Você encontrou o lance da partida.",{exact:false}).waitFor();
    const exerciseStart=await page.evaluate(()=>g.fen());
    await page.locator("#watchSolution").click();
    for (const san of ["Qd8+","Kxd8","Bg5+"]) {
      await page.locator("#guidedNext").click();
      assert.equal(await page.evaluate(()=>g.history().at(-1)),san);
    }
    assert.match(await page.locator("#msg").textContent(),/alinhamentos escondidos/);
    await page.locator("#studyBranch").click();
    assert.equal(await page.evaluate(()=>g.fen()),exerciseStart);
    await page.locator("#studyBookmark").click();
    await page.locator("[data-step=end]").click();
    assert(await page.evaluate(()=>g.in_checkmate()));
    for (const [language,opening,question] of [
      ["en",/The game begins with the Caro–Kann/,/Which move draws Black’s king/],
      ["es",/La partida comienza con la Caro–Kann/,/Qué jugada atrae al rey negro/]
    ]) {
      await openSettings(page);
      await page.locator('[data-pref="language"]').selectOption(language);
      await openCenter();
      await page.locator('[data-collection="'+gamesPack+'"] [data-collection-action="open"]').click();
      await page.getByRole("button",{name:/Réti × Tartakower/}).click();
      await page.locator("#libraryChapters summary").click();
      await page.locator('[data-chapter="0"]').click();
      const passage=page.locator('.study-tools p span[lang="'+language+'"]');
      assert.match(await passage.first().textContent(),opening);
      await page.locator("#libraryExercise").click();
      assert.match(await passage.last().textContent(),question);
    }
    await openSettings(page);
    await page.locator('[data-pref="language"]').selectOption("pt-BR");
    await openCenter();
    await games.getByRole("button",{name:"Remover coleção"}).click();
    await page.locator("#collectionNotice").getByText("Coleção removida. Seu progresso foi preservado.").waitFor();
    assert.equal(await page.evaluate(key=>localStorage.getItem("lcCollection:"+key),gamesPack),null);
    assert(await page.evaluate(()=>Object.keys(libraryState).some(key=>key.includes("reti-tartakower"))));
    for (const [language,heading,install,rejected,verified,removed] of [
      ["en","Classic chess · Double check","Install from file","The file size does not match this collection.",
        "Classic chess · Double check installed and verified.","Collection removed. Your progress was kept."],
      ["es","Ajedrez clásico · Jaque doble","Instalar archivo","El tamaño del archivo no coincide con el de esta colección.",
        "Ajedrez clásico · Jaque doble: instalación y verificación completadas.","Colección eliminada. Se ha conservado tu progreso."]
    ]) {
      await openSettings(page);
      await page.locator('[data-pref="language"]').selectOption(language);
      await openCenter();
      assert.equal(await page.locator("#learnMenu").getAttribute("lang"),language);
      const localizedGames=page.locator('[data-collection="'+gamesPack+'"]');
      await localizedGames.getByRole("heading",{name:heading}).waitFor();
      await localizedGames.getByRole("button",{name:install}).waitFor();
      await localizedGames.locator("input").setInputFiles({name:"wrong.json",mimeType:"application/json",buffer:Buffer.from("{}")});
      await page.getByText(rejected,{exact:true}).waitFor();
      await localizedGames.locator("input").setInputFiles(asset(gamesPack));
      await page.getByText(verified,{exact:true}).waitFor();
      await localizedGames.locator('[data-collection-action="remove"]').click();
      await page.getByText(removed,{exact:true}).waitFor();
    }
    assert.deepEqual(errors,[]);
    console.log("Coleções: SHA-256 inválido rejeitado, download, importação, reabertura offline, revisão, leitura e remoção verificadas.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
