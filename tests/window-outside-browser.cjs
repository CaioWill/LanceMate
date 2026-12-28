// SPDX-License-Identifier: AGPL-3.0-only
// Tocar fora fecha só a janela de cima, como o Voltar: devolve o foco, não aciona o que está por baixo e respeita quem prende ou pergunta antes.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let count=0;
  try {
    for (const [width,height,touch] of [[384,780,true],[832,384,true],[1024,768,false]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"}),page=await context.newPage(),errors=[];
      page.setDefaultTimeout(6000);page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,url);
      const where=width+"x"+height,open=()=>page.evaluate(()=>document.querySelectorAll("dialog:modal").length);
      // Um ponto fora da janela de cima e um dentro, longe de botões.
      const spots=()=>page.evaluate(()=>{
        const b=[...document.querySelectorAll("dialog:modal")].at(-1).getBoundingClientRect(),x=(b.left+b.right)/2,y=(b.top+b.bottom)/2;
        const out=[[x,b.top/2,b.top],[x,(b.bottom+innerHeight)/2,innerHeight-b.bottom],[b.left/2,y,b.left],[(b.right+innerWidth)/2,y,innerWidth-b.right]].sort((a,c)=>c[2]-a[2])[0];
        return {out:out.slice(0,2),room:out[2],inside:[b.left+4,b.top+4]};
      });
      const settle=()=>page.waitForTimeout(380);
      const outside=async()=>{const {out,room}=await spots();assert(room>=6,where+": sem espaço fora ("+room+")");if (touch) await page.touchscreen.tap(...out);else await page.mouse.click(...out);await page.waitForTimeout(60);};
      const drag=async(from,to)=>{await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(...to,{steps:4});await page.mouse.up();await page.waitForTimeout(40);};
      // Cada janela: abre, resiste a tocar dentro e a arrastar para fora ou para dentro, e fecha com um toque no fundo.
      const proof=async(name,make,{back,stays=false}={})=>{
        await make();assert.equal(await open()>0,true,where+" "+name+": não abriu");const before=await open();await settle();
        const {out,inside,room}=await spots();if (room<6) return; // tela cheia: não há fora
        await page.evaluate(()=>{window.under=[];for (const type of ["click","pointerup"]) document.querySelector("body > :not(dialog)")&&addEventListener(type,event=>{if (!event.target.closest("dialog")) window.under.push(type);},{capture:true,once:true});});
        await drag(inside,out);assert.equal(await open(),before,where+" "+name+": arrastar para fora fechou");
        await drag(out,inside);assert.equal(await open(),before,where+" "+name+": arrastar para dentro fechou");
        await page.mouse.click(...inside);assert.equal(await open(),before,where+" "+name+": tocar dentro fechou");
        await outside();assert.equal(await open(),stays?before:before-1,where+" "+name+": toque fora");
        assert.deepEqual(await page.evaluate(()=>window.under),[],where+" "+name+": acionou o que está por baixo");
        if (back&&!stays) assert.equal(await page.evaluate(()=>document.activeElement.id||document.activeElement.dataset.network||document.activeElement.dataset.m||document.activeElement.className),back,where+" "+name+": foco");
        count++;
      };
      const closeAll=()=>page.evaluate(()=>{for (const dialog of [...document.querySelectorAll("dialog[open]")].reverse()) dialog.close();});
      if (width<1100) for (const id of ["online","lan"]) {
        await page.evaluate(()=>selectTab("jogar"));
        await proof(id==="online"?"Jogar online":"Rede local",()=>page.locator('#playSetup [data-network="'+id+'"]').click(),{back:id});
        assert.deepEqual(await page.evaluate(()=>[tab,setup.mode]),["jogar",null]);
      }
      if (width<1100) await proof("Nova partida",()=>page.locator('#playSetup [data-m="bot"]').click(),{back:"bot"});
      await proof("Lista de escolha",async()=>{await page.evaluate(()=>{selectTab("config");settingsPages.open("settingsAccess");});await page.locator("[data-pref=textSize]").click();});
      await proof("Seus cursos",()=>page.locator("#courseSwitch").click(),{back:"courseSwitch"});
      await proof("Compartilhar",()=>page.evaluate(()=>openShare()));
      await proof("Fale com a equipe",()=>page.evaluate(()=>helpTeam()));
      await proof("Avisos",()=>page.evaluate(()=>notifications.openCenter?notifications.openCenter():document.querySelector("#navNotices").click()));
      await proof("Temas",async()=>{await page.evaluate(()=>{selectTab("config");settingsPages.open("settingsLook");});await page.locator("[data-appearance-open=palette]").click();});
      await proof("Restaurar aparência",()=>page.locator("#appearanceReset").click(),{back:"appearanceReset"});
      // Camadas: a pergunta sobre outra janela sai sozinha, e a de baixo continua.
      const depth=await page.evaluate(()=>{appWindows.open({title:"De baixo"});window.answer="nada";appAsk({title:"Excluir esta linha?",text:"x",yes:"Excluir"}).then(value=>{window.answer=value;});return document.querySelectorAll("dialog:modal").length;});
      await settle();await outside();assert.equal(await open(),depth-1);assert.equal(await page.evaluate(()=>window.answer),null,"tocar fora nunca confirma");await outside();assert.equal(await open(),0);
      // O segundo toque de um toque duplo não fecha a janela que acabou de abrir.
      await page.evaluate(()=>appWindows.open({title:"Agora"}));await outside();assert.equal(await open(),1,"toque duplo");await settle();await outside();assert.equal(await open(),0);
      // A janela presa não sai.
      await proof("Atualização presa",()=>page.evaluate(()=>{appWindows.open({title:"Presa",locked:true});}),{stays:true});await closeAll();
      // Sair da partida: fora é ficar.
      await page.evaluate(()=>{selectTab("jogar");mode="2p";timeChoice=[0,0];newGame();fmove("e4");confirmExit(gameOptions);});
      await proof("Sair da partida",async()=>{});assert.deepEqual(await page.evaluate(()=>[matchOpen,g.history().length,H.length]),[true,1,await page.evaluate(()=>H.length)]);
      // O que foi escrito pergunta antes; sem texto novo, fecha direto.
      await page.evaluate(()=>{leaveGame();matchOpen=false;selectTab("aprender");openLearn("notebook");editNotebook();});await settle();
      await page.locator("#notebookName").fill("Minha posição");await outside();assert.equal(await open(),2,"pergunta antes de descartar");
      await settle();await outside();assert.equal(await open(),1);assert.equal(await page.locator("#notebookName").inputValue(),"Minha posição");await closeAll();
      await page.evaluate(()=>openSocialDialog("Teste").querySelector(".social-content").innerHTML='<label>Nome<input id="campo"></label>');await settle();await page.locator("#campo").fill("bia");await outside();assert.equal(await open(),2,"janela com campo escrito");
      await settle();await page.locator(".app-ask button",{hasText:"Descartar"}).click();await page.waitForTimeout(60);assert.equal(await open(),0);
      // Teclado: Esc continua valendo.
      await page.evaluate(()=>openShare());await page.keyboard.press("Escape");assert.equal(await open(),0);
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log("Toque fora: "+count+" janelas fecham só a de cima, sem tocar no que está por baixo.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
