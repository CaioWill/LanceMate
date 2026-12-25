// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Aparelhos com a mesma conta na janela Sincronização: a rede é simulada, o banco é local e as telas são as reais.
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{acceptQuestions,openWorkspace}=require("./navigation-helpers.cjs"),{readFile}=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const base=(process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/").replace(/\/$/,""),host="https://testlance.supabase.co";
/* id: a linha da janela, "english" ou "awards". state.between: roda uma vez, bem antes da gravação seguinte. */
async function syncDevices(id){
  const {PGlite}=require("../online/node_modules/@electric-sql/pglite"),{ana,init}=await import("../online/db-fixture.mjs");
  const db=new PGlite(),browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[],state={off:false,between:null,writes:0},ready=new Set();
  await init(db);
  const propose=async name=>{await db.exec(await readFile(path.join(__dirname,"../online/supabase/optional/"+name),"utf8"));ready.add(/english/.test(name)?"english":/days/.test(name)?"days":"awards");};
  const device=async(name,size,prepare,value)=>{
    const ctx=await browser.newContext({serviceWorkers:"block",viewport:size}),page=await ctx.newPage();page.name=name;
    page.on("pageerror",e=>errors.push(name+": "+e.message));await acceptQuestions(page);
    await page.route("**/raw/online.json",r=>r.fulfill({json:{url:host,publishableKey:"sb_publishable_test_only_0000000000000"}}));
    await page.route(host+"/**",async r=>{
      const url=new URL(r.request().url()),action=r.request().postDataJSON();
      if(url.pathname==="/auth/v1/token")return r.fulfill({json:{access_token:ana,refresh_token:"apenas-no-teste",expires_in:3600,user:{id:ana}}});
      if(state.off)return r.abort("internetdisconnected");
      if(action?.type==="matchState")return r.fulfill({json:{queue:"idle"}});
      const joined=/^(english|awards|days)(Read|Write|Delete)$/.exec(action?.type??"");
      if(joined){
        assert.equal(url.searchParams.get("sync"),"1");if(!ready.has(joined[1]))return r.fulfill({json:{missing:true}});
        if(joined[2]==="Write"){state.writes++;if(state.between){const f=state.between;state.between=null;await f();}}
        const {rows:[{d}]}=await db.query("select public.lance_"+joined[1]+"_sync($1,$2,$3,$4) d",[ana,action.type,action.revision??null,action.progress??null]);
        return r.fulfill({status:d.error?409:200,json:d});
      }
      if(action?.type==="syncRead"){const {rows:[{d}]}=await db.query("select public.lance_sync($1,'syncRead',null,null) d",[ana]);return r.fulfill({json:{...d,notebook:1}});}
      return r.fulfill({status:404,json:{}});
    });
    await openWorkspace(page,base);
    await page.locator('[data-t="jogar"]').click();await page.locator('[data-network="online"]').click();await page.locator("#networkSetupRooms").click();
    await page.locator("#roomLogin [name=email]").fill("teste@example.org");await page.locator("#roomLogin [name=password]").fill("senha-apenas-no-teste");await page.locator("#roomLogin button[type=submit]").click();
    await page.locator("#roomSync").waitFor();if(prepare)await page.evaluate(prepare,value);
    await page.locator("#roomSync").click();await page.locator("[data-sync-group=training]").waitFor();return page;
  };
  const row=page=>page.locator("label:has([data-sync-group="+id+"])"),note=page=>page.locator(".account-sync-dialog .social-status").textContent();
  const says=(page,text)=>page.waitForFunction(t=>document.querySelector(".account-sync-dialog .social-status").textContent.includes(t),text,{timeout:20000}).catch(async()=>{throw new Error(page.name+": esperava \""+text+"\", apareceu \""+await note(page)+"\"");});
  return {db,ana,errors,state,propose,device,row,note,says,
    /* uma linha só, e os mesmos botões do xadrez: enviar ou receber juntam do mesmo jeito */
    join:async(page,text="Pronto",button="#syncUpload")=>{await page.locator("[data-sync-group="+id+"]").check();await page.locator(button).click();await says(page,text);},
    again:async page=>{await page.locator("#syncRefresh").click();await says(page,"Cópias comparadas");},
    reopen:page=>page.evaluate(()=>{document.querySelector(".account-sync-dialog").close();return openSync();}),
    /* cabe na tela, com alvo de toque de 44 px */
    fits:async page=>{const box=await row(page).evaluate(e=>{e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect(),d=e.closest("dialog");return {h:r.height,l:r.left,r:r.right,w:innerWidth,x:d.scrollWidth-d.clientWidth};});
      assert(box.h>=44&&box.l>=0&&box.r<=box.w&&box.x<=0,page.name+JSON.stringify(box));if(process.env.FOTO)await page.screenshot({path:process.env.FOTO+"-"+id+"-"+page.name+".png"});},
    names:async(page,names)=>{for(const [lang,name] of Object.entries(names)){await page.evaluate(l=>{document.querySelector(".account-sync-dialog").close();uiLanguage=l;return openSync();},lang);await row(page).waitFor();assert.match(await row(page).innerText(),new RegExp("^"+name));}},
    close:async()=>{await browser.close();await db.close();}};
}
module.exports={syncDevices};
