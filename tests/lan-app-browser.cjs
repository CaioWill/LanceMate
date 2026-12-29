// SPDX-License-Identifier: AGPL-3.0-only
// Rede local pelo app: o programa do computador abre as salas e o app do Android entra pelo endereço. O servidor, a rede e as regras são de verdade;
// a ponte do Android é imitada aqui com a mesma regra da ponte do computador (a de verdade é LanPolicy.java, provada em Java e no aparelho).
const assert=require("node:assert/strict"),{fork}=require("node:child_process"),{createServer}=require("node:http"),path=require("node:path"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const {lanHost,send,host:policy,addresses}=require("../desktop/lan-host.cjs"),url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.PHOTOS;
(async()=>{
  for (const bad of ["8.8.8.8","127.0.0.1","172.32.0.1","192.168.0.256","192.168.0.1:80","192.168.0.1/x","http://192.168.0.1","casa.local","192.168.0.1:8780@x"]) assert.equal(policy(bad),null,bad);
  assert.equal(policy("192.168.0.9"),"192.168.0.9:8780");
  for (const token of ["a.b.c","sb_publishable_x","A".repeat(48)]) assert.equal((await send("192.168.0.9",token,"{}")).status,0,"só a sessão da casa sai");
  const own=addresses()[0];if (!own) {console.log("Sem rede privada neste computador: não provado.");process.exitCode=1;return;}
  const lan=lanHost((file,args)=>fork(file,args,{stdio:["ignore","pipe","pipe","ipc"]}),path.resolve(__dirname,"../online/lan.mjs")),sent=[];
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  let house=null;
  const stranger=createServer((_request,response)=>response.writeHead(200,{"Content-Type":"application/json"}).end("{\"printer\":true}")).listen(18999,own);
  try {
    const open=async(kind,viewport,prefs)=>{
      const context=await browser.newContext({viewport,hasTouch:kind==="android",reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage();page.setDefaultTimeout(9000);page.on("pageerror",error=>errors.push(error.message));
      if (kind==="desktop") {await context.exposeFunction("hostState",lan.state);await context.exposeFunction("hostStart",lan.start);await context.exposeFunction("hostStop",lan.stop);await context.exposeFunction("hostSend",lan.send);await context.addInitScript(()=>{window.LanceDesktopLan={state:()=>hostState(),start:address=>hostStart(address),stop:()=>hostStop(),send:(...all)=>hostSend(...all)};});}
      if (kind!=="desktop"&&kind!=="site") {await context.exposeFunction("houseSend",(...all)=>{sent.push(all);return send(...all);});await context.addInitScript(()=>{const gone=new Set();window.LanceLan={send(id,...all){void houseSend(...all).then(({status,text})=>{if (!gone.has(id)) window.lanceLanReady(id,status,text);});return true;},cancel(id){gone.add(id);}};});}
      if (kind==="host") {
        // The phone that opens the rooms: the door is of Node here (the real one is LanHouse.java, with its own test), and the rules are the page's.
        await context.addInitScript(own=>{let open="";const at=new Map(),say=()=>JSON.stringify({address:open,addresses:[own]});
          window.LanceLanHost={state:say,start(){open=own+":8790";return say();},stop(){open="";return say();},answer(id,status,text){at.get(id)?.({status,text});at.delete(id);}};
          window.houseAsk=(id,token,text)=>open?new Promise(done=>{at.set(id,done);window.lanceLanAsk(id,token,text);}):null;},own);
      }
      await context.addInitScript(()=>{if (!localStorage.lcSessionProof) localStorage.lcSessionProof="token-da-conta";});
      await openWorkspace(page,url);await page.evaluate(p=>{Object.assign(prefs,p);applyPrefs();},prefs||{});
      const enter=async()=>{await page.evaluate(()=>{selectTab("jogar");});await page.locator('[data-network="lan"]').click();await page.locator("#networkSetupOpen").click();};
      const shot=name=>photos&&page.screenshot({path:photos+"/rede-"+name+".png"});
      const fits=async where=>assert.deepEqual(await page.evaluate(()=>[document.documentElement.scrollWidth>innerWidth+1,[...document.querySelectorAll("#roomArea :is(button,input,select)")].filter(n=>n.getClientRects().length&&(n.getBoundingClientRect().height<43||n.scrollWidth>n.clientWidth+2)).map(n=>n.id||n.textContent)]),[false,[]],where);
      return {context,page,enter,shot,fits};
    };
    // O site comum explica o que fazer, sem botão morto.
    const site=await open("site",{width:384,height:780});await site.enter();await site.page.getByText(/O navegador não deixa o site conversar/).waitFor();await site.context.close();
    const phone=await open("android",{width:384,height:780},{palette:"oceano"}),{page}=phone;await phone.enter();await page.locator("#lanAddress").waitFor();await phone.shot("celular-porta");await phone.fits("porta");
    // Endereço errado, de fora da casa, sem servidor e de outra coisa: cada um com sua frase, e dá para tentar de novo.
    const say=async(address,expected)=>{await page.locator("#lanAddress").fill(address);await page.locator("#lanJoin").click();await page.waitForFunction(()=>!document.querySelector("#lanJoin").disabled&&document.querySelector("#lanError").textContent);assert.match(await page.locator("#lanError").textContent(),expected,address);assert.equal(await page.locator("#lanAddress").inputValue(),address);};
    const before=sent.length;await say("casa",/só os números/);await say("8.8.8.8",/só os números/);assert.equal(sent.length,before,"endereço de fora não sai do aparelho");
    await say(own+":8999",/Não achei o LanceMate/);await say(own+":18999",/não é uma sala/);await phone.shot("celular-erro");
    // O computador abre as salas com um botão e mostra o endereço.
    const computer=await open("desktop",{width:1280,height:800},{palette:"cobre"}),desk=computer.page;await computer.enter();await desk.locator("#lanHost").waitFor();await computer.shot("computador-porta");await computer.fits("computador");await desk.locator("#lanHost").click();
    await desk.locator(".lan-address").waitFor();const address=await desk.locator(".lan-address").textContent();assert.equal(address.split(":")[0],own);await desk.locator("#roomCreate").waitFor();await computer.shot("computador-salas");await computer.fits("salas");
    await page.locator("#lanAddress").fill("http://"+address+(address.includes(":")?"":":8780")+"/");await page.locator("#lanJoin").click();await page.locator("#roomCreate").waitFor();await phone.shot("celular-salas");await phone.fits("salas do celular");
    // O celular cria, o computador entra, e os lances vão nos dois sentidos.
    await page.locator("#roomSide").evaluate(node=>{node.value="w";node.dispatchEvent(new Event("change"));});await page.locator("#roomCreate").click();const code=await page.locator("#roomCode").textContent();
    await desk.locator("#roomInput").fill(code);await desk.locator("#roomJoin button").click();await desk.waitForFunction(()=>onlineRoom.room?.status==="playing");await page.waitForFunction(()=>roomCanMove());
    const move=(who,...squares)=>squares.reduce((last,square)=>last.then(()=>who.locator('#board [data-square="'+square+'"]').click()),Promise.resolve());
    await move(page,"f2","f3");await desk.waitForFunction(()=>roomCanMove());await move(desk,"e7","e5");await page.waitForFunction(()=>roomCanMove());await phone.shot("celular-partida");
    // O Android fechou o app no meio: ao voltar, a mesma partida, sem digitar nada.
    await page.reload();await openWorkspace(page,url);await phone.enter();await page.waitForFunction(()=>roomCanMove()&&g.history().length===2);
    await move(page,"g2","g4");await desk.waitForFunction(()=>roomCanMove());await move(desk,"d8","h4");await page.waitForFunction(()=>onlineRoom.room?.result==="0-1"&&g.in_checkmate()&&H.some(entry=>entry.variant==="lan"));
    assert.deepEqual(await page.evaluate(()=>H.filter(entry=>entry.variant==="lan").map(entry=>[entry.r,entry.mv.length,entry.mine])),[["Pretas venceram",4,"w"]]);
    // Só a sessão da casa saiu do aparelho, nunca a da conta.
    assert(sent.every(([,token,body])=>/^([0-9a-f]{48})?$/.test(token)&&!body.includes("token-da-conta")));
    // Nova sala, e o computador fecha no meio: o celular avisa, e volta a entrar quando as salas abrem de novo.
    await page.evaluate(()=>{onlineRoom.room=onlineRoom.position=null;roomRemember("");roomRender();});await page.locator("#roomCreate").click();await page.locator("#roomCode").waitFor();
    lan.stop();await page.getByText(/Conexão interrompida/).first().waitFor();
    await lan.start();await page.locator("#lanAddress").waitFor();assert.match(await page.locator("#lanError").textContent(),/fechou as salas ou foi reiniciado/);assert.equal(await page.locator("#lanAddress").inputValue(),address);await page.locator("#lanJoin").click();await page.locator("#roomCreate").waitFor();
    await page.locator("#lanLeave").click();await page.locator("#lanAddress").waitFor();
    // Fechar as salas pergunta antes.
    await desk.evaluate(()=>{onlineRoom.room=onlineRoom.position=null;roomRemember("");roomRender();});await computer.enter();await desk.locator("#lanClose").click();await desk.waitForTimeout(500);await desk.locator(".app-ask .main").click();await desk.locator("#lanHost").waitFor();assert.equal(lan.state().address,"");
    for (const [width,height,language] of [[320,640,"es"],[832,339,"en"]]) {await page.setViewportSize({width,height});await page.evaluate(language=>{Object.assign(prefs,{language,textSize:"extra"});applyPrefs();roomRender();},language);await phone.fits(width+" "+language);await phone.shot("celular-"+width);}
    // Um celular abre as salas, sem computador: o outro entra pelo endereço, joga, e a porta fecha quando ele fecha.
    const second=await open("host",{width:393,height:852},{palette:"folha"}),keeper=second.page;let asks=0;
    house=createServer(async(request,response)=>{let text="";for await (const part of request) text+=part;
      const got=text?await keeper.evaluate(all=>window.houseAsk(...all),[++asks,(request.headers.authorization||"").replace(/^Bearer /,""),text]):await keeper.evaluate(()=>JSON.parse(window.LanceLanHost.state()).address?{status:200,text:"{\"protocol\":1}"}:null);
      if (!got) {request.socket.destroy();return;}response.writeHead(got.status,{"Content-Type":"application/json"}).end(got.text);}).listen(8790,own);
    await second.enter();await keeper.locator("#lanHost").waitFor();await second.fits("porta do anfitrião");await second.shot("anfitriao-porta");await keeper.locator("#lanHost").click();
    await keeper.locator(".lan-address").waitFor();assert.equal(await keeper.locator(".lan-address").textContent(),own+":8790");await keeper.locator("#roomCreate").waitFor();await second.fits("salas do anfitrião");await second.shot("anfitriao-salas");
    const third=await open("android",{width:360,height:740}),guest=third.page;await third.enter();await guest.locator("#lanAddress").fill(own+":8790");await guest.locator("#lanJoin").click();await guest.locator("#roomCreate").waitFor();
    await keeper.locator("#roomSide").evaluate(node=>{node.value="w";node.dispatchEvent(new Event("change"));});await keeper.locator("#roomCreate").click();const shared=await keeper.locator("#roomCode").textContent();
    await guest.locator("#roomInput").fill(shared);await guest.locator("#roomJoin button").click();await keeper.waitForFunction(()=>roomCanMove());
    await move(keeper,"f2","f3");await guest.waitForFunction(()=>roomCanMove());await move(guest,"e7","e5");await keeper.waitForFunction(()=>roomCanMove());await second.shot("anfitriao-partida");
    await move(keeper,"g2","g4");await guest.waitForFunction(()=>roomCanMove());await move(guest,"d8","h4");await keeper.waitForFunction(()=>onlineRoom.room?.result==="0-1"&&g.in_checkmate());await guest.waitForFunction(()=>onlineRoom.room?.result==="0-1");
    await keeper.evaluate(()=>{onlineRoom.room=onlineRoom.position=null;roomRemember("");roomRender();});await second.enter();await keeper.locator("#lanClose").click();await keeper.waitForTimeout(500);await keeper.locator(".app-ask .main").click();await keeper.locator("#lanHost").waitFor();
    assert.equal((await send(own+":8790","","")).status,0,"fechou, não atende mais");
    assert.deepEqual(errors,[]);
    console.log("Rede local pelo app: "+sent.length+" pedidos do celular imitado ao computador de verdade em "+own.replace(/\d+$/,"x")+": erros, partida até o mate, volta depois de fechar, salas fechadas e reabertas.");
  } finally {await browser.close();lan.stop();stranger.close();house?.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
