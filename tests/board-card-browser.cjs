// SPDX-License-Identifier: AGPL-3.0-only
// O cartão embaixo do tabuleiro: fim de partida, desistência e aviso do tutor. Um só, nunca sobre as casas, com o tabuleiro na cor normal.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",axe=process.env.LANCE_AXE_SOURCE;
const ROOM={code:"1234567890abcdef12345678",side:"w",status:"over",revision:3,turn:"b",moves:["e2e4","d7d5"],pace:"blitz",clock:{w:176000,b:179000},matchmaking:true,rated:true,occupied:{w:true,b:true},players:{w:{username:"torre_livre"},b:{username:"bispo_azul"}},result:"0-1",reason:"tempo",ratings:{white_before:1204,white_after:1196}};
const where=page=>page.evaluate(()=>{
  const card=document.querySelector("#boardCard");if(!card)return null;
  const b=document.querySelector("#board").getBoundingClientRect(),c=card.getBoundingClientRect(),light=document.querySelector(".board-card-light").getBoundingClientRect(),panel=document.querySelector(".board-card-panel");
  const over=Math.max(0,Math.min(b.right,c.right)-Math.max(b.left,c.left))*Math.max(0,Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top));
  return {over,where:card.dataset.where,gap:c.top-b.bottom,side:c.left-b.right,cut:c.bottom>innerHeight+1||c.right>innerWidth+1||c.left<-1,lit:Math.max(Math.abs(light.left-b.left),Math.abs(light.top-b.top),Math.abs(light.width-b.width),Math.abs(light.height-b.height)),
    hidden:panel.scrollHeight-panel.clientHeight,names:[...card.querySelectorAll("button")].map(node=>node.getAttribute("aria-label")||node.textContent),small:[...card.querySelectorAll("button")].filter(node=>node.offsetHeight<44||node.offsetWidth<44).length,
    board:getComputedStyle(document.querySelector("#board .sq")).filter,count:document.querySelectorAll("dialog[open]").length,title:card.querySelector("h2").textContent,text:card.querySelector("#boardCardText").textContent};
});
const free=(m,tag)=>{assert(m,tag+": sem cartão");assert.equal(m.over,0,tag+" sobre o tabuleiro");assert(!m.cut,tag+" cortado "+JSON.stringify(m));assert(m.lit<=5,tag+" luz fora do tabuleiro "+m.lit);assert(m.where==="under"?m.gap>=8&&m.gap<=20:m.side>=8,tag+" respiro "+JSON.stringify(m));assert.equal(m.small,0,tag);assert.equal(m.count,1,tag+" um só");assert.equal(m.names[0]!=="",true);};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let seen=0;
  const open=async(width,height,look={},touch=width<1300)=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,url);
    await page.evaluate(p=>{screenEdges.tell();Object.assign(prefs,p);applyPrefs();},look);
    return {context,page,errors,end:async()=>{assert.deepEqual(errors,[]);await context.close();}};
  };
  const mate=page=>page.evaluate(async()=>{boardCard.hide();selectTab("jogar");matchOpen=false;outcome=null;mode="2p";timeChoice=[0,0];newGame();for(const move of ["f3","e5","g4","Qh4#"])await fmove(move);await new Promise(done=>setTimeout(done,400));});
  const bot=page=>page.evaluate(async()=>{boardCard.hide();selectTab("jogar");matchOpen=false;outcome=null;mode="bot";timeChoice=[10,0];newGame();BS.c="w";TK++;lock=false;g.reset();clock.left={w:900000};clock.side="w";clock.stamp=performance.now()-4000;flip=false;draw();});
  const warn=page=>page.evaluate(async()=>{boardCard.hide();selectTab("jogar");matchOpen=false;outcome=null;mode="2p";timeChoice=[0,0];newGame();for(const move of ["f4","e5"])await fmove(move);coach.on=true;coach.warned=coach.back=0;coach.active=()=>true;coach.look=async()=>({text:"Dh4# dá mate no seu rei.",square:["d8","h4"]});await coach.play({from:"g2",to:"g4",san:"g4"});});
  const room=(page,data)=>page.evaluate(data=>{boardCard.hide();matchOpen=false;tab="online";Object.assign(onlineRoom,{lan:false,connected:true,pending:false,error:"",accountView:false,received:performance.now(),room:data,position:new Chess()});for(const move of data.moves)onlineRoom.position.move({from:move.slice(0,2),to:move.slice(2,4)});roomRender();},data);
  const parts=[];
  for (const [width,height,look] of [[390,844,{}],[320,568,{textSize:"extra",language:"es"}],[844,390,{palette:"oceano",appearance:"dark"}],[568,320,{textSize:"extra"}],[800,1280,{}],[1280,800,{language:"en"}],[1366,768,{}],[1920,1080,{palette:"oceano"}]]) parts.push(async()=>{
    const {page,end}=await open(width,height,look);
    for (const [name,make] of [["mate",mate],["tutor",warn],["online",page=>room(page,{...ROOM,code:String(++seen).padStart(24,"0")})]]) {
      await make(page);await page.waitForFunction(()=>boardCard.key);await page.waitForTimeout(80);free(await where(page),[name,width,height].join(" "));seen++;
      // Quem lia lá embaixo quando a partida acabou: o tabuleiro volta à vista com o cartão, e fechar devolve a leitura.
      if (name!=="tutor") {
        const low=await page.evaluate(()=>{boardCard.hide();const main=$("#appMain");main.scrollTop=9999;const at=main.scrollTop;if (tab==="online") {onlineRoom.endSeen=null;roomRender();} else boardCard.show({key:"game",mark:"♚",title:"Pretas venceram",lines:["Xeque-mate"],actions:[{from:"#openResultReview"}]});return at;});
        await page.waitForTimeout(120);free(await where(page),[name,"rolado",width,height].join(" "));
        await page.waitForTimeout(300);await page.locator(".board-card-close").click();assert(Math.abs(await page.evaluate(()=>$("#appMain").scrollTop)-low)<=2,name+" a leitura volta ao ponto");
      }
    }
    if (axe) {await mate(page);await page.addScriptTag({path:axe});assert.deepEqual(await page.evaluate(()=>axe.run(document.querySelector("#boardCard"),{runOnly:["wcag2a","wcag2aa","wcag21aa"]}).then(r=>r.violations.map(v=>v.id))),[]);}
    await end();
  });
  parts.push(async()=>{
    // Girar com o cartão aberto; fechar pelo ×, fora, no tabuleiro, com Esc e com o Voltar do Android; e não aparecer duas vezes.
    const {page,end}=await open(390,844);
    await mate(page);for (const [w,h] of [[844,390],[390,844],[800,1280],[390,700]]) {await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);free(await where(page),"girar "+w);}
    await page.setViewportSize({width:390,height:844});
    for (const [name,close] of [["×",()=>page.locator(".board-card-close").tap()],["fora",()=>page.touchscreen.tap(200,30)],["tabuleiro",()=>page.touchscreen.tap(195,300)],["Esc",()=>page.keyboard.press("Escape")],["Voltar",()=>page.evaluate(()=>lanceNativeBack())]]) {
      await mate(page);assert.equal((await where(page)).title,"Pretas venceram");await close();await page.waitForFunction(()=>!document.querySelector("#boardCard"));
      assert.deepEqual(await page.evaluate(()=>[matchOpen,Boolean(outcome),document.documentElement.hasAttribute("data-board-card"),$("#gameResultSummary").checkVisibility({visibilityProperty:true}),$("#openResultReview").checkVisibility()]),[true,true,false,true,true],name);
      await page.evaluate(()=>draw());assert.equal(await where(page),null,name+": não volta sozinho");
    }
    // O segundo toque de um lance apressado não fecha nem escolhe.
    await page.evaluate(()=>{selectTab("jogar");matchOpen=false;mode="2p";timeChoice=[0,0];newGame();});
    await page.evaluate(async()=>{for(const move of ["f3","e5","g4","Qh4#"])await fmove(move);document.querySelector("#boardCard .main").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:1}));});assert(await where(page),"toque repetido");assert.equal(await page.evaluate(()=>tab),"jogar");
    await page.waitForTimeout(400);await page.locator("#boardCard .main").tap();await page.waitForFunction(()=>tab==="rev");assert.equal(await where(page),null);
    // Os dois jeitos de desistir dão o mesmo resultado, e a perda prevista é a que acontece.
    for (const way of ["voltar","botão"]) {
      await bot(page);await page.evaluate(async()=>{TK++;const move=g.move("e4");clock.side="w";lock=false;draw();return Boolean(move);});
      const before=await page.evaluate(()=>({clock:$(".clock:not([hidden]) time").textContent,rating:RT.me}));
      await page.evaluate(way=>way==="voltar"?void lanceNativeBack():$("#abandonGame").click(),way);
      const ask=await page.locator("#leaveDialog").evaluate(node=>({title:node.querySelector("h2").textContent,text:node.querySelector("p").textContent}));
      const cost=Number(ask.text.match(/cai (\d+) ponto/)[1]);
      await page.locator("#confirmLeave").tap();await page.waitForFunction(()=>boardCard.key==="game");const card=await where(page);free(card,"desistir");
      const after=await page.evaluate(()=>({clock:$(".clock:not([hidden]) time").textContent,rating:RT.me}));
      assert.equal(card.title,"Você perdeu",way);assert.match(card.text,/Partida abandonada/);assert.match(card.text,new RegExp("\\(-"+cost+"\\)"));assert.equal(after.rating,before.rating-cost,"previsto igual ao real");
      const seconds=text=>text.split(":").reduce((sum,part)=>sum*60+Number(part),0);assert(seconds(before.clock)-seconds(after.clock)<=2&&seconds(before.clock)>=seconds(after.clock)&&seconds(after.clock)<=896,"o relógio não volta ao começo: "+before.clock+" → "+after.clock);
      assert.equal(await page.evaluate(()=>H[0].r+" "+H[0].mv.length).then(text=>/1$/.test(text)),true);
      await page.waitForTimeout(400);await page.locator("#boardCard .main").tap();await page.waitForFunction(()=>tab==="rev");
    }
    await end();
  });
  parts.push(async()=>{
    // Tutor: só o botão joga o lance. Fechar é voltar e pensar, com a seta à vista até lá.
    const {page,end}=await open(390,844);
    for (const [name,act,moves] of [["×",()=>page.locator(".board-card-close").tap(),2],["fora",()=>page.touchscreen.tap(200,30),2],["Esc",()=>page.keyboard.press("Escape"),2],["pensar",()=>page.locator('[data-value="back"]').tap(),2],["jogar",()=>page.locator('[data-value="play"]').tap(),3]]) {
      await warn(page);assert.equal(await page.evaluate(()=>arrows.length),2);await page.waitForTimeout(400);await act();await page.waitForFunction(()=>!document.querySelector("#boardCard"));
      assert.deepEqual(await page.evaluate(()=>[g.history().length,coach.back]),[moves,moves===2?1:0],name);assert.equal(await page.evaluate(()=>arrows.length),0,name);
    }
    await end();
  });
  parts.push(async()=>{
    // Online: uma vez por partida, com o rating e as ações da sala; uma revanche recebida toma o lugar da primeira ação.
    const {page,end}=await open(390,844);
    await room(page,ROOM);let card=await where(page);assert.equal(card.title,"Você perdeu");assert.match(card.text,/Tempo esgotado.*1196 \(-8\)/);assert.deepEqual(card.names,["Fechar","Buscar outro adversário","Oferecer revanche"]);
    await page.evaluate(()=>{onlineRoom.room.rematch="received";roomRender();});card=await where(page);assert.equal(card.names[1],"Aceitar revanche");assert.equal(card.count,1);
    await page.waitForTimeout(400);await page.locator(".board-card-close").tap();await page.evaluate(()=>roomRender());assert.equal(await where(page),null);
    // Em jogo não há cartão, e trocar de tela o leva embora.
    await room(page,{...ROOM,code:"b".repeat(24),status:"playing",result:null,reason:null});assert.equal(await where(page),null);
    await room(page,{...ROOM,code:"c".repeat(24)});assert(await where(page));await page.evaluate(()=>{selectTab("more");roomRender();});assert.equal(await where(page),null);
    await end();
  });
  try {const list=parts.slice(),run=async()=>{for (let part;(part=list.shift());) await part();};await Promise.all([run(),run(),run()]);}
  finally {await browser.close();}
  console.log("OK "+seen+" cartões");
})().catch(error=>{console.error(error);process.exit(1);});
