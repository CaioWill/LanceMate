const {acceptQuestions,openSettings,openWorkspace}=require("./navigation-helpers.cjs");
/* SPDX-License-Identifier: AGPL-3.0-only */
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {PGlite}=require("../online/node_modules/@electric-sql/pglite");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const host="https://testlance.supabase.co",key="sb_publishable_test_only_0000000000000";

(async()=>{
  const {ana,bia,init,studyDatabase}=await import("../online/db-fixture.mjs");
  const {handleStudy}=await import("../online/supabase/functions/rooms/study.mjs");
  const db=new PGlite(),errors=[],subscriptions=new Map();
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    await init(db);
    async function device(actor,name,language) {
      const context=await browser.newContext({serviceWorkers:"block"});
      const page=await context.newPage();
      page.on("pageerror",error=>errors.push(error));
      await acceptQuestions(page);
      await page.route("**/raw/online.json",route=>route.fulfill({json:{url:host,publishableKey:key,realtime:true}}));
      await page.routeWebSocket("wss://testlance.supabase.co/realtime/v1/websocket?*",socket=>{
        socket.onClose(()=>subscriptions.delete(socket));
        socket.onMessage(data=>{
          const message=JSON.parse(data);
          if (message.event!=="phx_join") return;
          assert.equal(message.topic,"realtime:lance-study");
          assert.equal(message.payload.access_token,actor);
          const [filter]=message.payload.config.postgres_changes;
          assert.deepEqual([filter.event,filter.schema,filter.table],["UPDATE","public","study_updates"]);
          assert.match(filter.filter,/^code=eq\.[a-f0-9]{24}$/);
          subscriptions.set(socket,filter.filter.slice("code=eq.".length));
          socket.send(JSON.stringify({topic:message.topic,event:"phx_reply",ref:message.ref,
            payload:{status:"ok",response:{postgres_changes:[{id:1}]}}}));
        });
      });
      await page.route(host+"/**",async route=>{
        if (new URL(route.request().url()).pathname==="/auth/v1/token") return route.fulfill({json:{access_token:actor}});
        const action=route.request().postDataJSON();
        assert.equal(route.request().headers().authorization,"Bearer "+actor);
        if (action.type==="matchState") return route.fulfill({json:{queue:"idle"}});
        const result=await handleStudy(studyDatabase(db),actor,action);
        if (action.type==="studyWrite"&&result.data.room&&!result.data.conflict) {
          const {code,revision}=result.data.room;
          for (const [socket,subscribed] of subscriptions) if (subscribed===code) {
            socket.send(JSON.stringify({topic:"realtime:lance-study",event:"postgres_changes",
              payload:{data:{record:{code,revision,notes:["Conteúdo que não é estado oficial"]}}}}));
          }
        }
        return route.fulfill({json:result.data,status:result.status});
      });
      await openWorkspace(page,base);
      await openSettings(page,"settingsAccess");
      await page.locator('[data-pref=language]').selectOption(language);
      await page.locator('[data-t="jogar"]').click();
      await page.locator('[data-network="online"]').click(); await page.locator("#networkSetupRooms").click();
      await page.locator('#roomLogin [name=email]').fill(name+"@example.org");
      await page.locator('#roomLogin [name=password]').fill("fixture-only");
      await page.locator("#roomLogin button[type=submit]").click();
      await page.locator("#roomOptions[open]").waitFor(); // "Convites e salas" já abre nesta parte
      await page.locator("#roomStudy").click();
      await page.locator("#studyOnlineCreate button").waitFor();
      return page;
    }
    const a=await device(ana,"ana","en"),b=await device(bia,"bia","es");
    await a.locator('#studyOnlineCreate [name=title]').fill("Defesas <estudo>");
    await a.locator('#studyOnlineCreate [name=fen]').fill("FEN incorreta");
    await a.locator("#studyOnlineCreate button").click();
    await a.getByText("Invalid FEN position.",{exact:true}).waitFor();
    assert.equal(await a.locator('#studyOnlineCreate [name=title]').inputValue(),"Defesas <estudo>");
    await a.locator('#studyOnlineCreate [name=fen]').clear();
    await a.locator("#studyOnlineCreate button").click();
    await a.locator("#studyOnlineCode").waitFor();
    const code=await a.locator("#studyOnlineCode").inputValue();
    await b.locator("#studyOnlineJoin [name=code]").fill(code);
    await b.locator("#studyOnlineJoin button").click();
    await b.locator("#studyOnlineCode").waitFor();
    await Promise.all([a,b].map(page=>page.waitForFunction(()=>roomRealtime?.ready&&!sharedStudy.task)));
    const cell=(page,square)=>page.locator('#board [aria-label^="'+square+'"]');
    await cell(a,"e2").click();
    await cell(a,"e4").click();
    await a.waitForFunction(()=>sharedStudy.room.ply===1);
    await b.waitForFunction(()=>g.get("e4")?.color==="w",null,{timeout:4000});
    await b.getByText("Media jugada 1 de 1",{exact:true}).waitFor();
    const [pgn]=await Promise.all([b.waitForEvent("download"),b.locator("#studyExport").click()]);
    assert.match(pgn.suggestedFilename(),/\.pgn$/);
    await b.locator("#studyArrow").click();
    await b.locator("#studyArrowColor").selectOption("blue");
    await cell(b,"g8").click();
    await cell(b,"f6").click();
    await b.waitForFunction(()=>sharedStudy.room.arrows.length===1);
    const draft=a.locator("#studyNoteForm textarea");
    await draft.fill("Meu rascunho");
    await b.locator("#studyNoteForm textarea").fill("Desenvolver o cavalo.");
    await b.locator("#studyNoteForm button").click();
    await b.getByText("Desenvolver o cavalo.",{exact:true}).waitFor();
    await a.getByText("Desenvolver o cavalo.",{exact:true}).waitFor({timeout:4000});
    assert.equal(await draft.inputValue(),"Meu rascunho");
    assert.deepEqual(await a.evaluate(()=>arrows),[["g8","f6","#3A73DA"]]);
    await a.locator("#studyEvaluate").click();
    await a.getByRole("button",{name:"Share variation"}).click();
    await a.getByText(/Variante de estudo ·/).waitFor();
    await b.getByText(/Variante de estudo ·/).waitFor({timeout:4000});
    await a.locator("#studyClose").click();
    await a.waitForFunction(()=>sharedStudy.room.closed);
    await b.waitForFunction(()=>sharedStudy.room.closed&&!roomRealtime,null,{timeout:4000});
    await a.locator("#studyPrev").click();
    await a.waitForFunction(()=>sharedStudy.room.ply===0);
    assert.equal(await a.locator("#studyNoteForm").count(),0);
    await a.locator("#studyOnlineBack").click();
    await a.getByRole("button",{name:"Delete study",exact:true}).click();
    await a.getByText("No studies available.").waitFor();
    assert.deepEqual(errors,[]);
    console.log("Estudo em duas janelas: convite, lance, seta, rascunho preservado, variante Stockfish e encerramento.");
  } finally {await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
