// SPDX-License-Identifier: AGPL-3.0-only
// Isolated Web UX contract, not a real provider or bridge test.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base="https://lancemate.test",provider="https://testlance.supabase.co";
const id="10000000-0000-4000-8000-000000000002",email="synthetic@example.org";
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".woff2":"font/woff2"};
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
try{
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),p=await c.newPage();
 const calls={signup:0,resend:0,verify:0,logout:0,recover:0};let delayed=null,hold=false,wrongIdentity=false;
 const grant=(address=email)=>({access_token:"synthetic.grant.token",refresh_token:"synthetic-refresh",expires_in:3600,user:{id,email:address}});
 let allowed=false;
 await c.route("**/*",async r=>{
  const u=new URL(r.request().url());
  if(u.origin===provider){
   const headers={"access-control-allow-origin":base,"access-control-allow-methods":"POST, PUT, OPTIONS","access-control-allow-headers":"content-type,apikey,authorization"};
   const send=(json,status=200)=>r.fulfill({status,headers,json});
   if(r.request().method()==="OPTIONS")return r.fulfill({status:204,headers});
   const body=r.request().postDataJSON();
   if(u.pathname==="/auth/v1/signup"){calls.signup++;assert.deepEqual(body,{email,password:"synthetic long passphrase"});return send({id});}
   if(u.pathname==="/auth/v1/resend"){calls.resend++;assert.deepEqual(body,{email,type:"signup"});return send({});}
   if(u.pathname==="/auth/v1/verify"){calls.verify++;assert.equal(body.email,email);assert.equal(body.type,"signup");
    if(hold){delayed=()=>send(grant());return;}
    if(body.token!=="123456")return send({},403);
    return send(grant(wrongIdentity?"other@example.org":email));}
   if(u.pathname==="/auth/v1/user"){assert.deepEqual(body,{password:"synthetic long passphrase"});return send({id});}
   if(u.pathname==="/auth/v1/logout"){calls.logout++;assert.equal(r.request().headers().authorization,"Bearer synthetic.grant.token");assert.equal(u.search,"?scope=local");return r.fulfill({status:204,headers});}
   if(u.pathname==="/auth/v1/recover"){calls.recover++;assert.deepEqual(body,{email});return send({});}
   return send({},400);
  }
  if(u.origin!==base)return r.abort();
  if(u.pathname==="/raw/online.json")return r.fulfill({json:{url:provider,publishableKey:"sb_publishable_test_only_0000000000000",allowSignUp:allowed,emailSignupCode:true,emailRecovery:true}});
  const root=path.resolve(__dirname,"../app"),file=path.resolve(root,"."+(u.pathname==="/"?"/index.html":u.pathname));
  if(!file.startsWith(root+path.sep))return r.fulfill({status:404});
  try{return await r.fulfill({contentType:mime[path.extname(file)]||"application/octet-stream",body:await fs.readFile(file)});}catch{return r.fulfill({status:404});}
 });
 async function login(){await p.goto(base);await p.evaluate(()=>historyReady);await p.locator("#welcomeEmail:enabled").waitFor();await p.locator("#welcomeEmail").click();await p.locator("#roomLogin").waitFor();}
 await login();assert.equal(await p.locator("#roomConfirmEmail,#roomSignup").count(),0);assert.equal(calls.signup,0);
 allowed=true;await login();
 await p.locator("#roomSignup").click();await p.locator("#entryAdult").click();
 const signup=p.locator("#roomSignupForm");
 await signup.locator("[name=email]").fill(email);
 await signup.locator("[name=password]").fill("synthetic long passphrase");
 await signup.locator("button[type=submit]").click();
 const form=p.locator("#signupConfirm");await form.waitFor();
 assert.equal(calls.signup,1);assert((await p.locator(".entry-address").first().textContent()).includes(email));
 const resend=p.locator("#signupResend");
 assert.equal(await resend.isDisabled(),true);assert.match(await resend.textContent(),/\((1:00|0:5\d)\)/);assert.equal(calls.resend,0);
 // Simulate passage of 60 seconds in the fixture's in-memory UX timer.
 const minute=()=>p.evaluate(()=>authEmailSendTimes.get(onlineRoom.config).clear()).then(()=>p.waitForFunction(()=>!document.querySelector("#signupResend").disabled));
 await minute();await resend.click();await p.getByText("Enviamos outro código. Vale só o mais novo.",{exact:true}).waitFor();assert.equal(calls.resend,1);
 assert.equal(await resend.isDisabled(),true);
 // The sixth number sends by itself.
 const submit=code=>form.locator("[name=code]").fill(code),refused=()=>p.getByText("Código errado ou vencido. Confira os números ou peça outro.",{exact:true}).waitFor();
 await submit("654321");await refused();assert.equal(calls.logout,0);
 wrongIdentity=true;await submit("123456");await p.waitForFunction(()=>document.querySelector(".entry-page").getAttribute("aria-busy")==="true"||document.querySelector("#signupConfirm").dataset.state==="wrong");
 for(let i=0;i<100&&calls.logout<1;i++)await p.waitForTimeout(20);await refused();assert.equal(calls.logout,1);assert.equal(await p.evaluate(()=>onlineRoom.session),null);
 wrongIdentity=false;
 // Leaving during a pending verification discards the late grant.
 hold=true;await submit("123456");
 for(let i=0;i<100&&!delayed;i++)await p.waitForTimeout(20);
 assert(delayed);assert.equal(await p.locator(".entry-page").getAttribute("aria-busy"),"true");
 await p.evaluate(()=>lanceNativeBack());await form.waitFor({state:"detached"});
 const before=calls.logout;await delayed();for(let i=0;i<100&&calls.logout===before;i++)await p.waitForTimeout(20);
 assert.equal(calls.logout,before+1);assert.equal(await p.evaluate(()=>onlineRoom.session),null);
 await p.evaluate(()=>{accountEntry.forget();roomRender();});await p.locator("#roomLogin").waitFor();
 // Recovery resend uses only the existing endpoint and respects the same UX cooldown.
 await p.locator("#roomLogin [name=email]").fill(email);await p.locator("#roomRecover").click();
 await p.locator("#recoveryEmail button[type=submit]").click();await p.locator("#recoveryReset").waitFor();
 assert.equal(calls.recover,1);
 await p.locator("#recoveryResend").click();assert.equal(calls.recover,1);
 await p.evaluate(()=>authEmailSendTimes.get(onlineRoom.config).clear());
 await p.locator("#recoveryResend").click();await p.waitForFunction(()=>document.querySelector("#recoveryReset")?.getAttribute("aria-busy")==="false");
 assert.equal(calls.recover,2);await p.locator(".auth-recovery [data-social-close]").click();
 assert.equal(await p.evaluate(()=>onlineRoom.session),null);
 console.log("PASS email code UI: private/native gates, signup, resend/cooldown, invalid/wrong identity, successful and late grant cleanup, recovery resend.");
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
