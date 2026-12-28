// SPDX-License-Identifier: AGPL-3.0-only
// Lances e tempos do relógio presencial: o resumo abre à parte, nunca sobre os relógios andando, e não some antes de a pessoa ver.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});let seen=0;
  try {
    for (const [width,height,language,textSize,appearance,palette] of [[320,640,"pt-BR","extra","light","original"],[384,780,"pt-BR","normal","light","oceano"],[384,780,"es","extra","dark","cobre"],[832,369,"en","normal","dark","original"],[832,369,"pt-BR","extra","light","cobre"],[800,1280,"es","normal","light","original"],[1280,800,"en","extra","dark","oceano"]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=[width,height,language,textSize].join(" ");
      page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
      await page.addInitScript(()=>{const real=performance.now.bind(performance);let extra=0;performance.now=()=>real()+extra;window.advanceClock=ms=>{extra+=ms;};});
      await openWorkspace(page,url);
      const enter=()=>page.evaluate(p=>{Object.assign(prefs,p);applyPrefs();selectTab("jogar");openPhysicalClock();},{language,textSize,appearance,palette});await enter();
      assert.equal(await page.locator("#physicalClockPrevious").isVisible(),false);
      await page.locator("#physicalClockPreset").evaluate(select=>{select.value="classical";select.onchange();});
      await page.locator("#physicalClockSetup button[type=submit]").click();
      const summary=page.locator("#physicalClockSummary"),run=page.locator("#physicalClockRun");
      const faces=()=>page.evaluate(()=>[...document.querySelectorAll("#physicalClockPlay .clockface")].map(node=>{const r=node.getBoundingClientRect(),t=node.querySelector("time").getBoundingClientRect();return [r.width,r.height,t.width].map(Math.round);}));
      assert.equal(await summary.isVisible(),false,"sem lances, sem resumo");
      await run.click();const running=await faces();assert(Math.abs(running[0][0]-running[1][0])<=1&&Math.abs(running[0][1]-running[1][1])<=1,where+" relógios iguais "+JSON.stringify(running));
      const play=count=>page.evaluate(count=>{for(let i=0;i<count;i++){const side=document.querySelector('[data-clock-side="0"]').getAttribute("aria-disabled")==="false"?0:1;advanceClock([1200,8400,31000,95400,4700][i%5]);document.querySelector('[data-clock-side="'+side+'"]').click();}},count);
      const read=()=>page.evaluate(()=>({counts:[...document.querySelectorAll(".clock-log-count")].map(n=>n.textContent),rows:[...document.querySelectorAll(".clock-log tbody tr")].map(r=>[...r.children].map(c=>c.textContent)),notes:[...document.querySelectorAll(".clock-log-note")].map(n=>n.textContent)}));
      const shape=async name=>{
        const bad=await page.evaluate(()=>{
          const dialog=document.querySelector(".clock-log"),d=dialog.getBoundingClientRect(),body=dialog.querySelector(".app-window-body"),out=[];
          if (d.left<-1||d.right>innerWidth+1||d.top<-1||d.bottom>innerHeight+1) out.push("fora da tela");
          if (body.scrollWidth>body.clientWidth+1) out.push("passa de lado");
          for (const n of dialog.querySelectorAll("th,td,dt,dd,h2,h3,strong")) if (n.scrollWidth>n.clientWidth+1&&getComputedStyle(n).display!=="inline") out.push("cortado "+n.textContent);
          const cards=[...dialog.querySelectorAll(".clock-log-sides section")].map(n=>n.getBoundingClientRect());
          if (Math.abs(cards[0].width-cards[1].width)>1||Math.abs(cards[0].height-cards[1].height)>1) out.push("cartões diferentes");
          const cells=[...dialog.querySelectorAll("tbody tr")].map(r=>[...r.children].map(c=>Math.round(c.getBoundingClientRect().left)));if (cells.some(row=>row.some((x,i)=>Math.abs(x-cells[0][i])>1))) out.push("colunas tortas");
          const h=dialog.querySelector("h2").getBoundingClientRect();if (Math.abs((h.left+h.right)/2-(d.left+d.right)/2)>1.5) out.push("título fora do meio");
          if (dialog.querySelector(".window-back").getBoundingClientRect().height<44) out.push("volta pequena");
          return out;
        });
        assert.deepEqual(bad,[],where+" "+name);seen++;
        if (photos) await page.screenshot({path:photos+"/resumo-"+where.replaceAll(" ","-")+"-"+name+".png"});
      };
      await play(5);assert.equal(await summary.isVisible(),false,"andando, a face fica limpa");
      if (photos) await page.screenshot({path:photos+"/relogio-"+where.replaceAll(" ","-")+"-andando.png"});
      await run.click();assert(await summary.isVisible());if (photos) await page.screenshot({path:photos+"/relogio-"+where.replaceAll(" ","-")+"-pausado.png"});
      const box=await summary.boundingBox(),control=await page.locator("#physicalClockPlay .clockcontrol").boundingBox();assert(box.height>=44&&box.x>=control.x-1&&box.x+box.width<=control.x+control.width+1,where);
      await summary.click();const short=await read();assert.deepEqual(short.counts,["3","2"]);assert.equal(short.rows.length,3);assert.equal(short.rows[2][2],"");assert.deepEqual(short.notes,[]);
      const comma=language==="en"?".":",";assert.match(short.rows[0][1],new RegExp("^1\\"+comma+"[2-9] s$"));assert.match(short.rows[1][2],/^1:3[5-6]$/);
      await shape("curto");
      // A seta volta ao relógio, que continua parado e com o foco no mesmo botão.
      await page.waitForTimeout(380);await page.locator(".clock-log .window-back").click();assert.equal(await page.evaluate(()=>document.activeElement.id),"physicalClockSummary");assert.equal(await page.locator("#physicalClock").evaluate(node=>node.open),true);
      await run.click();await play(155);await run.click();await summary.click();const long=await read();assert.deepEqual(long.counts,["80","80"]);assert.equal(long.rows.length,80);await shape("longo");
      await page.locator(".clock-log .app-window-body").evaluate(node=>{node.scrollTop=node.scrollHeight;});await shape("fim");
      const last=await page.evaluate(()=>{const b=document.querySelector(".clock-log .app-window-body").getBoundingClientRect(),r=document.querySelector(".clock-log tbody tr:last-child").getBoundingClientRect(),h=document.querySelector(".clock-log thead th").getBoundingClientRect();return [r.bottom<=b.bottom+1,Math.abs(h.top-b.top)<=1];});assert.deepEqual(last,[true,true],where+" última linha e cabeçalho");
      await page.evaluate(()=>lanceNativeBack());assert.equal(await page.locator("#physicalClock").evaluate(node=>node.open),true,"Voltar fecha só o resumo");
      // O app fecha e volta: o registro volta junto.
      await page.reload();await openWorkspace(page,url);await enter();await summary.click();assert.deepEqual((await read()).rows,long.rows);await page.evaluate(()=>lanceNativeBack());
      // Reiniciar não apaga antes de dar a chance de ver.
      await page.locator("#physicalClockReset").click();await page.waitForTimeout(400);await page.locator(".app-ask .main").click();await summary.waitFor({state:"hidden"});
      await page.locator("#physicalClockConfigure").click();await page.locator("#physicalClockPrevious").click();assert.deepEqual((await read()).rows,long.rows);await page.evaluate(()=>lanceNativeBack());
      // A seta cai: diz quem e em que lance, e o resumo fica mesmo depois de fechar o app.
      await page.locator("#physicalClockPreset").evaluate(select=>{select.value="blitz";select.onchange();});await page.locator("#physicalClockSetup button[type=submit]").click();await run.click();await play(3);await page.evaluate(()=>advanceClock(400000));await page.waitForFunction(()=>document.querySelector("#physicalClockRun").disabled);
      await summary.click();const flag=await read();assert.deepEqual(flag.counts,["2","1"]);assert.equal(flag.notes.length,1);assert.match(flag.notes[0],/2/);await shape("seta");await page.evaluate(()=>lanceNativeBack());
      await page.reload();await openWorkspace(page,url);await enter();await page.locator("#physicalClockPrevious").click();assert.deepEqual((await read()).rows,flag.rows);
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log("Lances e tempos: "+seen+" resumos conferidos, curtos e longos, em pé e deitado, nas três línguas.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
