// SPDX-License-Identifier: AGPL-3.0-only
// Visual fixture, all data fictional and every non-fixture network request blocked.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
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
 let empty=false;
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
 const modal=p.locator("dialog.settings-card.social-dialog");
 for(const [width,height] of [[320,640],[390,844],[844,390],[800,1280],[1280,850],[1440,900]]){
  await p.setViewportSize({width,height});
  async function check(state){
   const geometry=await modal.evaluate(e=>{
    const r=n=>n.getBoundingClientRect(),b=r(e);
    const controls=[...e.querySelectorAll("button,input:not([type=checkbox]),select,textarea")].filter(n=>n.getClientRects().length);
    const groups=[...e.querySelectorAll(".action-grid")];
    const symmetric=groups.every(g=>{
     const bs=[...g.children].filter(n=>n.getClientRects().length).map(r);
     // Each line is one whole button or two equal ones.
     return bs.every(x=>{const row=bs.filter(y=>Math.abs(x.top-y.top)<=1);return row.length===1?Math.abs(x.width-g.clientWidth)<=2:row.length===2&&row.every(y=>Math.abs(x.width-y.width)<=1&&Math.abs(x.height-y.height)<=1);});
    });
    return {overflow:Math.max(e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth),
     bounds:b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1&&Math.abs((b.left+b.right)/2-innerWidth/2)<=1&&Math.abs((b.top+b.bottom)/2-innerHeight/2)<=1,
     closeVisible:(()=>{const c=r(e.querySelector("[data-social-close]"));return c.top>=b.top&&c.bottom<=b.bottom;})(),
     controls:controls.every(n=>{const a=r(n);return a.height>=43.5&&a.left>=b.left-1&&a.right<=b.right+1&&n.scrollWidth<=n.clientWidth+1;}),symmetric};
   });
   assert(geometry.overflow<=1&&geometry.bounds&&geometry.closeVisible&&geometry.controls&&geometry.symmetric,JSON.stringify({state,width,height,theme,locale,geometry}));
   if(process.env.LANCE_AXE_SOURCE){
    const violations=await p.evaluate(async()=> (await axe.run({include:[["dialog.settings-card.social-dialog"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    assert.deepEqual(violations,[],JSON.stringify({state,width,height,theme,locale,violations}));
    console.log("PASS axe",state,width,height,theme,locale);
   }
   if(process.env.LANCE_SOCIAL_REVIEW_DIR&&locale==="pt-BR"&&[390,800,1280].includes(width)){
    await modal.locator(".social-content").evaluate(e=>e.scrollTop=0);
    await p.screenshot({path:process.env.LANCE_SOCIAL_REVIEW_DIR+"/"+state+"-"+theme+"-"+width+".png"});
    if(state==="friends"||state==="community"){
     await modal.locator(state==="friends"?".social-contacts":"#communityItems").evaluate(e=>e.scrollIntoView({block:"start"}));
     await p.screenshot({path:process.env.LANCE_SOCIAL_REVIEW_DIR+"/"+state+"-list-"+theme+"-"+width+".png"});
    }
   }
   await modal.locator("[data-social-close]").click();await modal.waitFor({state:"detached"});
  }
  empty=false;await p.locator("#roomSocial").click();await modal.locator(".social-contacts .social-record").first().waitFor();
  assert.equal(await modal.locator(".social-contacts .social-record").count(),2);
  // Two game actions, three visible friendship controls and Block under More.
  const invites=modal.locator(".social-invites");
  assert.equal(await invites.locator("button").count(),6);
  assert.equal(await invites.getByRole("button").count(),5);
  assert.equal(await invites.locator(".social-dots").getAttribute("aria-expanded"),"false");
  assert.equal(await invites.locator(".social-rest[hidden] button").count(),1);
  await check("friends");
  empty=true;await p.locator("#roomSocial").click();await modal.locator(".social-contacts .social-empty").waitFor();await check("friends-empty");
  // The other half of the account hub: Community is a screen now (contributions-browser measures it).
  empty=false;await p.locator("#roomCommunity").click();await p.locator("#communityItems article").first().waitFor();assert.equal(await p.locator("#communityItems article").count(),2);
  empty=true;await p.evaluate(()=>renderCommunity());await p.locator("#communityItems .social-empty").waitFor();await p.evaluate(()=>selectTab("online",{account:true}));
  await p.evaluate(()=>reportOpponent({code:"000000000000000000000001"}));await check("report");
  await p.evaluate(()=>blockOpponent({code:"000000000000000000000001"}));await check("block");
  empty=true;await p.evaluate(()=>openRatings());await modal.locator("dl dd").first().waitFor();await check("ratings-empty");
  empty=false;await p.evaluate(()=>openRatings());await modal.getByText(/1285/).waitFor();await check("ratings");
  // Syncing: one line, one switch and "now"; off, there is nothing to send now.
  for(const on of [true,false]){
   await p.evaluate(on=>{writeSaved("lcSync",{v:1,device:"0123456789ab",owner:onlineRoom.config.url+"|"+onlineRoom.session.userId,on});return openSync();},on);await modal.locator("#syncOn").waitFor();
   assert.equal(await modal.locator("#syncOn").isChecked(),on);assert.equal(await modal.locator("#syncNow").isVisible(),on);
   assert.equal(await modal.locator("#syncDelete").count(),1);assert((await modal.locator("[data-sync-line]").innerText()).trim());await check(on?"sync":"sync-off");
  }
  for(const state of ["challenge","challenge-empty","profile","profile-new","privacy-choices","privacy-new"]){
   empty=/empty|new/.test(state);await p.evaluate(state=>{void (state.startsWith("challenge")?openChallenge():state.startsWith("profile")?openProfileEdit():openAccountPrivacy());},state);
   await modal.locator(".social-content > *").first().waitFor();await check(state);
  }
  await p.evaluate(()=>openAccountDeletion());
  const password=modal.locator("[name=password]"),eye=modal.locator(".auth-password-toggle");
  assert.equal(await password.getAttribute("maxlength"),"256");
  assert.equal(await password.getAttribute("autocomplete"),"current-password");
  assert.equal(await modal.locator("[name=confirmation]").getAttribute("pattern"),"EXCLUIR");
  await password.fill("fixture only");
  await eye.click();assert.equal(await password.getAttribute("type"),"text");
  await eye.click();assert.equal(await password.getAttribute("type"),"password");
  assert.equal(await password.inputValue(),"fixture only");await password.fill("");
  await check("privacy");
  await p.evaluate(()=>{const available=googleAccountAvailable;googleAccountAvailable=()=>true;onlineRoom.session.googleLinked=true;
    openAccountDeletion();googleAccountAvailable=available;delete onlineRoom.session.googleLinked;});
  assert.equal(await modal.locator(".account-google-delete").count(),1);await check("privacy-google");
  console.log("PASS social layout",width,height,theme,locale);
 }
 assert.deepEqual(errors,[]);
 }finally{await ctx.close();}
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
