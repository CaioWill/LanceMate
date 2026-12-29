// SPDX-License-Identifier: AGPL-3.0-only
// Celular deitado: nas telas com barra e menu, a barra fica à esquerda, o menu à direita e o meio dos dois fica livre para a câmera.
// Em pé, no tablet, no computador, com tabuleiro ou sem menu, nada muda.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",axe=process.env.LANCE_AXE_SOURCE,photos=process.env.PHOTOS;
const SPOTS={"left":(w,h)=>[8,h/2-12,32,h/2+12],"right":(w,h)=>[w-32,h/2-12,w-8,h/2+12],"canto":(w,h)=>[w-32,8,w-8,32],"baixo":(w,h)=>[8,h-34,32,h-10]};
const camera=(where,w,h)=>{const spot=SPOTS[where]?.(w,h);return {left:spot&&spot[0]<w/2?32:0,right:spot&&spot[0]>w/2?32:0,spots:spot?[spot]:[]};};
const measure=page=>page.evaluate(()=>{
  const box=node=>{const r=node.getBoundingClientRect();return {x:r.left,y:r.top,right:r.right,bottom:r.bottom,w:r.width,h:r.height};}, shown=node=>node.getClientRects().length>0;
  const bar=document.querySelector("#appHeader"),nav=document.querySelector("#appNav"),main=document.querySelector("#englishStage:not([hidden])")||document.querySelector("#appMain"),fab=document.querySelector("#quickPlay");
  const buttons=[...bar.querySelectorAll("button"),...nav.querySelectorAll("button")].filter(shown).map(node=>({id:node.id||node.dataset.part||node.dataset.t,side:bar.contains(node)?"bar":"nav",name:node.getAttribute("aria-label")||node.textContent.trim(),current:node.getAttribute("aria-current"),...box(node)}));
  const spots=screenEdges.device.spots,hit=r=>spots.some(([l,t,w,b])=>r.x<w&&r.right>l&&r.y<b&&r.bottom>t);
  return {rails:document.documentElement.hasAttribute("data-rails"),bar:shown(bar)?box(bar):null,nav:shown(nav)?box(nav):null,main:box(main),fab:!fab.hidden&&getComputedStyle(fab).visibility!=="hidden"?box(fab):null,buttons,covered:buttons.filter(hit).map(b=>b.id),wide:document.documentElement.scrollWidth-innerWidth,W:innerWidth,H:innerHeight};
});
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let seen=0;
  const open=async(width,height,look={},touch=true)=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,url);
    await page.evaluate(p=>{screenEdges.tell();Object.assign(prefs,p);applyPrefs();},look);
    const turn=async(w,h,where)=>{await page.setViewportSize({width:w,height:h});await page.evaluate(edges=>lanceEdges(edges),camera(where,w,h));await page.waitForTimeout(90);};
    return {context,page,errors,turn,end:async()=>{assert.deepEqual(errors,[]);await context.close();}};
  };
  const GO={aprender:()=>selectTab("aprender"),jogar:()=>selectTab("jogar"),analisar:()=>selectTab("analysis"),mais:()=>selectTab("more"),"histórico":()=>selectTab("hist"),conquistas:()=>selectTab("achievements"),ajustes:()=>settingsPages.open("settingsAccount")};
  const go=async(page,name)=>{await page.evaluate("("+GO[name]+")()");await page.waitForTimeout(90);};
  const parts=[];
  for (const [w,h,look] of [[844,390,{navStyle:"floating"}],[568,320,{navStyle:"classic",textSize:"extra",language:"es"}],[932,430,{navStyle:"floating",palette:"oceano",appearance:"dark",language:"en"}]]) parts.push(async()=>{
    const {page,turn,end}=await open(w,h,look);
    await go(page,"aprender");await turn(w,h,"right");
    await page.evaluate(()=>{settingsPages.open("settingsLook");draw();});
    const menu=page.locator('select[data-pref="navStyle"]');
    for(const choice of [look.navStyle==="classic"?"floating":"classic",look.navStyle]){
      await menu.selectOption(choice);
      const view=await page.evaluate(()=>{
        const head=document.querySelector("#appHeader"),nav=document.querySelector("#appNav"),capsule=getComputedStyle(nav,"::before");
        return {left:getComputedStyle(head).borderInlineEndWidth,whole:[head,head.querySelector(".shell-actions")].every(e=>getComputedStyle(e,"::before").content==="none"),
          right:getComputedStyle(nav).borderInlineStartWidth,floating:capsule.content!=="none"&&parseFloat(capsule.left)>0&&parseFloat(capsule.top)>0&&parseFloat(capsule.borderRadius)>20&&capsule.pointerEvents==="none"};
      });
      assert.deepEqual(view,{left:"1px",whole:true,right:choice==="classic"?"1px":"0px",floating:choice==="floating"},choice+" "+w);
    }
    for (const name of Object.keys(GO)) {
      await go(page,name);
      for (const where of ["none","left","right","canto","baixo"]) {
        await turn(w,h,where);const m=await measure(page),tag=[name,where,w].join(" ");seen++;
        assert(m.rails,tag);assert(m.wide<=0,tag+" passa de lado");
        assert(m.bar.x===0&&m.bar.h===h&&m.nav.right===w&&m.nav.h===h,tag+" ocupa a lateral inteira");
        assert(m.main.x>=m.bar.right-1&&m.main.right<=m.nav.x+1&&m.main.y===0&&m.main.bottom===h,tag+" a página fica entre as duas "+JSON.stringify(m.main));
        assert.deepEqual(m.covered,[],tag+" sob a câmera");
        const bar=m.buttons.filter(b=>b.side==="bar"),nav=m.buttons.filter(b=>b.side==="nav");
        assert.deepEqual(bar.map(b=>b.id),["appHeaderBrand","courseSwitch","appTheme","appProfile"],tag);assert.deepEqual(nav.map(b=>b.id),["aprender","jogar","analysis","more"],tag);
        for (const b of m.buttons) assert(b.w>=44&&b.h>=44&&b.name&&b.x>=0&&b.right<=w&&b.y>=0&&b.bottom<=h,tag+" "+JSON.stringify(b));
        for (const list of [bar,nav]) for (let i=1;i<list.length;i++) assert(list[i].y>=list[i-1].bottom,tag+" um sobre o outro");
        assert(bar[1].bottom<h/2&&bar[2].y>h/2,tag+" meio livre");assert.equal(nav.filter(b=>b.current==="page").length,1,tag);
        if (m.fab) assert(m.fab.right<=m.nav.x-8&&m.fab.x>=m.bar.right+8&&m.fab.bottom<=h,tag+" botão redondo "+JSON.stringify(m.fab));
        if (photos&&w===844) await page.screenshot({path:photos+"/laterais-"+name+"-"+where+".png"});
      }
    }
    await page.evaluate(()=>screenEdges.set(48,12));
    await turn(w,h,"left");
    const centered=await measure(page);
    assert.equal(centered.bar.w,64);assert.deepEqual(centered.covered,[]);
    assert.equal(await page.evaluate(()=>screenEdges.rooms().left),48);
    await turn(w,h,"baixo");
    const corner=await measure(page);
    assert(corner.bar.w>64);assert.deepEqual(corner.covered,[]);
    await page.evaluate(()=>screenEdges.set(null,null));
    await turn(w,h,"none");await go(page,"jogar");
    // O toque fora do desenho, até a borda, também vale.
    await page.touchscreen.tap(w-3,(await measure(page)).buttons.find(b=>b.id==="more").y+20);assert.equal(await page.evaluate(()=>tab),"more");
    if (axe) {await page.addScriptTag({path:axe});const bad=await page.evaluate(()=>axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa"]}).then(r=>r.violations.map(v=>v.id+": "+v.nodes.map(n=>n.target).join())));assert.deepEqual(bad,[]);}
    await end();
  });
  parts.push(async()=>{
    // Girar, abrir partida, entrar e sair: só as telas com as duas barras mudam, e nada do lado sobra.
    const {page,turn,end}=await open(390,844);
    const upright=async tag=>{const m=await measure(page);assert(!m.rails&&m.bar.y===0&&m.bar.w===390&&m.nav.bottom<=844&&m.nav.y>700&&m.main.x===0,tag+" "+JSON.stringify(m));};
    await go(page,"aprender");await upright("em pé");
    await turn(844,390,"left");assert((await measure(page)).rails);await turn(844,390,"right");assert((await measure(page)).rails);
    await turn(390,844,"none");await upright("de volta");assert.deepEqual(await page.evaluate(()=>[...document.documentElement.style].filter(name=>name.startsWith("--rail"))),[]);
    // Escrever em pé: o teclado deixa a tela baixa e larga, e a barra não troca de lugar.
    await page.evaluate(()=>{selectTab("jogar");const field=document.createElement("input");field.id="campoDeTeste";document.querySelector("#appMain").append(field);});await turn(600,900,"none");
    await page.focus("#campoDeTeste");await page.setViewportSize({width:600,height:480});await page.waitForTimeout(90);assert(!(await measure(page)).rails,"teclado aberto em pé");
    await page.evaluate(()=>document.querySelector("#campoDeTeste").remove());
    await turn(844,390,"left");
    // Inglês sem começar ainda não tem menu: fica com a barra em cima.
    await page.evaluate(()=>openShellDestination("english"));await page.waitForFunction(()=>document.body.hasAttribute("data-english-first"));await page.waitForTimeout(90);
    const first=await measure(page);assert(!first.rails&&first.bar.w===844&&!first.nav,"sem menu, sem laterais");
    await page.evaluate(()=>openShellDestination("aprender"));await page.waitForTimeout(90);
    // O botão redondo guarda o lado e a altura de quem usa: nada é gravado de novo ao girar, e em pé ele volta ao mesmo ponto.
    const round=async()=>(await measure(page)).fab, saved=()=>page.evaluate(()=>localStorage.getItem("lcQuickPlayLayout"));
    await turn(390,844,"none");await page.evaluate(()=>{localStorage.setItem("lcQuickPlayLayout",JSON.stringify({style:"floating",positions:{portrait:[0,.5],landscape:[0,.4]}}));quickPlayPositions.portrait=[0,.5];quickPlayPositions.landscape=[0,.4];selectTab("aprender");placeQuickPlay();});await page.waitForTimeout(200);
    const before=await round(),kept=await saved();assert(before&&before.x<40,"botão em pé, à esquerda "+JSON.stringify(before));
    for (const where of ["left","right"]) {
      await turn(844,390,where);await page.waitForTimeout(200);const m=await measure(page);
      assert(m.fab&&m.fab.x>=m.bar.right+8&&m.fab.x<m.bar.right+40&&m.fab.w===56&&m.fab.h===56,"botão deitado, do lado escolhido "+JSON.stringify(m.fab));
      await turn(390,844,"none");await page.waitForTimeout(200);assert.deepEqual(await round(),before,"o botão volta ao mesmo ponto em pé");assert.equal(await saved(),kept);
    }
    await turn(844,390,"left");await page.evaluate(()=>{selectTab("jogar");mode="2p";timeChoice=[0,0];newGame();});await page.waitForTimeout(90);
    const board=await page.evaluate(()=>[document.documentElement.hasAttribute("data-rails"),document.documentElement.dataset.boardFlat,getComputedStyle(document.body).paddingLeft,document.querySelector("#appHeader").getClientRects().length]);
    assert.deepEqual(board,[false,"phone","0px",0],"a partida fica como estava");
    await end();
  });
  for (const [w,h,touch] of [[1280,800,true],[1024,768,true],[800,1280,true],[1366,768,false],[1440,500,false],[390,844,true]]) parts.push(async()=>{
    const {page,end}=await open(w,h,{},touch);
    for (const name of ["aprender","jogar","mais"]) {await go(page,name);assert.equal((await measure(page)).rails,false,[w,h,name].join(" "));seen++;}
    await end();
  });
  try {const list=parts.slice(),run=async()=>{for (let part;(part=list.shift());) await part();};await Promise.all([run(),run(),run()]);}
  finally {await browser.close();}
  console.log("OK "+seen+" medições das barras laterais");
})().catch(error=>{console.error(error);process.exit(1);});
