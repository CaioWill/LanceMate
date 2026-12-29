// SPDX-License-Identifier: AGPL-3.0-only
/* Finding a tournament player, following, and the notice about the game: the real page, with recorded answers of the FIDE search and a simulated
   round. The system notice is recorded by a stand-in of Notification: it proves what the page asks, not what a phone shows. */
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
const person=(id,name,federation,year,standard,title)=>({id,name,federation,year,standard,title});
const PEOPLE={"hikaru nakamura":[person(2016192,"Nakamura, Hikaru","USA",1987,2792,"GM")],"nakamura hikaru":[person(2016192,"Nakamura, Hikaru","USA",1987,2792,"GM")],
  "magnus carlsen":[person(1503014,"Carlsen, Magnus","NOR",1990,2840,"GM"),person(584001860,"Magnus Carlsen Sanico","PHI",2019,1651)],"li wei":[person(8600001,"Li, Wei","CHN",1990,2300),person(8600002,"Li, Wei","CHN",2004,1900)]};
const FEN="r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 4 6";
const round={id:"Round001",name:"Rodada 4",ongoing:true,finished:false},tour={id:"Active01",name:"Aberto de teste"};
const boards=[["Carlsen, Magnus",1503014,"Nakamura, Hikaru",2016192],["Li, Wei",8600001,"Reis, Lia",8300001],["Lima, Ana",8300002,"Costa, Bruno",8300003]];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const one=async([width,height,language,appearance,textSize])=>{
    const where=[width,height,language,appearance,textSize].join(" "),server={on:[],over:[],mode:"ok",asked:[]};
    const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block",bypassCSP:true,hasTouch:width<1200,reducedMotion:"reduce"});
    const cors={"access-control-allow-origin":"*"},game=i=>({id:"Game000"+(i+1),status:server.over.includes(i)?"1-0":"*",fen:FEN,...(server.on.includes(i)||server.over.includes(i)?{lastMove:"f8e7",thinkTime:4}:{}),
      players:[{name:boards[i][0],fideId:boards[i][1]},{name:boards[i][2],fideId:boards[i][3]}]});
    const pgn=()=>boards.map(([a,fa,b,fb],i)=>'[Event "'+tour.name+'"]\n[GameURL "https://lichess.org/broadcast/t/r/Round001/Game000'+(i+1)+'"]\n[White "'+a+'"]\n[Black "'+b+'"]\n[WhiteFideId "'+fa+'"]\n[BlackFideId "'+fb+'"]\n[Result "'+game(i).status+'"]\n\n'+(game(i).lastMove?"1. e4 e5 ":"")+game(i).status).join("\n\n");
    await context.route("**/*",async route=>{
      const at=new URL(route.request().url());
      if(at.origin===origin)return route.continue();
      if(at.origin!=="https://lichess.org")return route.abort();
      assert(!route.request().headers().authorization);
      if(at.pathname==="/api/fide/player"){
        server.asked.push(at.search);
        if(server.mode==="offline")return route.abort();if(server.mode!=="ok")return route.fulfill({status:server.mode,body:"",headers:cors});
        return route.fulfill({json:PEOPLE[at.searchParams.get("q")]??[],headers:cors});
      }
      if(at.pathname.endsWith("/top"))return route.fulfill({json:{active:[{tour,round}],upcoming:[],past:{currentPageResults:[]}},headers:cors});
      if(at.pathname.startsWith("/api/stream/"))return route.abort();
      if(at.pathname.endsWith("Round001.pgn"))return route.fulfill({contentType:"text/plain",body:pgn(),headers:cors});
      if(at.pathname.endsWith("Round001"))return route.fulfill({json:{round,tour,games:boards.map((_,i)=>game(i))},headers:cors});
      return at.pathname.endsWith("Active01")?route.fulfill({json:{tour,rounds:[round]},headers:cors}):route.abort();
    });
    await context.addInitScript(()=>{
      window.told=[];window.allowed="granted";
      window.Notification=class {static get permission(){return window.allowed;}static requestPermission(){window.allowed="granted";return Promise.resolve("granted");}
        constructor(title,options){Object.assign(this,options,{title});window.told.push(this);}close(){this.shut=true;}};
      Object.defineProperty(document,"hidden",{configurable:true,get:()=>Boolean(window.away)});
    });
    const page=await context.newPage(),errors=[];page.on("pageerror",error=>errors.push(error.message));page.setDefaultTimeout(8000);
    const said=()=>page.locator(".live-find-status").textContent(),words=text=>page.evaluate(text=>uiText(text),text),kept=()=>page.evaluate(()=>JSON.parse(localStorage.lcFollow||"{}").players?.map(one=>one.key)??[]);
    const find=async text=>{await page.locator("#liveFindName").fill(text);await page.locator("#liveFindName").press("Enter");await page.waitForFunction(()=>document.querySelector(".live-find-status").textContent!==uiText("Buscando…"));};
    const open=async()=>{await page.evaluate(()=>{document.querySelectorAll("dialog[open]").forEach(node=>node.close());stopBroadcast();Object.assign(broadcast,{game:null,round:null,tour:null,section:"live"});selectTab("aprender");selectTab("broadcast");});await page.locator("#liveFind").waitFor();};
    const fits=async what=>{
      const bad=await page.evaluate(()=>{
        const box=document.querySelector("dialog[open]")||document.querySelector("#liveArea"),seen=node=>node.getClientRects().length>0,wide=[...box.querySelectorAll("*")].filter(node=>seen(node)&&!node.classList.contains("sr-only")&&node.scrollWidth>node.clientWidth+2&&getComputedStyle(node).display!=="inline"&&!node.closest("svg")).map(node=>node.className||node.tagName);
        const small=[...box.querySelectorAll("button,input[type=search]")].filter(seen).filter(node=>{const at=node.getBoundingClientRect();return at.width<43||at.height<43;}).map(node=>node.textContent||node.id);
        const nameless=[...box.querySelectorAll("button")].filter(seen).filter(node=>!(node.getAttribute("aria-label")||node.textContent).trim()).length;
        // No name with a word cut in two lines.
        const cut=[...box.querySelectorAll("strong")].filter(seen).filter(node=>{const walk=document.createTreeWalker(node,4);for(let text;text=walk.nextNode();)for(const word of text.data.matchAll(/\S+/g)){const range=document.createRange();range.setStart(text,word.index);range.setEnd(text,word.index+word[0].length);if(new Set([...range.getClientRects()].map(line=>Math.round(line.top))).size>1)return true;}return false;}).map(node=>node.textContent);
        return {cut,wide,small,nameless,page:document.documentElement.scrollWidth-innerWidth>1};
      });
      assert.deepEqual(bad,{cut:[],wide:[],small:[],nameless:0,page:false},where+" "+what);
    };
    const axe=async what=>{if(!process.env.LANCE_AXE_SOURCE)return;await page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});const found=await page.evaluate(async()=>(await window.axe.run(document.querySelector("dialog[open]")||document.querySelector("#liveArea"),{runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]})).violations.map(item=>item.id+" "+item.nodes[0].target));assert.deepEqual(found,[],where+" axe "+what);};
    const check=()=>page.evaluate(async()=>{broadcastRounds.clear();await broadcastFollow.check(false);});
    try {
      await openWorkspace(page,url);
      await page.evaluate(([language,appearance,textSize])=>{Object.assign(prefs,{language,appearance,textSize});savePrefs();applyPrefs();notifications.configure({system:true,quiet:false});},[language,appearance,textSize]);
      await open();await fits("Ao vivo sem ninguém");
      // The search: too short, other letters, no network, refusal, nobody, and then who was asked for.
      await page.locator("#liveFind").click();assert.equal(await page.evaluate(()=>document.activeElement.id),"liveFindName");
      for(const [text,answer] of [["m","Escreva pelo menos duas letras."],["Карлсен","Use letras latinas, como na FIDE. Exemplo: Carlsen."]]){await find(text);assert.equal(await said(),await words(answer));}
      assert.equal(server.asked.length,0);
      server.mode="offline";await find("Magnus Carlsen");assert.equal(await said(),await words("A busca não respondeu. Tente de novo."));
      server.mode=500;await find("Magnus Carlsen");assert.equal(await said(),await words("A busca não respondeu. Tente de novo."));server.mode=429;await find("Magnus Carlsen");assert.notEqual(await said(),"");server.mode="ok";
      await context.setOffline(true);await find("Magnus Carlsen");assert.equal(await said(),await words("Você está sem internet. Quem você já segue continua na lista."));await context.setOffline(false);
      await find("Zzzzz");assert.match(await said(),/pedaços|parts of words|partes de palabras/);await fits("sem resultado");
      await find("  Nakamura,  HIKARU ");assert.equal(server.asked.at(-1),"?q=nakamura%20hikaru");assert.equal(await page.locator("#liveFound li").count(),1);
      // Nobody is playing: following works all the same, by the keyboard, and the focus stays on the button.
      await page.locator('#liveFound [data-key="f2016192"]').press("Enter");assert.deepEqual(await kept(),["f2016192"]);assert.equal(await page.evaluate(()=>document.activeElement.dataset.key),"f2016192");assert.equal(await page.locator("#liveFollowList li").count(),1);
      await find("Li Wei");assert.equal(await page.locator("#liveFound li").count(),2);assert.match(await page.locator("#liveFound").textContent(),/1990.*8600001.*2004.*8600002/s);
      await page.locator('#liveFound [data-key="f8600002"]').click();
      await find("Magnus Carlsen");await page.locator('#liveFound [data-key="f1503014"]').click();assert.deepEqual(await kept(),["f2016192","f8600002","f1503014"]);
      await fits("resultado e seguidos");await axe("busca");
      // The other Li Wei was a wrong touch: the star takes it out, and it can be put back in the same place.
      const star=page.locator('#liveFollowList [data-key="f8600002"]');assert.equal(await star.getAttribute("aria-pressed"),"true");const label=await star.getAttribute("aria-label");
      await star.click();assert.equal(await star.getAttribute("aria-pressed"),"false");assert.equal(await star.getAttribute("aria-label"),label);assert.deepEqual(await kept(),["f2016192","f1503014"]);
      // The state of the notices: on, off here and in Settings at once, and blocked.
      const state=()=>page.locator(".live-follow-state").getAttribute("data-state");assert.equal(await state(),"on");
      await page.locator("#liveFollowNotify").click();assert.equal(await state(),"off");assert.equal(await page.evaluate(()=>notifications.settings().categories.follow),false);await page.locator("#liveFollowNotify").click();
      await page.evaluate(()=>{window.allowed="denied";document.dispatchEvent(new Event("visibilitychange"));});assert.equal(await state(),"blocked");await fits("bloqueado");
      await page.evaluate(()=>{window.allowed="default";document.dispatchEvent(new Event("visibilitychange"));});assert.equal(await state(),"inside");await page.locator("#liveFollowFix").click();assert.equal(await state(),"on");
      await page.keyboard.press("Escape");await page.waitForFunction(()=>!document.querySelector("dialog[open]"));assert.equal(await page.evaluate(()=>document.activeElement.id),"liveFind");
      assert.equal(await page.locator(".live-followed .task").count(),0);

      // The game starts with the app out of sight. Both are followed: one notice, with the names, and no more with a new look, a drop or a reload.
      await page.evaluate(()=>{window.away=true;});server.on=[0];await check();
      const told=()=>page.evaluate(()=>window.told.map(one=>[one.tag,Boolean(one.shut)])),first=await page.evaluate(()=>({title:window.told[0].title,body:window.told[0].body}));
      assert.deepEqual(await told(),[["followed.Game0001",false]]);assert.match(first.title,/Magnus Carlsen × Hikaru Nakamura/);assert.match(first.body,/Aberto de teste/);
      await check();server.on=[];await check();server.on=[0];await check();assert.equal((await told()).length,1,"again after the drop");
      await page.reload();await page.evaluate(async()=>{await historyReady;window.away=true;});await check();assert.deepEqual(await told(),[]);
      // Another one starts: it has its own place, and the touch on each opens its own game.
      await page.evaluate(()=>broadcastFollow.toggle({name:"Costa, Bruno",fide:8300003}));server.on=[0,2];await check();assert.deepEqual(await told(),[["followed.Game0003",false]]);
      await page.evaluate(()=>{window.away=false;window.told[0].onclick();});await page.waitForFunction(()=>broadcast.game?.id==="Game0003");
      // By the address, as the service worker opens the app when it is closed.
      await page.goto(url+"#notice=followed&mark=followed.Game0001");await page.reload();await page.waitForFunction(()=>broadcast.game?.id==="Game0001");assert.equal(await page.evaluate(()=>location.hash),"");
      // From the notice, the way back is the list of live games.
      await page.locator(await page.evaluate(()=>boardFlat.on)?"#reviewFocusBack":"#competitionBack").click();await page.locator("#liveFind").waitFor();await page.waitForFunction(()=>document.querySelectorAll(".live-followed .task").length===2);
      // Watching a game: the one of another followed player shows up on the screen, and the touch goes to it.
      await page.locator('.live-followed [data-live-game="Game0001"]').click();await page.waitForFunction(()=>broadcast.game?.id==="Game0001");
      await page.evaluate(()=>broadcastFollow.toggle({name:"Li, Wei",fide:8600001}));server.on=[0,1,2];await check();
      await page.locator("#noticeBanner .app-notice-open").click();await page.waitForFunction(()=>broadcast.game?.id==="Game0002");
      // It ended: the notice leaves the bar, and what is opened late still shows the game.
      await page.evaluate(()=>{window.away=true;broadcastFollow.toggle({name:"Reis, Lia",fide:8300001});});
      const list=()=>page.evaluate(()=>notifications.list().filter(item=>!item.read).map(item=>item.params.game));
      server.over=[0];server.on=[1,2];await check();assert(!(await list()).includes("Game0001"));
      await page.evaluate(()=>{const item=notifications.list().find(item=>item.params.game==="Game0001");void broadcastFollow.openNotice(item.params);});await page.waitForFunction(()=>broadcast.game?.id==="Game0001"&&broadcast.game.headers.Result==="1-0");
      // Turned off, or nobody followed any more: nothing is told, and the list still shows who plays.
      await page.evaluate(()=>{window.told.length=0;notifications.configure({categories:{...notifications.settings().categories,follow:false}});});server.over=[];server.on=[1,2];await check();assert.deepEqual(await told(),[]);
      assert.equal(await page.evaluate(()=>broadcastFollow.playing().length),2);
      await page.evaluate(()=>{for(const one of JSON.parse(localStorage.lcFollow).players)broadcastFollow.toggle({name:one.name,fide:Number(one.key.slice(1))});});assert.deepEqual(await kept(),[]);assert.equal(await page.evaluate(()=>broadcastFollow.playing().length),0);
      await page.evaluate(()=>{window.away=false;});await open();await fits("Ao vivo");await axe("Ao vivo");
      assert.deepEqual(errors,[]);console.log("PASS",where);
    } catch(error) {console.log("FAIL",where,error.message);process.exitCode=1;} finally {await context.close();}
  };
  try {
    const all=[[320,640,"pt-BR","dark","extra"],[393,852,"en","light","normal"],[852,393,"es","dark","normal"],[820,1180,"pt-BR","light","large"],[1600,900,"en","dark","normal"]];
    await Promise.all([0,1].map(async()=>{while(all.length)await one(all.shift());}));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
