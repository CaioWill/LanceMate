// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Sharing the app: the code, the address, the Android bridge and the copy, in every language and size, also without internet.
const assert=require("node:assert/strict"),fs=require("node:fs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",address="https://caiowill.github.io/LanceMate/";

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [width,height,language,theme,textSize] of [[320,640,"es","dark","extra"],[390,844,"pt-BR","light","normal"],[390,844,"en","dark","normal"],[844,390,"pt-BR","light","normal"],[1280,800,"en","light","normal"]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<1100,serviceWorkers:"block",permissions:["clipboard-read","clipboard-write"]});
      const page=await context.newPage(),errors=[],outside=[];
      page.on("pageerror",error=>errors.push(error.message));
      page.on("request",request=>{if (!request.url().startsWith(new URL(base).origin)&&!/^(data|blob):/.test(request.url())) outside.push(request.url());});
      await context.addInitScript(()=>{Object.defineProperty(Navigator.prototype,"share",{configurable:true,value:async data=>{window.sharedData=data;if (window.refuseShare) throw new DOMException("closed",window.refuseShare);}});});
      await openWorkspace(page,base);
      await page.evaluate(([language,appearance,textSize])=>{Object.assign(prefs,{language,appearance,textSize});applyPrefs();selectTab("more");},[language,theme,textSize]);
      await context.setOffline(true);
      const button=page.locator("#moreShare");
      await button.click();
      const sheet=page.locator("#shareApp"),where=[width,height,language,theme].join(" ");
      await sheet.waitFor();
      assert.equal(await sheet.locator(".share-address").textContent(),address);
      const seen=await sheet.evaluate(dialog=>{
        const box=dialog.querySelector(".share-qr").getBoundingClientRect(),paths=[...dialog.querySelectorAll(".share-qr path")].map(path=>getComputedStyle(path).fill);
        return {box:[box.width,box.height],paths,wide:dialog.scrollWidth-dialog.clientWidth,inside:dialog.getBoundingClientRect().right<=innerWidth&&dialog.getBoundingClientRect().left>=0,
          low:[...dialog.querySelectorAll("button:not(.window-back)")].map(item=>Math.round(item.getBoundingClientRect().height)),raw:/undefined|\{\w+\}/.test(dialog.textContent),
          names:[...dialog.querySelectorAll("button")].map(item=>item.textContent)};
      });
      assert.ok(seen.box[0]>=200&&Math.abs(seen.box[0]-seen.box[1])<1,where+" code "+seen.box);
      assert.deepEqual(seen.paths,["rgb(255, 255, 255)","rgb(0, 0, 0)"],where+" dark on white");
      assert.ok(seen.wide<=0&&seen.inside&&!seen.raw,where+" "+JSON.stringify(seen));
      // Everything has its own place: nothing over a button, the title, the code or the address.
      assert.deepEqual(await sheet.evaluate(dialog=>{
        const parts=[...dialog.querySelectorAll("button,h2,.share-qr,.share-code p")].map(part=>[part.id||part.className.baseVal||part.className||part.textContent,part.getBoundingClientRect()]);
        return parts.flatMap(([one,a],index)=>parts.slice(index+1).filter(([,b])=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1).map(([two])=>one+" over "+two));
      }),[],where);
      assert.ok(seen.low.every(value=>value>=48),where+" "+seen.low);
      assert.equal(await sheet.locator("#shareBack").evaluate(back=>back.getBoundingClientRect().height),44,where+" arrow");
      if (process.env.LANCE_SHOTS) await page.screenshot({path:process.env.LANCE_SHOTS+"/compartilhar-"+[width,language,theme].join("-")+".png"});
      await sheet.locator("#shareCopy").click();
      await page.waitForFunction(()=>document.querySelector("#shareStatus").textContent);
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),address);
      assert.equal(await sheet.locator("#shareStatus").textContent(),{"pt-BR":"Link copiado.",en:"Link copied.",es:"Enlace copiado."}[language]);
      await sheet.locator("#shareSend").click();
      const sent=await page.evaluate(()=>window.sharedData);
      assert.equal(sent.url,address);assert.match(sent.text,{"pt-BR":/aprenda e jogue xadrez/,en:/learn and play chess/,es:/aprende y juega ajedrez/}[language]);
      // Closing the phone's sheet says nothing; a refusal says what to do.
      await page.evaluate(()=>{window.refuseShare="AbortError";});await sheet.locator("#shareSend").click();await page.waitForTimeout(80);
      assert.equal(await sheet.locator("#shareStatus").textContent(),"");
      await page.evaluate(()=>{window.refuseShare="NotAllowedError";});await sheet.locator("#shareSend").click();
      await page.waitForFunction(()=>document.querySelector("#shareStatus").textContent);
      assert.equal(await page.evaluate(()=>window.lanceNativeBack()),true);
      await sheet.waitFor({state:"detached"});
      assert.equal(await page.evaluate(()=>document.activeElement?.id),"moreShare",where+" focus comes back");
      // The code is also a link to the same address: a common one in the browser; on Android and on the desktop the app opens it.
      await page.evaluate(()=>openShare());
      const code=sheet.locator("#shareOpen");
      assert.deepEqual(await code.evaluate(link=>[link.href,link.target,link.rel,link.onclick,link.getAttribute("aria-label").includes(link.href)]),[address,"_blank","noopener noreferrer",null,true],where);
      await page.keyboard.press("Escape");await sheet.waitFor({state:"detached"});
      for (const bridge of ["LanceFiles","LanceDesktopSupport"]) for (const answer of [true,false]) {
        await page.evaluate(([bridge,answer])=>{window.opened=0;const open=()=>{window.opened++;return answer;};window[bridge]=bridge==="LanceFiles"?{openSite:open}:{site:async()=>open()};openShare();},[bridge,answer]);
        await code.click();await code.focus();await page.keyboard.press("Enter");await page.waitForTimeout(40);
        assert.equal(await page.evaluate(()=>window.opened),2,where+" "+bridge);assert.equal(Boolean(await sheet.locator("#shareStatus").textContent()),!answer,where+" "+bridge);
        await page.keyboard.press("Escape");await sheet.waitFor({state:"detached"});await page.evaluate(bridge=>{delete window[bridge];},bridge);
      }
      // In the Android app: the bridge sends one text with the address; an app without the bridge keeps the code and the copy.
      await page.evaluate(()=>{window.LanceFiles={share(text){window.sentByAndroid=text;return true;}};openShare();});
      await sheet.locator("#shareSend").click();
      assert.ok((await page.evaluate(()=>window.sentByAndroid)).endsWith(" "+address));
      await page.keyboard.press("Escape");await sheet.waitFor({state:"detached"});
      await page.evaluate(()=>{window.LanceFiles={};openShare();});
      assert.equal(await sheet.locator("#shareSend").count(),0);assert.equal(await sheet.locator("#shareCopy").count(),1);
      if (process.env.LANCE_AXE_SOURCE) {
        await page.evaluate(fs.readFileSync(process.env.LANCE_AXE_SOURCE,"utf8"));
        const found=await page.evaluate(async()=>(await axe.run("#shareApp",{runOnly:["wcag2a","wcag2aa","wcag21a","wcag21aa"]})).violations.map(item=>item.id+": "+item.nodes[0].html.slice(0,120)));
        assert.deepEqual(found,[],where);
      }
      // Never offered in the middle of a game.
      assert.equal(await page.evaluate(()=>document.querySelector("#morePage").contains(document.querySelector("#moreShare"))),true);
      assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
      await context.close();
    }
    console.log("Compartilhar: QR code, endereço, envio e cópia em 320, 390, 844 e 1280, três idiomas, claro e escuro, sem internet.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
