// SPDX-License-Identifier: AGPL-3.0-only
// The account must survive closing the app and end only on sign-out or server refusal.
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const os=require("node:os");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

const app="https://lancemate.test", auth="https://testlance.supabase.co";
const publishableKey="sb_publishable_test_only_0000000000000";
const owner="10000000-0000-4000-8000-000000000001";
const root=path.join(__dirname,"../app");
const types={".js":"application/javascript",".html":"text/html; charset=utf-8",".css":"text/css",".svg":"image/svg+xml",
  ".woff2":"font/woff2",".png":"image/png",".json":"application/json",".wasm":"application/wasm",".mjs":"text/javascript"};
const cors={"access-control-allow-origin":app,"access-control-allow-methods":"GET, POST, PUT, OPTIONS",
  "access-control-allow-headers":"content-type, apikey, authorization"};

(async()=>{
  const profile=await fs.mkdtemp(path.join(os.tmpdir(),"lance-sessao-"));
  // The server grant: one Auth session whose refresh token rotates on every exchange.
  const server={serial:0,refresh:null,lifetime:3600,network:"up",refuse:false,exchanges:0,passwords:0,logouts:0};
  const issue=()=>{
    server.serial++;
    server.refresh="refresh-secret-"+server.serial;
    const part=value=>Buffer.from(JSON.stringify(value)).toString("base64url");
    const access=[part({alg:"none"}),part({sub:owner,session_id:"20000000-0000-4000-8000-000000000001",n:server.serial}),
      "access-secret-"+server.serial].join(".");
    return {access_token:access,refresh_token:server.refresh,expires_in:server.lifetime,
      user:{id:owner,identities:[{provider:"email"}]}};
  };
  const logs=[], errors=[];
  let context,page;
  async function start({offline=false}={}) {
    context=await chromium.launchPersistentContext(profile,{executablePath:process.env.LANCE_CHROMIUM,
      serviceWorkers:"block",args:["--no-sandbox"]});
    await context.route("**/*",async route=>{
      const request=route.request(), url=new URL(request.url());
      if (url.origin===app) {
        if (url.pathname==="/raw/online.json") return route.fulfill({json:{url:auth,publishableKey}});
        const file=path.join(root,url.pathname==="/"?"index.html":url.pathname);
        const body=await fs.readFile(file).catch(()=>null);
        return body?route.fulfill({body,contentType:types[path.extname(file)]||"application/octet-stream"}):
          route.fulfill({status:404,body:""});
      }
      if (url.origin!==auth||server.network==="down") return route.abort();
      if (request.method()==="OPTIONS") return route.fulfill({status:204,headers:cors});
      const send=(json,status=200)=>route.fulfill({status,json,headers:cors});
      const grant=url.searchParams.get("grant_type");
      if (url.pathname==="/auth/v1/token"&&grant==="password") {server.passwords++;return send(issue());}
      if (url.pathname==="/auth/v1/token"&&grant==="refresh_token") {
        server.exchanges++;
        if (server.refuse||request.postDataJSON().refresh_token!==server.refresh) return send({error:"invalid_grant"},400);
        return send(issue());
      }
      if (url.pathname==="/auth/v1/logout") {server.logouts++;server.refresh=null;return route.fulfill({status:204,headers:cors});}
      return send({ratings:[],profile:null,state:"none"});
    });
    page=context.pages()[0]??await context.newPage();
    page.on("console",message=>logs.push(message.text()));
    page.on("pageerror",error=>errors.push(error.message));
    if (offline) {server.network="down";await context.setOffline(true);}
    await page.goto(app+"/");
    await page.evaluate(async()=>{await historyReady;await accountSession.read();});
  }
  const close=()=>context.close();
  const signedIn=()=>page.waitForFunction(owner=>onlineRoom.session?.userId===owner,owner,{timeout:5000});
  async function signedOut() {
    await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>onlineRoom.session),null);
    assert.equal(await page.evaluate(()=>accountSession.read()),null);
  }
  const stored=()=>page.evaluate(()=>accountSession.read().then(grant=>grant?.refreshToken??null));
  async function signIn() {
    await page.evaluate(()=>selectTab("online",{account:true}));
    await page.locator("#roomLogin [name=email]").fill("owner@example.org");
    await page.locator("#roomLogin [name=password]").fill("only-a-test-password");
    await page.locator("#roomLogin [type=submit]").click();
    await signedIn();
    await page.waitForFunction(()=>accountSession.read().then(Boolean));
  }
  try {
    await start();
    await signedOut();
    await signIn();
    assert.equal(await stored(),server.refresh);
    // Sealed at rest: neither web storage nor the database holds a readable token.
    const atRest=await page.evaluate(async()=>{
      const record=await new Promise((resolve,reject)=>{
        const open=indexedDB.open("lancemate-account",1);
        open.onsuccess=()=>{const get=open.result.transaction("vault").objectStore("vault").get("grant");
          get.onsuccess=()=>resolve(get.result);get.onerror=reject;};
      });
      return JSON.stringify({...localStorage,...sessionStorage})+new TextDecoder().decode(record.data);
    });
    assert.doesNotMatch(atRest,/refresh-secret|access-secret/);
    await close();

    await start();
    await signedIn();
    assert.deepEqual([server.passwords,server.exchanges],[1,0]);
    await close();

    // Offline restart keeps the account.
    await start({offline:true});
    await signedIn();
    await page.evaluate(()=>selectTab("profile"));
    await page.getByText("Sem conexão. Sua conta continua conectada neste aparelho.",{exact:true}).waitFor();
    await close();
    server.network="up";

    // An expired access token is renewed on reopening and the rotated token is stored.
    server.lifetime=10;
    await start();
    await signedIn();
    await page.evaluate(()=>roomRefreshSession(onlineRoom.session));
    assert.equal(await stored(),server.refresh);
    await close();
    let exchanges=server.exchanges;
    await start();
    await signedIn();
    await page.waitForFunction(()=>!onlineRoom.session.refreshing);
    await page.waitForTimeout(300);
    assert.ok(server.exchanges>exchanges,"the reopened app renews the short-lived token");
    assert.equal(await stored(),server.refresh);
    await close();

    // A dropped connection during renewal does not end the session.
    await start({offline:true});
    await signedIn();
    const kept=server.refresh;
    await assert.rejects(page.evaluate(()=>roomRefreshSession(onlineRoom.session)));
    await signedIn();
    assert.equal(await stored(),kept);
    await context.setOffline(false);server.network="up";server.lifetime=3600;
    await page.waitForFunction(()=>onlineRoom.session.expiresAt>Date.now()+60000);
    assert.equal(await stored(),server.refresh);

    // A second tab adopts the rotated token instead of replaying the used one.
    const second=await context.newPage();
    second.on("pageerror",error=>errors.push(error.message));
    await second.goto(app+"/");
    await second.waitForFunction(()=>typeof onlineRoom!=="undefined"&&Boolean(onlineRoom.session));
    await page.evaluate(()=>roomRefreshSession(onlineRoom.session));
    exchanges=server.exchanges;
    await second.evaluate(()=>roomRefreshSession(onlineRoom.session));
    assert.equal(server.exchanges,exchanges);
    assert.equal(await second.evaluate(()=>onlineRoom.session.refreshToken),server.refresh);

    // Sign-out in one tab signs out the other and survives reopening.
    await page.evaluate(()=>selectTab("online",{account:true}));
    await page.locator("#roomLogout:visible").click();
    await second.waitForFunction(()=>!onlineRoom.session);
    await signedOut();
    await close();
    await start();
    await signedOut();
    assert.equal(server.logouts,1);
    await close();
    await start({offline:true});
    await signedOut();
    await context.setOffline(false);server.network="up";

    // The server refusing the refresh token ends the stored session for good.
    await signIn();
    await close();
    server.refuse=true;
    await start();
    await signedIn();
    await assert.rejects(page.evaluate(()=>roomRefreshSession(onlineRoom.session)));
    await page.waitForFunction(()=>accountSession.read().then(grant=>!grant));
    // The person is told wherever they are, and one tap leads to the sign-in: before, the progress stopped going to the account in silence.
    await page.evaluate(()=>{welcomeStage="";selectTab("aprender");renderWelcome();onlineRoom.session.expiresAt=0;return roomResumeSession();});
    await page.locator("#sessionOver").getByText("Entre de novo na sua conta").click();
    await page.locator("#roomLogin").waitFor();assert.equal(await page.evaluate(()=>onlineRoom.session),null);
    await close();
    await start();
    await signedOut();

    // Signing out while offline still forgets the account on this device.
    server.refuse=false;
    await signIn();
    server.network="down";await context.setOffline(true);
    await page.evaluate(()=>roomLogout());
    await close();
    await start({offline:true});
    await signedOut();

    // Reloading in the same tick as the sign-out must not bring the account back.
    await context.setOffline(false);server.network="up";
    await signIn();
    // A busy transaction keeps the database delete from finishing before the page goes away.
    await page.evaluate(()=>new Promise(resolve=>{
      const open=indexedDB.open("lancemate-account",1);
      open.onsuccess=()=>{
        const store=open.result.transaction("vault","readwrite").objectStore("vault");
        const spin=()=>{store.get("seal").onsuccess=spin;};
        spin();resolve();
      };
    }));
    await Promise.all([page.waitForEvent("load"),page.evaluate(()=>{void roomLogout();location.reload();})]);
    await page.evaluate(async()=>{await historyReady;});
    await signedOut();

    // The grant never reaches logs or exports.
    await signIn();
    const exported=await page.evaluate(async()=>{
      let text="";exportText=body=>{text=body;};await exportBackup();return text;
    });
    assert.match(exported,/"lch":\[/);
    assert.doesNotMatch(exported+logs.join("\n"),/refresh-secret|access-secret/);
    assert.deepEqual(errors,[]);
    console.log("Sessão persistente: reabrir online e offline, renovar, queda de rede, duas abas, recusa e saída.");
  } finally {
    await context?.close().catch(()=>{});
    await fs.rm(profile,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
