// SPDX-License-Identifier: AGPL-3.0-only
// Visual fixture, all data fictional and every non-fixture network request blocked.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace,openSettings}=require("./navigation-helpers.cjs");
const origin="https://lancemate.test",provider="https://testlance.supabase.co",root=path.resolve(__dirname,"../app");
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".woff2":"font/woff2"};
const user="a0000000-0000-4000-8000-000000000001";
const synthetic={
 profile:{username:"jogador_teste",avatar:"knight",discoverable:true},
 contacts:[{username:"amigo_de_teste",avatar:"rook",state:"friend"},{username:"solicitacao_recebida",avatar:"bishop",state:"received"},{username:"solicitacao_enviada",avatar:"pawn",state:"sent"}],
 invites:[{username:"amigo_de_teste",code:"000000000000000000000001"}],blocked:["jogador_bloqueado_teste"]
};
const contributions=[{id:"b0000000-0000-4000-8000-000000000001",title:"Exemplo fictício de contribuição",category:"accessibility",state:"reviewing",updated_at:"2026-12-13T12:00:00Z",description:"Texto simulado para conferência visual. Nenhum conteúdo foi enviado ao serviço real.",response:"Resposta fictícia da equipe."},{id:"b0000000-0000-4000-8000-000000000002",title:"Outra sugestão de demonstração",category:"translation",state:"received",updated_at:"2026-12-12T12:00:00Z",description:"Exemplo de apresentação de uma contribuição registrada."}];
(async()=>{const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
try{for(const theme of ["dark","light"])for(const locale of ["pt-BR","en","es"]){
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",colorScheme:theme});
 let empty=false,syncError=false;
 await ctx.route("**/*",async r=>{
  const u=new URL(r.request().url());
  if(u.origin===provider){
   const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"apikey,authorization,content-type"};
   const send=json=>r.fulfill({json,headers});
   if(r.request().method()==="OPTIONS")return r.fulfill({status:204,headers});
   if(u.pathname==="/auth/v1/token")return send({access_token:user,user:{id:user}});
   if(u.pathname==="/functions/v1/rooms"){
    const body=r.request().postDataJSON();
    if(body.type==="socialState")return send(empty?{profile:null,contacts:[],invites:[],blocked:[]}:synthetic);
    if(body.type==="communityList")return send({items:empty?[]:contributions});
    if(body.type==="matchState")return send({queue:"idle"});
    if(body.type==="ratingSummary")return send({ratings:empty?[]:[{pace:"blitz",rating:1285,games:12,deviation:90},{pace:"rapid",rating:1430,games:3,deviation:150}]});
    if(body.type==="syncRead"){
     if(syncError)return r.fulfill({status:400,headers,json:{error:"Serviço indisponível."}});
     return send({revision:1,updated_at:"2026-12-13T12:00:00Z",notebook:1,payload:empty?{}:{history:{lch:[]}}});
    }
   }
   return r.fulfill({status:400,headers,json:{error:"Fixture route unavailable"}});
  }
  if(u.origin!==origin)return r.abort();
  if(u.pathname==="/raw/online.json")return r.fulfill({json:{url:provider,publishableKey:"sb_publishable_test_only_0000000000000",community:true}});
  const f=path.resolve(root,"."+(u.pathname==="/"?"/index.html":u.pathname));
  if(!f.startsWith(root+path.sep))return r.fulfill({status:404});
  try{return await r.fulfill({contentType:mime[path.extname(f)]||"application/octet-stream",body:await fs.readFile(f)});}catch{return r.fulfill({status:404});}
 });
 const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 try {
 await openWorkspace(p,origin);
 await p.evaluate(({theme,locale})=>{prefs.appearance=theme;prefs.language=locale;applyPrefs();selectTab("online",{account:true});},{theme,locale});
 await p.locator('#roomLogin [name=email]').fill("fixture@example.org");
 await p.locator('#roomLogin [name=password]').fill("fixture-password");
 await p.locator('#roomLogin button[type=submit]').click();
 await p.locator("#roomSocial").waitFor();
 if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});

 const account=p.locator(".account-hub");
 const back=p.locator("#roomBack");
 const expected={ "pt-BR":"Voltar",en:"Back",es:"Volver"}[locale];
 const page_=page=>page.evaluate(()=>{
  const main=document.querySelector("#appMain"),b=document.querySelector("#roomBack").getBoundingClientRect(),title=[...main.querySelectorAll("h1")].find(node=>node.checkVisibility({visibilityProperty:true})&&node.getBoundingClientRect().width>2)?.getBoundingClientRect();
  return {round:Math.round(b.width)===44&&Math.round(b.height)===44,beside:Boolean(title)&&Math.abs(b.top+b.bottom-title.top-title.bottom)/2<=3,overflow:main.scrollWidth-main.clientWidth};
 });
 async function check(originTab){
  await account.waitFor();
  assert.equal(await back.getAttribute("aria-label"),expected);
  assert.equal(await back.count(),1);
  assert.equal(await p.evaluate(()=>onlineRoom.accountReturn?.tab),originTab);
  // The same round "back" as every other screen, beside the title.
  const geometry=await page_(p);
  assert(geometry.round&&geometry.beside&&geometry.overflow<=1,JSON.stringify(geometry));
 }
 await check("aprender");
 await back.click();await p.waitForFunction(()=>tab==="aprender");
 for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]]){
  await p.setViewportSize({width,height});
  await openSettings(p);
  await p.locator("#settingsOpenAccount").click();await check("config");
  if(process.env.LANCE_AXE_SOURCE){
   const violations=await p.evaluate(async()=> (await axe.run({include:[[".account-hub"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   assert.deepEqual(violations,[],JSON.stringify({width,height,theme,locale,violations}));console.log("PASS axe",width,height,theme,locale);
  }
  if(process.env.LANCE_ACCOUNT_REVIEW_DIR&&locale==="pt-BR"&&[390,800,1280].includes(width))await p.screenshot({path:process.env.LANCE_ACCOUNT_REVIEW_DIR+"/account-"+theme+"-"+width+".png"});
  await back.click();await p.waitForFunction(()=>tab==="config");
  assert.equal(await p.evaluate(()=>document.activeElement?.id),"settingsOpenAccount");
  await p.locator("#settingsProfile").click();await p.locator("#profileAccount").click();await check("profile");
  // Re-render cannot replace the original destination with the account itself.
  await p.evaluate(()=>roomRender());await check("profile");
  await back.click();await p.waitForFunction(()=>tab==="profile");
  await p.evaluate(()=>{selectTab("more");});
  await p.locator("#moreCommunity").click();await account.waitFor();
  const dialog=p.locator(".community-b32");await dialog.waitFor();
  await dialog.locator("[data-social-close]").click();await dialog.waitFor({state:"detached"});
  await check("more");await p.evaluate(()=>window.lanceNativeBack());await p.waitForFunction(()=>tab==="more");
  await p.evaluate(()=>{selectTab("aprender");openLearn("masters");});
  if(width>=1100){
   await p.locator('#appNav [data-t="community"]').click();await account.waitFor();
   await dialog.waitFor();await dialog.locator("[data-social-close]").click();await dialog.waitFor({state:"detached"});
  }else await p.evaluate(()=>selectTab("online",{account:true}));
  await check("aprender");await back.click();await p.waitForFunction(()=>tab==="aprender"&&learnSection==="masters");
  console.log("PASS account return",width,height,theme,locale);
 }
 assert.deepEqual(errors,[]);
 }finally{await ctx.close();}
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
