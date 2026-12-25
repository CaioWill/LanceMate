// SPDX-License-Identifier: AGPL-3.0-only
// Own pieces and board: PNG only, limits, preview, use, remove, backup and the standard look when a picture fails.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:8000";
const make=(page,kind,options={})=>page.evaluate(async({kind,options})=>{
  const c=document.createElement("canvas"),g=c.getContext("2d");
  if(kind==="sheet"){c.width=options.width||600;c.height=200;for(let row=0;row<2;row++)for(let col=0;col<6;col++){if(options.empty===row*6+col)continue;g.fillStyle=row?"#203040":"#ffe0a0";g.beginPath();g.arc(col*100+50,row*100+50,20+col*4,0,7);g.fill();g.strokeStyle="#c02020";g.lineWidth=5;g.stroke();}}
  if(kind==="piece"){c.width=c.height=options.size||300;if(options.opaque){g.fillStyle="#ffffff";g.fillRect(0,0,c.width,c.height);}g.fillStyle="#30a050";g.fillRect(90,60,120,200);}
  if(kind==="board"){c.width=c.height=options.size||800;const s=c.width/8,frame=options.frame||0,cell=(c.width-frame*2)/8;g.fillStyle="#222";g.fillRect(0,0,c.width,c.width);if(!options.hole)for(let r=0;r<8;r++)for(let f=0;f<8;f++){const light=(r+f)%2===(options.inverted?1:0);g.fillStyle=options.flat?"#808080":light?"#f0d9ff":"#604080";g.fillRect(frame+f*cell,frame+r*cell,cell,cell);g.fillStyle="#0001";for(let i=0;i<5;i++)g.fillRect(frame+f*cell+i*cell/5,frame+r*cell,cell/12,cell);}else g.clearRect(0,0,s,s);}
  const blob=await new Promise(done=>c.toBlob(done,options.type||"image/png"));return [...new Uint8Array(await blob.arrayBuffer())];
},{kind,options}).then(bytes=>Buffer.from(bytes));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},locale:"pt-BR",serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));page.on("console",message=>{if(message.type()==="error"&&!message.location().url.endsWith("/raw/online.json"))errors.push(message.text()+" "+message.location().url);}); // the test server has no server address
    await openWorkspace(page,url);
    const settings=()=>page.evaluate(()=>settingsPages.open("settingsLook")),dialog=page.locator("dialog.own-look"),status=dialog.locator(".own-look-status"),input=dialog.locator("input[type=file]");
    const create=async kind=>{await page.locator('[data-appearance-open="'+kind+'"]').click();await page.locator(".own-look-open").click();await dialog.waitFor();};
    const file=(buffer,name="a.png",mimeType="image/png")=>input.setInputFiles({name,mimeType,buffer});
    const saved=()=>page.evaluate(()=>localStorage.getItem("lcOwnLook"));
    const refused=async(buffer,text)=>{await file(buffer);await page.waitForFunction(text=>document.querySelector(".own-look-status").textContent.includes(text),text);assert.equal(await dialog.locator("[data-own=use]").isDisabled(),true,text);};
    await settings();
    // Nothing changes for who does not use it.
    assert.deepEqual(await page.evaluate(()=>[PIECE_SETS.some(item=>item.own),BOARD_PALETTES.some(item=>item.own),"ownBoard" in document.documentElement.dataset]),[false,false,false]);

    // ---- pieces
    await create("pieces");
    await refused(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'),"Escolha uma imagem PNG");
    await refused(await make(page,"piece",{type:"image/jpeg"}),"Escolha uma imagem PNG");
    await refused(Buffer.concat([await make(page,"piece"),Buffer.alloc(2*1024*1024)]),"2 MB");
    const huge=await make(page,"piece");huge.writeUInt32BE(5000,16);await refused(huge,"4096");
    const broken=(await make(page,"piece")).subarray(0,60);await refused(broken,"defeito");
    await refused(await make(page,"sheet",{width:400}),"duas fileiras");
    await refused(await make(page,"sheet",{empty:4}),"vazia");
    assert.equal(await saved(),null,"nothing is saved before Usar");
    await file(await make(page,"sheet"));await page.waitForFunction(()=>document.querySelector(".own-look-status").textContent.includes("Confira a prévia"));
    assert.equal(await dialog.locator("[data-slot] img[src^='data:image/png']").count(),12);
    const [chooser]=await Promise.all([page.waitForEvent("filechooser"),dialog.locator("[data-slot=wn]").click()]);
    assert.equal(chooser.isMultiple(),false);await chooser.setFiles({name:"n.png",mimeType:"image/png",buffer:await make(page,"piece",{opaque:true})});
    await page.waitForFunction(()=>document.querySelector(".own-look-status").textContent.includes("fundo transparente"));
    assert.equal(await saved(),null);
    if(process.env.LANCE_OWN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_OWN_REVIEW_DIR+"/pecas.png"});
    await dialog.locator("[data-own=use]").click();await dialog.waitFor({state:"detached"});
    assert.equal(await page.evaluate(()=>prefs.pieces),"proprias");assert.match(await page.locator("#appearanceSummary").textContent(),/Minhas peças/);
    assert((await saved()).length<12*45000);

    // ---- board: an inverted image is turned so that a1 stays dark
    await create("board");
    await refused(await make(page,"board",{flat:true}),"separar as casas");
    await refused(await make(page,"board",{frame:90}),"separar as casas");
    await refused(await make(page,"board",{hole:true}),"transparentes");
    await refused(await make(page,"sheet"),"quadrado");
    await file(await make(page,"board",{inverted:true}));await page.waitForFunction(()=>document.querySelector(".own-look-status").textContent.includes("Confira a prévia"));
    if(process.env.LANCE_OWN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_OWN_REVIEW_DIR+"/tabuleiro.png"});
    await dialog.locator("[data-own=use]").click();await dialog.waitFor({state:"detached"});
    const colors=await page.evaluate(()=>{const b=BOARD_PALETTES.find(item=>item.own);return [b.light,b.dark];});assert(parseInt(colors[0].slice(1,3),16)>parseInt(colors[1].slice(1,3),16)+60,colors.join());
    // The picture itself has a dark a1 (bottom left).
    const corner=()=>page.evaluate(async()=>{const img=new Image();img.src=JSON.parse(localStorage.getItem("lcOwnLook")).board.image;await img.decode();const c=document.createElement("canvas");c.width=c.height=80;const g=c.getContext("2d");g.drawImage(img,0,0,80,80);const at=(x,y)=>g.getImageData(x,y,1,1).data[1];return at(5,75)<at(75,75);});
    assert.equal(await corner(),true,"a1 dark");

    // ---- in a real game, both sides, after closing and opening the app
    await page.reload();await page.evaluate(()=>historyReady);
    const board=()=>page.evaluate(()=>{const b=document.querySelector("#board"),cells=[...b.querySelectorAll(".sq")];return {image:getComputedStyle(b).backgroundImage.startsWith('url("data:image/'),clear:cells.every(cell=>getComputedStyle(cell).backgroundColor==="rgba(0, 0, 0, 0)"),cells:cells.length,own:[...b.querySelectorAll(".pc img")].filter(img=>img.src.startsWith("data:image/png")).length};});
    const game=async()=>{await page.evaluate(()=>{selectTab("jogar");});await page.evaluate(async()=>{setup.mode="2p";await startConfiguredGame([0,0]);});await page.locator("#board .pc img").nth(31).waitFor();};
    await game();assert.deepEqual(await board(),{image:true,clear:true,cells:64,own:32});
    await page.evaluate(async()=>{await fmove("e4");});await page.waitForFunction(()=>document.querySelector("#board .lm"));
    assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector("#board .lm")).backgroundImage.includes("gradient")),true,"the last move stays marked");
    if(process.env.LANCE_OWN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_OWN_REVIEW_DIR+"/jogo.png"});

    // The account copy never carries the choice: the images are only here.
    assert.deepEqual(await page.evaluate(()=>{return [syncOwnLook("pieces",prefs.pieces),syncOwnLook("board",prefs.board),SYNC_PREF_KEYS.includes("language")&&!syncOwnLook("language","en")];}),[true,true,true]);
    // During a game the look is frozen: the choice opens nothing.
    assert.equal(await page.evaluate(()=>{ownLook.open("pieces");return Boolean(document.querySelector("dialog.own-look"));}),false);
    // The app keeps two copies of an open game on purpose, so it is the app that forgets both.
    const leave=async()=>{await page.evaluate(async()=>{matchOpen=false;openMatch.clear();await new Promise(done=>setTimeout(done,300));});await page.reload();await page.evaluate(()=>historyReady);assert.equal(await page.evaluate(()=>openMatch.waiting),null);};
    await leave();

    // ---- backup carries them; a damaged picture is left out and never blocks the rest
    await settings();
    const pack=await page.evaluate(async()=>{const values=Object.fromEntries(DATA_KEYS.map(key=>[key,readSaved(key,null)]));values.lch=[];return JSON.stringify({app:"Lance Certo",format:1,created:new Date().toISOString(),values});});
    const same=await page.evaluate(text=>JSON.stringify(validateBackup(text).lcOwnLook)===localStorage.getItem("lcOwnLook"),pack);assert.equal(same,true);
    const damaged=await page.evaluate(text=>{const p=JSON.parse(text);p.values.lcOwnLook.pieces.wk='data:image/svg+xml;base64,PHN2Zy8+';p.values.lcOwnLook.pieces.zz=p.values.lcOwnLook.pieces.bk;p.values.lcOwnLook.board.light='red;background:url(//x)';const v=validateBackup(JSON.stringify(p)).lcOwnLook;return [Object.keys(v.pieces).length,"wk" in v.pieces,"zz" in v.pieces,"board" in v];},pack);
    assert.deepEqual(damaged,[11,false,false,false]);
    assert.equal(await page.evaluate(text=>{const p=JSON.parse(text);p.values.lcOwnLook="x";return validateBackup(JSON.stringify(p)).lcOwnLook;},pack),null);
    // An old backup, without them, keeps the ones on the device.
    await page.evaluate(async text=>{const p=JSON.parse(text);delete p.values.lcOwnLook;await restoreData(validateBackup(JSON.stringify(p)));},pack);assert.notEqual(await saved(),null);

    // ---- a picture that does not open falls back to the standard piece
    await page.evaluate(()=>{const v=JSON.parse(localStorage.getItem("lcOwnLook"));v.pieces.wk="data:image/png;base64,iVBORw0KGgoAAAAA";delete v.pieces.bq;localStorage.setItem("lcOwnLook",JSON.stringify(v));});
    await page.reload();await page.evaluate(()=>historyReady);await game();
    await page.waitForFunction(()=>[...document.querySelectorAll("#board .pc img")].filter(img=>img.src.endsWith("raw/atelier-wk.svg")||img.src.endsWith("raw/atelier-bq.svg")).length===2);
    errors.splice(0,errors.length,...errors.filter(text=>!/Failed to load resource/.test(text)));
    await leave();
    // Everything damaged: the standard look, nothing breaks.
    await page.evaluate(()=>localStorage.setItem("lcOwnLook","{nada"));await page.reload();await page.evaluate(()=>historyReady);
    assert.deepEqual(await page.evaluate(()=>[prefs.pieces,prefs.board]),["atelier","lm-verde"]);
    await page.evaluate(text=>localStorage.setItem("lcOwnLook",JSON.stringify(JSON.parse(text).values.lcOwnLook)),pack);await page.evaluate(()=>localStorage.setItem("lcPrefs",JSON.stringify({...prefs,pieces:"proprias",board:"proprio"})));
    await page.reload();await page.evaluate(()=>historyReady);await settings();

    // ---- remove one, then the other
    await create("pieces");await dialog.locator("[data-own=remove]").click();await dialog.waitFor({state:"detached"});
    assert.deepEqual(await page.evaluate(()=>[prefs.pieces,prefs.board,Object.keys(JSON.parse(localStorage.getItem("lcOwnLook")))]),["atelier","proprio",["board"]]);
    await create("board");await dialog.locator("[data-own=remove]").click();await dialog.waitFor({state:"detached"});
    assert.deepEqual(await page.evaluate(()=>[prefs.board,localStorage.getItem("lcOwnLook"),"ownBoard" in document.documentElement.dataset]),["lm-verde",null,false]);

    // ---- screens: sizes, themes, languages, big text
    for(const [width,height,theme,language,textSize] of [[320,640,"light","es","extra"],[844,390,"dark","en","normal"],[1280,800,"light","pt-BR","large"],[390,844,"dark","pt-BR","normal"]]){
      await page.setViewportSize({width,height});await page.evaluate(values=>{Object.assign(prefs,values);savePrefs();applyPrefs();selectTab("jogar");settingsPages.open("settingsLook");},{appearance:theme,language,textSize});
      for(const kind of ["pieces","board"]){
        await create(kind);
        const bad=await dialog.evaluate(node=>{const box=node.getBoundingClientRect();return [node.scrollWidth>node.clientWidth+1&&"wide",(box.left<0||box.right>innerWidth||box.bottom>innerHeight+1)&&"outside",...[...node.querySelectorAll("button")].filter(b=>b.offsetParent&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent||b.dataset.slot)].filter(Boolean);});
        assert.deepEqual(bad,[],[width,language,kind].join());
        if(process.env.LANCE_AXE_SOURCE){await page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});assert.deepEqual(await page.evaluate(async()=>(await axe.run({include:[["dialog.own-look"]]},{runOnly:["wcag2a","wcag2aa","wcag21aa"]})).violations.map(v=>[v.id,v.nodes[0].target.join()])),[]);}
        if(process.env.LANCE_OWN_REVIEW_DIR)await page.screenshot({path:process.env.LANCE_OWN_REVIEW_DIR+"/"+[width,language,kind].join("-")+".png"});
        await dialog.locator("[data-own=back]").click();await dialog.waitFor({state:"detached"});
      }
    }
    assert.deepEqual(errors,[]);
    console.log("Peças e tabuleiro próprios: só PNG, limites, prévia, uso no jogo, backup, volta ao padrão, remover, quatro tamanhos e três idiomas.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
