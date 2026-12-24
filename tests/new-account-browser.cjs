// SPDX-License-Identifier: AGPL-3.0-only
// What the screens of "Criar conta" rely on: the answers of new-account.js against a pretend account server.
// The real service is proved by online/security/new-accounts.mjs.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const app="https://lancemate.test",server="https://testlance.supabase.co",id="10000000-0000-4000-8000-000000000003";
const mail="pessoa@example.org",password="uma frase bem comprida",grant="synthetic.grant.token";
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".woff2":"font/woff2"};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({serviceWorkers:"block"}),page=await context.newPage(),calls=[],errors=[],answers={};
    let config={allowSignUp:true,emailSignupCode:true,emailRecovery:true,googleOAuth:true,googleSignUp:true};
    page.on("pageerror",error=>errors.push(error.message));
    await context.route("**/*",async route=>{
      const request=route.request(),url=new URL(request.url());
      if (url.origin===server) {
        const headers={"access-control-allow-origin":app,"access-control-allow-methods":"POST, PUT, OPTIONS","access-control-allow-headers":"content-type,apikey,authorization"};
        if (request.method()==="OPTIONS") return route.fulfill({status:204,headers});
        const name=url.pathname.split("/").at(-1);calls.push([name,request.method(),request.postDataJSON(),request.headers().authorization||null]);
        const answer=answers[name]?.shift();
        if (answer==="down") return route.abort("internetdisconnected");
        if (answer) return route.fulfill({status:answer[0],headers,json:answer[1]});
        if (name==="verify") return route.fulfill({headers,json:{access_token:grant,refresh_token:"synthetic-refresh",expires_in:3600,user:{id,email:mail,identities:[{provider:"email"}]}}});
        if (name==="logout") return route.fulfill({status:204,headers});
        return route.fulfill({headers,json:name==="lance_admin_entry"?[]:{id}});
      }
      if (url.origin!==app) return route.abort();
      if (url.pathname==="/raw/online.json") return route.fulfill({json:{url:server,publishableKey:"sb_publishable_test_only_0000000000000",...config}});
      const root=path.resolve(__dirname,"../app"),file=path.resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname));
      if (!file.startsWith(root+path.sep)) return route.fulfill({status:404});
      try {return await route.fulfill({contentType:mime[path.extname(file)]||"application/octet-stream",body:await fs.readFile(file)});} catch {return route.fulfill({status:404});}
    });
    const start=async()=>{await page.goto(app);await page.evaluate(()=>historyReady);await page.evaluate(async()=>{onlineRoom.config=roomConfig(await (await fetch("./raw/online.json")).json());});calls.length=0;for (const key in answers) delete answers[key];};
    const ask=(name,data)=>page.evaluate(([name,data])=>newAccount[name](data),[name,data]),asked=()=>calls.map(call=>call[0]).filter(name=>["signup","verify","user","resend","logout"].includes(name));
    const ways=()=>page.evaluate(()=>newAccount.ways()),fresh=()=>page.evaluate(()=>{onlineRoom.session=null;});

    // 1. Which ways there are: only what this version has
    for (const [change,want] of [[{},[true,true]],[{googleSignUp:false},[false,true]],[{googleOAuth:false},[false,true]],[{allowSignUp:false},[true,false]],[{emailSignupCode:false},[true,false]],[{allowSignUp:false,googleSignUp:false},[false,false]]]) {
      const all=config;config={...config,...change};await start();const now=await ways();assert.deepEqual([now.google,now.email],want,JSON.stringify(change));config=all;
    }
    await start();
    assert.deepEqual(await page.evaluate(()=>{onlineRoom.lan=true;const seen=newAccount.ways();onlineRoom.lan=false;return seen;}),{google:false,email:false},"same network: no accounts");

    // 2. Asking for the account
    assert.equal(await ask("email",{email:mail,password:"curta"}),"weak");assert.deepEqual(asked(),[]);
    answers.signup=[[403,{code:403,msg:"lance_signup_closed"}],[429,{code:429,msg:"lance_signup_busy"}],[429,{code:429,error_code:"over_email_send_rate_limit",msg:"x"}],[422,{error_code:"weak_password",msg:"x"}],[422,{error_code:"signup_disabled",msg:"x"}],[500,{error_code:"unexpected_failure",msg:"x"}],"down",
      [200,{access_token:"early.grant.token",user:{id}}]];
    for (const want of ["closed","busy","busy","weak","closed","offline","offline","closed"]) assert.equal(await ask("email",{email:mail,password}),want);
    await page.waitForTimeout(100);
    assert.equal(asked().filter(name=>name==="logout").length,1,"an account that comes without the code is refused and its grant revoked");
    calls.length=0;assert.equal(await ask("email",{email:"  Pessoa@Example.org ",password}),"code");
    assert.deepEqual(calls[0].slice(0,3),["signup","POST",{email:mail,password}]);

    // 3. Again: one minute between two messages
    assert.equal(await ask("resend",mail),"wait");assert.deepEqual(asked(),["signup"]);
    await page.evaluate(()=>authEmailSendTimes.get(onlineRoom.config).clear());
    assert.equal(await ask("resend",mail),"sent");assert.deepEqual(calls.at(-1).slice(0,3),["resend","POST",{email:mail,type:"signup"}]);
    await page.evaluate(()=>authEmailSendTimes.get(onlineRoom.config).clear());answers.resend=[[429,{}]];assert.equal(await ask("resend",mail),"busy");

    // 4. The code. After it the password is written again, with the grant of the code, before anyone is let in
    calls.length=0;answers.verify=[[403,{error_code:"otp_expired",msg:"x"}],[429,{}],"down"];
    for (const want of ["wrong","busy","offline"]) assert.equal(await ask("confirm",{email:mail,code:"123456",password}),want);
    assert.equal(await ask("confirm",{email:mail,code:"12 456",password}),"wrong");
    assert.deepEqual(asked(),["verify","verify","verify"]);assert.equal(await page.evaluate(()=>onlineRoom.session),null);
    calls.length=0;answers.user=["down",[500,{}]];
    assert.equal(await ask("confirm",{email:mail,code:"123456",password}),"offline");assert.equal(await page.evaluate(()=>onlineRoom.session),null,"not in before the password is written");
    assert.equal(await ask("confirm",{email:mail,code:"123456",password}),"offline");
    assert.equal(await ask("confirm",{email:mail,code:"123456",password}),"in");
    assert.deepEqual(asked(),["verify","user","user","user"],"the code is spent once; the password is tried again");
    assert.deepEqual(calls.filter(call=>call[0]==="user").at(-1),["user","PUT",{password},"Bearer "+grant]);
    assert.equal(await page.evaluate(()=>onlineRoom.session.userId),id);
    await fresh();answers.user=[[422,{error_code:"same_password",msg:"x"}]];assert.equal(await ask("confirm",{email:mail,code:"654321",password}),"in","the same password is not a problem");

    // 5. The code of someone else, or an answer that arrives late, never becomes a session
    await fresh();calls.length=0;answers.verify=[[200,{access_token:"other.grant.token",user:{id,email:"outra@example.org"}}]];
    assert.equal(await ask("confirm",{email:mail,code:"111111",password}),"wrong");await page.waitForTimeout(100);assert.deepEqual(asked(),["verify","logout"]);
    calls.length=0;assert.equal(await page.evaluate(([email,password])=>{const late=newAccount.confirm({email,code:"222222",password});onlineRoom.epoch++;return late;},[mail,password]),"offline");
    await page.waitForTimeout(100);assert.deepEqual(asked(),["verify","user","logout"]);assert.equal(await page.evaluate(()=>onlineRoom.session),null);

    // 6. On Android everything goes through the app's own bridge: the addresses of OnlinePolicy and the bodies of NativeOnline
    await fresh();calls.length=0;for (const key in answers) delete answers[key];
    const native=await page.evaluate(async([email,password,id])=>{
      authEmailSendTimes.get(onlineRoom.config)?.clear();
      const seen=[],open=new Map(),replies=new Map();
      window.LanceOnline={begin(key,path,token){open.set(key,{path,token,body:""});return true;},append(key,chunk){open.get(key).body+=atob(chunk);return true;},cancel(){},
        commit(key){const {path,token,body}=open.get(key);seen.push([path,token,JSON.parse(body)]);
          const reply=new TextEncoder().encode(JSON.stringify(path==="/auth/v1/verify"?{access_token:"native.grant.token",refresh_token:"r",expires_in:3600,user:{id,email,identities:[{provider:"email"}]}}:path.includes("/rpc/")?[]:{id}));
          replies.set(key,reply);setTimeout(()=>lanceOnlineReady(key,200,reply.length));return true;},
        readChunk(key,offset){return btoa(String.fromCharCode(...replies.get(key).subarray(offset,offset+NATIVE_ONLINE_CHUNK)));}};
      const said=[await newAccount.email({email,password})];authEmailSendTimes.get(onlineRoom.config).clear();
      said.push(await newAccount.resend(email),await newAccount.confirm({email,code:"333333",password}));
      const session=onlineRoom.session?.userId;delete window.LanceOnline;return {said,session,seen:seen.filter(([path])=>path.startsWith("/auth/"))};
    },[mail,password,id]);
    assert.deepEqual(native,{said:["code","sent","in"],session:id,seen:[["/auth/v1/signup","",{email:mail,password}],["/auth/v1/resend","",{email:mail,type:"signup"}],
      ["/auth/v1/verify","",{email:mail,token:"333333",type:"signup"}],["/auth/v1/user","native.grant.token",{password}]]});
    assert.deepEqual(asked(),[],"nothing goes around the bridge");

    // 7. Nothing of it stays on the device before the person is in
    assert.equal(await page.evaluate(password=>JSON.stringify({...localStorage,...sessionStorage}).includes(password),password),false);
    assert.deepEqual(errors,[]);await context.close();
    console.log("PASS new-account-browser");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
