const {openWorkspace}=require("./navigation-helpers.cjs");
/* SPDX-License-Identifier: AGPL-3.0-only */
const assert=require('node:assert/strict');
const { spawn }=require('node:child_process');
const { once }=require('node:events');
const { networkInterfaces }=require('node:os');
const { createServer }=require('node:net');
const { get }=require('node:http');
const { chromium }=require(process.env.LANCE_PLAYWRIGHT_PATH||'playwright');

(async()=>{
  const ip=process.env.LANCE_TEST_LAN_IP||Object.values(networkInterfaces()).flat().find(item=>
    item.family==='IPv4'&&/^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(item.address))?.address||'127.0.0.1';
  const probe=createServer().listen(0,ip);
  await once(probe,'listening');
  const {port}=probe.address();
  await new Promise(resolve=>probe.close(resolve));
  const server=spawn(process.execPath,['online/lan.mjs',ip,String(port)],{stdio:['ignore','pipe','inherit']});
  let browser;
  const errors=[];
  try {
    const [output]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Servidor local encerrou.');})]);
    const origin=new URL(output.toString().trim().split(' ').at(-1)).origin;
    const api=(action,token,source=origin)=>fetch(origin+'/lan-api',{method:'POST',
      headers:{'Content-Type':'application/json',Origin:source,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(action)});
    assert.equal((await api({type:'session'},null,'http://other.invalid')).status,403);
    assert.equal((await api({type:'state'},'unknown')).status,401);
    assert.equal((await fetch(origin+'/raw/online.json')).status,404);
    for (const [path,type] of [['core/navigation.css','text/css'],['raw/atelier-wb.svg','image/svg+xml'],['raw/nunito-latin.woff2','font/woff2']]) {
      const asset=await fetch(origin+'/'+path,{method:'HEAD'});
      assert.equal(asset.status,200);
      assert(asset.headers.get('content-type').startsWith(type));
      assert.equal(asset.headers.get('x-content-type-options'),'nosniff');
    }
    const hostCheck=await new Promise((resolve,reject)=>{
      get(origin+'/lan-api',{headers:{Host:'another.invalid'}},response=>{
        response.resume(); resolve(response.statusCode);
      }).on('error',reject);
    });
    assert.equal(hostCheck,421);
    browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:['--no-sandbox','--no-proxy-server']});
    async function open() {
      const ctx=await browser.newContext();
      // This run only reaches the actual LAN server. No Supabase or Internet access.
      await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
      const page=await ctx.newPage();
      page.on('pageerror',error=>errors.push(error.message));
      await openWorkspace(page,origin);
      await page.locator('[data-t="jogar"]').click();
      await page.locator('[data-network="lan"]').click(); await page.locator("#networkSetupOpen").click();
      await page.locator('#lanConnect').click();
      await page.locator('#roomCreate').waitFor();
      return {ctx,page};
    }
    const {ctx:hostContext,page:host}=await open(), {page:guest}=await open();
    await host.locator('#roomSide').selectOption('w');
    await host.locator('#roomSpeed').selectOption('blitz');
    await host.locator('#roomCreate').click();
    const code=await host.locator('#roomCode').textContent();
    const hostToken=await host.evaluate(()=>onlineRoom.session.token);
    const visitor=await (await api({type:'session'})).json();
    assert.equal((await api({type:'state',code},visitor.token)).status,404);
    // Um código pela metade é dito com as palavras do app, e a mensagem inteira também entra.
    assert.equal(await guest.evaluate(()=>shellPageHeading().textContent||document.querySelector("#ttl").textContent),"Mesma rede");
    await guest.locator('#roomInput').fill('abc');await guest.locator('#roomJoin button').click();
    assert.match(await guest.locator('#roomInput').evaluate(input=>input.validationMessage),/código inteiro/);
    await guest.locator('#roomInput').fill('Vamos jogar? '+code+' te espero');
    await guest.locator('#roomJoin button').click();
    await guest.waitForFunction(()=>onlineRoom.room?.status==='playing');
    await host.waitForFunction(()=>roomCanMove());
    assert.equal(await host.locator('#gameFocusTitle').textContent(),'Partida em rede local');
    assert.equal(await host.locator('#gameFocusPace').textContent(),'3 + 2');
    assert(await host.locator('#board img[src$="atelier-wb.svg"]').first().evaluate(img=>img.complete&&img.naturalWidth>0));
    await host.locator('#gameFocusBack').click();
    assert.equal(await host.evaluate(()=>onlineRoom.room.status),'playing');
    await host.locator('[data-network="lan"]').click(); await host.locator("#networkSetupOpen").click();
    await host.waitForFunction(()=>roomCanMove());
    const startClock=await host.evaluate(()=>roomTime('w'));
    assert(startClock>0&&startClock<180000);
    const revision=await host.evaluate(()=>onlineRoom.room.revision);
    assert.equal((await api({type:'move',code,revision,uci:'e2e5'},hostToken)).status,409);
    const click=async (page,...squares)=>{
      for (const square of squares) await page.locator('#board [aria-label^="'+square+'"]').click();
    };
    await click(host,'f2','f3');
    await guest.waitForFunction(()=>roomCanMove());
    assert.equal((await api({type:'move',code,revision,uci:'f2f3'},hostToken)).status,409);
    await click(guest,'e7','e5');
    await host.waitForFunction(()=>roomCanMove());
    await hostContext.setOffline(true);
    await host.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await host.getByText(/Conexão interrompida/).waitFor();
    await hostContext.setOffline(false);
    await host.reload();
    await host.locator('[data-t="jogar"]').click();
    await host.locator('[data-network="lan"]').click(); await host.locator("#networkSetupOpen").click();
    await host.waitForFunction(()=>roomCanMove()&&g.history().length===2);
    await click(host,'g2','g4');
    await guest.waitForFunction(()=>roomCanMove());
    await click(guest,'d8','h4');
    await host.waitForFunction(()=>onlineRoom.room?.result==='0-1');
    assert.equal(await host.evaluate(()=>g.in_checkmate()),true);
    assert.match(await host.locator('#boardCard').innerText(),/Você perdeu\s+Xeque-mate/);
    await host.waitForTimeout(400);await host.locator('.board-card-close').click();
    await host.getByText(/Você perdeu · xeque-mate/).waitFor();
    await host.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await host.waitForFunction(()=>!onlineRoom.pending);
    assert.deepEqual(await host.evaluate(()=>H.filter(entry=>entry.variant==='lan').map(entry=>[entry.r,entry.mv.length,entry.mine])),
      [['Pretas venceram',4,'w']]);
    assert.equal(await guest.evaluate(()=>H[0]?.mine),'b');
    assert.deepEqual(errors,[]);
    console.log('LAN real: mesmo endereço privado, dois clientes, convite, relógio, lances, reconexão e xeque-mate.');
  } finally { await browser?.close();server.kill(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
