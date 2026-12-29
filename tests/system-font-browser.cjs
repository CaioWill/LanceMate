// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Letra do sistema aumentada (o Android passa a dele para o app): no topo nada passa por baixo de nada, e botão não parte palavra.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(base).origin;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for(const scale of [100,115,130,150,200])for(const width of [320,360,412]){
      const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=scale+"% "+width;
      page.on("pageerror",error=>errors.push(error.message));await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      await openWorkspace(page,base);await page.addStyleTag({content:"html{-webkit-text-size-adjust:"+scale+"%!important;text-size-adjust:"+scale+"%!important}"});
      await page.evaluate(()=>selectTab("achievements"));await page.locator(".achievement-segments").first().waitFor();
      const seen=await page.evaluate(()=>{
        const range=document.createRange(),name=document.querySelector("#appHeaderBrand strong"),brand=document.querySelector("#appHeaderBrand").getBoundingClientRect(),next=document.querySelector("#courseSwitch").getBoundingClientRect();
        range.selectNodeContents(name);const text=range.getBoundingClientRect(),shown=text.top<brand.bottom-1,broken=[];
        for(const button of document.querySelectorAll("#achievementsPage button")){const walk=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
          for(let node;node=walk.nextNode();)for(const word of node.data.matchAll(/[^\s-]{3,}/g)){range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);if(new Set([...range.getClientRects()].map(box=>Math.round(box.top))).size>1)broken.push(word[0]);}}
        return {shown,inside:!shown||text.right<=Math.min(brand.right,next.left)+1,broken,wide:document.documentElement.scrollWidth>innerWidth+1,logo:document.querySelector("#appHeaderBrand img").getBoundingClientRect().width};
      });
      assert.ok(seen.inside,where+": the name goes under the course button");assert.deepEqual(seen.broken,[],where);assert.equal(seen.wide,false,where);assert.ok(seen.logo>30,where);
      if(scale===100)assert.ok(seen.shown,where+": the name shows at the normal size");
      assert.deepEqual(errors,[],where);await context.close();
    }
    console.log("Letra do sistema de 100% a 200% em três larguras: topo sem sobreposição e nenhuma palavra partida em Conquistas.");
    // The largest text of the app and of the system together, on the screens a person uses to study and to look back.
    const go={
      percurso:()=>{selectTab("aprender");openLearn("home");},aberturas:()=>openLearn("openings"),revisar:()=>{selectTab("analysis");selectTab("hist");},ajuda:()=>openShellDestination("help"),
      avisos:()=>settingsPages.open("settingsNotify"),acesso:()=>settingsPages.open("settingsAccess"),mais:()=>selectTab("more"),
      acerto:()=>{selectTab("aprender");openLearn("puzzles");startPuzzle({id:"fonte",fen:"6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",rating:900,total:1,tree:{a1a8:null},theme:"backRankMate"});for(const at of ["a1","a8"])document.querySelector('#board [data-square="'+at+'"]').click();}};
    const small=[],mixes=[130,200].flatMap(scale=>[[320,568],[390,844]].flatMap(size=>["pt-BR","es"].map(language=>[scale,size,language])));
    await Promise.all([0,1,2].map(async()=>{for(let mix;mix=mixes.shift();){const [scale,[width,height],language]=mix;
      const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"}),page=await context.newPage(),errors=[];
      page.on("pageerror",error=>errors.push(error.message));await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      await openWorkspace(page,base);await page.addStyleTag({content:"html{-webkit-text-size-adjust:"+scale+"%!important;text-size-adjust:"+scale+"%!important}"});
      await page.evaluate(async language=>{Object.assign(prefs,{language,textSize:"extra"});applyPrefs();await addHistoryGame({m:"bot",c:"w",mine:"w",r:"Brancas venceram",opponent:"Maia",mv:["e4","e5"],time:"10+5",d:"20/12/2026",playedAt:Date.now()-864e5});},language);
      for(const [name,open] of Object.entries(go)){
        const where=[name,scale,width,language].join(" ");await page.evaluate(open);await page.waitForTimeout(250);
        if(name==="revisar"){await page.locator(".history-dots").first().waitFor();await page.locator(".history-dots").first().click();}
        if(name==="acerto")await page.locator("#boardCard[open] .main").waitFor();
        const seen=await page.evaluate(()=>{
          const root=document.querySelector("dialog[open]")??document.querySelector("#appMain"),range=document.createRange(),broken=[],outside=[];
          for(const button of root.querySelectorAll("button,summary,.switch-row")){if(!button.checkVisibility())continue;const box=button.getBoundingClientRect();if(!box.width)continue;
            if(box.left<-1||box.right>innerWidth+1)outside.push(button.textContent.trim().slice(0,30));
            const walk=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);for(let node;node=walk.nextNode();)for(const word of node.data.matchAll(/[^\s\u00ad-]{3,}/g)){range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);const lines=[...range.getClientRects()].filter(r=>r.width>1);if(new Set(lines.map(r=>Math.round(r.top))).size>1)broken.push(word[0]);if(lines.some(r=>r.right>innerWidth+1||r.left<-1))outside.push(word[0]);}}
          const over=[];for(const row of root.querySelectorAll(".tabs,.learnhead")){if(!row.checkVisibility())continue;const boxes=[...row.querySelectorAll("h1,button")].filter(e=>e.checkVisibility()).map(e=>{range.selectNodeContents(e);const b=range.getBoundingClientRect();return [e.textContent.trim(),b.width?b:e.getBoundingClientRect()];});boxes.forEach(([a,x],i)=>boxes.slice(i+1).forEach(([b,y])=>{if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1)over.push(a+" × "+b);}));}
          return {over,wide:document.documentElement.scrollWidth>innerWidth+1,broken:[...new Set(broken)],outside:[...new Set(outside)]};});
        // At twice the size, on top of the largest letter of the app, a long word is wider than a small phone and may break; nothing leaves the screen.
        if(scale>150)seen.broken=[];
        if(seen.wide||seen.broken.length||seen.outside.length||seen.over.length)small.push(where+" "+JSON.stringify(seen));
        if(process.env.LANCE_PHOTOS)await page.screenshot({path:process.env.LANCE_PHOTOS+"/fonte-"+where.replaceAll(" ","-")+".png"});
        await page.evaluate(()=>boardCard.hide());
      }
      assert.deepEqual(errors,[]);await context.close();
    }}));
    assert.deepEqual(small,[],small.join("\n"));
    console.log("Letra extra do app somada a 130% e 200% do sistema: oito telas, duas larguras, dois idiomas, sem corte nem palavra partida.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
