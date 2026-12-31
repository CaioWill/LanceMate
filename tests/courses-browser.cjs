// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Os dois cursos no mesmo app: trocar sem perder nada, tabuleiro deitado que não vaza para o inglês, menu de baixo que responde na borda e backup dos dois.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{frameOf}=require("./english-page.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",ok=t=>console.log("ok "+t);
const ENGLISH={v:2,began:true,unit:"c5",steps:{c5:6},mode:"escrever",modes:{c5:"escrever"},ses:{title:"Primeiras frases",items:[{k:"new",id:"c5.A1"},{k:"new",id:"c5.A2"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async(width,height,prefs={})=>{
    const context=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:true,isMobile:true,serviceWorkers:"block"});
    await context.addInitScript(value=>{if(!localStorage.getItem("lcPrefs"))localStorage.setItem("lcPrefs",value);},JSON.stringify(prefs));
    await context.addInitScript(()=>localStorage.setItem("lmInkOffered","1"));   // a oferta da caneta é testada em english-ink
    const page=await context.newPage();page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(width+"x"+height+": "+error.message));
    await openWorkspace(page,base);return page;
  };
  const swap=async(page,id)=>{await page.locator("#courseSwitch").click();await page.locator("#courseSheet [data-course="+id+"]").click();};
  const toEnglish=async page=>{await swap(page,"english");const course=await frameOf(page);await course.locator(".en-hero, .en-starts").first().waitFor();return course;};
  const toChess=async page=>{await swap(page,"chess");assert.equal(await page.evaluate(()=>tab),"aprender");};
  const chess=page=>page.evaluate(async()=>{const entries=(await savedHistory()).entries;return {games:entries.map(entry=>(entry.game??entry).mv.join(" ")).sort(),lesson:curriculumProgress(Object.keys(CURRICULUM_LESSONS)[0])?.practiceAt,rating:RT.me,look:[prefs.palette,prefs.navStyle,prefs.textSize]};});
  try{
    for(const [width,height] of [[390,844],[844,390],[800,1280],[1408,880]]){
      const tag=width+"x"+height,page=await open(width,height,{navStyle:width===800?"classic":"floating",palette:"oceano",language:"pt-BR"});
      await page.evaluate(async english=>{
        await importPGN('[Event "A"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0\n',()=>{});await savedHistory();await playerStudy.ensure?.();
        await saveCurriculumProgress(Object.keys(CURRICULUM_LESSONS)[0],{practiceAt:1000,transfer:true,due:Date.now()+3*DAY});
        top.bigSaved.set({lcEnglish:JSON.stringify(english)});
        selectTab("jogar");setup.mode="2p";await startConfiguredGame([0,0]);await fmove("d4");await fmove("d5");
      },ENGLISH);
      const flat=await page.evaluate(()=>document.documentElement.dataset.boardFlat||"");
      assert.equal(Boolean(flat),width>height,tag+": tabuleiro deitado");
      if(flat){
        const board=await page.locator("#board").boundingBox();
        assert(board.height>=height*.9,tag+": o tabuleiro ocupa a altura toda, "+Math.round(board.height)+" de "+height);
      }
      // A partida em andamento fica guardada: abrir o app de novo leva à tela inicial, com a troca de curso no alto.
      await page.waitForTimeout(300);await page.reload();await page.waitForFunction(()=>typeof historyReady!=="undefined");await page.evaluate(()=>historyReady);
      await page.locator('#openMatch [data-open-match="resume"]').waitFor();
      const before=await chess(page);assert.equal(before.lesson,1000,tag);
      // a partida guardada não some ao trocar de curso, e o tabuleiro deitado não muda o topo nem o menu do inglês
      let course=await toEnglish(page);
      const look=await page.evaluate(()=>({flat:"boardFlat" in document.documentElement.dataset,wide:document.documentElement.scrollWidth-innerWidth,palette:document.querySelector("#englishFrame").contentDocument.documentElement.dataset.lmPalette}));
      assert.deepEqual(look,{flat:false,wide:0,palette:"oceano"},tag+": visual do tabuleiro no inglês");
      await course.locator("[data-a=focus]").click();await course.locator("#ans").fill("I live here.");await course.locator("[data-a=check]").click();await course.locator(".en-res h1").waitFor();
      const english=await page.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")).M.done);assert(english["c5.A1"],tag);
      await page.evaluate(()=>window.lanceNativeBack());await toChess(page);
      assert.deepEqual(await chess(page),before,tag+": o xadrez igual depois do inglês");
      await page.locator('#openMatch [data-open-match="resume"]').click();await page.waitForFunction(()=>gameInProgress());
      assert.deepEqual(await page.evaluate(()=>g.history()),["d4","d5"],tag+": a partida continua de onde parou");
      assert.equal(await page.evaluate(()=>document.documentElement.dataset.boardFlat||""),flat,tag);
      await page.waitForTimeout(300);await page.reload();await page.waitForFunction(()=>typeof historyReady!=="undefined");await page.evaluate(()=>historyReady);
      course=await toEnglish(page);assert.deepEqual(await page.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")).M.done),english,tag+": o inglês igual depois do xadrez");
      assert.match(await course.locator(".en-hero").innerText(),/Continuar de onde parou/);
      await page.context().close();ok("troca nos dois sentidos "+tag);
    }

    /* deitado, o menu fica na lateral e a borda da tela também responde, nos dois cursos */
    {
      const page=await open(844,390,{navStyle:"floating",language:"pt-BR"});
      const side=async read=>{for(const name of ["more","jogar|cartoes","analysis|tutor","aprender"]){
        const [chess,english=chess]=name.split("|"),box=await page.locator("#appNav button:visible").evaluateAll((list,names)=>{const b=list.find(node=>names.includes(node.dataset.part||node.dataset.t)).getBoundingClientRect();return b.y+b.height/2;},[chess,english]);
        await page.touchscreen.tap(843,box);await page.waitForTimeout(60);assert([chess,english].includes(await page.evaluate(read)),"borda do lado em "+name);}};
      await side("tab");
      await page.evaluate(english=>top.bigSaved.set({lcEnglish:JSON.stringify({...english,ses:null})}),ENGLISH);await page.evaluate(()=>selectTab("aprender"));await toEnglish(page);
      await side("(b=>b.dataset.part||b.dataset.t)(document.querySelector('#appNav [aria-current=page]'))");
      await page.context().close();ok("menu ao lado, deitado");
    }
    /* menu de baixo: o último ponto da tela e os cantos respondem, nos dois visuais e nos dois cursos */
    for(const navStyle of ["floating","classic"])for(const [width,height] of [[360,780],[800,1280]]){
      const tag=navStyle+" "+width+"x"+height,page=await open(width,height,{navStyle,language:"pt-BR"});
      const edge=async(buttons,read)=>{
        const boxes=await page.locator(buttons).evaluateAll(list=>list.filter(node=>node.getClientRects().length).map(node=>{const box=node.getBoundingClientRect();return {t:node.dataset.part||node.dataset.t,x:box.x+box.width/2,left:box.left,right:box.right,bottom:box.bottom};}));
        assert.equal(boxes.length,4,tag);
        for(const [index,box] of [...boxes.entries()].reverse()){
          await page.touchscreen.tap(box.x,height-1);await page.waitForTimeout(60);
          assert.equal(await page.evaluate(read),box.t,tag+": borda de baixo em "+box.t);
          if(navStyle==="classic"&&(index===0||index===3)){
            await page.touchscreen.tap(boxes[1].x,height-20);await page.waitForTimeout(60);
            await page.touchscreen.tap(index?width-1:0,height-1);await page.waitForTimeout(60);
            assert.equal(await page.evaluate(read),box.t,tag+": canto em "+box.t);
          }
        }
      };
      await edge("#appNav button[data-t]","tab");
      await page.evaluate(english=>top.bigSaved.set({lcEnglish:JSON.stringify({...english,ses:null})}),ENGLISH);await page.evaluate(()=>selectTab("aprender"));await toEnglish(page);
      await edge("#appNav button[data-t]","(b=>b.dataset.part||b.dataset.t)(document.querySelector('#appNav [aria-current=page]'))");
      const bar=await page.locator("#appNav").evaluate(node=>{const box=node.getBoundingClientRect();return [box.left,innerWidth-box.right,innerHeight-box.bottom];});
      assert.equal(bar.every(gap=>gap===0),navStyle==="classic",tag+": "+bar);
      await page.context().close();
    }
    ok("menu de baixo na borda, fixo e flutuante, nos dois cursos");

    /* backup dos dois cursos pela tela, e o da versão 1.0.1, sem inglês */
    {
      const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block",acceptDownloads:true}),page=await context.newPage();page.on("pageerror",error=>errors.push(error.message));
      const settings=async()=>{await page.evaluate(()=>settingsPages.open("settingsAccount"));await page.locator("#backupExport").waitFor();};
      const ready=async()=>{await page.waitForFunction(()=>typeof historyReady!=="undefined"&&typeof ownLook!=="undefined");await page.evaluate(()=>historyReady);};
      await openWorkspace(page,base);
      await page.evaluate(async english=>{
        await importPGN('[Event "B"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1\n',()=>{});await savedHistory();await playerStudy.ensure?.();
        await saveCurriculumProgress(Object.keys(CURRICULUM_LESSONS)[0],{practiceAt:2000,transfer:true,due:Date.now()+3*DAY});
        prefs.palette="cobre";writeSaved("lcPrefs",prefs);top.bigSaved.set({lcEnglish:JSON.stringify({...english,ses:null,reports:[{v:1,id:"r1",curso:"ingles",unidade:"c1",item:"c1.A1",parte:"frase",categoria:"som",trecho:"Eu moro aqui.",esperado:"I live here.",texto:"cortou no fim",versao:"1.2.0",idioma:"pt-BR",data:"2026-12-23T12:00:00.000Z",estado:"guardado"}],cards:{building:{lv:3,due:5,n:3,err:1}}})});
      },ENGLISH);
      await page.reload();await ready();const want=await chess(page),english=await page.evaluate(()=>top.bigSaved.get("lcEnglish"));
      await settings();const waiting=page.waitForEvent("download");await page.locator("#backupExport").click();const file=await (await waiting).path();
      const {readFile}=require("node:fs/promises"),{gunzipSync}=require("node:zlib"),raw=await readFile(file),pack=JSON.parse(raw[0]===31?gunzipSync(raw):raw);
      // Outro aparelho, vazio: volta tudo dos dois cursos.
      const restore=async(name,buffer,target)=>{
        await target.evaluate(()=>settingsPages.open("settingsAccount"));await target.locator("#backupOpen").waitFor();
        await target.locator("#backupOpen").click();await target.locator("#localImport").setInputFiles({name,mimeType:/gz$/.test(name)?"application/gzip":"application/json",buffer});
        const go=target.locator('dialog[open] button[value="restore"]');await go.waitFor({timeout:30000}).catch(async()=>{throw Error("não restaurou: "+await target.locator("#fileStatus").innerText());});
        await Promise.all([target.waitForEvent("load"),go.click()]);
        await target.waitForFunction(()=>typeof historyReady!=="undefined");await target.evaluate(()=>historyReady);
      };
      const other=await (await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"})).newPage();other.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(other,base);await restore("copia.json.gz",raw,other);
      assert.deepEqual(await chess(other),want);assert.deepEqual(JSON.parse(await other.evaluate(()=>top.bigSaved.get("lcEnglish"))),JSON.parse(english));ok("backup restaurado com os dois cursos");
      // O mesmo aparelho, com o inglês aberto e outro progresso: a página do curso não grava o velho por cima do que voltou.
      {
        const was=JSON.parse(english),mine={v:2,began:true,unit:"7",cards:{rent:{lv:4,due:9,n:9,err:0}}},open=()=>other.waitForFunction(()=>typeof appShell!=="undefined"&&!document.documentElement.dataset.startup);assert.notEqual(was.unit,"7");
        await other.evaluate(value=>{top.bigSaved.set({lcEnglish:JSON.stringify(value)});},mine);await other.reload();await open();await toEnglish(other);
        await restore("copia.json.gz",raw,other);await open();
        const now=JSON.parse(await other.evaluate(()=>top.bigSaved.get("lcEnglish")));assert.deepEqual([now.unit,now.cards],[was.unit,was.cards]);ok("backup restaurado com o inglês aberto");
      }

      // O estudo é do aparelho: cópia antiga feita com conta volta em qualquer um. Dono escrito errado ou trocado pela metade, não.
      const refused=await other.evaluate(values=>[
        {...values,lcStudyScope:{...values.lcStudyScope,owner:{...values.lcStudyScope.owner,kind:"account"}}},
        {...values,lcStudyScope:{...values.lcStudyScope,owner:{...values.lcStudyScope.owner,extra:1}}},
        {...values,lcStudyPersonal:{schema:1,owner:{installation:"x",kind:"visitor",key:"y"},data:{}}}
      ].map(value=>{try{playerStudy.prepareBackupRestore(value.lcStudyScope,playerStudy.capture(),value.lcStudyPersonal??null);return false;}catch(error){return error.message==="STUDY_SCOPE_UNAVAILABLE";}}),pack.values);
      assert.deepEqual(refused,[false,true,true]);
      // A 1.0.1 não conhecia o inglês nem as peças próprias: o xadrez volta e o inglês deste aparelho fica.
      const old=structuredClone(pack);for(const key of ["lcEnglish","lcCourse","lcOwnLook"])delete old.values[key];
      await other.evaluate(()=>{top.bigSaved.set({lcEnglish:JSON.stringify({v:2,began:true,unit:"c9"})});});
      await other.evaluate(async()=>{await importPGN('[Event "C"]\n[Result "*"]\n\n1. c4 *\n',()=>{});await savedHistory();});
      await restore("copia.json",Buffer.from(JSON.stringify(old)),other);
      assert.deepEqual(await chess(other),want);assert.equal(JSON.parse(await other.evaluate(()=>top.bigSaved.get("lcEnglish"))).unit,"c9");ok("backup da versão 1.0.1: xadrez volta, inglês fica");
    }
    assert.deepEqual(errors,[]);console.log("Os dois cursos no mesmo app: aprovado.");
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
