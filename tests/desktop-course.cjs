// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Programa de computador: os dois cursos na mesma janela; qualquer outro endereço continua bloqueado, e o microfone é só do inglês.
const assert=require("node:assert/strict"),path=require("node:path"),os=require("node:os");
const {mkdtemp,rm}=require("node:fs/promises");
const {frameOf}=require("./english-page.cjs");
const {_electron:electron}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const CHESS="lance-certo://app/index.html",ENGLISH="lance-certo://app/raw/english.html";
(async()=>{
  const executablePath=process.env.LANCE_ELECTRON;if(!executablePath)throw Error("Informe o Electron em LANCE_ELECTRON.");
  const profile=await mkdtemp(path.join(os.tmpdir(),"lance-course-"));let app;
  try{
    app=await electron.launch({executablePath,args:["--no-sandbox","--ozone-platform=headless","--use-fake-device-for-media-stream","--user-data-dir="+profile,path.resolve(__dirname,"../desktop/main.cjs")]});
    const p=await app.firstWindow(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.waitForFunction(()=>typeof historyReady!=="undefined");await p.evaluate(()=>historyReady);assert.equal(p.url(),CHESS);
    assert.equal(await p.evaluate(()=>navigator.mediaDevices.getUserMedia({audio:true}).then(()=>"abriu",e=>e.name)),"NotAllowedError","o xadrez não usa microfone");
    const blocked=async(from,list)=>{
      for(const url of list){
        await p.evaluate(u=>{location.href=u;},url).catch(()=>{});
        await p.waitForTimeout(500);assert.equal(p.url(),from,"deveria bloquear "+url);
      }
    };
    const others=["https://example.com/","lance-certo://app/raw/openings.json","lance-certo://app/core/course.js","lance-certo://app/raw/english.html?x=1","lance-certo://other/index.html","file:///etc/hostname","data:text/html,oi"];
    await blocked(CHESS,others);console.log("ok do xadrez, "+others.length+" endereços bloqueados");
    await p.evaluate(()=>LanceCourse.go("english"));const f=await frameOf(p);assert.equal(f.url(),ENGLISH);await f.locator("[data-a=start][data-m=zero]").click();await f.locator(".en-hero").waitFor();assert.equal(p.url(),CHESS,"o inglês abre dentro do app");
    console.log("ok xadrez para inglês");
    /* microfone: só som, e só no inglês (aparelho falso, nada é gravado) */
    const media=(where,o)=>where.evaluate(o=>navigator.mediaDevices.getUserMedia(o).then(s=>{s.getTracks().forEach(t=>t.stop());return "abriu";},e=>e.name),o);
    assert.equal(await media(f,{audio:true}),"abriu");assert.equal(await media(f,{video:true}),"NotAllowedError");assert.equal(await media(f,{audio:true,video:true}),"NotAllowedError");
    assert.equal(await media(p,{audio:true}),"NotAllowedError","com o inglês aberto, o resto do app continua sem microfone");
    assert.equal(await f.evaluate(()=>EnglishSpeech.can()),true);console.log("ok inglês abre só o microfone");
    /* pacotes: quem baixa é o programa; um arquivo que não está guardado não é entregue */
    const pack=await p.evaluate(async()=>{appPacks.state("fala-en-1");while(!appPacks.state("fala-en-1").known)await new Promise(requestAnimationFrame);return [appPacks.state("fala-en-1").ready,appPacks.state("fala-en-1").got,await fetch("pacotes/fala-en-1/tokens.txt").then(r=>r.status),await appPacks.erase("fala-en-1").then(()=>"ok")];});
    assert.deepEqual(pack,[false,0,404,"ok"]);console.log("ok pacotes pelo programa");
    assert.equal(await f.evaluate(()=>window.open("https://example.com/")===null),true);
    // um endereço de fora nunca abre dentro do curso: fica no lugar ou vira página de erro vazia, e o app continua inteiro
    for(const url of others){
      await p.evaluate(u=>{document.querySelector("#englishFrame").contentWindow.location.replace(u);},url).catch(()=>{});await p.waitForTimeout(300);
      const at=p.frames().filter(x=>x!==p.mainFrame()).map(x=>x.url());assert(at.every(x=>x===ENGLISH||/^chrome-error:/.test(x)||x===""),url+" abriu: "+at);
      if(at[0]!==ENGLISH){await p.reload();await p.waitForFunction(()=>typeof historyReady!=="undefined"&&!document.documentElement.dataset.startup);await frameOf(p);}
    }
    await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>localStorage.getItem("lcCourse")),'"english"',"a escolha fica guardada");
    await p.evaluate(()=>LanceCourse.go("chess"));assert.equal(await p.evaluate(()=>localStorage.getItem("lcCourse")),'"chess"');
    console.log("ok inglês para xadrez");
    assert.deepEqual(errors,[]);console.log("Troca de curso no computador: aprovada.");
  }finally{if(app)await app.close();await rm(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
