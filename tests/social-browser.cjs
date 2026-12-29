const {closeEndCard,openOnlineRooms,acceptQuestions,openSettings,openWorkspace}=require("./navigation-helpers.cjs");
/* SPDX-License-Identifier: AGPL-3.0-only */
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {PGlite}=require("../online/node_modules/@electric-sql/pglite");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const host="https://testlance.supabase.co";
const key="sb_publishable_test_only_0000000000000";

(async()=>{
  const {ana,bia,carla,init}=await import("../online/db-fixture.mjs");
  const {applyAction,clockAt}=await import("../online/supabase/functions/rooms/game.mjs");
  const db=new PGlite();
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    await init(db);await db.exec((await fs.readFile(path.join(__dirname,"../online/supabase/optional/033_find_players.sql"),"utf8")).split("-- A mesma procura")[0]+"commit;");
    const errors=[],inboxes=new Map();
    const signalInbox=async()=>{
      const {rows}=await db.query("select recipient,revision from public.social_updates");
      for (const record of rows) {
        const inbox=inboxes.get(record.recipient);
        if (!inbox||inbox.revision===record.revision) continue;
        inbox.revision=record.revision;
        inbox.socket.send(JSON.stringify({topic:"realtime:lance-social",event:"postgres_changes",
          payload:{data:{record}}}));
      }
    };
    const roomByCode=async code=>(await db.query("select * from public.private_rooms where code=$1",[code])).rows[0];
    async function connect(id,name,language) {
      const ctx=await browser.newContext({serviceWorkers:"block"});
      const page=await ctx.newPage();
      page.on("pageerror",error=>errors.push(error));
      await page.route("**/raw/online.json",route=>route.fulfill({json:{url:host,publishableKey:key,realtime:true}}));
      await page.routeWebSocket("wss://testlance.supabase.co/realtime/v1/websocket?*",socket=>{
        socket.onClose(()=>{if (inboxes.get(id)?.socket===socket) inboxes.delete(id);});
        socket.onMessage(text=>{
          const message=JSON.parse(text);
          if (message.event!=="phx_join") return;
          if (message.topic!=="realtime:lance-social") {socket.close();return;}
          assert.deepEqual(message.payload.config.postgres_changes,["INSERT","UPDATE"].map(event=>({
            event,schema:"public",table:"social_updates",filter:"recipient=eq."+id
          })));
          inboxes.set(id,{socket});
          socket.send(JSON.stringify({topic:message.topic,event:"phx_reply",ref:message.ref,
            payload:{status:"ok",response:{postgres_changes:[{id:1},{id:2}]}}}));
        });
      });
      await page.route(host+"/**",async route=>{
        const action=route.request().postDataJSON();
        if (/\/rpc\/lance_admin_(?:entry|invited)$/.test(new URL(route.request().url()).pathname)) return route.fulfill({json:[]});
        if (new URL(route.request().url()).pathname==="/auth/v1/token") return route.fulfill({json:{access_token:id,user:{id}}});
        assert.equal(route.request().headers().authorization,"Bearer "+id);
        if (/\/rpc\/lance_(my_measures|look|waiting)$/.test(route.request().url())) return route.fulfill({status:404,json:{}});
        const now=Date.now();
        let room, rematchState;
        const rematch=async command=>(await db.query("select public.lance_rematch($1,$2,$3) as data",[id,action.code,command])).rows[0].data;
        if (action.type==="ratingSummary") {
          const {rows}=await db.query("select pace,rating,deviation,games from public.player_ratings where player_id=$1",[id]);
          return route.fulfill({json:{ratings:rows}});
        }
        if (action.type==="playerFind") return route.fulfill({json:{players:(await db.query("select public.lance_find_players($1,$2) as p",[id,action.name])).rows[0].p}});
        if (["matchState","matchmake","matchCancel"].includes(action.type)) {
          const {rows:[{ticket}]}=await db.query("select public.lance_match_queue($1,$2,$3,$4,$5) as ticket",
            [id,action.type,action.speed||null,now,action.competitive===true]);
          if (ticket==="waiting"||ticket==="idle") return route.fulfill({json:{queue:ticket}});
          if (ticket==="profile_required") return route.fulfill({status:409,json:{error:"Crie um perfil."}});
          room=await roomByCode(ticket);
        } else if (action.type.startsWith("rematch")) {
          const data=await rematch(action.type.slice(7).toLowerCase());
          if (data.error) return route.fulfill({status:409,json:data});
          room=await roomByCode(data.next_code||action.code);
          rematchState=data.next_code?undefined:data.state;
        } else if (!["join","state","move","resign"].includes(action.type)) {
          const {rows:[{data}]}=await db.query("select public.lance_social($1,$2,$3) as data",[id,action.type,action]);
          if (data.error) return route.fulfill({status:409,json:data});
          if (action.type!=="socialState") await signalInbox();
          if (action.type!=="friendInvite") return route.fulfill({json:data});
          room=await roomByCode(data.code);
        } else {
          room=await roomByCode(action.code);
          if (action.type==="state"&&room.status==="over"&&room.result) {
            const status=await rematch("status");
            if (status.next_code) room=await roomByCode(status.next_code);
            else rematchState=status.state;
          }
          const next=applyAction(room,id,action,now);
          if (next!==room) {
            const {rows}=await db.query(`update public.private_rooms set white_id=$2,black_id=$3,status=$4,
              turn_since=$5,revision=$6,turn=$7,moves=$8,result=$9,reason=$10,white_ms=$11,black_ms=$12
              where code=$1 returning *`,[room.code,next.white_id,next.black_id,next.status,next.turn_since,
              next.revision,next.turn,next.moves,next.result,next.reason,next.white_ms,next.black_ms]);
            room=rows[0];
          }
        }
        const {white_id,black_id,...visible}=room;
        const profile=async player=>(await db.query("select username,avatar from public.player_profiles where player_id=$1",[player])).rows[0];
        const ratings=room.status==="over"&&room.rated?
          (await db.query("select * from public.rating_events where code=$1",[room.code])).rows[0]:null;
        return route.fulfill({json:{...visible,side:id===white_id?"w":"b",clock:clockAt(room,now),ratings,rematch:rematchState,
          players:{w:await profile(white_id),b:await profile(black_id)}}});
      });
      await openWorkspace(page,base);
      await openSettings(page,"settingsAccess");
      await page.locator("[data-pref=language]").selectOption(language);
      await page.locator('[data-t="jogar"]').click();
      await openOnlineRooms(page);
      await page.locator('#roomLogin [name=email]').fill(name+"@example.org");
      await page.locator('#roomLogin [name=password]').fill("password-fixture");
      await page.locator("#roomLogin button[type=submit]").click();
      await page.locator("#roomSocial").click();
      // Without a name, the friends window says what is missing; after creating it, the friends come back.
      await page.locator(".social-edit").click();
      await page.locator(".social-profile [name=username]").fill(name);
      assert(await page.locator(".social-profile [name=discoverable]").isChecked());
      await page.locator(".social-profile button").click();
      await page.locator(".social-find").waitFor();
      assert.equal(await page.locator(".profile-name").textContent(),"@"+name);
      assert.equal(await page.locator(".profile-avatar").textContent(),"♞");
      assert.match(await page.locator(".profile-visibility").textContent(),language==="en"?/^Appears in/:/^Aparece en/);
      return page;
    }
    const a=await connect(ana,"ana","en"), b=await connect(bia,"bia","es");
    await b.waitForFunction(()=>roomRealtime?.ready&&!roomRealtime.dirty&&!socialWork.has(socialInbox));
    await b.locator(".social-find [name=username]").fill("rascunho");
    await b.evaluate(()=>clearTimeout(socialTimer));
    // The name appears while it is typed, from the first letter; odd letters and nobody are said in words.
    const search=a.locator(".social-find [name=username]"),match=a.locator(".social-match");
    await search.fill("b!");await a.getByText("Use only letters, numbers and underscores.",{exact:true}).waitFor();
    await search.fill("zzz");await a.getByText("Nobody with that name.",{exact:true}).waitFor();
    await search.fill("");await search.pressSequentially("b");await match.waitFor();
    assert.equal(await match.locator("strong").textContent(),"@bia");
    // With the keyboard open there is little screen left: the field goes up and the person found is in sight.
    await a.setViewportSize({width:390,height:430});await a.locator("dialog[open]").evaluate(box=>{box.scrollTop=0;for(const part of box.querySelectorAll("*"))part.scrollTop=0;});
    await search.fill("");await match.waitFor({state:"detached"});await search.pressSequentially("b");await match.waitFor();
    assert(await match.evaluate(row=>{const box=row.getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight;}),"o resultado aparece com o teclado aberto");
    // Small phone with the largest letters: the button goes under the name instead of squeezing it.
    await a.setViewportSize({width:320,height:640});await a.evaluate(()=>{document.documentElement.dataset.textSize="extra";});
    assert(await match.evaluate(row=>row.querySelector("button").getBoundingClientRect().top>=row.querySelector(".social-identity").getBoundingClientRect().bottom),"o botão fica embaixo do nome");
    await a.evaluate(()=>applyPrefs());await a.setViewportSize({width:1280,height:720});
    await a.getByRole("button",{name:"Add @bia",exact:true}).click();
    await a.locator(".social-contacts").getByText("Request sent",{exact:true}).waitFor();
    // Quem já está nos contatos não aparece duas vezes, e a procura diz por quê.
    await a.locator(".social-find").getByText("Already in your contacts.",{exact:true}).waitFor();assert.equal(await match.count(),0);
    await search.fill("");await match.waitFor({state:"detached"});
    await b.getByText("Solicitud recibida",{exact:true}).waitFor({timeout:4000});
    assert.equal(await b.locator(".social-find [name=username]").inputValue(),"rascunho");
    await db.transaction(async tx=>{
      await tx.exec("set local role authenticated");
      await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[carla]);
      assert.deepEqual((await tx.query("select recipient from public.social_updates")).rows,[]);
      await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[bia]);
      assert.deepEqual((await tx.query("select recipient from public.social_updates")).rows,[{recipient:bia}]);
    });
    assert.deepEqual(await b.locator(".social-invites button").evaluateAll(list=>list.map(node=>[node.textContent||node.getAttribute("aria-label"),node.checkVisibility()])),[["Más opciones para @ana",true],["Aceptar",true],["Rechazar",true],["Bloquear",false]]);
    // O que espera resposta vem antes da procura, diz do que é, e bloquear fica a um toque dos três pontos.
    assert(await b.evaluate(()=>document.querySelector(".social-notices").getBoundingClientRect().top<document.querySelector(".social-find").getBoundingClientRect().top));
    await b.locator(".social-invites .social-dots").click();assert.equal(await b.locator(".social-invites").getByRole("button",{name:"Bloquear @ana"}).isVisible(),true);await b.locator(".social-invites .social-dots").click();assert.equal(await b.locator(".social-contacts button").count(),0);
    assert.match(await b.locator(".social-notices p").first().textContent(),/^1 solicitud de amistad$/);
    await b.getByRole("button",{name:"Aceptar @ana",exact:true}).click();
    await b.getByText("Amigo",{exact:true}).waitFor();
    await a.getByText("Friend",{exact:true}).waitFor({timeout:4000});
    await a.evaluate(()=>clearTimeout(socialTimer));
    // O convite diz o ritmo e a cor antes de sair.
    await b.getByRole("button",{name:"Invitar @ana",exact:true}).click();
    await b.locator(".social-invite [name=speed]").selectOption("blitz");await b.locator(".social-invite button").click();
    await b.getByText("Invitación enviada a @ana",{exact:true}).waitFor();
    await b.getByRole("heading",{name:"Invitación de amistad"}).waitFor();
    assert.deepEqual(await b.evaluate(()=>[onlineRoom.room?.friend_only,onlineRoom.room.increment_ms]),[true,2000]);
    assert.equal(await b.locator("#roomCode").count(),0);
    await a.locator(".social-invites button").first().click({timeout:4000});
    await a.waitForFunction(()=>onlineRoom.room?.status==="playing");
    await b.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await b.waitForFunction(()=>onlineRoom.room?.status==="playing");
    assert.equal(await a.evaluate(()=>onlineRoom.room.code),await b.evaluate(()=>onlineRoom.room.code));
    await a.locator("#roomReport").click();
    await a.locator(".social-report textarea").fill("Relato do teste.");
    await a.locator(".social-report button").click();
    await a.getByText("Report recorded for review.").waitFor();
    await a.locator(".social-dialog [data-social-close]").click();
    await a.locator("#roomBlock").click();
    await a.getByRole("button",{name:"Confirm block"}).click();
    await a.getByText("Player blocked.",{exact:true}).waitFor();
    assert.equal(await a.evaluate(()=>onlineRoom.room.status),"playing");
    await a.locator(".social-dialog [data-social-close]").click();
    await acceptQuestions(a);
    await acceptQuestions(b);
    await a.locator("[data-room-action=resign]").click();
    await closeEndCard(a);await a.locator("#roomExit").click();
    await b.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await closeEndCard(b);await b.locator("#roomExit").click();
    await a.evaluate(()=>openAccountPrivacy());
    await a.getByRole("button",{name:"Unblock"}).click();
    await a.getByText("No blocked players.").waitFor();
    // Being found is a choice kept in the account, changed here at once.
    await a.locator("[name=discoverable]").uncheck();await a.getByText("Changes saved.",{exact:true}).waitFor();
    assert.equal((await db.query("select discoverable from public.player_profiles where player_id=$1",[ana])).rows[0].discoverable,false);
    await a.locator("[name=discoverable]").check();await a.waitForFunction(()=>!socialWork.has(socialDialog));
    await a.locator(".social-dialog [data-social-close]").click();
    for (const page of [a,b]) {
      await page.locator(".online-choice").filter({has:page.locator('[name="onlineMode"][value="ranked"]')}).click();
      await page.locator("#matchFind").click();
    }
    await a.waitForFunction(()=>onlineRoom.room?.rated===true);
    await b.waitForFunction(()=>onlineRoom.room?.rated===true);
    assert.equal(await a.locator("#tools").isVisible(),false);
    assert.equal(await a.locator("#rv").isVisible(),false);
    const white=await a.evaluate(()=>onlineRoom.room.side==="w")?a:b;
    const black=white===a?b:a;
    async function move(page,from,to) {
      await page.locator('#board [aria-label^="'+from+'"]').click();
      await page.locator('#board [aria-label^="'+to+'"]').click();
    }
    await move(white,"e2","e4");
    await white.waitForFunction(()=>onlineRoom.room.moves.length===1);
    await black.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await black.waitForFunction(()=>roomCanMove());
    await move(black,"e7","e5");
    await black.waitForFunction(()=>onlineRoom.room.moves.length===2);
    await black.locator("[data-room-action=resign]").click();
    await black.locator("#boardCard").getByText(/(Rating|Elo) (Rapid|Rápida)/).waitFor();
    await white.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await white.locator("#boardCard").getByText(/(Rating|Elo) (Rapid|Rápida)/).waitFor();
    assert(await white.evaluate(()=>onlineRoom.room.ratings.white_after>1500));
    const first=await white.evaluate(()=>onlineRoom.room.code);
    await closeEndCard(white);
    await white.locator("[data-room-action=rematchOffer]").click();
    await white.getByText(white===a?"Rematch offered.":"Revancha ofrecida.",{exact:true}).waitFor();
    await black.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    // The offer comes inside the card of the end, that has the same button as the page.
    await black.waitForFunction(()=>boardCard.key);await black.waitForTimeout(400);await black.locator("#boardCard .main").click();
    await black.waitForFunction(code=>onlineRoom.room?.code!==code,first);
    await white.evaluate(()=>roomSend({type:onlineRoom.simultaneous?"simulState":"state"}));
    await white.waitForFunction(code=>onlineRoom.room?.code!==code,first);
    assert(await white.evaluate(()=>onlineRoom.room.side==="b"&&onlineRoom.room.moves.length===0&&onlineRoom.room.rated));
    assert(await black.evaluate(()=>onlineRoom.room.side==="w"&&onlineRoom.room.moves.length===0&&onlineRoom.room.rated));
    await white.locator("[data-room-action=resign]").click();
    await white.locator("#boardCard").getByText(white===a?"Your rating stays the same. Each side must play at least one move.":"El Elo se mantiene. Cada lado debe jugar al menos una jugada.").waitFor();
    await closeEndCard(white);await white.locator("#roomExit").click();
    await white.locator("#roomRatings").click();
    await white.locator(".social-content").getByText(/1 (game|partida) · provisional/).waitFor();
    assert.deepEqual(errors,[]);
    console.log("Duas janelas e SQL real: perfis, solicitação, convite restrito, denúncia, bloqueio, partida competitiva, revanche e rating separado.");
  } finally {await browser.close(); await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
