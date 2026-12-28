// SPDX-License-Identifier: AGPL-3.0-only
const {acceptQuestions,openPlayDestination,openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {PGlite}=require("../online/node_modules/@electric-sql/pglite");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const server="https://testlance.supabase.co";
const publishableKey="sb_publishable_test_only_0000000000000";

(async()=>{
  const {init,ana,bia,carla}=await import("../online/db-fixture.mjs");
  const {applyAction,clockAt,GameConflict}=await import("../online/supabase/functions/rooms/game.mjs");
  const db=new PGlite();
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const errors=[];
  let disconnected=false;
  try {
    await init(db);
    async function profile(id,arena=false,language="pt-BR") {
      const context=await browser.newContext({serviceWorkers:"block",viewport:{width:390,height:820}});
      const page=await context.newPage();
      page.on("pageerror",error=>errors.push(error.message));
      await page.route("**/raw/online.json",route=>route.fulfill({json:{url:server,publishableKey}}));
      await page.route(server+"/**",async route=>{
        if (route.request().url().endsWith("/rpc/lance_look")) return route.fulfill({status:404,json:{}}); // a server without the 051
        const action=route.request().postDataJSON();
        if (new URL(route.request().url()).pathname==="/auth/v1/token") return route.fulfill({json:{access_token:id}});
        // The totals of the goals are asked without the account. This server does not have them.
        if (new URL(route.request().url()).pathname==="/rest/v1/rpc/lance_support") {assert.equal(route.request().headers().authorization,undefined);return route.fulfill({status:404,json:{code:"PGRST202"}});}
        assert.equal(route.request().headers().authorization,"Bearer "+id);
        if (disconnected&&id===ana) return route.abort();
        const now=Date.now();
        const present=room=>{
          const {white_id,black_id,...state}=room;
          return {...state,side:id===white_id?"w":"b",clock:clockAt(room,now),rematch:"unavailable"};
        };
        const save=async (room,next)=>{
          if (room===next) return room;
          const {rows}=await db.query(
            'update public.private_rooms set white_id=$2,black_id=$3,status=$4,turn=$5,turn_since=$6,white_ms=$7,black_ms=$8,moves=$9,result=$10,reason=$11,revision=$12,draw_offer=$13 where code=$1 and revision=$14 returning *',
            [next.code,next.white_id,next.black_id,next.status,next.turn,next.turn_since,
              next.white_ms,next.black_ms,next.moves,next.result,next.reason,next.revision,next.draw_offer,room.revision]);
          return rows[0]||room;
        };
        try {
          if (action.type==="matchState") return route.fulfill({json:{queue:"idle"}});
          if (action.type==="simulCreate"||action.type==="simulState") {
            const {rows:[{result}]}=await db.query("select public.lance_simultaneous($1,$2) result",
              [id,action.type==="simulCreate"?JSON.stringify(action.boards):null]);
            if (result.error) return route.fulfill({status:409,json:{error:result.error}});
            const boards=await Promise.all(result.rooms.map(async room=>
              present(await save(room,applyAction(room,id,{type:"state"},now)))));
            return route.fulfill({json:{boards}});
          }
          const {rows:[room]}=await db.query("select * from public.private_rooms where code=$1",[action.code]);
          const next=applyAction(room,id,action,now);
          return route.fulfill({json:present(await save(room,next))});
        } catch(error) {
          if (error instanceof GameConflict||error.code==="P0409") {
            return route.fulfill({status:409,json:{error:error.message}});
          }
          errors.push(error.message);
          return route.fulfill({status:503,json:{}});
        }
      });
      await openWorkspace(page,base);
      if (language!=="pt-BR") {
        await openSettings(page,"settingsAccess");
        await page.locator('[data-pref=language]').selectOption(language);
      }
      if (arena) await openPlayDestination(page,"playOpenArena");
      else await page.locator('[data-t="jogar"]').click();
      if(arena) await page.locator("#arenaSimulOnline").click(); else {await page.locator('[data-network="online"]').click(); await page.locator("#networkSetupRooms").click();}
      await page.locator('[name="email"]').fill(id+"@example.org");
      await page.locator('[name="password"]').fill("somente-teste");
      await page.locator("#roomLogin button[type=submit]").click();
      if (!arena) await page.locator("#roomOptions[open]").waitFor(); // "Convites e salas" já abre nesta parte
      await page.locator(arena?"#simulForm":"#roomJoin").waitFor();
      if (language==="en") assert.equal(await page.locator('#simulForm h2').textContent(),'Online simul');
      if (language==="es") assert.equal(await page.locator('#simulForm h2').textContent(),'Simultánea en línea');
      return page;
    }
    async function join(page,code) {
      await page.locator("#roomInput").fill(code);
      await page.locator("#roomJoin button").click();
      await page.waitForFunction(()=>onlineRoom.room?.status==="playing");
    }
    async function move(page,from,to) {
      for (const square of [from,to]) {
        await page.locator('#board [aria-label="'+square+'"],#board [aria-label^="'+square+' "]').click();
      }
      await page.waitForFunction(()=>!onlineRoom.pending);
    }

    const host=await profile(ana,true,'en');
    await host.locator('[data-simul-speed="0"]').selectOption("blitz");
    await host.locator("#simulForm button").click();
    await host.locator('[data-simul-board="1"]').waitFor();
    const [first,second]=await host.evaluate(()=>onlineRoom.simultaneous.map(board=>board.room.code));
    assert.notEqual(first,second);
    assert.equal(await host.locator('.arena-mini i').count(),128);
    await host.locator('[data-simul-board="1"]').click();
    assert.equal(await host.locator("#roomCode").inputValue(),second);
    assert.equal(await host.evaluate(()=>flip),true);

    const guestOne=await profile(bia),guestTwo=await profile(carla);
    await join(guestOne,first);
    await join(guestTwo,second);
    await move(guestTwo,"d2","d4");
    await host.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await host.waitForFunction(()=>onlineRoom.simultaneous.every(board=>board.room.status==="playing"));
    assert.deepEqual(await host.evaluate(()=>onlineRoom.simultaneous.map(board=>[board.room.pace,board.room.side,
      board.room.moves.length,board.room.clock.w>0&&board.room.clock.w<= (board.room.pace==="blitz"?180000:600000)])),
      [["blitz","w",0,true],["rapid","b",1,true]]);
    await host.locator('[data-simul-board="0"]').click();
    await move(host,"e2","e4");
    await host.waitForFunction(code=>onlineRoom.room?.code===code,second);
    await move(host,"d7","d5");
    assert.deepEqual(await host.evaluate(()=>onlineRoom.simultaneous.map(board=>board.room.moves)),[["e2e4"],["d2d4","d7d5"]]);

    disconnected=true;
    await host.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await host.waitForFunction(()=>!onlineRoom.connected&&!onlineRoom.pending);
    assert.match(await host.locator("#roomStatus").textContent(),/Connection lost/);
    disconnected=false;
    const returned=await profile(ana,true,'es');
    await returned.locator("#simulResume").click();
    await returned.locator('[data-simul-board="1"]').waitFor();
    assert.deepEqual(await returned.evaluate(()=>onlineRoom.simultaneous.map(board=>board.room.moves)),[["e2e4"],["d2d4","d7d5"]]);

    await guestOne.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await guestOne.waitForFunction(()=>onlineRoom.room?.moves.length===1);
    await acceptQuestions(guestOne);
    await guestOne.locator('[data-room-action="resign"]').click();
    await guestOne.waitForFunction(()=>onlineRoom.room?.result==="1-0");
    await guestTwo.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await guestTwo.waitForFunction(()=>onlineRoom.room?.moves.length===2);
    await guestTwo.locator('[data-room-action="offer"]').click();
    await guestTwo.waitForFunction(()=>onlineRoom.room?.draw_offer==="w");
    await returned.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await returned.waitForFunction(()=>onlineRoom.simultaneous?.[1].room.draw_offer==="w");
    await returned.locator('[data-simul-board="1"]').click();
    await returned.locator('[data-room-action="accept"]').click();
    await returned.getByText("1 victoria · 1 empate · 0 derrotas",{exact:true}).waitFor();
    const report=returned.locator('#simulFinalReport');
    await report.getByText('Terminadas: 2 · Interrumpidas: 0',{exact:false}).waitFor();
    assert.match(await report.locator('li').nth(0).textContent(),/Tablero 1.*1-0 · Abandono.*1 jugada · 3\+2.*Relojes finales/);
    assert.match(await report.locator('li').nth(1).textContent(),/Tablero 2.*½–½ · Tablas por acuerdo.*1 jugada · 10\+0/);
    assert.deepEqual(errors,[]);
    console.log("Simultânea online validada com três sessões Chromium, PostgreSQL local e relógios independentes.");
  } finally {
    await browser.close();
    await db.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
