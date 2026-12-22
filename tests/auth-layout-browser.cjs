// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base="https://lancemate.test", provider="https://testlance.supabase.co";
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".woff2":"font/woff2"};
(async()=>{const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
try{for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
 const c=await browser.newContext({viewport:{width,height},serviceWorkers:"block",colorScheme:theme});
 await c.route("**/*",async r=>{
  const u=new URL(r.request().url());
  if(u.origin===provider){
   const headers={"access-control-allow-origin":base,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type,apikey,authorization"};
   if(r.request().method()==="OPTIONS")return r.fulfill({status:204,headers});
   if(u.pathname==="/auth/v1/recover")return r.fulfill({status:200,headers,json:{}});
   if(u.pathname==="/auth/v1/signup")return r.fulfill({status:200,headers,json:{id:"10000000-0000-4000-8000-000000000002"}});

   return r.fulfill({status:400,headers,json:{}});
  }
  if(u.origin!==base)return r.abort();
  if(u.pathname==="/raw/online.json")return r.fulfill({json:{url:provider,publishableKey:"sb_publishable_test_only_0000000000000",emailRecovery:true,googleOAuth:true}});
  const root=path.resolve(__dirname,"../app"),f=path.resolve(root,"."+ (u.pathname==="/"?"/index.html":u.pathname));
  if(!f.startsWith(root+path.sep))return r.fulfill({status:404});
  try{return await r.fulfill({contentType:mime[path.extname(f)]||"application/octet-stream",body:await fs.readFile(f)});}catch{return r.fulfill({status:404});}
 });
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 try{
  await p.goto(base);await p.evaluate(()=>historyReady);await p.locator("#welcomeEmail:enabled").waitFor();
  await p.evaluate(({theme,language})=>{prefs.appearance=theme;prefs.language=language;applyPrefs();renderWelcome()},{theme,language});
  if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
  async function check(selector,state){
   const m=await p.locator(selector).evaluate(e=>{const r=n=>n.getBoundingClientRect(),b=r(e),controls=[...e.querySelectorAll("button,input")].filter(n=>n.getClientRects().length);return {overflow:Math.max(e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth),bounds:b.left>=-1&&b.right<=innerWidth+1,controls:controls.every(n=>r(n).height>=44&&r(n).left>=b.left-1&&r(n).right<=b.right+1&&n.scrollWidth<=n.clientWidth+1),equal:[...e.querySelectorAll(".welcome-actions button")].every(n=>Math.abs(r(n).width-r(n.parentElement).width+parseFloat(getComputedStyle(n.parentElement).paddingLeft)*2+2)<=2)};});
   assert(m.overflow<=1&&m.bounds&&m.controls&&m.equal,JSON.stringify({state,width,height,theme,language,m}));
   if(process.env.LANCE_AXE_SOURCE){const v=await p.evaluate(async s=>(await axe.run({include:[[s]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),selector);assert.deepEqual(v,[],JSON.stringify({state,width,height,theme,language,v}));console.log("PASS axe",state,width,height,theme,language);}
   if(process.env.LANCE_AUTH_REVIEW_DIR&&language==="pt-BR"&&[390,800,1280].includes(width)){await p.screenshot({path:process.env.LANCE_AUTH_REVIEW_DIR+"/"+state+"-"+theme+"-"+width+".png"});}
  }
  async function passwordControls(selector,count){
   const root=p.locator(selector), fields=root.locator(".auth-password-field");
   assert.equal(await fields.count(),count);
   const labels={"pt-BR":["Mostrar senha","Ocultar senha"],en:["Show password","Hide password"],es:["Mostrar contraseña","Ocultar contraseña"]}[language];
   for(let i=0;i<count;i++){
    const field=fields.nth(i),input=field.locator("input"),button=field.locator("button");
    const geometry=await field.evaluate(e=>{
     const input=e.querySelector("input"),button=e.querySelector("button"),svg=button.querySelector("svg");
     const a=input.getBoundingClientRect(),b=button.getBoundingClientRect(),c=svg.getBoundingClientRect(),style=getComputedStyle(button);
     return b.width>=44&&b.height>=44&&b.left>=a.left&&b.right<=a.right+1&&Math.abs(b.top-a.top)<=1&&Math.abs(b.bottom-a.bottom)<=1&&Math.abs((b.left+b.right-c.left-c.right)/2)<=1&&Math.abs((b.top+b.bottom-c.top-c.bottom)/2)<=1&&c.width===22&&c.height===22&&parseFloat(getComputedStyle(input).paddingInlineEnd)>=b.width+6&&parseFloat(style.borderRightWidth)===0&&e.querySelector("label").control===input&&button.getAttribute("aria-controls")===input.id;
    });
    assert(geometry,"Password eye geometry "+selector+" "+i);
    assert.equal(await button.getAttribute("aria-pressed"),"false");
    assert((await button.getAttribute("aria-label")).startsWith(labels[0]+" — "));
    assert.equal(await button.locator('svg[aria-hidden=true]').count(),1);
    await input.fill("synthetic test value");
    const before=await button.locator("svg").innerHTML();
    await button.focus();await p.keyboard.press("Space");
    assert.equal(await input.getAttribute("type"),"text");
    assert.equal(await button.getAttribute("aria-pressed"),"true");
    assert((await button.getAttribute("aria-label")).startsWith(labels[1]+" — "));
    assert.notEqual(await button.locator("svg").innerHTML(),before);
    for(let j=0;j<count;j++)if(j!==i)assert.equal(await fields.nth(j).locator("input").getAttribute("type"),"password");
    await button.click();
    assert.equal(await input.getAttribute("type"),"password");
    assert.equal(await input.inputValue(),"synthetic test value");
    await input.fill("");
   }
   console.log("PASS password eyes",selector,width,height,theme,language);
  }
  assert.equal(await p.locator("#welcomeSignup").count(),0);assert(await p.locator("#welcomeGoogle").isEnabled());
  assert.deepEqual(await p.locator(".welcome-actions button").evaluateAll(b=>b.map(e=>e.id)),["welcomeGoogle","welcomeEmail","welcomeOffline"]);
  assert(await p.locator("#welcomeHeading").evaluate(e=>getComputedStyle(e).textAlign==="center"));
  assert(await p.locator(".welcome-brand").evaluate(e=>Math.abs((e.getBoundingClientRect().left+e.getBoundingClientRect().right)/2-(e.parentElement.getBoundingClientRect().left+e.parentElement.getBoundingClientRect().right)/2)<=1));
  await check("#welcomePanel","welcome");
  await p.locator("#welcomeEmail").click();await p.locator("#roomLogin").waitFor();
  assert.equal(await p.locator("#roomSignup").count(),0);
  await check(".auth-shell","login");await passwordControls("#roomLogin",1);
  await p.locator("#roomRecover").click();await check(".auth-recovery","recovery");
  await p.locator("#recoveryEmail input").fill("test@example.org");await p.locator("#recoveryEmail button").click();await p.locator("#recoveryReset").waitFor();await check(".auth-recovery","reset");await passwordControls("#recoveryReset",2);
  await p.locator(".auth-recovery [data-social-close]").click();
  // Isolated presentation only: the private config remains unchanged in deployment.
  await p.evaluate(()=>{onlineRoom.config={...onlineRoom.config,allowSignUp:true,googleOAuth:false,emailSignupCode:true};roomRender();});
  await p.locator("#roomSignup").click();await check(".auth-shell","signup");
  await passwordControls("#roomSignupForm",2);
  await p.locator("#roomBack").click();await p.locator("#roomLogin").waitFor();
  await p.locator("#roomConfirmEmail").click();await check(".auth-signup-confirm","confirm");
  await p.locator(".auth-signup-confirm [data-social-close]").click();
  await p.locator("#roomSignup").click();
  const signup=p.locator("#roomSignupForm");
  await signup.locator("[name=email]").fill("synthetic@example.org");
  await signup.locator("[name=password]").fill("synthetic passphrase");
  await signup.locator("[name=confirm]").fill("synthetic passphrase");
  await signup.locator("button[type=submit]").click();
  await p.locator("#signupConfirm").waitFor();
  assert.equal(await p.locator("#signupConfirm [name=email]").inputValue(),"synthetic@example.org");
  await p.locator(".auth-signup-confirm [data-social-close]").click();
  await p.locator("#roomBack").click();
  await p.locator("#welcomeOffline").click();await check("#welcomePanel","paths");
  assert.equal(await p.locator("[data-welcome-path]").count(),3);
  assert.equal(await p.locator("[data-welcome-path] .taskicon svg[aria-hidden=true]").count(),3);
  await p.locator("#welcomeSkip").click();await p.locator("#appNav").waitFor();assert.deepEqual(errors,[]);
  console.log("PASS auth layout",width,height,theme,language);
 }finally{await c.close()}
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
