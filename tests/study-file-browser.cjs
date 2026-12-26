// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A study that goes by file from one person to another: exported, read, kept, and exported again with the credit.
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),"estudo-"));
  try {
    const person=async(width=390,height=840)=>{
      const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block",acceptDownloads:true}),page=await context.newPage();
      page.errors=[];page.on("pageerror",error=>page.errors.push(error.message));page.setDefaultTimeout(10000);
      await openWorkspace(page,url);await page.evaluate(()=>historyReady);
      page.go=section=>page.evaluate(section=>{selectTab("aprender");openLearn(section);},section);
      page.send=async(opener,name,credit="")=>{
        await opener.click();
        if(credit)await page.locator("#portableStudyAuthor").fill(credit);
        const [download]=await Promise.all([page.waitForEvent("download"),page.locator("dialog[open] [type=submit]").click()]);
        const file=path.join(folder,name);await download.saveAs(file);return file;
      };
      page.receive=async file=>{
        const [chooser]=await Promise.all([page.waitForEvent("filechooser"),page.locator("#portableReaderOpen").click()]);
        await chooser.setFiles(file);
      };
      return page;
    };
    const ana=await person(),bia=await person(320,700);
    await ana.go("notebook");
    await ana.evaluate(async()=>{
      await saveNotebookItems([{id:"a".repeat(32),title:"Peão passado",note:"O rei vai na frente.",question:"Quando avançar?",fen:"8/8/8/4k3/8/4K3/4P3/8 w - - 0 1",updatedAt:Date.now()}],playerStudy.capture());
      await storeRepertoires([{id:"rep-"+"b".repeat(24),title:"Italiana",color:"w",lines:[{id:"rep-"+"c".repeat(24),title:"Principal",moves:["e4","e5","Nf3","Nc6","Bc4"]}]}]);
      renderLearnMenu();
    });
    const note=await ana.send(ana.locator("[data-portable-note]"),"nota.json","Ana");
    await ana.go("repertoire");await ana.locator("[data-repertoire-group]").click();
    const lines=await ana.send(ana.locator("#repPortable"),"linhas.json");

    // The other person finds the door in the notebook, reads first and keeps it.
    await bia.go("notebook");await bia.receive(note);
    const dialog=bia.locator("dialog[open]");
    assert.match(await dialog.innerText(),/Peão passado[\s\S]*O rei vai na frente\.[\s\S]*Ana/);
    assert.equal(await bia.evaluate(()=>notebookItems().length),0,"reading keeps nothing");
    const box=await bia.locator("dialog[open] .portable-actions button").evaluateAll(all=>all.map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,right:r.right,x:r.x};}));
    assert.ok(box.every(b=>b.h>=43.5&&b.x>=0&&b.right<=320),JSON.stringify(box));
    if(process.env.EVIDENCE)await bia.screenshot({path:process.env.EVIDENCE+"/estudo-ler.png"});
    await bia.locator("#portableReaderKeep").click();
    await bia.getByRole("heading",{name:"Peão passado"}).waitFor();
    assert.match(await bia.locator("#notebookStatus").textContent(),/guardado no seu caderno/);
    if(process.env.EVIDENCE)await bia.screenshot({path:process.env.EVIDENCE+"/estudo-guardado.png"});
    await bia.receive(note);await bia.locator("#portableReaderKeep").click();
    await bia.waitForFunction(()=>/já está no seu caderno/.test(document.querySelector("#notebookStatus").textContent));
    assert.equal(await bia.evaluate(()=>notebookItems().length),1,"the same file does not enter twice");

    // Same for lines, from the repertoire; a study of the other kind goes to its own place.
    await bia.receive(lines);await bia.locator("#portableReaderKeep").click();
    await bia.locator("[data-repertoire-study]").waitFor();
    assert.deepEqual(await bia.evaluate(()=>[learnSection,repertoireItems()[0].title,repertoireItems()[0].lines[0].moves.join(" ")]),["repertoire","Italiana","e4 e5 Nf3 Nc6 Bc4"]);
    await bia.locator("[data-repertoire-study]").click();
    assert.equal(await bia.evaluate(()=>CO.personal),true,"the kept line is studied like any other");
    await bia.reload();await bia.evaluate(()=>historyReady);
    assert.deepEqual(await bia.evaluate(()=>[notebookItems().length,repertoireItems().length]),[1,1],"it stays after closing the app");

    // Sent on, the credit is still Ana's; and the third person can keep it too.
    await bia.go("notebook");
    const again=await bia.send(bia.locator("[data-portable-note]"),"de-novo.json");
    await ana.go("notebook");await ana.receive(again);
    assert.match(await ana.locator("dialog[open]").innerText(),/Ana/);
    await ana.locator("#portableReaderKeep").click();
    await ana.waitForFunction(()=>notebookItems().length===2);
    assert.equal(await ana.evaluate(()=>validateNotebook(notebookItems())[0].documentOrigin.ancestors.length),1);

    // A file somebody changed is refused and nothing enters.
    const bad=path.join(folder,"mudado.json");fs.writeFileSync(bad,fs.readFileSync(note,"utf8").replace("O rei vai na frente","O rei fica atrás"));
    await ana.receive(bad);
    await ana.waitForFunction(()=>/integridade/.test(document.querySelector("#portableReaderStatus").textContent));
    assert.equal(await ana.evaluate(()=>notebookItems().length),2);
    assert.deepEqual([...ana.errors,...bia.errors],[]);
    console.log("Estudo por arquivo: exportado, lido, guardado uma vez só, reenviado com o crédito e arquivo mudado recusado.");
  } finally {await browser.close();fs.rmSync(folder,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
