// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// What is told with the app out of sight: it goes to the system, or waits for the person to come back. Never lost, never twice.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const app="https://lancemate.test",root=process.env.LANCE_APP_ROOT||path.join(__dirname,"../app");
const types={".js":"application/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".json":"application/json",".wasm":"application/wasm",".mjs":"text/javascript"};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),failed=[];
  try {
    const check=async(name,work,android=null)=>{
      const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
      await context.route("**/*",async route=>{
        const url=new URL(route.request().url());if(url.origin!==app)return route.abort();
        const file=path.join(root,url.pathname==="/"?"index.html":url.pathname),body=await fs.readFile(file).catch(()=>null);
        return body?route.fulfill({body,contentType:types[path.extname(file)]||"application/octet-stream"}):route.fulfill({status:404,body:""});
      });
      await context.addInitScript(android=>{
        localStorage.setItem("lcFirstAccess",'"done"');window.told=[];
        window.Notification=class {static permission="granted";static requestPermission(){return Promise.resolve("granted");}constructor(title){window.told.push(title);}};
        if(android)window.LanceNotify={state:()=>JSON.stringify(android.state),permission:()=>android.permission,post:(id,category,title)=>{if(!android.state.blocked?.includes(category))window.told.push(title);},dismiss(){},plan(){},shown:()=>0};
        Object.defineProperty(document,"hidden",{configurable:true,get:()=>Boolean(window.away)});
        // Always at noon: the quiet hours do not depend on when the test runs.
        const Real=Date,start=new Real(2026,11,21,12,30).getTime(),base=Real.now();
        window.Date=class extends Real {constructor(...args){super(...(args.length?args:[start+Real.now()-base+(window.later||0)]));}static now(){return start+Real.now()-base+(window.later||0);}};
      },android);
      const page=await context.newPage(),errors=[];page.on("pageerror",error=>errors.push(error.message));
      await page.goto(app+"/");await page.evaluate(()=>historyReady);
      await page.evaluate(()=>{selectTab("aprender");openLearn("home");notifications.clear();
        window.leave=()=>{window.away=true;document.dispatchEvent(new Event("visibilitychange"));};
        window.back=()=>{window.away=false;document.dispatchEvent(new Event("visibilitychange"));};});
      const titles=()=>page.locator(".app-notice:not(.leaving) strong").allTextContents();
      try {await work(page,titles);assert.deepEqual(errors,[]);console.log("ok",name);}
      catch(error){failed.push(name);console.log("FALHOU",name,String(error.message).split("\n").slice(0,8).join(" | "));}
      await context.close();
    };
    const tell=(page,...list)=>page.evaluate(list=>list.map(([type,key,options])=>notifications.notify(type,{key,...options})),list);

    await check("desligado fora do app: espera a volta",async(page,titles)=>{
      await page.evaluate(()=>leave());await tell(page,["round","a"]);
      assert.deepEqual(await page.evaluate(()=>told),[]);await page.waitForTimeout(300);assert.deepEqual(await titles(),[],"nada nasce no app escondido");
      await page.evaluate(()=>back());assert.deepEqual(await titles(),["Rodada encerrada"]);assert.equal(await page.evaluate(()=>notifications.unread()),1);
      await page.evaluate(()=>{leave();back();});assert.deepEqual(await titles(),["Rodada encerrada"],"sem repetir");
      await page.locator("#noticeBanner .app-notice-close").click();await page.waitForTimeout(5600);assert.deepEqual(await titles(),[],"fechado, não volta");
    });
    await check("esperando em segundo plano por mais de um minuto não se perde",async(page,titles)=>{
      await page.evaluate(()=>{notifications.configure({quietFrom:"12:00",quietTo:"13:00"});leave();});await tell(page,["round","b"]);
      // The end of the quiet hours comes with the app still out of sight.
      await page.evaluate(()=>{window.later=3600000;});await page.waitForTimeout(61000);
      assert.equal(await page.evaluate(()=>notifications.list()[0].held),true);await page.evaluate(()=>back());assert.deepEqual(await titles(),["Rodada encerrada"]);
    });
    await check("ligado fora do app: vai para o sistema, uma vez",async(page,titles)=>{
      await page.evaluate(()=>{notifications.configure({system:true});leave();});await tell(page,["round","c"],["round","c"]);
      await page.waitForFunction(()=>told.length===1);await page.evaluate(()=>back());await page.waitForTimeout(5600);
      assert.deepEqual(await titles(),[]);assert.equal(await page.evaluate(()=>told.length),1);assert.equal(await page.evaluate(()=>notifications.unread()),1);
    });
    for(const [name,android] of [["sem permissão",{permission:"denied",state:{}}],["categoria desligada no Android",{permission:"granted",state:{blocked:["tournament"]}}]])
      await check(name+": espera a volta",async(page,titles)=>{
        await page.evaluate(()=>{notifications.configure({system:true});leave();});await tell(page,["round","d"]);await page.waitForTimeout(200);
        assert.deepEqual(await page.evaluate(()=>told),[]);await page.evaluate(()=>back());assert.deepEqual(await titles(),["Rodada encerrada"]);
      },android);
    await check("mais de um: um depois do outro",async(page,titles)=>{
      await page.evaluate(()=>leave());await tell(page,["round","e"],["review","f"]);await page.evaluate(()=>back());
      const first=await titles();assert.equal(first.length,1);await page.locator("#noticeBanner .app-notice-close").click();
      await page.waitForFunction(first=>{const now=document.querySelector("#noticeBanner strong")?.textContent;return now&&now!==first;},first[0],{timeout:7000});
    });
    await check("quem volta tem o tempo inteiro para ler",async(page,titles)=>{
      await tell(page,["round","g"]);await page.waitForTimeout(5000);await page.evaluate(()=>leave());await page.waitForTimeout(3000);await page.evaluate(()=>back());
      await page.waitForTimeout(4500);assert.deepEqual(await titles(),["Rodada encerrada"]);await page.locator("#noticeBanner").waitFor({state:"detached",timeout:3000});
    });
    await check("conquista na tela continua quando o app redesenha escondido",async(page,titles)=>{
      await page.evaluate(()=>{const scope=recognitionPlace();return renderRecognitionNotice([{id:RECOGNITION_CATALOG[0].id}],scope);});assert.deepEqual(await titles(),["Nova conquista"]);
      await page.evaluate(()=>{leave();draw();back();});assert.deepEqual(await titles(),["Nova conquista"]);
    });
    await check("sua vez só vale fora do app: não aparece depois",async(page,titles)=>{
      await page.evaluate(()=>leave());await tell(page,["turn","h",{hiddenOnly:true}]);await page.evaluate(()=>back());await page.waitForTimeout(5600);
      assert.deepEqual(await titles(),[]);assert.equal(await page.evaluate(()=>notifications.unread()),1);
    });
    await check("categoria desligada não aparece em lugar nenhum",async(page,titles)=>{
      await page.evaluate(()=>{notifications.configure({system:true,categories:{...notifications.settings().categories,tournament:false}});leave();});
      assert.deepEqual(await tell(page,["round","i"]),[false]);await page.evaluate(()=>back());assert.deepEqual([await titles(),await page.evaluate(()=>told)],[[],[]]);
    });
  } finally {await browser.close();}
  assert.deepEqual(failed,[]);console.log("Avisos com o app fora da tela: sistema ou espera, sem perder e sem repetir");
})().catch(error=>{console.error(error.message);process.exit(1);});
