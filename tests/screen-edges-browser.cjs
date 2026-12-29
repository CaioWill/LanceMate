// SPDX-License-Identifier: AGPL-3.0-only
// Deitado: a tela usa as laterais, só o que a câmera cobre se afasta, e a pessoa pode ajustar cada lado. A câmera é imitada.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let seen=0;
  const camera=(where,width,height)=>where==="left"?{left:31.6,right:0,spots:[[8.2,180.3,31.6,203.7]]}:where==="right"?{left:0,right:31.6,spots:[[width-31.6,135.3,width-8.2,158.7]]}:where==="top"?{left:0,right:0,spots:[[180.3,8.2,203.7,31.6]]}:{left:0,right:0,spots:[]};
  const open=async(width,height,where,prefs)=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,url);
    await page.evaluate(p=>{Object.assign(prefs,p);applyPrefs();},prefs||{});
    const turn=async(width,height,where)=>{await page.setViewportSize({width,height});await page.evaluate(edges=>lanceEdges(edges),camera(where,width,height));await page.waitForTimeout(60);};
    await turn(width,height,where);
    const shot=name=>photos&&page.screenshot({path:photos+"/lado-"+name+".png"});
    return {context,page,errors,turn,shot};
  };
  // Nada que se lê ou se toca passa por baixo da câmera, em nenhuma altura da rolagem.
  const under=(page,extra=0)=>page.evaluate(async extra=>{
    const area=document.querySelector("#appMain"),bad=new Set(),spots=screenEdges.device.spots,hit=r=>r.width>0&&r.height>0&&spots.some(([l,t,w,b])=>r.left<w-extra&&r.right>l+extra&&r.top<b&&r.bottom>t);
    for (let top=0;;top+=90) {
      area.scrollTop=top;await new Promise(requestAnimationFrame);
      for (const node of document.querySelectorAll("#appMain :is(button,select,input,textarea,summary,.sq,a),#appNav button,#appHeader button")) if (node.checkVisibility?.({visibilityProperty:true})!==false&&hit(node.getBoundingClientRect())) bad.add("controle "+(node.id||node.className||node.textContent.slice(0,20)));
      const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT);let text;
      while ((text=walker.nextNode())) {if (!text.data.trim()||text.parentElement.closest("[hidden],.sr-only")||text.parentElement.checkVisibility?.({visibilityProperty:true})===false) continue;const range=document.createRange();range.selectNodeContents(text);for (const r of range.getClientRects()) if (hit(r)) bad.add("texto "+text.data.trim().slice(0,30));}
      if (area.scrollTop+area.clientHeight>=area.scrollHeight-1||top>5000) break;
    }
    area.scrollTop=0;return [...bad];
  },extra);
  const SCREENS={aprender:()=>{selectTab("aprender");},explorar:()=>{selectTab("aprender");document.querySelector("[data-learn-mode=explore]").click();},jogar:()=>{selectTab("jogar");},"configurações":()=>{settingsPages.open("settingsLook");},partida:()=>{selectTab("jogar");mode="2p";timeChoice=[3,2];newGame();},laboratorio:()=>{selectTab("aprender");openLearn("lab");openStudio();},mais:()=>{selectTab("more");}};
  const parts=[], part=work=>parts.push(work);
  try {
    for (const [textSize,palette,language] of [["normal","oceano","pt-BR"],["extra","cobre","es"]]) part(async()=>{
      const {context,page,errors,turn,shot}=await open(832,339,"left",{textSize,palette,language});
      for (const name of Object.keys(SCREENS)) {
        await page.evaluate("("+SCREENS[name]+")()");await page.waitForTimeout(80);
        for (const where of ["left","right","none"]) {
          await turn(832,name==="partida"||name==="laboratorio"?369:339,where);
          assert.deepEqual(await under(page),[],[name,where,textSize].join(" "));seen++;
          const wide=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector("#appMain").getBoundingClientRect().width/innerWidth]);assert(wide[0]<=0,name+" passa de lado");
          if (textSize==="normal") await shot([name,where].join("-"));
        }
        // De volta ao retrato, nada do lado sobra.
        await turn(384,780,"top");assert.deepEqual(await page.evaluate(()=>[document.documentElement.hasAttribute("data-edges"),document.documentElement.style.getPropertyValue("--edge-left"),document.querySelector("#appMain").style.paddingLeft]),[false,"",""],name);await turn(832,339,"left");
      }
      assert.deepEqual(errors,[]);await context.close();
    });
    part(async()=>{
      // O ajuste de quem usa: limites, prévia, efeito na hora, volta ao automático e depois de fechar o app.
      const {context,page,errors,turn,shot}=await open(832,339,"left",{palette:"oceano"});
      await page.evaluate(()=>settingsPages.open("screenEdgesTitle"));
      const state=()=>page.evaluate(()=>({near:document.querySelector("#edgeNear").textContent,far:document.querySelector("#edgeFar").textContent,rooms:screenEdges.rooms(),auto:document.querySelector("#edgeAuto").disabled,less:document.querySelector('[data-edge=near][data-step="-"]').disabled,saved:localStorage.getItem("lcScreenEdges")}));
      const first=await state();assert.deepEqual([first.near,first.far,first.auto,first.less],["40","0",true,true]);await shot("ajuste-automatico");
      const press=selector=>page.locator(selector).tap();
      for (let i=0;i<3;i++) await press('[data-edge="far"][data-step="+"]');await press('[data-edge="near"][data-step="+"]');
      const own=await state();assert.deepEqual([own.near,own.far,own.auto,own.rooms],["44","12",false,{left:44,right:12}]);await shot("ajuste-meu");
      const painted=await page.evaluate(()=>{const p=document.querySelector(".edge-phone"),w=[...p.querySelectorAll(".edge-room")].map(n=>n.getBoundingClientRect().width/p.clientWidth);return w.map(v=>Math.round(v*832));});assert(Math.abs(painted[0]-44)<=2&&Math.abs(painted[1]-12)<=2,JSON.stringify(painted));
      for (let i=0;i<20;i++) if (await page.locator('[data-edge="near"][data-step="+"]').isEnabled()) await press('[data-edge="near"][data-step="+"]');assert.equal((await state()).near,"72");assert.deepEqual(await under(page),[]);
      for (let i=0;i<20;i++) if (await page.locator('[data-edge="near"][data-step="-"]').isEnabled()) await press('[data-edge="near"][data-step="-"]');assert.equal((await state()).near,"40","nunca menos que a câmera");
      // O lado da câmera acompanha a câmera quando o aparelho gira para o outro lado.
      await turn(832,339,"right");assert.deepEqual((await state()).rooms,{left:12,right:40});assert.deepEqual(await under(page),[]);
      await turn(384,780,"top");assert.equal((await state()).near,"40");await shot("ajuste-em-pe");await turn(832,339,"right");
      await page.reload();await openWorkspace(page,url);await turn(832,339,"left");assert.deepEqual(await page.evaluate(()=>screenEdges.rooms()),{left:40,right:12});
      await page.evaluate(()=>settingsPages.open("screenEdgesTitle"));await press("#edgeAuto");const back=await state();assert.deepEqual([back.near,back.far,back.auto],["40","0",true]);
      await page.evaluate(()=>localStorage.setItem("lcScreenEdges",'{"near":"9e9","far":-5,"told":1}'));await page.reload();await openWorkspace(page,url);assert.deepEqual(await page.evaluate(()=>screenEdges.own),{near:null,far:null,told:false},"valor estranho não entra");
      assert.deepEqual(errors,[]);await context.close();
    });
    part(async()=>{
      // A dica: espera a partida, aparece uma vez, leva direto ao ajuste, e não volta a cada giro.
      const {context,page,errors,turn,shot}=await open(384,780,"top",{palette:"oceano"}),hint=page.locator("#edgesNotice");
      await page.evaluate(()=>{selectTab("jogar");mode="2p";timeChoice=[3,2];newGame();});await turn(832,369,"left");await page.waitForTimeout(1200);assert.equal(await hint.count(),0,"nunca sobre a partida");assert.equal(await page.evaluate(()=>screenEdges.own.told),false);
      await turn(384,780,"top");await page.reload();await openWorkspace(page,url);await page.evaluate(()=>selectTab("aprender"));
      await turn(832,339,"left");await hint.waitFor();await shot("dica");assert.deepEqual(await under(page),[]);
      const box=await hint.boundingBox();assert(box.x>=8&&box.x+box.width<=824&&box.y>=339/2&&box.y+box.height<=339,"embaixo, longe do título e das abas");
      await hint.locator(".app-notice-open").tap();await page.locator("#screenEdgesTitle").waitFor();assert.equal(await page.evaluate(()=>[tab,screenEdges.own.told].join()),"config,true");
      for (const [w,h,where] of [[384,780,"top"],[832,339,"right"],[384,780,"top"],[832,339,"left"]]) {await turn(w,h,where);await page.waitForTimeout(800);assert.equal(await hint.count(),0,"uma vez só");}
      assert.deepEqual(errors,[]);await context.close();
    });
    part(async()=>{
      // Tablet, sem câmera na lateral: nada muda, e quem quiser ajusta os dois lados.
      const {context,page,errors,turn}=await open(1280,800,"none");await page.evaluate(()=>selectTab("aprender"));assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute("data-edges")),false);await page.waitForTimeout(900);assert.equal(await page.locator("#edgesNotice").count(),0);
      await page.evaluate(()=>settingsPages.open("screenEdgesTitle"));await page.locator('[data-edge="near"][data-step="+"]').tap();assert.deepEqual(await page.evaluate(()=>screenEdges.rooms()),{left:4,right:0});await turn(800,1280,"none");assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute("data-edges")),false);assert.deepEqual(errors,[]);await context.close();
    });
    for (const [width,height,where,textSize] of [[384,780,"top","normal"],[320,640,"none","extra"],[832,339,"left","normal"],[832,339,"right","extra"],[800,1280,"none","normal"]]) part(async()=>{
      // Aprender rolado até o fim: a última linha e o último botão ficam acima do menu flutuante.
      const {context,page,errors,shot}=await open(width,height,where,{textSize,navStyle:"floating"});
      for (const name of ["aprender","explorar"]) {
        await page.evaluate("("+SCREENS[name]+")()");await page.waitForTimeout(80);
        const last=await page.evaluate(async()=>{const area=document.querySelector("#appMain");area.scrollTop=area.scrollHeight;await new Promise(requestAnimationFrame);const nav=document.querySelector("#appNav").getBoundingClientRect(),limit=nav.width>innerWidth*.5?nav.top:innerHeight;let low=0,what="";for (const node of area.querySelectorAll("button,p,h1,h2,h3,strong,small,span,a")) {if (!node.getClientRects().length||node.closest(".sr-only,#quickPlay")) continue;const r=node.getBoundingClientRect();if (r.height&&r.bottom>low) {low=r.bottom;what=node.textContent.trim().slice(0,40);}}return {low,limit,what};});
        assert(last.low<=last.limit+1,[name,width,textSize,JSON.stringify(last)].join(" "));if (name==="aprender") await shot("fim-"+width+"-"+textSize);
      }
      assert.deepEqual(errors,[]);await context.close();
    });
    for (const [where,textSize] of [["left","normal"],["right","extra"]]) part(async()=>{
      // Inglês, frase para escrever, com o teclado aberto: sobra pouca altura, e o campo e o botão continuam alcançáveis, fora da câmera.
      const {studied}=require("./english-states.cjs"),{inCourse}=require("./english-page.cjs"),errors=[];
      const context=await browser.newContext({viewport:{width:832,height:339},hasTouch:true,isMobile:true,reducedMotion:"reduce",serviceWorkers:"block"});
      await context.addInitScript(([d,textSize])=>{if(!localStorage.t_ingles){localStorage.t_ingles=1;localStorage.lcEnglish=d;localStorage.lcCourse='"english"';localStorage.lcPrefs=JSON.stringify({appearance:"light",textSize});}window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};},[JSON.stringify({...studied(),began:true,ses:{title:"Prova",at:Date.now(),i:0,hit:{},add:0,res:[],st:"ask",try:0,items:[{k:"rev",id:"1.D19",m:"escrever"},{k:"rev",id:"3.B12",m:"escrever"}]}}),textSize]);
      const page=inCourse(await context.newPage()),app=page.app;page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
      await page.goto(new URL("raw/english.html",url).href);await page.locator("[data-a=focus]").first().click();await page.locator(".en-bar").waitFor();
      const spot=height=>({...camera(where,832),spots:[where==="left"?[8.2,180.3,31.6,203.7]:[800.4,135.3,823.8,158.7]].filter(([,top])=>top<height)});
      for (const height of [339,172]) {
        await app.setViewportSize({width:832,height});await app.evaluate(edges=>lanceEdges(edges),spot(height));await page.waitForTimeout(150);
        const field=page.locator("textarea,input[type=text],input:not([type])").first();await field.tap();await field.fill("My wife has just gotten home");
        const box=await field.evaluate(node=>{const r=node.getBoundingClientRect(),f=window.frameElement?.getBoundingClientRect()||{left:0,top:0};return [r.left+f.left,r.right+f.left,r.top+f.top,r.bottom+f.top];});
        assert(!spot(height).spots.length||(where==="left"?box[0]>=31.6:box[1]<=800.4),JSON.stringify([where,height,box]));assert(box[2]>=0&&box[2]<height-20,"o campo aparece com o teclado: "+JSON.stringify([height,box]));
        const bad=await page.evaluate(([l,t,w,b])=>[...document.querySelectorAll("button,textarea,input,h1,h2,p,strong")].filter(node=>node.checkVisibility()&&(()=>{const r=node.getBoundingClientRect(),f=window.frameElement?.getBoundingClientRect().left||0;return r.width>0&&r.left+f<w&&r.right+f>l&&r.top<b&&r.bottom>t;})()).map(node=>node.className||node.textContent.slice(0,20)),camera(where,832).spots[0]);
        assert.deepEqual(bad,[],where+" "+height);
        if (photos) await app.screenshot({path:photos+"/lado-ingles-"+where+"-"+height+".png"});
      }
      await app.setViewportSize({width:832,height:339}); // the keyboard went down
      await page.locator("[data-a=dunno]").first().click();await page.locator(".en-res .en-t").first().waitFor();assert.deepEqual(errors,[]);await context.close();
    });
    // The device turns while the app is still opening: before, that was "Não foi possível inicializar o aplicativo".
    part(async()=>{
      const context=await browser.newContext({viewport:{width:832,height:384},serviceWorkers:"block"}),page=await context.newPage();
      await page.route("**/core/screen-edges-card.js",async route=>{const answer=await route.fetch();await route.fulfill({response:answer,body:await answer.text()+'\n;dispatchEvent(new Event("resize"));'});});
      await page.goto(process.env.LANCE_TEST_URL);await page.waitForFunction(()=>document.documentElement.dataset.startup===undefined||document.documentElement.dataset.startup==="failed",null,{timeout:20000});
      assert.equal(await page.evaluate(()=>document.documentElement.dataset.startup),undefined,"o app não abriu");await context.close();
    });
    await Promise.all([0,1,2].map(async()=>{while (parts.length) await parts.shift()();}));
    console.log("Laterais: "+seen+" telas deitadas com a câmera dos dois lados e sem câmera, ajuste, dica única, inglês com teclado, tablet e fim da rolagem de Aprender.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
