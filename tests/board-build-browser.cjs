// SPDX-License-Identifier: AGPL-3.0-only
// Montar posição: qualquer peça para qualquer casa, com o dedo, o mouse ou o teclado; cancelar devolve a posição de antes.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let drags=0;
  try {
    for (const [width,height,touch,language,textSize,appearance,palette] of [[320,640,true,"pt-BR","extra","light","cobre"],[384,780,true,"pt-BR","normal","light","oceano"],[832,369,true,"es","normal","dark","oceano"],[800,1280,true,"en","extra","dark","cobre"],[1280,800,false,"pt-BR","normal","light","original"]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=[width,height,language].join(" "),shot=name=>photos&&page.screenshot({path:photos+"/montar-"+where.replaceAll(" ","-")+"-"+name+".png"});
      page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(page,url);
      await page.evaluate(p=>{Object.assign(prefs,p);applyPrefs();selectTab("aprender");openLearn("lab");},{language,textSize,appearance,palette});
      const cdp=await context.newCDPSession(page),press=async selector=>{const target=page.locator(selector);await target.scrollIntoViewIfNeeded();await (touch?target.tap():target.click());};
      const middle=async selector=>{const b=await page.locator(selector).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2};},square=s=>'#board .sq[data-square="'+s+'"]',paint=p=>'[data-editor-piece="'+p+'"]';
      const down=p=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{...p,id:1}]}):page.mouse.move(p.x,p.y).then(()=>page.mouse.down());
      const go=p=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{...p,id:1}]}):page.mouse.move(p.x,p.y);
      const up=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):page.mouse.up();
      const carry=async(from,to,{end=true,photo}={})=>{await page.evaluate(palette=>{if (palette) document.querySelector(".editor-palette").scrollIntoView({block:"end"});else document.querySelector("#appMain").scrollTop=0;},from.startsWith("[data-editor"));const a=typeof from==="string"?await middle(from):from,b=typeof to==="string"?await middle(to):to;await down(a);for (const t of [.2,.6,1]) await go({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});if (photo) await shot(photo);if (end) {await up();drags++;}};
      const placement=()=>page.evaluate(()=>editorFen(studio.editor).split(" ")[0]),fen=()=>page.evaluate(()=>editorFen(studio.editor)),START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
      await shot("escolha");await press("#openEditor");assert.match(await page.evaluate(()=>document.activeElement.id),/^editor(Heading|Hand)$/);await shot("inicio");
      const outside=await page.evaluate(()=>{const b=document.querySelector("#board").getBoundingClientRect();return document.documentElement.dataset.boardFlat||innerWidth>innerHeight?{x:Math.min(innerWidth-10,b.right+60),y:b.top+b.height/2}:{x:b.left+b.width/2,y:Math.min(innerHeight-6,b.bottom+70)};});
      // Um lance que a regra não deixa: a dama passa por cima do peão. E uma peça sobre outra troca.
      await carry(square("d1"),square("d5"),{photo:"arrastando"});assert.equal(await placement(),"rnbqkbnr/pppppppp/8/3Q4/8/8/PPPPPPPP/RNB1KBNR",where);
      await carry(square("d5"),square("e8"));assert.equal(await placement(),"rnbqQbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR");assert.match(await fen(),/ w KQ - /);
      // Fora do tabuleiro, sai. Desfazer volta um passo de cada vez, com o roque.
      await carry(square("a8"),outside);assert.equal(await placement(),"1nbqQbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR");
      for (let i=0;i<3;i++) await press("#editorUndo");assert.equal(await fen(),START+" w KQkq - 0 1",where);assert(await page.locator("#editorUndo").isDisabled());
      // Arraste cancelado: tecla, segundo dedo ou largar na mesma casa não mudam nada.
      await carry(square("g1"),square("g5"),{end:false});assert.equal(await page.locator(".editor-ghost").count(),1);
      if (touch) await cdp.send("Input.dispatchTouchEvent",{type:"touchCancel",touchPoints:[]});else {await page.keyboard.press("Escape");await up();}
      assert.equal(await page.locator(".editor-ghost,.editor-lifted,.editor-over").count(),0);assert.equal(await placement(),START,"cancelado");
      const home=await middle(square("g1")),away=await middle(square("g4"));await down(home);await go(away);await go(home);await up();assert.equal(await placement(),START,"voltou à casa");
      // Da paleta: brancas e pretas, para casa vazia ou ocupada; largar fora do tabuleiro não faz nada.
      await press("#editorEmpty");await page.locator(paint("bk")).evaluate(node=>node.scrollIntoView({block:"end"}));
      const reach=await page.evaluate(()=>{const b=document.querySelector("#board").getBoundingClientRect();return Math.max(0,Math.ceil((60-b.top)/(b.height/8)));});assert(reach<=4,where+" o tabuleiro aparece junto da paleta: "+reach);
      await carry(paint("wk"),square("c3"));await carry(paint("bk"),square("g4"));await carry(paint("bq"),square("c3"));await carry(paint("wk"),square("b2"));assert.equal(await placement(),"8/8/8/8/6k1/2q5/1K6/8",where);
      await carry(paint("wr"),outside);assert.equal(await placement(),"8/8/8/8/6k1/2q5/1K6/8");
      // Um toque na peça e outro na casa; a borracha tira; Mover peças leva de uma casa a outra.
      await press(paint("wn"));await press(square("f3"));await press(square("h3"));await press("#editorEraser");await press(square("h3"));await press("#editorHand");await press(square("f3"));assert(await page.locator(square("f3")).evaluate(node=>node.classList.contains("sel")));await press(square("e5"));assert.equal(await placement(),"8/8/8/4N3/6k1/2q5/1K6/8",where);
      // Invertido, a mesma casa continua a mesma.
      await press("#editorFlip");await carry(square("e5"),square("a8"));await press("#editorFlip");assert.equal(await placement(),"N7/8/8/8/6k1/2q5/1K6/8",where);
      // Teclado: Enter escolhe e larga, Delete tira.
      await page.locator(square("a8")).focus();await page.keyboard.press("Enter");await page.keyboard.press("ArrowDown");await page.keyboard.press("Enter");assert.equal(await placement(),"8/N7/8/8/6k1/2q5/1K6/8");await page.keyboard.press("Delete");assert.equal(await placement(),"8/8/8/8/6k1/2q5/1K6/8");
      // Aplicar diz o que falta e não perde nada.
      await press(paint("wp"));await press(square("h1"));await press("#editorApply");const pawn=await page.locator("#editorStatus").textContent();await shot("falta");await press("#editorEraser");await press(square("h1"));await press(square("g4"));await press("#editorApply");const king=await page.locator("#editorStatus").textContent();
      assert.match(pawn,{"pt-BR":/peão na primeira/,en:/pawn on the first/,es:/peón en la primera/}[language]);assert.match(king,{"pt-BR":/Falta o rei preto/,en:/black king is missing/,es:/Falta el rey negro/}[language]);
      const visible=await page.locator("#editorStatus").evaluate(node=>{const r=node.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.bottom-4)===node&&document.elementFromPoint(r.left+r.width/2,r.top+4)===node;});assert(visible,where+" o aviso aparece");
      assert.equal(await page.locator("#reviewFocusTitle").textContent(),{"pt-BR":"Montar posição",en:"Set up position",es:"Montar posición"}[language]);await press("#editorUndo");await press("#editorHand");await carry(square("c3"),square("c5"));await page.locator("#editorSide").evaluate(select=>{select.value="b";select.dispatchEvent(new Event("change"));});await press("#editorApply");
      assert.equal(await page.evaluate(()=>[studio.editor??null,g.fen()].join("|")),"|8/8/8/2q5/6k1/8/1K6/8 b - - 0 1",where);await shot("analisar");
      // Cancelar com mudança pergunta; ficar guarda o que foi montado; descartar devolve a posição de antes, com roque e en passant.
      const before="r3k2r/8/8/3pP3/8/8/8/R3K2R w KQkq d6 0 42";await page.evaluate(fen=>openStudio(null,fen),before);await press("#studioEditor");assert.equal(await fen(),before);
      await press("#editorBack");await page.locator("#studioEditor").waitFor();assert.equal(await page.locator(".app-ask").count(),0,"sem mudança, sem pergunta");await press("#studioEditor");
      await carry(square("d5"),square("d4"));assert.match(await fen(),/ KQkq - /);await page.evaluate(()=>lanceNativeBack());await page.locator(".app-ask").waitFor();await page.waitForTimeout(380);await page.locator(".app-ask button:not(.main)").click();await page.locator(".app-ask").waitFor({state:"detached"});assert.match(await fen(),/ KQkq - /);
      await press("#editorBack");await page.locator(".app-ask").waitFor();await page.waitForTimeout(380);await page.locator(".app-ask .main").click();await page.locator("#studioEditor").waitFor();assert.equal(await page.evaluate(()=>g.fen()),before,where);
      const wide=await page.evaluate(()=>[...document.querySelectorAll("#learnActivity button")].filter(node=>node.getClientRects().length&&(node.scrollWidth>node.clientWidth+1||node.getBoundingClientRect().height<43)).map(node=>node.textContent));assert.deepEqual(wide,[],where);
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log("Montar posição: "+drags+" arrastes com dedo e mouse, em pé e deitado, invertido, cancelado, com teclado e aviso do que falta.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
