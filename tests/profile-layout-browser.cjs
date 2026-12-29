// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin,auth="https://testlance.supabase.co",userId="10000000-0000-4000-8000-000000000001";
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height,touch] of [[320,640,true],[390,844,true],[844,390,true],[800,1280,true],[1280,800,true],[1440,900,false]])for(const theme of ["dark","light"])for(const language of ["pt-BR","en","es"]){
const c=await b.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"});let failure=false,calls=[];
await c.route("**/*",r=>{const u=new URL(r.request().url());if(u.origin===origin){if(u.pathname.endsWith("/raw/online.json"))return r.fulfill({json:{url:auth,publishableKey:"sb_publishable_test_only_0000000000000"}});return r.continue();}if(u.origin!==auth)return r.abort();if(u.pathname==="/auth/v1/token")return r.fulfill({json:{access_token:"local.fake.signature",refresh_token:"test-refresh",expires_in:3600,user:{id:userId}}});if(u.pathname==="/functions/v1/rooms"){const {type}=r.request().postDataJSON();calls.push(type);if(failure)return r.fulfill({status:503,json:{error:"Fixture indisponível"}});if(type==="socialState")return r.fulfill({json:{profile:{username:"jogador_teste",avatar:"bishop",discoverable:false},contacts:[],blocked:[],invites:[]}});if(type==="ratingSummary")return r.fulfill({json:{ratings:[{pace:"rapid",rating:1482,games:9,deviation:72},{pace:"blitz",rating:1120,games:3,deviation:130}]}});}return r.abort();});
const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(10000);
try{
await openWorkspace(p,url);await p.evaluate(async({theme,language})=>{await historyReady; prefs.appearance=theme;prefs.language=language;applyPrefs();selectTab("profile")},{theme,language});
if(process.env.LANCE_AXE_SOURCE)await p.addScriptTag({path:process.env.LANCE_AXE_SOURCE});
const profile=p.locator("#playerProfile");
// Header actions must respond to their own content width, not the device name.
const checkAccountActions=async()=>{
 const m=await profile.locator(".profile-account-actions").evaluate(g=>{
  const box=g.getBoundingClientRect(),bs=[...g.children].map(b=>b.getBoundingClientRect()),limit=27*parseFloat(getComputedStyle(document.documentElement).fontSize);
  return {width:box.width,limit,stacked:Math.abs(bs[0].top-bs[1].top)>1,full:bs.every(b=>Math.abs(b.width-box.width)<=1),equal:bs.every(b=>Math.abs(b.height-bs[0].height)<=1),row:bs[0].right<=bs[1].left+1};
 });
 assert.equal(m.stacked,m.width<=m.limit+.01,JSON.stringify(m));
 assert(m.equal&&(m.stacked?m.full:m.row),JSON.stringify(m));
 return m;
};
await checkAccountActions();
for(const w of [390,430,460,480,500,800]){
 await p.setViewportSize({width:w,height:844});
 const m=await checkAccountActions();
 if(w<=460)assert(m.stacked,JSON.stringify(m));
 if(w===800)assert(!m.stacked,JSON.stringify(m));
 console.log("PASS account layout",w,theme,language,JSON.stringify(m));
}
await p.setViewportSize({width,height});

const geometry=async()=>{const m=await profile.evaluate(e=>{const r=n=>n.getBoundingClientRect(),[a,b]=[...e.querySelector(".player-profile-grid").children].map(r),groups=[...e.querySelectorAll(".profile-actions")].map(g=>{const gr=r(g),bs=[...g.querySelectorAll("button")].map(r);return bs.every(x=>{const row=bs.filter(y=>Math.abs(y.top-x.top)<2);return row.length===1?Math.abs(x.width-gr.width)<=2:row.length===2&&Math.abs(row[0].width-row[1].width)<=2&&Math.abs(row[0].height-row[1].height)<=2;});});return{overflow:Math.max(e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth),sameRow:Math.abs(a.top-b.top)<1,delta:[Math.abs(a.width-b.width),Math.abs(a.height-b.height)],groups,short:[...e.querySelectorAll("button,select,summary")].filter(n=>n.getClientRects().length&&(r(n).height<43||n.scrollWidth-n.clientWidth>2)).map(n=>n.id||n.textContent),icons:[...e.querySelectorAll(".profile-actions .icon")].every(n=>getComputedStyle(n).position==="static"&&getComputedStyle(n).stroke!=="none"),bars:[...e.querySelectorAll("progress")].map(n=>[n.value,n.max])};});assert(m.overflow<=1&&m.icons&&m.groups.every(Boolean)&&!m.short.length&&(!m.sameRow||m.delta.every(x=>x<=1)),JSON.stringify(m));return m;};
const axe=async state=>{if(!process.env.LANCE_AXE_SOURCE)return;const v=await p.evaluate(async()=>(await axe.run({include:[["#playerProfile"]]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));assert.deepEqual(v,[],state+" "+width+" "+theme+" "+language+JSON.stringify(v));console.log("PASS axe",width,height,theme,language,state);};
assert.deepEqual((await geometry()).bars,[[0,20],[0,6]]);assert.equal(await profile.locator("#profileRatings dl").count(),0);assert.deepEqual(calls,[]);await axe("local-empty");
await p.evaluate(async()=>{const fixture={m:"bot",c:"w",r:"Brancas venceram",opponent:"Maia",mv:["e4"],playedAt:Date.now()};await addHistoryGame({...fixture,ratingAfter:{me:1300,n:1}});await addHistoryGame({...fixture,r:"Pretas venceram",ratingAfter:{me:1210,n:2}});await saveCurriculumProgress("pawn-square",{practiceAt:Date.now()});await saveCurriculumProgress("training-diagnostic-v1",{answers:["found"]});selectTab("profile")});
assert.deepEqual((await geometry()).bars,[[1,20],[1,6]]);assert.equal(await profile.locator(".rating-chart").count(),1);await axe("local-history");
await profile.locator("#profileSignIn").click();await p.locator('#roomLogin [name=email]').fill("fixture@example.org");await p.locator('#roomLogin [name=password]').fill("synthetic-password");await p.locator('#roomLogin button[type=submit]').click();await profile.locator("#playerName").filter({hasText:"@jogador_teste"}).waitFor();await profile.locator("#profileRatings dd").first().waitFor();
assert.match(await profile.locator("#profileRatings").textContent(),/1482/);assert.match(await profile.locator("#profileRatings").textContent(),/1120/);assert.deepEqual((await geometry()).bars,[[1,20],[1,6]],"signing in keeps the progress of the device in view");
// With an account, every way to go is a row of a list: drawing, name and arrow, as in Settings.
assert.deepEqual(await profile.evaluate(e=>[...e.querySelectorAll(".app-rows")].map(list=>{const box=list.getBoundingClientRect();return [...list.children].map(row=>{const r=row.getBoundingClientRect();return row.querySelector(".settings-icon svg")&&row.querySelector(".settings-go")&&r.height>=56&&box.width-r.width<=2?row.id:"?"+row.id;});})),[["profileFriends","profileEdit","profilePrivacy","profileAccount"],["profileTraining","profileCurriculum","profileAchievements","profileHistory"]]);await axe("signed-in");
await profile.locator("#profilePrivacy").click();await p.locator("dialog[open] #privacyDelete").waitFor();assert.equal(await p.locator("dialog[open] .account-delete").count(),0);await p.locator("dialog[open] [data-social-close]").click();
failure=true;await p.evaluate(()=>selectTab("profile"));await p.waitForFunction(()=>document.querySelector("#profileRatingsStatus").textContent===uiText("Não foi possível consultar os ratings. Tente de novo daqui a pouco."));
assert.equal(await profile.locator("#profileRatings dl").count(),0);await geometry();await axe("unavailable");
await p.evaluate(async()=>{onlineRoom.session=null;await playerStudy.ensure();selectTab("profile")});assert.deepEqual((await geometry()).bars,[[1,20],[1,6]]);
assert.deepEqual(errors,[]);console.log("PASS profile",width,height,theme,language);
}finally{await c.close()}}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
