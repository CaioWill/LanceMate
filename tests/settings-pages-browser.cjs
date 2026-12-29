// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Configurações: a lista, cada assunto em sua tela, o Voltar, quem abre um assunto direto, e nenhum botão que só faz a página pular.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,openSettings}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",ok=t=>console.log("ok "+t);
const LIST={chess:["settingsLook","settingsPlay","settingsNotify","settingsAccess","settingsAccount","settingsHelp"],english:["settingsLook","settingsEnglish","settingsNotify","settingsAccess","settingsAccount","settingsHelp"]};
// Um ajuste de cada assunto: tem de aparecer nele e em nenhum outro.
const OWN={settingsLook:'[data-pref="appearance"]',settingsPlay:"#gameDefaults",settingsEnglish:"#englishSize",settingsNotify:"#notifySystem",settingsAccess:'[data-pref="language"]',settingsAccount:"#backupExport",settingsHelp:"#settingsHelpOpen"};
const SIZES=[[320,640,"es","dark","extra","chess"],[390,844,"pt-BR","dark","normal","chess"],[390,844,"pt-BR","light","normal","english"],[800,1280,"en","light","large","english"],[900,600,"es","dark","extra","chess"],[1300,812,"pt-BR","light","normal","chess"],[1300,812,"en","dark","extra","english"]];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async([width,height,language,appearance,textSize,course])=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<1100,serviceWorkers:"block",reducedMotion:"reduce"}),page=await context.newPage();
    page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
    // With an account service open to new accounts, as in the app of Android. With it closed, "Criar conta" leaves as soon as the settings of the service arrive.
    await context.route("**/raw/online.json",route=>route.fulfill({json:{url:"https://fixture.supabase.co",publishableKey:"sb_publishable_test_only_0000000000000",allowSignUp:true,emailSignupCode:true}}));
    await context.addInitScript(()=>{if(!localStorage.t_ingles){localStorage.t_ingles=1;localStorage.lcEnglish=JSON.stringify({v:2,began:true,unit:"c5"});}});
    await openWorkspace(page,base);
    await page.evaluate(([language,appearance,textSize,course])=>{Object.assign(prefs,{language,appearance,textSize});savePrefs();applyPrefs();appShell.setCourse(course);openShellDestination(appShell.home(),"aprender");},[language,appearance,textSize,course]);
    return page;
  };
  const look=page=>page.evaluate(()=>{
    const seen=n=>Boolean(n?.checkVisibility()),panel=document.querySelector("#settings"),main=document.querySelector("#appMain");
    const rows=[...panel.querySelectorAll("[data-settings-target]")].filter(seen);
    return {tab,title:document.querySelector("#ttl").textContent,header:document.querySelector("#appHeaderTitle").textContent,focus:document.activeElement?.id||document.activeElement?.dataset.settingsTarget||"",scroll:Math.round(main.scrollTop),
      rows:rows.map(n=>n.dataset.settingsTarget),marked:rows.filter(n=>n.hasAttribute("aria-current")).map(n=>n.dataset.settingsTarget),
      lines:rows.map(n=>n.querySelector("small")).filter(seen).map(n=>n.textContent),names:Object.fromEntries(rows.map(n=>[n.dataset.settingsTarget,n.querySelector("strong").textContent])),
      small:rows.filter(n=>n.getBoundingClientRect().height<44).length,
      // letra cortada, palavra quebrada no meio ou linha que passa da borda
      cut:rows.filter(n=>[...n.querySelectorAll("strong,small")].some(t=>t.scrollWidth>t.clientWidth+1||t.checkVisibility()&&t.getBoundingClientRect().right>n.getBoundingClientRect().right+1)).length,
      broken:rows.flatMap(n=>[...n.querySelectorAll("strong")]).filter(n=>{const node=n.firstChild,text=node.data,range=document.createRange();return [...text.matchAll(/\S+/g)].some(m=>{range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);return range.getClientRects().length>1;});}).map(n=>n.textContent),
      groups:[...panel.querySelectorAll(".settings-group")].filter(seen).map(n=>n.getAttribute("aria-labelledby")),
      wide:main.scrollWidth-main.clientWidth};
  });
  const back=async(page,way)=>way==="arrow"&&await page.locator("#screenBack").isVisible()?page.locator("#screenBack").click():page.evaluate(()=>lanceNativeBack());
  try{
    const walk=async size=>{
      const [width,,,,,course]=size,tag=size.join(" "),page=await open(size),columns=width>=850,list=LIST[course];
      await openSettings(page);if(course==="english")await page.locator("#englishSize").waitFor({state:"attached"});
      const first=await look(page),names=first.names;
      assert.deepEqual(first.rows,list,tag+": a lista");assert.equal(first.small,0,tag+": linha baixa demais para o dedo");assert.equal(first.cut,0,tag+": texto cortado na lista");assert.deepEqual(first.broken,[],tag+": palavra quebrada no meio");assert(first.wide<=1,tag+": a tela anda para o lado");
      assert.deepEqual(first.groups,columns?["settingsLook"]:[],tag+": o que aparece ao entrar");assert.deepEqual(first.marked,columns?["settingsLook"]:[],tag);
      assert.equal(first.lines.length,columns?0:list.length,tag+": a linha de baixo");assert(first.lines.every(Boolean),tag);
      if(!columns)await page.evaluate(()=>{document.querySelector("#appMain").scrollTop=60;});
      const height=(await look(page)).scroll;
      for(const [index,id] of list.entries()){
        // o clique de verdade rola até a linha; aqui a altura da lista fica onde a pessoa deixou
        await page.locator('[data-settings-target="'+id+'"]').evaluate(n=>n.click());
        const now=await look(page),where=tag+" "+id;
        assert.deepEqual(now.groups,[id],where+": só este assunto na tela");assert.equal(now.scroll,0,where+": começa do alto");assert(now.wide<=1,where+": a tela anda para o lado");
        const mine=await page.evaluate(own=>Object.entries(own).filter(([,selector])=>document.querySelector("#settings "+selector)?.checkVisibility()).map(([key])=>key),OWN);
        assert.deepEqual(mine,[id],where+": cada ajuste em um assunto só");
        if(columns){assert.deepEqual(now.rows,list,where);assert.deepEqual(now.marked,[id],where+": a linha marcada");assert.deepEqual(now.broken,[],where);assert.equal(now.focus,id,where);}
        else{
          assert.deepEqual(now.rows,[],where+": a lista saiu da tela");assert.equal(now.title,names[id],where+": o nome no título");assert.equal(now.header,names[id],where);assert.equal(now.focus,"ttl",where);
          await back(page,index%2?"arrow":"android");const list2=await look(page);
          assert.deepEqual([list2.tab,list2.rows.length,list2.groups.length,list2.scroll,list2.focus],["config",list.length,0,height,id],where+": o Voltar devolve a lista na mesma altura");assert.equal(list2.title,first.title,where);
        }
      }
      await back(page,"android");const left=await page.evaluate(()=>tab);
      assert.equal(left,width>=1100?course==="english"?"english":"aprender":"more",tag+": da lista, o Voltar sai das Configurações");
      await page.context().close();
    };
    await Promise.all([0,1].map(async half=>{for(const [index,size] of SIZES.entries())if(index%2===half)await walk(size);}));
    ok("lista, cada assunto e Voltar em "+SIZES.length+" telas");

    { // a linha de baixo é a escolha de agora
      const page=await open([390,844,"pt-BR","dark","normal","chess"]);await openSettings(page);
      const line=id=>page.locator('[data-settings-target="'+id+'"] small').textContent();
      assert.equal(await line("settingsLook"),"Escuro · Verde LanceMate");assert.equal(await line("settingsAccess"),"Português · Letra normal");assert.equal(await line("settingsNotify"),"Só dentro do app");
      await page.locator('[data-settings-target="settingsAccess"]').click();await page.evaluate(()=>{const change=(key,value)=>{const n=document.querySelector('#settings [data-pref="'+key+'"]');n.value=value;n.dispatchEvent(new Event("change"));};change("textSize","large");change("language","es");});
      assert.deepEqual((await look(page)).groups,["settingsAccess"],"trocar o idioma não tira a pessoa do assunto");assert.equal(await page.locator("#ttl").textContent(),"Accesibilidad e idioma");
      await page.evaluate(()=>lanceNativeBack());assert.equal(await line("settingsAccess"),"Español · Letra grande");
      await page.evaluate(()=>{const n=document.querySelector("#notifyStudyAt");n.value="19:00";n.dispatchEvent(new Event("change"));settingsPages.show("");});assert.equal(await line("settingsNotify"),"Solo dentro de la app · Recordatorio a las 19:00");
      await page.locator("#appTheme").click();assert.equal(await line("settingsLook"),"Claro · Verde LanceMate");
      await page.context().close();ok("a lista mostra a escolha de agora");
    }
    // quem abre um assunto direto de outra tela cai nele; o Voltar passa pela lista e devolve à tela de antes
    for(const size of [[390,844,"pt-BR","light","normal","chess"],[1300,812,"pt-BR","dark","normal","chess"]]){
      const columns=size[0]>=850,tag=size.slice(0,2).join("x"),page=await open(size);
      const falls=async(way,group,then)=>{const now=await look(page);assert.equal(now.tab,"config",tag+" "+way);assert.deepEqual(now.groups,[group],tag+" "+way);if(!columns)assert.equal(await page.evaluate(()=>lanceNativeBack()&&settingsPages.current()),"",tag+" "+way+": para a lista");await page.evaluate(()=>lanceNativeBack());assert.equal(await page.evaluate(()=>tab),then,tag+" "+way+": de volta");};
      for(const [go,id] of [["look","settingsLook"],["chess","settingsPlay"],["voices","settingsPlay"],["notices","settingsNotify"],["access","settingsAccess"],["data","settingsAccount"]]){
        await page.evaluate(go=>{if(tab!=="help")selectTab("help");HELP_GO[go][1]();},go);
        if(go==="voices")assert(await page.evaluate(()=>{const r=document.querySelector("#settingsVoices").getBoundingClientRect();return document.activeElement.id==="settingsVoices"&&r.top>=0&&r.top<innerHeight;}),tag+": as vozes na tela");
        await falls("Ajuda, "+go,id,"help");
      }
      await page.evaluate(()=>{selectTab("analysis");notifications.openCenter();});await page.locator("#noticeAdjust").click();await falls("Ajustar notificações","settingsNotify","analysis");
      for(const [type,id] of [["update","settingsAccount"],["damaged","settingsAccount"],["test","settingsNotify"]]){
        await page.evaluate(type=>{selectTab("analysis");window.LanceNotify={takeOpen:()=>type,dismiss(){},plan(){},shown:()=>0,permission:()=>"granted",post(){}};lanceNoticeOpen();delete window.LanceNotify;},type);await falls("aviso "+type,id,"analysis");
      }
      await page.evaluate(()=>{selectTab("analysis");selectTab("config");settingsPages.open("settingsAccount");});await page.locator("#settingsOpenAccount").click();await page.evaluate(()=>lanceNativeBack());
      let now=await look(page);assert.deepEqual([now.tab,now.groups,now.focus],["config",["settingsAccount"],"settingsOpenAccount"],tag+": a conta devolve ao assunto de onde saiu");
      await page.locator("#settings [data-entry-open=new]").waitFor();await page.evaluate(()=>openPlayerProfile());await page.evaluate(()=>lanceNativeBack());now=await look(page);assert.deepEqual([now.tab,now.groups],["config",["settingsAccount"]],tag+": o perfil também");
      await page.evaluate(()=>{selectTab("more");selectTab("config");});assert.deepEqual((await look(page)).groups,columns?["settingsLook"]:[],tag+": entrar de novo começa pela lista");
      await page.context().close();
    }
    ok("abrir um assunto direto, e o caminho de volta");

    { // girar o tablet com um assunto aberto continua nele
      const page=await open([800,1280,"pt-BR","dark","normal","chess"]);await openSettings(page);await page.locator('[data-settings-target="settingsNotify"]').click();
      await page.setViewportSize({width:1280,height:800});await page.waitForFunction(()=>document.querySelector(".settings-layout").dataset.view==="both");let now=await look(page);assert.deepEqual([now.groups,now.marked,now.rows.length,now.title],[["settingsNotify"],["settingsNotify"],6,"Configurações"]);
      await page.setViewportSize({width:800,height:1280});await page.waitForFunction(()=>document.querySelector(".settings-layout").dataset.view==="page");now=await look(page);assert.deepEqual([now.groups,now.rows,now.title],[["settingsNotify"],[],"Notificações"]);
      await page.context().close();ok("girar o tablet");
    }
    { // as janelas de escolha abrem de qualquer assunto, com a setinha ao lado do título, e não a faixa "Voltar"
      const page=await open([390,844,"pt-BR","dark","normal","chess"]);
      for(const [id,button] of [["settingsLook",'[data-appearance-open="palette"]'],["settingsLook",'[data-appearance-open="board"]'],["settingsLook",'[data-appearance-open="pieces"]'],["settingsPlay","#voicePortuguese"],["settingsPlay","#voiceEnglish"]]){
        await page.evaluate(id=>settingsPages.open(id),id);await page.locator("#settings "+button).click();
        const box=await page.evaluate(()=>{const q=s=>document.querySelector("#appearanceChoiceDialog "+s).getBoundingClientRect(),b=q("#appearanceChoiceBack"),t=q("h2");return {seen:document.querySelector("#appearanceChoiceDialog").checkVisibility(),width:b.width,height:b.height,beside:b.right<=t.left+1&&Math.abs((b.top+b.bottom)/2-(t.top+t.bottom)/2)<=4};});
        assert(box.seen&&box.beside&&box.width>=44&&box.width<=56&&box.height>=44,button+JSON.stringify(box));
        assert.equal(await page.evaluate(()=>lanceNativeBack()),true);assert.equal(await page.evaluate(()=>settingsPages.current()),id,"o Voltar fecha só a janela");
      }
      await page.context().close();ok("janelas de escolha");
    }
    for(const size of [[320,640,"es","light","extra","chess"],[390,844,"pt-BR","dark","normal","chess"],[800,1280,"pt-BR","light","normal","chess"]]){ // Jogar: uma linha por jeito de jogar
      const page=await open(size);await page.evaluate(()=>selectTab("jogar"));
      const rows=await page.evaluate(()=>{const lists=[".playchoice .playrow",".playextra .task"].map(s=>[...document.querySelectorAll("#playSetup "+s)]),q=n=>n.getBoundingClientRect();
        return {count:lists.map(l=>l.length),lines:lists.flat().map(n=>[Math.round(q(n).left),Math.round(q(n).width),Math.round(q(n.querySelector("strong")).left),getComputedStyle(n.querySelector("strong")).fontSize].join()),icons:lists.flat().every(n=>n.querySelector(".taskicon")&&n.lastElementChild.checkVisibility()),fits:lists.flat().every(n=>q(n).height>=56&&n.scrollWidth<=n.clientWidth+1)};});
      assert.deepEqual(rows.count,[7,4]);assert.equal(new Set(rows.lines).size,1,"Jogar "+size+": "+[...new Set(rows.lines)].join(" | "));assert(rows.icons&&rows.fits,JSON.stringify(rows));await page.context().close();
    }
    ok("Jogar em lista");
    { // a regra: botão que só faz a página pular não existe mais nas telas de lista
      const page=await open([390,844,"pt-BR","dark","normal","chess"]);
      const jumps=await page.evaluate(async()=>{
        const found=[],real=Element.prototype.scrollIntoView;
        for(const name of ["config","more","profile","achievements","analysis","community"]){
          selectTab(name);const count=[...document.querySelectorAll("#appMain :is([role=navigation],nav) button")].filter(n=>n.checkVisibility()).length;
          for(let index=0;index<count;index++){
            selectTab(name);const button=[...document.querySelectorAll("#appMain :is([role=navigation],nav) button")].filter(n=>n.checkVisibility())[index];if(!button)continue;
            const before=document.querySelector("#appMain").innerText;let jumped=false;Element.prototype.scrollIntoView=function(...a){jumped=true;return real.apply(this,a);};
            button.click();Element.prototype.scrollIntoView=real;if(jumped&&document.querySelector("#appMain").innerText===before)found.push(name+": "+button.textContent.trim());
          }
        }
        return found;
      });
      assert.deepEqual(jumps,[],"botões que só fazem a página pular");await page.context().close();ok("nenhum botão que só pula na página");
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
