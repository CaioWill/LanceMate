// SPDX-License-Identifier: AGPL-3.0-only
// A janela do Google de verdade no navegador, com o Google e o servidor imitados: abre no meio, não duplica, fecha sozinha e nunca deixa a pessoa sem saída.
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const app="https://lancemate.test",auth="https://testlance.supabase.co",code="synthetic-google-code-01",photos=process.env.PHOTOS;
const cors={"access-control-allow-origin":app,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"content-type, apikey, authorization"};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    async function world(options={}) {
      const ctx=await browser.newContext({serviceWorkers:"block",...options}), server={hold:false,answer:{code},exchanges:0,errors:[]};
      const page=await ctx.newPage();
      ctx.on("page",tab=>tab.on("console",message=>{if (message.type()==="error"&&/Security Policy|Uncaught/.test(message.text())) server.errors.push(message.text());}));
      await ctx.route(app+"/**",async route=>{
        const url=new URL(route.request().url());
        if (url.pathname==="/raw/online.json") return route.fulfill({json:{url:auth,publishableKey:"sb_publishable_test_only_0000000000000",googleOAuth:true}});
        const file=url.pathname==="/"?"/index.html":url.pathname;
        if (!/^\/(index\.html|(?:core|raw)\/(?:seasonal-brand\/)?[\w.-]+)$/.test(file)) return route.fulfill({status:404});
        const type={js:"application/javascript",html:"text/html",svg:"image/svg+xml",css:"text/css"}[file.split(".").pop()]||"application/octet-stream";
        return route.fulfill({body:await fs.readFile(path.join(__dirname,"../app",file)),contentType:type});
      });
      // A tela do Google imitada corta a ligação com quem a abriu, como a verdadeira já avisa que pode fazer.
      await ctx.route("https://accounts.google.com/**",route=>route.fulfill({contentType:"text/html",headers:{"cross-origin-opener-policy":"same-origin"},body:"<!doctype html><title>Conta de teste</title><button id=go>Continuar</button><script>go.onclick=()=>location.replace("+JSON.stringify(server.back)+")</script>"}));
      await ctx.route(auth+"/**",async route=>{
        const request=route.request(),url=new URL(request.url()),send=json=>route.fulfill({json,headers:cors});
        if (request.method()==="OPTIONS") return route.fulfill({headers:cors,status:204});
        if (url.pathname==="/auth/v1/settings") return server.hold?undefined:send({external:{google:true}});
        if (url.pathname==="/auth/v1/authorize") {
          const back=new URL(url.searchParams.get("redirect_to"));for (const [key,value] of Object.entries(server.answer)) back.searchParams.set(key,value);
          server.back=back.href;return route.fulfill({contentType:"text/html",body:'<!doctype html><script>location.replace("https://accounts.google.com/o/oauth2/v2/auth")</script>'});
        }
        if (url.pathname==="/auth/v1/token") {server.exchanges++;return send({access_token:"local.oauth.signature",refresh_token:"fake-refresh-token",expires_in:3600,user:{id:"10000000-0000-4000-8000-000000000001",identities:[{provider:"google"}]}});}
        return route.fulfill({status:404,headers:cors,json:{}});
      });
      server.enter=async()=>{await openWorkspace(page,app);await openSettings(page,"settingsAccount");await page.locator("#settingsOpenAccount").click();await page.locator("#roomGoogle").waitFor();};
      server.tap=async()=>{const [popup]=await Promise.all([ctx.waitForEvent("page"),page.locator("#roomGoogle").click()]);return popup;};
      server.alone=()=>poll(()=>ctx.pages().length===1,"a janela do Google fechou");
      server.says=text=>page.locator("#roomStatus").getByText(text,{exact:true}).waitFor();
      return {ctx,page,server};
    }
    async function poll(check,what) {for (let k=0;k<80;k++) {if (await check()) return;await new Promise(ready=>setTimeout(ready,100));} throw new Error("não aconteceu: "+what);}
    const jobs={
      async "abre no meio, não duplica e fecha sozinha"() {
        const {ctx,page,server}=await world({viewport:{width:1280,height:800}});await server.enter();
        await page.evaluate(()=>{const open=window.open.bind(window);window.opened=[];window.open=(...args)=>{opened.push(args);return open(...args);};window.sameApp=1;});
        const popup=await server.tap();await popup.locator("#go").waitFor();
        const [asked]=await page.evaluate(()=>opened),place=Object.fromEntries(asked[2].split(",").map(part=>part.split("=")));
        assert.equal(asked[1],"lanceGoogle");assert.deepEqual([place.popup,place.width,place.height],["yes","500","680"]);
        const own=await page.evaluate(()=>[screenX,screenY,outerWidth,outerHeight]);
        assert(Math.abs(Number(place.left)+250-(own[0]+own[2]/2))<=1&&Math.abs(Number(place.top)+340-(own[1]+own[3]/2))<=1||Number(place.top)===0,"no meio: "+asked[2]+" de "+own);
        assert.equal(await popup.evaluate(()=>window.opener),null,"a tela do Google não alcança o app");
        assert.equal(await page.evaluate(()=>onlineRoom.session),null);
        await popup.locator("#go").click();await server.alone();await server.says("Você entrou com Google.");
        assert.deepEqual(await page.evaluate(()=>[sameApp,opened.length,googleAttempt]),[1,1,null]);assert.equal(server.exchanges,1);assert.deepEqual(server.errors,[]);await ctx.close();
      },
      async "segundo toque, fechada no começo e fechada no Google"() {
        const {ctx,page,server}=await world();await server.enter();server.hold=true;
        const first=await server.tap();await first.locator("#googleCallbackWait").waitFor();
        await page.locator("#roomGoogle").click();await page.waitForTimeout(300);assert.equal(ctx.pages().length,2,"o segundo toque traz a mesma janela");
        await first.close();await server.says("A janela do Google foi fechada. Toque de novo para tentar outra vez.");assert.equal(await page.evaluate(()=>googleAttempt),null);
        server.hold=false;const second=await server.tap();await second.locator("#go").waitFor();await second.close();await page.bringToFront();
        await server.says("Se você fechou a janela do Google, toque de novo para tentar outra vez.");
        const third=await server.tap();await third.locator("#go").click();await server.alone();await server.says("Você entrou com Google.");assert.equal(server.exchanges,1);await ctx.close();
      },
      async "bloqueio, cancelar pelo app, recusa e tempo esgotado"() {
        const {ctx,page,server}=await world();await server.enter();
        await page.evaluate(()=>{window.realOpen=window.open;window.open=()=>null;});await page.locator("#roomGoogle").click();
        await server.says("O navegador bloqueou a janela do Google. Permita janelas para este site e toque de novo.");assert.equal(await page.evaluate(()=>googleAttempt),null);
        await page.evaluate(()=>{window.open=realOpen;});server.hold=true;let popup=await server.tap();await popup.locator("#googleCallbackWait").waitFor();
        await page.locator("#roomGoogleCancel").click();await server.alone();await server.says("Autenticação Google cancelada.");
        server.hold=false;server.answer={error:"access_denied",error_description:"The user denied the request"};popup=await server.tap();await popup.locator("#go").click();await server.alone();await server.says("Autenticação Google cancelada.");
        server.answer={code};await page.evaluate(()=>{window.realTimeout=setTimeout;window.setTimeout=(run,wait,...more)=>realTimeout(run,wait===GOOGLE_TIMEOUT?1500:wait,...more);});
        popup=await server.tap();await popup.locator("#go").waitFor();await server.says("A confirmação do Google expirou. Tente novamente.");
        // Quem demorou e só agora confirma: não entra, e a janela diz para voltar.
        if (!popup.isClosed()) {await popup.locator("#go").click();await popup.locator("#googleCallbackBack").waitFor();assert.equal(await popup.locator("#googleCallbackStatus").textContent(),"Volte ao LanceMate para continuar.");
          await Promise.all([popup.waitForEvent("close"),popup.locator("#googleCallbackBack").click()]);}
        assert.deepEqual([server.exchanges,await page.evaluate(()=>onlineRoom.session)],[0,null]);await ctx.close();
      },
      async "página principal fechada e navegador que não deixa fechar"() {
        const {ctx,page,server}=await world();await server.enter();const stuck=await server.tap();await stuck.locator("#go").waitFor();
        await stuck.addInitScript(()=>{window.close=()=>{};});await stuck.locator("#go").click();await server.says("Você entrou com Google.");
        await stuck.getByText("Pronto. Pode voltar ao LanceMate.",{exact:true}).waitFor();assert.equal(await stuck.evaluate(()=>location.search),"");
        await stuck.locator("#googleCallbackBack").click();await stuck.waitForURL(app+"/index.html");await stuck.waitForFunction(()=>typeof onlineRoom!=="undefined"&&onlineRoom.session?.userId);assert.equal(ctx.pages().length,2);
        await ctx.close();
        const lone=await world();await lone.server.enter();const left=await lone.server.tap();await left.locator("#go").waitFor();await lone.page.close();await left.locator("#go").click();
        await left.getByText("O LanceMate não está mais aberto na outra janela. Abra de novo e entre com o Google.",{exact:true}).waitFor();
        await left.locator("#googleCallbackBack").click();await left.waitForURL(app+"/index.html");assert.equal(lone.server.exchanges,0);await lone.ctx.close();
      },
      async "aparência: sem clarão, temas, idiomas, letra grande e telas pequenas"() {
        for (const [width,height,language,look,textSize,season,motion] of [[320,480,"es","dark","extra","","reduce"],[360,740,"en","light","normal","christmas","no-preference"],[844,340,"pt-BR","dark","extra","halloween","no-preference"],[500,680,"pt-BR","light","normal","","no-preference"],[500,680,"en","dark","large","","reduce"]]) {
          const {ctx,page,server}=await world({viewport:{width,height},reducedMotion:motion,colorScheme:look==="dark"?"light":"dark"});
          await page.goto(app+"/raw/google-callback.html");await page.evaluate(prefs=>localStorage.setItem("lcPrefs",JSON.stringify(prefs)),{language,appearance:look,textSize,palette:"cobre"});
          await page.addInitScript(()=>{document.addEventListener("readystatechange",()=>{window.early??=[document.documentElement.dataset.theme,document.documentElement.lang];});});
          await page.goto(app+"/raw/google-callback.html?flow="+"a".repeat(32)+"&code="+code+(season?"&season="+season:""));
          assert.deepEqual(await page.evaluate(()=>early),[look,language],"tema antes da primeira pintura");
          const wait=await page.locator("#googleCallbackWait i").first().evaluate(node=>getComputedStyle(node).animationName);assert.equal(wait,motion==="reduce"?"none":"wait");
          const name=[width,language,look,season||"normal"].join("-");if (photos) await page.screenshot({path:photos+"/google-espera-"+name+".png"});
          await page.locator("#googleCallbackBack").waitFor();if (photos) await page.screenshot({path:photos+"/google-volta-"+name+".png"});
          const seen=await page.evaluate(()=>{
            const rgb=text=>text.match(/[\d.]+/g).slice(0,3).map(Number),light=c=>{const [r,g,b]=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
            const contrast=(a,b)=>{const [x,y]=[light(rgb(a)),light(rgb(b))].sort((m,n)=>n-m);return (x+.05)/(y+.05);},css=node=>getComputedStyle(node),body=css(document.body).backgroundColor;
            const button=document.querySelector("#googleCallbackBack"),box=button.getBoundingClientRect(),main=document.querySelector("main").getBoundingClientRect();
            return {text:contrast(css(document.querySelector("#googleCallbackStatus")).color,body),button:contrast(css(button).color,css(button).backgroundColor),html:css(document.documentElement).backgroundColor===body,high:box.height,middle:Math.abs(box.left+box.width/2-innerWidth/2),main:Math.abs(main.left+main.width/2-innerWidth/2),
              wide:document.documentElement.scrollWidth<=innerWidth,tall:main.height<=innerHeight,focus:document.activeElement===button,logo:document.querySelector("img").naturalWidth>0&&document.querySelector("img").src.split("/").pop(),font:document.fonts.check("800 16px Nunito")};});
          assert(seen.text>=4.5&&seen.button>=4.5&&seen.html&&seen.high>=48&&seen.middle<=1&&seen.main<=1&&seen.wide&&seen.tall&&seen.focus&&seen.font,name+" "+JSON.stringify(seen));
          assert.equal(seen.logo,season?season+"-"+look+".svg":"lancemate-monogram.svg");assert.deepEqual(server.errors,[]);await ctx.close();
        }
      }
    };
    const outcomes=await Promise.allSettled(Object.entries(jobs).map(([name,job])=>job().then(()=>console.log("passou: "+name),error=>{console.error("FALHOU: "+name);throw error;})));
    const failed=outcomes.filter(item=>item.status==="rejected");if (failed.length) throw failed[0].reason;
    console.log("Janela do Google: aberta e fechada de verdade no navegador, com o Google imitado.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
