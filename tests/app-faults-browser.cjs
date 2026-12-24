// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Uma falha do app, da tela até o painel, com a 040 num banco local. Dados fictícios.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {openWorkspace,openSettings}=require("./navigation-helpers.cjs"),{adminServer,FACTOR,USER}=require("./admin-fixture.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const host="https://testlance.supabase.co",key="sb_publishable_test_only_0000000000000",RPC="/rest/v1/rpc/lance_report_fault";
const APP=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",FOTOS=process.env.FOTOS;
(async()=>{
  const {database,file}=await import("../online/reports-fixture.mjs"),{ana}=await import("../online/db-fixture.mjs");
  const {db,rows,guest,signIn}=await database();for(const name of ["030_content_reports.sql","040_app_faults.sql"])await db.exec(await file("optional",name));
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try{
    const sent=[];
    const open=async({reports=true,choice,course="chess"}={})=>{
      const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),page=await context.newPage();page.setDefaultTimeout(15000);
      await context.addInitScript(([choice,course])=>{if(window.top===window&&!localStorage.semente){localStorage.semente=1;localStorage.lcCourse=JSON.stringify(course);if(choice!==null)localStorage.lcFaults=JSON.stringify({ok:choice});}},[choice??null,course]);
      await context.route("**/raw/online.json",route=>route.fulfill({json:{url:host,publishableKey:key,...(reports&&{reports:true})}}));
      await context.route(host+"/**",async route=>{
        const request=route.request(),url=new URL(request.url()),headers={"access-control-allow-origin":"*","access-control-allow-headers":"*"};
        if(request.method()==="OPTIONS")return route.fulfill({status:204,headers});if(url.pathname!==RPC)return route.fulfill({status:404,headers,json:{}});
        assert.equal(request.headers().authorization,undefined,"a conta não vai junto");const body=request.postDataJSON();sent.push(body);await guest();
        try{const [row]=await rows("select public.lance_report_fault($1,$2) as r",[body.sender_code,JSON.stringify(body.report)]);return route.fulfill({headers,json:row.r});}
        catch(error){return route.fulfill({status:400,headers,json:{code:error.code}});}
      });
      return {context,page};
    };
    const kept=page=>page.evaluate(()=>JSON.parse(localStorage.lcFaults||'{"list":[]}').list??[]);
    const fail=(target,secret)=>target.evaluate(secret=>{setTimeout(()=>{throw new TypeError('Cannot read "'+secret+'" of null');},0);Promise.reject(new RangeError("Fora do limite"));},secret);

    // 1. Sem permissão: guarda sem o que a pessoa escreveu, e nada sai
    let {context,page}=await open();await openWorkspace(page,APP);await fail(page,"minha frase secreta");
    await page.waitForFunction(()=>JSON.parse(localStorage.lcFaults||"{}").list?.length===2);const list=await kept(page);
    assert.deepEqual(list.map(x=>x.nome).sort(),["RangeError: Fora do limite","TypeError: Cannot read “…” of null"]);assert.equal(JSON.stringify(list).includes("secreta"),false);
    assert.equal(await page.evaluate(()=>appFaults.flush()),"ask");assert.equal(sent.length,0);

    // 2. A escolha mora em Conta e dados; ligar manda, e o servidor aceita o que o app escreve
    await openSettings(page,"settingsAccount");const box=page.locator("#faultChoice");await box.scrollIntoViewIfNeeded();assert.equal(await box.isChecked(),false);if(FOTOS)await page.screenshot({path:FOTOS+"/falhas-config.png"});
    await box.check();assert.equal(await page.evaluate(()=>appFaults.flush()),"sent");assert.equal(sent.length,1);assert.equal(sent[0].report.falhas.length,2);assert.match(sent[0].report.versao,/^\d+\.\d+\.\d+/);assert.match(sent[0].report.navegador,/^Chrome \d+$/);
    // desligar apaga o que esperava
    await fail(page,"x");await page.waitForFunction(()=>JSON.parse(localStorage.lcFaults).list.length===2);await box.uncheck();assert.equal((await kept(page)).length,0);await fail(page,"y");await page.waitForTimeout(200);assert.equal((await kept(page)).length,0);await context.close();

    // Na abertura seguinte a uma falha, pergunta uma vez; fechar sem responder não é um sim
    for(const [button,choice] of [["Pode avisar",true],["Não",false],[null,null]]){
      ({context,page}=await open());await openWorkspace(page,APP);await fail(page,"w");await page.waitForFunction(()=>JSON.parse(localStorage.lcFaults||"{}").list?.length===2);const before=sent.length;await page.reload();
      const ask=page.locator("dialog.app-ask");await ask.getByText("O app teve um problema. Podemos avisar a equipe?").waitFor();if(FOTOS&&choice)await page.screenshot({path:FOTOS+"/falhas-pergunta.png"});
      await page.waitForTimeout(380); // a janela não conta um toque logo depois de abrir: pode ser o segundo de um toque duplo
      if(button)await ask.getByRole("button",{name:button,exact:true}).click();else await page.keyboard.press("Escape");
      if(choice)await page.waitForFunction(()=>JSON.parse(localStorage.lcFaults).list.length===0);else await page.waitForTimeout(300);
      const now=await page.evaluate(()=>JSON.parse(localStorage.lcFaults));assert.equal(now.ok,choice);assert.equal(sent.length,before+(choice?1:0));assert.equal(now.list.length,choice===null?2:0);
      if(choice!==null){await page.reload();await page.waitForFunction(()=>!document.documentElement.dataset.startup);await page.waitForTimeout(900);assert.equal(await ask.count(),0,"pergunta uma vez só");}await context.close();
    }

    // 3. A página do inglês, dentro da moldura, também conta; e um arquivo que não chega
    ({context,page}=await open({choice:true,course:"english"}));await page.goto(APP);const handle=await page.waitForSelector("#englishFrame",{state:"attached"}),frame=await handle.contentFrame();await frame.waitForFunction(()=>window.EnglishCourse);
    await fail(frame,"z");await frame.evaluate(()=>{const s=document.createElement("script");s.src="english-nao-existe.js";document.head.append(s);});
    await page.waitForFunction(()=>JSON.parse(localStorage.lcFaults).list.length===3);assert.deepEqual((await kept(page)).map(x=>x.tipo).sort(),["error","error","file"]);
    assert.equal((await kept(page)).find(x=>x.tipo==="file").onde,"raw/english-nao-existe.js");assert.equal(await page.evaluate(()=>appFaults.flush()),"sent");await context.close();

    // 4. Sem servidor de relatos, não há escolha na tela nem envio
    ({context,page}=await open({reports:false}));await openWorkspace(page,APP);await openSettings(page,"settingsAccount");await page.waitForTimeout(200);assert.equal(await page.locator("#faultSettings").isVisible(),false);await context.close();
    assert.equal(sent.length,3);

    // 5. No painel: falhas iguais juntas, o texto continua texto, resolve e desfaz; os testes da equipe
    await signIn(ana);const team={v:1,id:"00000000000000aa",origem:"test",passou:65,total:66,versao:"1.2.1",aparelho:"samsung SM-A356E",sistema:"Android 16",navegador:"Chrome 143",idioma:"pt-BR",falhas:[{tipo:"test",nome:"games.bot",onde:"falhou",detalhe:"no answer",vezes:1,dia:"2026-12-24"}]};
    await rows("select public.lance_report_fault('d0000000-0000-4000-8000-000000000001',$1)",[JSON.stringify(team)]);await guest("203.0.113.9");
    await rows("select public.lance_report_fault('d0000000-0000-4000-8000-000000000002',$1)",[JSON.stringify({...team,id:"00000000000000ab",origem:"use",passou:undefined,total:undefined,falhas:[{tipo:"closed",nome:"<img src=x onerror=alert(1)>",onde:"MainActivity.onCreate:12",detalhe:"",vezes:3,dia:"2026-12-24"},{tipo:"error",nome:"RangeError: Fora do limite",onde:"",detalhe:"",vezes:4,dia:"2026-12-24"}]})]);
    const panelOrigin="https://admin.lance.test",web=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),panel=await web.newPage(),server=adminServer({role:"owner",features:true}),shared=["capacity-admin.js","player-find.js","admin-panel.js","admin-panel.css","code-squares.js","code-squares.css"];panel.setDefaultTimeout(15000);
    const token=aal=>["none",{sub:USER,aal}].map(value=>Buffer.from(JSON.stringify(value)).toString("base64url")).join(".")+".signature";
    await panel.route(panelOrigin+"/**",async route=>{const name=new URL(route.request().url()).pathname.slice(1);if(name===".env.panel.json")return route.fulfill({json:{url:host,publishableKey:key}});return route.fulfill({contentType:{html:"text/html",js:"text/javascript",css:"text/css"}[name.split(".").pop()]||"text/plain",body:await fs.readFile(path.join(__dirname,"..",shared.includes(path.basename(name))?"app/core":"online/admin",path.basename(name)))});});
    await panel.route(host+"/**",async route=>{
      const request=route.request(),url=new URL(request.url()),body=request.postDataJSON()??{},name=url.pathname.split("/").at(-1).replace("lance_admin_",""),headers={"access-control-allow-origin":panelOrigin,"access-control-allow-headers":"apikey, authorization, content-type","access-control-allow-methods":"GET, POST"};
      const send=(json,status=200)=>route.fulfill(json===undefined?{headers,status}:{headers,status,json});if(request.method()==="OPTIONS")return send(undefined,204);
      if(url.pathname==="/auth/v1/token")return send({access_token:token("aal1"),refresh_token:"unused"});if(url.pathname==="/auth/v1/user")return send({factors:[{id:FACTOR,status:"verified",factor_type:"totp"}]});if(url.pathname==="/auth/v1/logout")return send(undefined,204);
      if(!["faults","faults_waiting","test_runs","decide_faults"].includes(name)){const answer=server.respond(name,body);if(answer.json?.access_token)answer.json.access_token=token("aal2");return send(answer.json,answer.status);}
      await signIn(ana);const args=Object.keys(body).map((arg,index)=>arg+" => $"+(index+1)+(arg==="targets"?"::uuid[]":"")).join(","),values=Object.values(body);
      try{if(["faults_waiting","decide_faults"].includes(name))return send((await rows(`select public.lance_admin_${name}(${args}) as r`,values))[0].r);return send(await rows(`select * from public.lance_admin_${name}(${args})`,values));}
      catch(error){return send({code:error.code},error.code==="42501"?403:500);}
    });
    await panel.goto(panelOrigin+"/index.html");await panel.getByLabel("E-mail").fill("owner@example.org");await panel.getByLabel("Senha").fill("synthetic-test-password");await panel.getByRole("button",{name:"Entrar",exact:true}).click();await panel.locator("#verify [name=code]").fill("123456");
    await panel.locator("[data-area=faults] .adm-count").getByText("5").waitFor();await panel.locator("[data-area=faults]").click();const card=panel.locator(".adm-card");await card.first().waitFor();assert.equal(await card.count(),5);
    assert.equal(await panel.locator("img").count(),0);const same=card.filter({hasText:"RangeError: Fora do limite"}).filter({hasText:"4 aparelhos"});assert.match(await same.innerText(),/7 vezes · 4 aparelhos · Primeira vez em 24\/12\/2026[\s\S]*Aparelhos: Linux; samsung SM-A356E · Android 16/);if(FOTOS)await panel.screenshot({path:FOTOS+"/falhas-painel.png"});
    await same.getByRole("button",{name:"Resolvido"}).click();await panel.getByText("Falha marcada como resolvida.").waitFor();assert.equal(await card.count(),4);
    await panel.getByRole("button",{name:"Desfazer"}).click();await panel.waitForFunction(()=>document.querySelectorAll(".adm-card").length===5);
    await panel.locator("[data-tab=tests]").click();await panel.getByText("Passaram 65 de 66").waitFor();assert.match(await card.first().innerText(),/versão 1\.2\.1 · samsung SM-A356E · Android 16[\s\S]*Não passaram: games\.bot/);if(FOTOS)await panel.screenshot({path:FOTOS+"/falhas-testes.png"});
    await web.close();console.log("Falhas do app: limpeza, permissão, curso de inglês, envio e painel.");
  }finally{await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
