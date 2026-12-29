// SPDX-License-Identifier: AGPL-3.0-only
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const fs=require("node:fs/promises");
const path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const ctx=await browser.newContext({serviceWorkers:"block"});
    const app="https://lancemate.test";
    const auth="https://testlance.supabase.co";
    const authKey="sb_publishable_test_only_0000000000000";
    const owner="10000000-0000-4000-8000-000000000001";
    const another="10000000-0000-4000-8000-000000000002";
    const linkToken="local.first.signature";
    const loggedOut=[];
    let enabled=true, signupsDisabled=true,refusal=null,silent=false, linkChallenge, loginChallenge, linkCallback, wrongIdentity=true, linked=false, pkceCount=0;
    let proving=false, strangerProof=false;
    const proofToken="local.proof.signature", deletions=[];
    const provider="https://accounts.google.com/o/oauth2/v2/auth?"+new URLSearchParams({
      redirect_uri:auth+"/auth/v1/callback",response_type:"code"
    });
    const authCode="synthetic-google-code-01";
    const cors={"access-control-allow-origin":app,"access-control-allow-methods":"GET, POST, OPTIONS",
      "access-control-allow-headers":"content-type, apikey, authorization"};
    const verifyChallenge=(params,challenge)=>{
      assert.equal(params.get("provider"),"google");
      assert.equal(params.get("code_challenge_method"),"s256");
      const callback=new URL(params.get("redirect_to"));
      assert.equal(callback.origin,app);
      assert.equal(callback.pathname,"/raw/google-callback.html");
      assert.match(callback.searchParams.get("flow"),/^[A-Za-z0-9_-]{32}$/);
      assert.match(params.get("code_challenge"),/^[A-Za-z0-9_-]{43}$/);
      challenge(params.get("code_challenge"));
      return callback;
    };
    const returnToApp=(route,callback)=>route.fulfill({contentType:"text/html",
      body:"<!doctype html><script>location.replace("+JSON.stringify(callback.href)+")</script>"});
    const tokens=(id,access=linkToken)=>({access_token:access,refresh_token:"fake-refresh-token",
      expires_in:3600,user:{id,identities:access===linkToken?[{provider:"email"}]:[{provider:"email"},{provider:"google"}]}});
    await ctx.route(app+"/**",async route=>{
      const url=new URL(route.request().url());
      if (url.pathname==="/raw/online.json") {
        return route.fulfill({json:{url:auth,publishableKey:authKey,googleOAuth:enabled}});
      }
      const file=url.pathname==="/"?"/index.html":url.pathname;
      if (!/^\/(index\.html|(?:core|raw)\/[\w.-]+)$/.test(file)) return route.fulfill({status:404});
      const type=file.endsWith(".js")?"application/javascript":file.endsWith(".html")?"text/html":
        file.endsWith(".svg")?"image/svg+xml":file.endsWith(".css")?"text/css":"application/octet-stream";
      const body=await fs.readFile(path.join(__dirname,"../app",file));
      return route.fulfill({body,contentType:type});
    });
    await ctx.route(auth+"/**",async route=>{
      const request=route.request(),url=new URL(request.url());
      const send=(json,status=200)=>route.fulfill({json,headers:cors,status});
      if (request.method()==="OPTIONS") return route.fulfill({headers:cors,status:204});
      if (url.pathname==="/rest/v1/rpc/lance_admin_entry") return send([]);
      if (url.pathname==="/auth/v1/authorize") {
        const callback=verifyChallenge(url.searchParams,challenge=>{loginChallenge=challenge;});
        if (refusal) {
          callback.searchParams.set("error",refusal[0]);callback.searchParams.set("error_code","");callback.searchParams.set("error_description",refusal[1]);
        } else callback.searchParams.set("code",authCode);
        return returnToApp(route,callback);
      }
      assert.equal(request.headers().apikey,authKey);
      if (url.pathname==="/auth/v1/settings"&&silent) return;
      if (url.pathname==="/auth/v1/settings") return send({disable_signup:signupsDisabled,external:{google:true}});
      if (url.pathname==="/auth/v1/user/identities/authorize") {
        assert.equal(request.method(),"GET");
        assert.equal(request.headers().authorization,"Bearer "+linkToken);
        assert.equal(url.searchParams.get("skip_http_redirect"),"true");
        linkCallback=verifyChallenge(url.searchParams,challenge=>{linkChallenge=challenge;});
        linkCallback.searchParams.set("code",authCode);
        linked=true;
        return send({url:provider});
      }
      if (url.pathname==="/auth/v1/token"&&url.searchParams.get("grant_type")==="password") {
        assert.equal(request.postDataJSON().email,"owner@example.org");
        return send(tokens(owner));
      }
      if (url.pathname==="/auth/v1/token"&&url.searchParams.get("grant_type")==="pkce") {
        const data=request.postDataJSON();
        assert.equal(request.headers().authorization,undefined);
        assert.equal(data.auth_code,authCode);
        assert.equal(createHash("sha256").update(data.code_verifier).digest("base64url"),linked?linkChallenge:loginChallenge);
        if (proving) return send(tokens(strangerProof?another:owner,proofToken));
        pkceCount++;
        return send(tokens(linked&&wrongIdentity?another:owner,"local.oauth.signature"));
      }
      if (url.pathname==="/auth/v1/logout") {
        assert.equal(url.searchParams.get("scope"),"local");
        loggedOut.push(request.headers().authorization);
        return route.fulfill({headers:cors,status:204});
      }
      // The account syncs by itself, always with the session that is open: the password one, or the Google one.
      if (url.search==="?sync=1"||url.pathname==="/rest/v1/rpc/lance_sync_versions") {
        assert(["Bearer "+linkToken,"Bearer local.oauth.signature"].includes(request.headers().authorization),"sincronizou com "+request.headers().authorization);
        if (!url.search) return send({copy:0,english:0,awards:0,days:0});
        const {type}=request.postDataJSON();assert.match(type,/Read$/,"nada deste aparelho podia ir: "+type);
        return send(type==="syncRead"?{revision:0,payload:{}}:{revision:0,progress:null});
      }
      if (url.pathname==="/rest/v1/rpc/lance_waiting") {assert.equal(request.headers().authorization,"Bearer local.oauth.signature");return send({invites:0,invite_mark:"",contacts:0,contact_mark:""});}
      if (url.pathname==="/functions/v1/rooms") {
        assert.equal(request.headers().authorization,"Bearer local.oauth.signature");
        const action=request.postDataJSON();
        if (action.type==="matchState") return send({queue:"idle"});
        // The notice center looks for invitations when an account is connected.
        if (action.type==="socialState") return send({profile:null,contacts:[],blocked:[],invites:[]});
        if (action.type==="deleteAccount") {
          deletions.push(action);
          return deletions.length===1?send({error:"Não foi possível confirmar com Google. Entre de novo com a mesma conta."},409):send({deleted:true});
        }
        assert.equal(action.type,"matchmake");
        assert.equal(action.speed,"rapid");
        assert.equal(action.competitive,false);
        return send({queue:"waiting"});
      }
      // Whoever signs in is asked for once in the team; nobody was called here.
      if (/\/rpc\/lance_admin_(?:entry|invited)$/.test(url.pathname)) return send([]);
      if (request.url().endsWith("/rest/v1/rpc/lance_my_measures")) return route.fulfill({status:404,json:{}});
      // A server without the 051: the glance falls back to the function.
      if (url.pathname==="/rest/v1/rpc/lance_look") return route.fulfill({status:404,headers:cors,json:{}});
      throw new Error("Rota de teste inesperada: "+url.pathname);
    });
    await ctx.route("https://accounts.google.com/**",route=>returnToApp(route,linkCallback));
    const page=await ctx.newPage();
    async function openAccount() {
      await openWorkspace(page,app);
      await openSettings(page,"settingsAccount");
      await page.locator("#settingsOpenAccount").click();
      await page.locator("#roomLogin").waitFor();
    }
    await openAccount();
    await page.locator("#roomGoogle").click();
    try {await page.getByText("Você entrou com Google.",{exact:true}).waitFor({timeout:7000});}
    catch (error) {
      console.error(await page.evaluate(()=>[document.querySelector("#roomStatus")?.textContent,
        googleAttempt?.started,googleAttempt?.authorized,googleAttempt?.exchangeStarted]));
      for (const popup of ctx.pages().filter(tab=>tab!==page)) {
        console.error(new URL(popup.url()).origin,new URL(popup.url()).pathname,
          await popup.locator("#googleCallbackStatus").textContent({timeout:1000}).catch(()=>null));
      }
      throw error;
    }
    assert.equal(await page.evaluate(()=>onlineRoom.session.userId),owner);
    await page.locator("#roomLogout").click();
    await page.locator("#roomLogin [name=email]").fill("owner@example.org");
    await page.locator("#roomLogin [name=password]").fill("synthetic-test-password");
    await page.locator("#roomLogin button[type=submit], #roomLogin button:not([type])").click();
    await page.locator("#roomGoogleLink").waitFor();
    await page.evaluate(()=>{window.sessionBeforeGoogle=onlineRoom.session;});
    await page.locator("#roomGoogleLink").click();
    await page.getByText("Não foi possível entrar com o Google. Tente de novo, ou entre com e-mail e senha.",{exact:true}).waitFor();
    assert.deepEqual(await page.evaluate(()=>[onlineRoom.session.userId,onlineRoom.session.token]),[owner,linkToken]);
    wrongIdentity=false;
    await page.locator("#roomGoogleLink").click();
    await page.getByText("Conta Google vinculada.",{exact:true}).waitFor();
    assert.deepEqual(await page.evaluate(()=>[onlineRoom.session.userId,onlineRoom.session.token,
      onlineRoom.session===window.sessionBeforeGoogle,onlineRoom.session.googleLinked]),[owner,linkToken,true,true]);
    assert.equal(await page.locator("#roomGoogleLink").count(),0);
    await page.getByText("Google vinculado",{exact:true}).waitFor();
    assert.deepEqual(loggedOut,Array(3).fill("Bearer local.oauth.signature"));
    assert.equal(pkceCount,3);
    assert.equal(await page.evaluate(()=>JSON.stringify({...sessionStorage,...localStorage}).includes("local.oauth.signature")),false);
    signupsDisabled=false;
    // The account now survives a reload; leave it explicitly before the next sign-in attempt.
    await page.locator("#roomLogout:visible").click();
    await page.locator("#roomLogin").waitFor();
    await openAccount();
    // Why the server did not let someone in: each reason has its own sentence, nothing of the server's text, and no session.
    for (const [error,said,sentence] of [["access_denied","lance_signup_closed","Contas novas estão fechadas agora"],
      ["server_error","lance_signup_busy","Muita gente criando conta agora"],
      ["server_error","database error on committing or rolling back transaction: ERROR: lance_account_exists (SQLSTATE 42501)","Este e-mail já tem conta. Entre com e-mail e senha e depois vincule o Google em Conta."],
      ["access_denied","The user denied the request","Autenticação Google cancelada."],["server_error","<b>outro</b>","Não foi possível entrar com o Google. Tente de novo, ou entre com e-mail e senha."]]) {
      refusal=[error,said];
      await page.locator("#roomGoogle").click();
      // Closed or too many: nothing to correct, so it is a screen of its own, with a way back to "Entrar".
      const screen=/closed|busy/.test(said);
      if (screen) await page.locator('.entry-page[data-step="trouble"]').getByRole("heading",{name:sentence,exact:true}).waitFor();
      else await page.locator("#roomStatus").getByText(sentence,{exact:true}).waitFor();
      assert.equal(await page.evaluate(()=>[onlineRoom.session,googleAttempt].some(Boolean)),false);
      if (screen) {await page.locator("#roomBack").click();await page.locator("#roomGoogle").waitFor();}
    }
    refusal=null;
    // A server that never answers does not leave the person waiting: twelve seconds, a sentence, and the button works again.
    await page.evaluate(()=>{window.realTimeout=setTimeout;window.setTimeout=(run,wait,...more)=>realTimeout(run,wait===12000?300:wait,...more);});
    silent=true;
    for (let k=0;k<2;k++) {
      await page.locator("#roomStatus").evaluate(node=>{node.textContent="";});
      await page.locator("#roomGoogle").click();
      await page.locator("#roomStatus").getByText("Não deu para falar com o servidor. Confira a internet e tente de novo.",{exact:true}).waitFor();
      assert.equal(await page.evaluate(()=>[onlineRoom.session,googleAttempt].some(Boolean)),false);
    }
    silent=false;
    await page.evaluate(()=>{window.setTimeout=realTimeout;});
    assert.equal(pkceCount,3);
    enabled=false;
    await openAccount();
    assert.equal(await page.locator("#roomGoogle,#roomGoogleLink,#roomSignup").count(),0);
    enabled=true;
    linked=false;
    await openWorkspace(page,app);
    await page.locator('[data-t="jogar"]').click();
    await page.locator('[data-network="online"]').click();
    await page.getByText("Depois de entrar, você escolhe o ritmo e busca um adversário.",{exact:true}).waitFor();
    await page.locator("#roomGoogle").click();
    await page.locator("#matchFind").waitFor();
    assert.equal(await page.locator("#matchCancel").count(),0);
    assert.equal(await page.evaluate(()=>onlineRoom.session.userId),owner);
    assert.equal(pkceCount,4);
    const android=await ctx.newPage();
    await android.addInitScript(()=>{
      const requests=new Map();
      window.LanceFiles={};
      window.LanceGoogle={
        open(url,flow) {window.nativeGoogleLaunch={url,flow};return true;},
        cancel(flow) {window.nativeGoogleCanceled=flow;}
      };
      window.LanceOnline={
        begin(id,path,token) {requests.set(id,{path,token});return true;},
        append(id,bytes) {requests.get(id).body=JSON.parse(atob(bytes));return true;},
        commit(id) {
          const request=requests.get(id);
          let data;
          if (request.path==="/auth/v1/settings") data={disable_signup:true,external:{google:true}};
          else {
            if (request.path!=="/auth/v1/token?grant_type=pkce"||request.token) throw new Error("Rota nativa inesperada");
            window.nativeExchange=request.body;
            data={access_token:"local.native.signature",refresh_token:"fake-refresh-token",expires_in:3600,
              user:{id:"10000000-0000-4000-8000-000000000001",identities:[{provider:"google"}]}};
          }
          request.bytes=new TextEncoder().encode(JSON.stringify(data));
          setTimeout(()=>window.lanceOnlineReady(id,200,request.bytes.length),0);
          return true;
        },
        readChunk(id,offset) {return btoa(String.fromCharCode(...requests.get(id).bytes.slice(offset,offset+12288)));},
        cancel(id) {requests.delete(id);}
      };
    });
    await openWorkspace(android,app);
    await openSettings(android,"settingsAccount");
    await android.locator("#settingsOpenAccount").click();
    await android.locator("#roomGoogle").click();
    await android.waitForFunction(()=>window.nativeGoogleLaunch);
    const launch=await android.evaluate(()=>window.nativeGoogleLaunch);
    const params=new URL(launch.url).searchParams;
    assert.equal(params.get("redirect_to"),"io.github.caiowill.lancemate://auth/google?flow="+launch.flow);
    await android.evaluate(code=>lanceGoogleResult("wrong-flow",code),authCode);
    assert.equal(await android.evaluate(()=>Boolean(window.nativeExchange)),false);
    await android.evaluate(({flow,code})=>lanceGoogleResult(flow,code),{flow:launch.flow,code:authCode});
    await android.getByText("Você entrou com Google.",{exact:true}).waitFor();
    const exchanged=await android.evaluate(()=>window.nativeExchange);
    assert.equal(exchanged.auth_code,authCode);
    assert.equal(createHash("sha256").update(exchanged.code_verifier).digest("base64url"),params.get("code_challenge"));
    assert.equal(await android.evaluate(()=>onlineRoom.session.userId),owner);
    const firstAccess=await ctx.newPage();
    await firstAccess.addInitScript(()=>localStorage.removeItem("lcFirstAccess"));
    await firstAccess.goto(app);
    // The other page of this browser left a session: here nobody has come in yet.
    await firstAccess.evaluate(()=>historyReady);await firstAccess.waitForFunction(()=>onlineRoom.config);await firstAccess.evaluate(()=>{onlineRoom.session=null;});
    await firstAccess.locator("#welcomeEmail").click();
    await firstAccess.locator("#roomGoogle").click();
    await firstAccess.waitForFunction(()=>onlineRoom.session&&tab==="aprender"&&document.querySelector("#welcomePanel").classList.contains("welcome-paths-panel"));
    assert.deepEqual(await firstAccess.evaluate(()=>[tab,onlineRoom.session.userId]),["aprender",owner]);
    // Someone who never uses a password deletes the account by signing in with Google again.
    const leaving=await ctx.newPage();
    await openWorkspace(leaving,app);
    await openSettings(leaving,"settingsAccount");
    await leaving.locator("#settingsOpenAccount").click();
    if (!await leaving.evaluate(()=>onlineRoom.session?.userId)) await leaving.locator("#roomGoogle").click();
    await leaving.waitForFunction(()=>onlineRoom.session?.googleLinked);
    const kept=await leaving.evaluate(()=>onlineRoom.session.token);
    loggedOut.length=0;proving=true;strangerProof=true;
    await leaving.evaluate(()=>openAccountDeletion());
    const confirmGoogle=leaving.getByRole("button",{name:"Excluir com Google"});
    await confirmGoogle.click();
    assert.equal(await leaving.evaluate(()=>googleAttempt==null),true,"sem escrever EXCLUIR, nada começa");
    await leaving.locator(".account-delete [name=confirmation]").fill("EXCLUIR");
    await confirmGoogle.click();
    await leaving.locator(".social-status").getByText("Não foi possível entrar com o Google. Tente de novo, ou entre com e-mail e senha.",{exact:true}).waitFor();
    assert.deepEqual(deletions,[],"outra conta Google não chega ao servidor");
    strangerProof=false;
    await confirmGoogle.click();
    await leaving.locator(".social-status").getByText("Não foi possível confirmar com Google. Entre de novo com a mesma conta.",{exact:true}).waitFor();
    assert.equal(await leaving.evaluate(()=>onlineRoom.session.token),kept,"a sessão em uso não muda");
    await confirmGoogle.click();
    await leaving.waitForFunction(()=>onlineRoom.session===null);
    assert.deepEqual(deletions,Array(2).fill({type:"deleteAccount",confirmation:"EXCLUIR",googleProof:proofToken}));
    assert.deepEqual(loggedOut,Array(3).fill("Bearer "+proofToken),"cada entrada de prova é encerrada");
    for (let k=0;k<30&&ctx.pages().length>4;k++) await page.waitForTimeout(100);
    assert.equal(ctx.pages().length,4,"entrar, vincular e confirmar fecham a própria janela");
    console.log("Exclusão com Google: pede EXCLUIR, recusa outra conta, mantém a sessão em uso e encerra a entrada de prova.");
    console.log("Google Web: redirecionamento com PKCE, vínculo autenticado, recusa de outra identidade e configuração desabilitada.");
    console.log("Google Android simulado: navegador externo, retorno correlacionado e troca PKCE pela ponte.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
