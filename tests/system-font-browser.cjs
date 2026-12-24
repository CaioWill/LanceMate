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
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
