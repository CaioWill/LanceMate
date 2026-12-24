// SPDX-License-Identifier: AGPL-3.0-only
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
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
    const sent=[];
    let lostResponse=true;
    async function connect(id,language) {
      const page=await browser.newPage({serviceWorkers:"block"});
      await page.route("**/raw/online.json",route=>route.fulfill({json:{url:host,community:true,
        publishableKey:"sb_publishable_test_only_0000000000000"}}));
      await page.route(host+"/**",async route=>{
        const url=new URL(route.request().url());
        if (url.pathname==="/auth/v1/token") return route.fulfill({json:{access_token:id,user:{id}}});
        assert.equal(route.request().headers().authorization,"Bearer "+id);
        const action=route.request().postDataJSON();
        if (action.type==="matchState") return route.fulfill({json:{queue:"idle"}});
        if (url.pathname==="/rest/v1/rpc/lance_my_measures") return route.fulfill({status:404,json:{}});
        assert.equal(url.search,"?community=1");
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
      await openSettings(page);
      await page.locator('[data-pref="language"]').selectOption(language);
      await page.evaluate(()=>selectTab("online"));
      const login=page.locator("#roomLogin");
      await login.locator('[name="email"]').fill("player@example.org");
      await login.locator('[name="password"]').fill("fixture-only-password");
      await login.locator('button[type="submit"],button:not([type])').click();
      await page.locator("#roomCommunity").click();
      return page;
    }
    const author=await connect(ana,"pt-BR");
    const title="Melhorar <b>o tabuleiro</b>";
    await author.getByText("Você ainda não enviou contribuições.").waitFor();
    await author.getByLabel("Título da contribuição").fill(title);
    await author.getByLabel("Descrição").fill("Ao retornar, mantenha a última casa focada.");
    const send=author.getByRole("button",{name:"Enviar contribuição"});
    await send.click();
    await author.locator(".social-status").getByText(/.+/).waitFor();
    await send.click();
    await author.getByText("Contribuição recebida.").waitFor();
    assert.equal(sent.length,2);
    assert.equal(sent[0],sent[1]);
    assert.equal(await author.locator("#communityItems article").count(),1);
    await author.getByText(title,{exact:true}).waitFor();
    assert.equal(await author.locator("#communityItems b").count(),0);
    const visitor=await connect(bia,"es");
    await visitor.getByText("Todavía no has enviado contribuciones.").waitFor();
    await db.query("update lance_admin.contributions set state='reviewing',response='Vamos conferir o caso.' where author=$1",[ana]);
    await author.getByRole("button",{name:"Atualizar lista"}).click();
    await author.getByText("Resposta da equipe · Vamos conferir o caso.").waitFor();
    assert.equal(await visitor.getByText(title,{exact:true}).count(),0);
    console.log("Contribuições no navegador: envio, repetição idempotente, isolamento e acompanhamento pelo autor.");
  } finally {await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
