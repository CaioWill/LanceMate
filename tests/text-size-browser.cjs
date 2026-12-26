// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// "Muito grande" is for who cannot read the small text: on every screen the words have to grow, and still fit a narrow phone.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const base=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/").replace(/\/$/,"");
const SCREENS={aprender:"selectTab('aprender')",explorar:"openLearn('masters')",aulas:"openLearn('curriculum')",puzzles:"openLearn('puzzles')",jogar:"selectTab('jogar')",mais:"selectTab('more')",ajuda:"selectTab('help')",
  conquistas:"openShellDestination('achievements')",aparencia:"settingsPages.open('settingsLook')",jogo:"settingsPages.open('settingsPlay','chess')",conta:"settingsPages.open('settingsAccount')",avisos:"settingsPages.open('settingsNotify')",apoio:"openSupport()",livro:"openBook(BOOKS[0].id)"};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  try {
    const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true,serviceWorkers:"block"}),page=await context.newPage();page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,base);
    const read=async size=>{
      await page.evaluate(size=>{prefs.textSize=size;savePrefs(null);applyPrefs();},size);const all={};
      for (const [name,open] of Object.entries(SCREENS)) {
        await page.evaluate("(()=>{document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());"+open+";return 1})()");await page.waitForTimeout(350);
        all[name]=await page.evaluate(()=>{
          const top=[...document.querySelectorAll("dialog[open]")].at(-1)||$("#appMain"),walk=document.createTreeWalker(top,NodeFilter.SHOW_TEXT),words={},bad=[];
          if (document.documentElement.scrollWidth>innerWidth+1) bad.push("sideways");
          while (walk.nextNode()) {
            const text=walk.currentNode.textContent.trim(),node=walk.currentNode.parentElement;
            if (text.length<3||!node.checkVisibility({visibilityProperty:true})||node.closest(".sr-only,#board,svg,[aria-hidden=true]")) continue;
            words[text.slice(0,60)]=parseFloat(getComputedStyle(node).fontSize);
            const box=node.getBoundingClientRect();if (box.width>3&&(box.right>innerWidth+2||box.left<-2)) bad.push("outside "+text.slice(0,30));
          }
          return {words,bad};
        });
      }
      return all;
    };
    const normal=await read("normal"),extra=await read("extra");
    for (const name of Object.keys(SCREENS)) {
      const seen=Object.entries(normal[name].words).filter(([text])=>extra[name].words[text]),still=seen.filter(([text,size])=>extra[name].words[text]<=size*1.05);
      assert.ok(seen.length>4,name+" was read");
      // A big title may already be at its limit; the text that is small has no excuse.
      assert.deepEqual(still.filter(([,size])=>size<16),[],name+": small text that does not grow");
      assert.ok(still.length<=seen.length*.12,name+": "+still.length+" of "+seen.length+" did not grow");
      assert.deepEqual(extra[name].bad,[],name);
    }
    assert.ok(await page.locator("#appHeaderBrand strong").isVisible(),"the name of the app stays on the screen");
  } finally {await browser.close();}
  assert.deepEqual(errors,[]);console.log("Tamanho do texto: "+Object.keys(SCREENS).length+" telas, aprovado.");
})().catch(error=>{console.error(error);process.exit(1);});
