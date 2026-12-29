// SPDX-License-Identifier: AGPL-3.0-only
/* The two arrows of the Community, with two accounts, the real page and the SQL of proposal 052 in a database that exists only here. */
const assert=require("node:assert/strict"),{readFile}=require("node:fs/promises"),path=require("node:path"),{randomUUID}=require("node:crypto");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{PGlite}=require("../online/node_modules/@electric-sql/pglite"),{openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",host="https://testlance.supabase.co",sql=name=>readFile(path.join(__dirname,"../online/supabase",name),"utf8");
(async()=>{
  const {ana,bia,carla,init}=await import("../online/db-fixture.mjs"),db=new PGlite();
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    await init(db);
    await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
      create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
      create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
      create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;`);
    for(const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"])await db.exec(await sql("migrations/"+name));
    await db.exec(await sql("optional/052_community_votes.sql"));await db.exec(await sql("optional/054_clean_words.sql"));await db.query("insert into lance_words.list(word) values('zorbo')");
    const as=(id,text,args)=>db.transaction(async tx=>{await tx.exec("set local role authenticated");await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[id]);return (await tx.query(text,args)).rows;});
    const ids=[];
    for(const [who,title,text] of [[ana,"Treino de finais de torre","Uma lista curta por dia, com a posição de Lucena primeiro."],[ana,"Tabuleiro com mais contraste no sol forte","Na rua, as casas claras e escuras ficam quase iguais. ".repeat(6)],[bia,"Placar por equipes","Somar os pontos de um clube inteiro na mesma tabela."]]){
      const id=(await as(who,"select public.lance_contribute($1,'idea',$2,$3) id",[randomUUID(),title,text]))[0].id;ids.push(id);
      await as(who,"select public.lance_share_contribution($1,true)",[id]);await db.query("update lance_admin.contribution_public set shown=true,shown_at=now()+($2||' seconds')::interval where contribution=$1",[id,String(-ids.length)]);
    }
    const RPC={lance_community:["select * from public.lance_community($1,$2)",body=>[body.newest,body.skip]],lance_rude:["select public.lance_rude($1) r",body=>[body.texts]],lance_share_contribution:["select public.lance_share_contribution($1,$2)",body=>[body.target,body.share]],lance_my_shared:["select * from public.lance_my_shared()",()=>[]],lance_vote:["select * from public.lance_vote($1,$2::smallint)",body=>[body.target,body.vote]]};
    const enter=async(id,{width,height,language="pt-BR",appearance="dark",textSize="normal"})=>{
      const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block",bypassCSP:true,hasTouch:width<1200,reducedMotion:"reduce"}),server={mode:"ok",votes:[],sent:[]},errors=[];
      await context.route("**/raw/online.json",route=>route.fulfill({json:{url:host,community:true,publishableKey:"sb_publishable_test_only_0000000000000"}}));
      await context.route(host+"/**",async route=>{
        const at=new URL(route.request().url()),name=at.pathname.split("/").pop(),body=route.request().postDataJSON()||{},known=RPC[name];
        if(at.pathname==="/auth/v1/token")return route.fulfill({json:{access_token:id,refresh_token:"r",expires_in:3600,user:{id}}});
        if(body.type==="communityList"&&server.mine)return route.fulfill({json:{items:[server.mine]}});
        if(body.type==="communitySubmit"){server.sent.push(body);return route.fulfill({status:201,json:{id:(await as(id,"select public.lance_contribute($1,$2,$3,$4) id",[body.request,body.category,body.title,body.description]))[0].id}});}
        if(!known)return name.startsWith("lance_")?route.fulfill({status:404,json:{code:"PGRST202"}}):route.fulfill({json:body.type==="communityList"?{items:[]}:body.type==="matchState"?{queue:"idle"}:{ratings:[],profile:null,contacts:[],invites:[],blocked:[]}});
        if(name==="lance_vote"){server.votes.push(body.vote);assert.deepEqual(Object.keys(body).sort(),["target","vote"]);if(server.mode==="lost"){server.mode="ok";await as(id,known[0],known[1](body));return route.abort();}if(server.mode==="down")return route.abort();if(server.mode==="slow")await new Promise(done=>setTimeout(done,400));}
        try{const found=await as(id,known[0],known[1](body));return await route.fulfill({json:name==="lance_rude"?found[0].r:found});}catch(error){return route.fulfill({status:400,json:{code:error.code,message:error.message}});}
      });
      const page=await context.newPage();page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(page,url);
      await page.evaluate(({id,host,language,appearance,textSize})=>{Object.assign(prefs,{language,appearance,textSize});savePrefs();applyPrefs();onlineRoom.config={url:host,key:"fixture",community:true};onlineRoom.lan=false;onlineRoom.session=roomSession({access_token:id,refresh_token:"r",expires_in:3600,user:{id}});selectTab("community");},{id,host,language,appearance,textSize});
      await page.locator(".community-arrows").first().waitFor();
      const card=title=>page.locator(".contribution-record").filter({hasText:title}),arrow=(title,side)=>card(title).locator('[data-vote="'+side+'"]');
      const state=async title=>[await arrow(title,"up").textContent(),await arrow(title,"down").textContent(),await arrow(title,"up").getAttribute("aria-pressed"),await arrow(title,"down").getAttribute("aria-pressed")].join(" ");
      const idle=title=>page.waitForFunction(title=>![...document.querySelectorAll(".contribution-record")].find(node=>node.textContent.includes(title))?.querySelector("[aria-busy]"),title);
      return {context,page,server,errors,card,arrow,state,tap:async(title,side)=>{await arrow(title,side).click();await idle(title);}};
    };
    const titles=page=>page.locator(".contribution-record h3").allTextContents();
    const T="Treino de finais de torre",B="Tabuleiro com mais contraste no sol forte",P="Placar por equipes";
    const b=await enter(bia,{width:393,height:852}),c=await enter(carla,{width:1600,height:900,appearance:"light"});
    // Nobody voted. The own suggestion shows the totals and takes no vote.
    assert.deepEqual(await titles(b.page),[T,B,P]);assert.equal(await b.state(T),"0 0 false false");assert(await b.arrow(P,"up").isDisabled()&&await b.arrow(P,"down").isDisabled());
    // For, the same arrow again, against, and the change of side. The label never changes with the choice; the total does.
    await b.tap(T,"up");assert.equal(await b.state(T),"1 0 true false");assert.match(await b.arrow(T,"up").getAttribute("aria-label"),/^A favor, 1: Treino/);
    await b.tap(T,"up");assert.equal(await b.state(T),"0 0 false false");await b.tap(T,"down");assert.equal(await b.state(T),"0 1 false true");await b.tap(T,"up");assert.equal(await b.state(T),"1 0 true false");assert.deepEqual(b.server.votes,[1,0,-1,1]);
    // With the keyboard, and the focus stays.
    await b.arrow(B,"down").focus();await b.page.keyboard.press("Space");await b.page.waitForFunction(()=>!document.querySelector("[aria-busy]"));assert.equal(await b.state(B),"0 1 false true");assert(await b.arrow(B,"down").evaluate(node=>node===document.activeElement));
    // The choice is also a shape: a filled arrow and a second line around the button.
    const look=(title,side)=>b.arrow(title,side).evaluate(node=>[getComputedStyle(node.querySelector("svg")).fill!=="none",getComputedStyle(node).boxShadow!=="none"]);assert.deepEqual([await look(B,"down"),await look(B,"up")],[[true,true],[false,false]]);
    // Two quick touches while the first travels are one request.
    b.server.votes.length=0;b.server.mode="slow";await b.page.evaluate(()=>{const button=document.querySelector('.contribution-record [data-vote="up"]');button.click();button.click();button.parentElement.querySelector('[data-vote="down"]').click();});await b.page.waitForFunction(()=>!document.querySelector("[aria-busy]"));assert.deepEqual(b.server.votes,[0]);b.server.mode="ok";await b.tap(T,"up");
    // No network: nothing changes on the screen, and it says so. The answer that was lost counts once.
    b.server.mode="down";await b.tap(T,"down");assert.equal(await b.state(T),"1 0 true false");assert.match(await b.page.locator("#communityPage .social-status").textContent(),/Toque de novo/);
    b.server.mode="lost";await b.tap(T,"down");await b.tap(T,"down");assert.equal(await b.state(T),"0 1 false true");await b.tap(T,"up");
    // The other account: its own choice, the totals of everyone, and the order by the difference.
    await c.page.evaluate(()=>renderCommunity());await c.page.locator(".community-arrows").first().waitFor();assert.deepEqual(await titles(c.page),[T,P,B]);assert.equal(await c.state(T),"1 0 false false");
    // Both at the same time, each on its own page.
    await Promise.all([c.tap(T,"down"),b.tap(T,"down")]);await c.page.evaluate(()=>renderCommunity());await c.page.locator(".community-arrows").first().waitFor();assert.equal(await c.state(T),"0 2 false true");assert.deepEqual(await titles(c.page),[P,B,T]);
    await c.page.locator("#communityOrder").selectOption("new");await c.page.waitForFunction(()=>document.querySelector(".contribution-record h3")?.textContent.startsWith("Treino"));assert.deepEqual(await titles(c.page),[T,B,P]);
    // The author took it out while it was on the screen: the list is read again and says why.
    await as(ana,"select public.lance_share_contribution($1,false)",[ids[0]]);await c.tap(T,"up");await c.page.waitForFunction(()=>document.querySelectorAll(".contribution-record").length===2);assert.match(await c.page.locator("#communityPage .social-status").textContent(),/mudou/);
    await as(ana,"select public.lance_share_contribution($1,true)",[ids[0]]);
    // Closed: the vote can only be taken back.
    await db.query("update lance_admin.contributions set state='implemented' where id=$1",[ids[1]]);await b.page.evaluate(()=>renderCommunity());await b.page.locator(".community-arrows").first().waitFor();
    assert(await b.arrow(B,"up").isDisabled());assert.equal(await b.arrow(B,"down").isDisabled(),false);await b.tap(B,"down");assert.equal(await b.state(B),"0 0 false false");assert(await b.arrow(B,"down").isDisabled());assert.equal((await titles(b.page)).at(-1),B);
    // A bad word: what others would read does not go and nothing is lost; for the team alone it goes. The server refuses too.
    const n=await enter(carla,{width:360,height:740});await n.page.locator("#communityNew").click();await n.page.waitForTimeout(700); // a janela recém-aberta não aceita toque: é a trava do toque duplo
    const form=n.page.locator("#communitySubmit"),said=form.locator(".social-status");
    await form.locator("[name=title]").fill("Ideia z0rb0");await form.locator("[name=description]").fill("Um texto de teste com mais de vinte letras.");await form.locator("[name=share]").check();await form.locator("[type=submit]").click();
    await n.page.waitForFunction(()=>/palavrão/.test(document.querySelector("#communitySubmit .social-status").textContent));assert.deepEqual(n.server.sent,[]);assert.equal(await form.locator("[name=title]").inputValue(),"Ideia z0rb0");
    assert(await said.evaluate(node=>{const box=node.getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight&&node.scrollWidth<=node.clientWidth+1;}),"the reason is not on the screen");if(process.env.LANCE_SHOTS)await n.page.screenshot({path:process.env.LANCE_SHOTS+"/ideia.png"});
    await form.locator("[name=share]").uncheck();await form.locator("[type=submit]").click();await n.page.waitForFunction(()=>!document.querySelector("#communitySubmit"));assert.equal(n.server.sent.length,1);
    const kept=(await db.query("select id from lance_admin.contributions where title='Ideia z0rb0'")).rows[0].id;await assert.rejects(as(carla,"select public.lance_share_contribution($1,true)",[kept]),{code:"P0451"});
    assert.deepEqual(n.errors,[]);await n.context.close();console.log("PASS palavrão");
    // A private suggestion is only shared after confirmation; both actions keep their text intact.
    const author=await enter(carla,{width:390,height:844}),mine=author.page;
    const suggestion=(await as(carla,"select public.lance_contribute($1,'idea',$2,$3) id",[randomUUID(),"Treino em dupla","Uma partida de treino com dois amigos."]))[0];
    author.server.mine={...suggestion,category:"idea",title:"Treino em dupla",description:"Uma partida de treino com dois amigos.",state:"received",updated_at:"2026-12-29T12:00:00Z"};
    await mine.locator('[data-community-tab="mine"]').click();
    const action=mine.locator(".community-sharing button"),shared=async()=>Boolean((await as(carla,"select * from public.lance_my_shared()")).find(row=>row.id===suggestion.id)?.shared);
    const fits=async label=>{
      await action.filter({hasText:label}).waitFor();
      assert.equal(await action.textContent(),label);
      assert(await action.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);
        const rect=el.getBoundingClientRect();
        return rect.width>=112&&rect.height>=44&&rect.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1&&r.getClientRects().length===1;}));
    };
    await fits("Postar");
    if(process.env.LANCE_WINDOW_PHOTOS)await mine.screenshot({path:path.join(process.env.LANCE_WINDOW_PHOTOS,"comunidade.png")});
    await action.click();await mine.locator(".app-ask button:not(.main)").press("Enter");
    assert.equal(await shared(),false);await fits("Postar");
    await mine.setViewportSize({width:320,height:640});
    await action.click();await mine.locator(".app-ask button.main").press("Enter");
    await fits("Retirar");assert.equal(await shared(),true);
    await action.click();await fits("Postar");assert.equal(await shared(),false);
    assert.deepEqual(author.errors,[]);await author.context.close();console.log("PASS Postar, cancelar e retirar");
    // The tabs are the ones of Learn, line by line.
    const tabs=async(page,box)=>page.locator(box+" .learn-tabs4 button").evaluateAll(all=>all.filter(node=>node.offsetHeight).map(node=>{const s=getComputedStyle(node);return [s.backgroundColor,s.borderTopWidth,s.borderBottomWidth,s.borderBottomColor,s.boxShadow,s.borderRadius,s.fontSize,s.fontWeight,s.color,s.paddingInline,node.offsetHeight,getComputedStyle(node.parentElement).marginTop].join(" ");}));
    for(const one of [b,c]){const community=await tabs(one.page,"#communityPage");await one.page.evaluate(()=>{selectTab("aprender");openLearn("home");});assert.deepEqual(community,await tabs(one.page,".journey-home"));await one.page.evaluate(()=>selectTab("broadcast"));assert.deepEqual(await tabs(one.page,"#liveArea"),community);assert.deepEqual(one.errors,[]);await one.context.close();}

    // Every width, language and theme: whole words, one line for the arrows, comfortable targets, no violation.
    const shapes=[[320,640,"pt-BR","dark","extra"],[360,740,"es","light","normal"],[412,915,"en","dark","large"],[852,393,"es","dark","normal"],[820,1180,"pt-BR","light","large"],[1600,900,"en","light","normal"]];
    await Promise.all([0,1,2].map(async()=>{while(shapes.length){
      const [width,height,language,appearance,textSize]=shapes.shift(),one=await enter(carla,{width,height,language,appearance,textSize}),where=[width,language,appearance,textSize].join(" ");
      const seen=await one.page.evaluate(()=>{const box=document.querySelector("#communityPage"),shown=node=>node.getClientRects().length>0;return {page:document.documentElement.scrollWidth-innerWidth>1,
        wide:[...box.querySelectorAll("*")].filter(node=>shown(node)&&!node.closest("svg,.sr-only")&&node.scrollWidth>node.clientWidth+2&&getComputedStyle(node).display!=="inline").map(node=>node.className),
        small:[...box.querySelectorAll("button,select")].filter(shown).filter(node=>node.getBoundingClientRect().height<43).map(node=>node.textContent),
        arrows:[...box.querySelectorAll(".community-arrows")].filter(group=>{const [up,down]=[...group.children].map(node=>node.getBoundingClientRect());return Math.abs(up.top-down.top)>1||up.height>60||down.left-up.right<7;}).length};});
      assert.deepEqual(seen,{page:false,wide:[],small:[],arrows:0},where);
      if(process.env.LANCE_AXE_SOURCE){await one.page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});assert.deepEqual(await one.page.evaluate(async()=>(await window.axe.run(document.querySelector("#communityPage"),{runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]})).violations.map(item=>item.id+" "+item.nodes[0].target)),[],where+" axe");}
      await one.page.locator(".contribution-more").first().click();assert.equal(await one.page.locator(".contribution-text.short").count(),0);assert.deepEqual(one.errors,[]);await one.context.close();console.log("PASS",where);
    }}));
    console.log("Comunidade: voto a favor e contra, troca, retirada, falha de rede, duas contas, encerrada e abas iguais às de Aprender.");
  } finally {await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
