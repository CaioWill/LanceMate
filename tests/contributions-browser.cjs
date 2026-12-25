// SPDX-License-Identifier: AGPL-3.0-only
const {openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {readFile}=require("node:fs/promises");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {PGlite}=require("../online/node_modules/@electric-sql/pglite");

(async()=>{
  const {ana,bia,init}=await import("../online/db-fixture.mjs");
  const {handleContributions}=await import("../online/supabase/functions/rooms/contributions.mjs");
  const host="https://testlance.supabase.co";
  const db=new PGlite();
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    await init(db);
    for (const name of ["202612120019_admin_roles.sql","202612130022_community_contributions.sql"]) {
      await db.exec(await readFile(path.join(__dirname,"../online/supabase/migrations",name),"utf8"));
    }
    const sent=[], photos=process.env.LANCE_WINDOW_PHOTOS;
    const lit=page=>page.evaluate(()=>[...document.querySelectorAll("#appNav [aria-current]")].map(node=>node.dataset.t));
    let lostResponse=true;
    async function connect(id,language) {
      const page=await browser.newPage({serviceWorkers:"block",viewport:{width:390,height:844}});
      await page.route("**/raw/online.json",route=>route.fulfill({json:{url:host,community:true,
        publishableKey:"sb_publishable_test_only_0000000000000"}}));
      await page.route(host+"/**",async route=>{
        const url=new URL(route.request().url());
        if (url.pathname==="/auth/v1/token") return route.fulfill({json:{access_token:id,user:{id}}});
        // The totals of the goals are asked without the account. This server does not have them.
        if (new URL(route.request().url()).pathname==="/rest/v1/rpc/lance_support") {assert.equal(route.request().headers().authorization,undefined);return route.fulfill({status:404,json:{code:"PGRST202"}});}
        assert.equal(route.request().headers().authorization,"Bearer "+id);
        const action=route.request().postDataJSON();
        if (action.type==="socialState") return route.fulfill({json:{profile:null,contacts:[],invites:[],blocked:[]}}); // the notices look for invitations
        if (action.type==="matchState") return route.fulfill({json:{queue:"idle"}});
        if (url.pathname.startsWith("/rest/v1/rpc/")) return route.fulfill({status:404,json:{}});
        assert.equal(url.search,"?community=1",url.pathname+" "+JSON.stringify(action));
        const result=await db.transaction(async tx=>{
          await tx.exec("set local role authenticated");
          await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[id]);
          const rpc=async(name,args)=>{
            try {
              const {rows}=name==="lance_contribute"?await tx.query("select public.lance_contribute($1,$2,$3,$4) as id",Object.values(args)):
                await tx.query("select * from public.lance_my_contributions($1)",[args.before_id]);
              return {data:name==="lance_contribute"?rows[0].id:rows};
            } catch(error) { return {error}; }
          };
          return handleContributions({rpc},action);
        });
        if (action.type==="communitySubmit") {
          sent.push(action.request);
          if (lostResponse) {lostResponse=false;return route.abort();}
        }
        await route.fulfill({json:result.body,status:result.status});
      });
      await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
      if (process.env.LANCE_AXE_SOURCE) await page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
      await page.evaluate(language=>{prefs.language=language;savePrefs();applyPrefs();applyUILanguage(language);selectTab("more");},language);
      // Without an account the screen says what it is for; signing in from it comes back to it, without the account in between.
      await page.locator("#moreCommunity").click();await page.locator("#communityEnter").click();
      const login=page.locator("#roomLogin");
      await login.waitFor();assert.deepEqual(await lit(page),["more"]);
      await page.evaluate(()=>window.lanceNativeBack());await page.waitForFunction(()=>tab==="community");await page.locator("#communityEnter").click();
      await login.locator('[name="email"]').fill("player@example.org");
      await login.locator('[name="password"]').fill("fixture-only-password");
      await login.locator('button[type="submit"],button:not([type])').click();
      await page.locator("#communityNew").waitFor();
      assert.equal(await page.evaluate(()=>tab+" "+document.querySelectorAll("dialog[open]").length),"community 0");
      return page;
    }
    const author=await connect(ana,"pt-BR");
    const title="Melhorar <b>o tabuleiro</b>";
    await author.getByText("Você ainda não enviou contribuições.").waitFor();
    const form=author.locator("dialog.community-form[open]"), open=async()=>{await author.locator("#communityNew").click();await form.waitFor();await author.waitForTimeout(380);}, send=form.getByRole("button",{name:"Enviar"});
    await open();
    await form.getByLabel("Título").fill(title);
    await form.getByLabel("Descrição").fill("Ao retornar, mantenha a última casa focada.");
    // Closed without sending, the text is still there the next time.
    await author.evaluate(()=>window.lanceNativeBack());assert.equal(await form.count(),0);await open();
    assert.equal(await form.getByLabel("Título").inputValue(),title);
    await send.click();
    await form.locator(".social-status").getByText(/.+/).waitFor();
    await send.click();
    await author.locator(".app-notice").getByText("Contribuição recebida").waitFor();
    assert.equal(await form.count(),0);
    assert.equal(sent.length,2);
    assert.equal(sent[0],sent[1]);
    await author.waitForFunction(()=>document.querySelectorAll("#communityItems article").length===1);
    await author.getByRole("heading",{name:title}).waitFor();
    assert.equal(await author.locator("#communityItems b").count(),0);
    await open();assert.equal(await form.getByLabel("Título").inputValue(),"","a new one starts empty");await author.keyboard.press("Escape");
    const visitor=await connect(bia,"es");
    await visitor.getByText("Todavía no has enviado contribuciones.").waitFor();
    await db.query("update lance_admin.contributions set state='reviewing',response='Vamos conferir o caso.' where author=$1",[ana]);
    // Coming back to the screen looks again.
    await author.evaluate(()=>{selectTab("more");openShellDestination("community");});
    await author.getByText("Vamos conferir o caso.").waitFor();assert.equal(await author.locator(".contribution-state").textContent(),"Em análise");
    assert.equal(await visitor.getByText(title,{exact:true}).count(),0);

    // Its own screen: its own title and item, in every size, language and theme. The account stays where it was.
    for (const [width,height,theme,language,size] of [[390,844,"light","pt-BR","normal"],[320,640,"dark","es","extra"],[844,390,"dark","en","normal"],[800,1280,"light","pt-BR","normal"],[1300,800,"light","pt-BR","normal"],[1300,800,"dark","en","large"]]) {
      const where=width+"x"+height+" "+language;
      await author.setViewportSize({width,height});
      await author.evaluate(([theme,language,size])=>{prefs.appearance=theme;prefs.language=language;prefs.textSize=size;savePrefs();applyPrefs();applyUILanguage(language);selectTab("more");},[theme,language,size]);
      await author.locator(width>=1100?'#appNav [data-t="community"]':"#moreCommunity").click();await author.locator("#communityItems article").waitFor();
      assert.deepEqual(await lit(author),[width>=1100?"community":"more"],where);
      assert.equal(await author.locator("#ttl").textContent(),{"pt-BR":"Comunidade",en:"Community",es:"Comunidad"}[language]);
      const measure=root=>author.evaluate(async root=>{
        const node=document.querySelector(root), bad=[...node.querySelectorAll("button,h2,h3,p,small,span,label,summary")].filter(part=>part.getClientRects().length&&part.scrollWidth>part.clientWidth+1&&getComputedStyle(part).display!=="inline").map(part=>part.textContent);
        const small=[...node.querySelectorAll("button,summary,select,input,textarea")].filter(part=>part.getClientRects().length&&part.getBoundingClientRect().height<43.5).map(part=>part.id||part.name||part.tagName);
        return {bad,small,wide:document.documentElement.scrollWidth-innerWidth>1||document.querySelector("#appMain").scrollWidth-document.querySelector("#appMain").clientWidth>1,axe:window.axe?(await axe.run(node)).violations.map(item=>item.id+" "+item.nodes[0].html.slice(0,120)):[]};
      },root);
      const fine={bad:[],small:[],wide:false,axe:[]};
      assert.deepEqual(await measure("#appMain"),fine,where);
      if (photos) await author.screenshot({path:photos+"/comunidade-"+width+"-"+theme+".png"});
      await open();assert.deepEqual(await measure("dialog.community-form"),fine,where+" form");
      if (photos) await author.screenshot({path:photos+"/contribuir-"+width+"-"+theme+".png"});
      await author.keyboard.press("Escape");await author.evaluate(()=>window.lanceNativeBack());assert.equal(await author.evaluate(()=>tab),"more",where);
      await author.evaluate(()=>selectTab("online",{account:true}));assert.deepEqual(await lit(author),[width>=1100?"config":"more"],where+" account");
    }
    // Whoever leaves the account takes the list along; without the service the screen says so and tries again.
    await author.evaluate(()=>{openShellDestination("community");});await author.locator("#communityItems article").waitFor();
    await author.evaluate(()=>{onlineRoom.session=null;roomAccountRedraw();});assert.equal(await author.locator("#communityItems").count(),0);await author.locator("#communityEnter").waitFor();
    await author.unroute("**/raw/online.json");await author.route("**/raw/online.json",route=>route.abort());
    await author.evaluate(()=>{onlineRoom.config=null;renderCommunity();});await author.locator("#communityAgain").waitFor();
    await author.unroute("**/raw/online.json");await author.route("**/raw/online.json",route=>route.fulfill({json:{url:host,community:true,publishableKey:"sb_publishable_test_only_0000000000000"}}));
    await author.locator("#communityAgain").click();await author.locator("#communityEnter").waitFor();
    console.log("Contribuições no navegador: envio, repetição idempotente, isolamento e acompanhamento pelo autor.");
  } finally {await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
