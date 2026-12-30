// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The tests inside the app (Administração > Testes do app): who sees them, that they leave the real data
// alone, and that each one accuses the fault it exists for. LANCE_DEVICE_MATRIX=1 measures every size.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(base).origin;
const server="https://testlance.supabase.co", user="10000000-0000-4000-8000-000000000001", factor=user.replace(/1$/,"2"), challenge=user.replace(/1$/,"3");

async function admin(browser,{width=390,height=844,role="owner",init,routes,offline=true,language="pt-BR"}={}) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:"block",acceptDownloads:true,permissions:["clipboard-read","clipboard-write","notifications"]});
  const page=await context.newPage(), errors=[], outside=[];
  page.setDefaultTimeout(15000);
  page.on("pageerror",error=>errors.push(error.message));
  if (init) await context.addInitScript(init);
  let verified=0;
  const session=()=>({access_token:"local.level"+verified+".signature",refresh_token:"refresh-"+verified,expires_in:3600,user:{id:user}});
  await context.route("**/raw/online.json",route=>route.fulfill({json:{url:server,publishableKey:"sb_publishable_test_only_0000000000000"}}));
  await context.route(server+"/**",route=>{
    const request=route.request(), action=new URL(request.url()).pathname.split("/").at(-1).replace("lance_admin_","");
    if (request.frame()!==page.mainFrame()) outside.push(request.url());
    const answers={token:session(),rooms:{},entry:[{factor_id:factor}],challenge:{id:challenge},access:[{member_role:role,permissions:["reports.review"]}],reports:[]};
    if (action==="verify") {verified++;return route.fulfill({json:session()});}
    return route.fulfill({json:answers[action]??[]});
  });
  if (routes) await routes(context,page);
  await openWorkspace(page,base);
  await page.evaluate(async language=>{
    prefs.language=language;applyPrefs();
    await importPGN('[Event "Real"]\n[White "Eu"]\n[Black "Outro"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0\n',()=>{});await savedHistory();
    writeSaved("lcNotebook",[]);
  },language);
  await page.evaluate(()=>selectTab("more"));
  await page.locator("#moreProfile").click();await page.locator("#profileSignIn").click();
  await page.locator("#roomLogin [name=email]").fill("staff-test@example.org");await page.locator("#roomLogin [name=password]").fill("test-password-only");
  await page.locator("#roomLogin button[type=submit]").click();await page.locator("#profileSignIn").waitFor({state:"detached"});
  await page.evaluate(()=>selectTab("more"));await page.locator("#moreAdmin").click();
  await page.locator('#mobileAdmin input[autocomplete="one-time-code"]').fill("123456");
  await page.locator("#mobileAdmin .adm-row").first().waitFor();
  return {context,page,errors,outside};
}
const openTests=async page=>{if(await page.locator("[data-test-mode=quick]").count())await page.locator("#adminBack").click();await page.locator("[data-area=tests]").click();await page.locator("[data-test-mode=quick]").waitFor();};
const state=page=>page.evaluate(()=>deviceTests.store()[0]);
async function run(page,mode,{ids,timeout=240000}={}) {
  const earlier=await page.evaluate(()=>deviceTests.store()[0]?.at||0);
  if (mode==="focal") for (const box of await page.locator(".device-test-mode input").all()) await box.setChecked(ids.includes(await box.getAttribute("value")));
  await page.locator('[data-test-mode="'+mode+'"]').click();
  await page.waitForFunction(at=>!deviceTests.running&&deviceTests.store()[0]?.at>at,earlier,{timeout});
  return state(page);
}
const failed=result=>result.results.filter(item=>item.state!=="passed"&&!["notices.device","files.offline","english.voice"].includes(item.id));

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    if (process.env.LANCE_DEVICE_MATRIX==="1") {
      const sizes=[320,360,390,412,600,800,1280].flatMap(width=>{const height=width<600?Math.round(width*2.1):width===600?960:width===800?1280:800;return width===1280?[[1280,800],[800,1280]]:[[width,height],[height,width]];});
      for (const [width,height] of sizes) {
        const {context,page,errors}=await admin(browser,{width,height});
        await openTests(page);const line=[];
        for (const mode of ["quick","focal","full"]) {
          const result=await run(page,mode,{ids:await page.evaluate(()=>deviceTests.AREAS.map(([id])=>id)),timeout:900000});
          line.push(mode+" "+(result.ms/1000).toFixed(1)+"s "+result.results.filter(item=>item.state==="passed").length+"/"+result.results.length);
          for (const item of failed(result)) console.log("  FAIL",width+"x"+height,mode,item.id,item.state,item.detail);
          await openTests(page);
        }
        assert.deepEqual(errors,[]);
        console.log(width+"x"+height,line.join(" | "));await context.close();
      }
      return;
    }

    // A moderator never sees the screen.
    let work=await admin(browser,{role:"moderator"});
    assert.equal(await work.page.locator("[data-area=tests]").count(),0);
    assert.equal(await work.page.evaluate(async()=>{await adminOpenTests(adminView,document.createElement("div"),document.createElement("p"));return typeof deviceTests;}),"undefined");
    await work.context.close();

    // Owner: suggestion once, quick test, identical data, nothing sent.
    // Headless Chrome can deny desktop notifications even with a browser grant.
    // Fix the positive fixture explicitly, mirroring the denied case below.
    work=await admin(browser,{init:"if(window===top)Object.defineProperty(Notification,'permission',{get:()=>'granted'});"});
    let {page,context,errors,outside}=work;
    await page.getByText("O app foi atualizado. Vale um teste rápido.").waitFor();
    await openTests(page);
    // The next step of the widget is worked out again each time the app opens: it is not something the person did.
    const contents=()=>page.evaluate(async()=>JSON.stringify([Object.entries(localStorage).filter(([key])=>!/^lc(DeviceTests|DeviceTestSeen|Notices|Faults|FaultSender|NextStep)$/.test(key)).sort(),(await savedHistory()).entries,(await indexedDB.databases()).map(item=>item.name).sort()]));
    const before=await contents();
    const quick=await run(page,"quick");
    assert.deepEqual(failed(quick),[],JSON.stringify(failed(quick)));
    assert.equal(quick.results.find(item=>item.id==="notices.device").state,"passed");
    assert.equal(await page.locator(".device-test-result h2").textContent(),"Tudo certo neste aparelho");
    assert.equal(quick.results.find(item=>item.id==="data.untouched").state,"passed");
    assert.equal(await contents(),before,"real data changed");
    assert.deepEqual(outside,[],"the test area reached the server");
    // A tablet held upright: settings already have two columns, and their title is only read aloud.
    // The same tablet lying down: the menu becomes a side column.
    for(const size of [{width:880,height:1363},{width:1408,height:835}]){
      const tablet=await admin(browser,size);await openTests(tablet.page);
      const wide=await run(tablet.page,"focal",{ids:["english","look"],timeout:420000});
      assert(wide.results.some(item=>item.id==="look.screens")&&wide.results.some(item=>item.id==="english.open"));
      assert.deepEqual(failed(wide),[],JSON.stringify(failed(wide)));assert.deepEqual(tablet.errors,[]);await tablet.context.close();
    }
    // The complete test, with every area. The browser answers no system question here, as on a phone.
    {
      const whole=await admin(browser,{width:360,height:780});
      whole.page.on("dialog",dialog=>{whole.errors.push("system question: "+dialog.message());dialog.dismiss();});
      await openTests(whole.page);
      const full=await run(whole.page,"full",{timeout:420000});
      assert.deepEqual(failed(full),[],JSON.stringify(failed(full)));assert.deepEqual(whole.errors,[]);
      await whole.context.close();
    }
    // Hand tests, report without personal data, copy.
    await page.locator(".device-test-hands summary").click();
    await page.locator(".device-test-hand").nth(1).getByRole("button",{name:"Funcionou",exact:true}).click();
    assert.equal((await state(page)).manual.drag,"Funcionou");
    const download=page.waitForEvent("download");await page.getByRole("button",{name:"Exportar relatório"}).click();
    const file=await download;assert.equal(file.suggestedFilename(),"LanceMate_Relatorio.txt");
    const text=require("node:fs").readFileSync(await file.path(),"utf8");
    assert.match(text,/Tudo certo neste aparelho/);assert.match(text,/390x844/);assert.match(text,/Arraste uma peça/);assert.doesNotMatch(text,/@|staff|10000000|e4|Outro/);
    // One at a time and never over a game.
    await page.evaluate(()=>{matchOpen=true;});await page.locator("[data-test-mode=quick]").click();
    assert.match(await page.locator("#mobileAdmin > .adm-status").textContent(),/Termine ou saia da partida/);await page.evaluate(()=>{matchOpen=false;});
    // Stop is never an approval.
    await page.locator("[data-test-mode=full]").click();await page.locator(".device-test-panel button").click();
    await page.waitForFunction(()=>!deviceTests.running&&deviceTests.store()[0].cancelled);
    assert.equal(await page.locator(".device-test-result h2").textContent(),"Teste cancelado");
    assert((await state(page)).results.some(item=>item.state==="cancelled"));
    assert.equal(await contents(),before);
    // The app as a new user: empty, marked, erased on leaving.
    await page.getByRole("button",{name:"Abrir como usuário novo"}).click();
    const frame=page.frameLocator(".device-test-frame");await frame.locator("#welcomePanel").waitFor();
    assert.match(await page.locator(".device-test-banner").textContent(),/Modo de teste/);
    assert.equal(await page.evaluate(()=>document.querySelector(".device-test-frame").contentWindow.localStorage.getItem("lcNotebook")),null);
    await page.getByRole("button",{name:"Sair do modo de teste"}).click();await page.locator(".device-test-dialog").waitFor({state:"detached"});
    assert.equal(await contents(),before);
    // Closing the app in the middle leaves nothing behind and counts as cancelled.
    await page.locator("[data-test-mode=full]").click();await page.waitForFunction(()=>document.querySelector(".device-test-frame")?.contentWindow.lanceDeviceCases);
    await page.waitForFunction(async()=>(await indexedDB.databases()).some(item=>item.name.startsWith("teste-lancemate:")));
    await page.reload();await page.evaluate(()=>historyReady);
    await page.waitForFunction(()=>onlineRoom.config);
    await page.evaluate(async()=>{ // The session is kept only in memory here, so the screen is opened directly.
      await new Promise(done=>{const script=document.createElement("script");script.src="./core/device-tests.js";script.onload=done;document.head.append(script);});
      const panel=document.createElement("div");panel.id="probe";
      adminView={panel:{allowed:["tests"],close(){}},lifecycle:new AbortController(),queue:panel,status:document.createElement("p")};document.body.append(panel);
      await deviceTests.open(adminView);
    });
    await page.waitForFunction(async()=>!(await indexedDB.databases()).some(item=>item.name.startsWith("teste-lancemate:")));
    const left=await state(page);assert.equal(left.cancelled,true);assert.equal(left.reason,"O app fechou durante o teste.");
    assert.equal(await contents(),before);
    assert.deepEqual(errors,[]);await context.close();
    console.log("Testes do app: só dono e administrador, dados reais iguais, relatório sem dado pessoal, parar, fechar no meio e usuário novo.");

    // Deliberate faults. Each runs its area and must be accused by the right test.
    const inside=body=>"if(window!==top){"+body+"}";
    const patch=code=>inside("addEventListener('DOMContentLoaded',()=>{const s=document.createElement('script');s.textContent="+JSON.stringify(code)+";document.body.append(s);});");
    const FAULTS=[
      ["missing file","files","files.data",{routes:(context,page)=>context.route("**/raw/book-3.json",route=>route.request().frame()!==page.mainFrame()?route.fulfill({status:404,body:""}):route.continue())}],
      ["damaged file","files","files.data",{routes:(context,page)=>context.route("**/raw/endings.json",route=>route.request().frame()!==page.mainFrame()?route.fulfill({contentType:"application/json",body:"[{"}):route.continue())}],
      ["mute engine","engines","engines.stockfish",{init:patch("evalFen=async()=>null;")}],
      ["engine that answers wrong","engines","engines.stockfish",{init:patch("{const real=evalFen;evalFen=async(...a)=>({...await real(...a),best:'g1h1',mate:null});}")}],
      ["full storage","data","data.save",{init:inside("addEventListener('DOMContentLoaded',()=>{window.lanceTestArea.fault='storage';});")}],
      ["wrong rule","board","board.rules",{init:patch("Chess.prototype.in_stalemate=()=>false;{const Real=Chess;Chess=function(...a){const c=new Real(...a);c.in_stalemate=()=>false;return c;};}")}],
      ["hidden pieces","board","board.squares",{init:patch("{const s=document.createElement('style');s.textContent='#board .pc{visibility:hidden}';document.head.append(s);}")}],
      ["wrong puzzle solution","learn","learn.puzzle",{init:patch("PUZZLES[0][4]={d4e3:null};")}],
      ["lesson that accepts anything","learn","learn.lesson",{init:patch("{const real=curriculumMove;curriculumMove=m=>{const p=CURRICULUM_LESSONS[studio.curriculum]?.practice;if(p)p.solutions=[m.san];return real(m);};}")}],
      ["mate not recognised","games","games.mate",{init:patch("{const real=finishMatch;finishMatch=()=>{};}")}],
      ["stopped clock","games","games.clock",{init:patch("currentTime=()=>60000;")}],
      ["wrong classification","analysis","analysis.review",{init:patch("{const real=judgeE;judgeE=(...a)=>({...real(...a),cls:2});}")}],
      ["notice lost","notices","notices.inside",{init:patch("{const real=localStorage.setItem.bind(localStorage);localStorage.setItem=(k,v)=>k==='lcNotices'?undefined:real(k,v);}")}],
      ["button off the screen","look","look.screens",{init:patch("{const s=document.createElement('style');s.textContent='#appMain button.task{position:relative;left:60vw}';document.head.append(s);}")}],
      ["covered menu","touch","touch.menu",{init:patch("{const d=document.createElement('div');d.id='veil';d.style.cssText='position:fixed;left:0;right:0;bottom:0;height:90px;z-index:99999';document.body.append(d);}")}],
      ["update button missing","update","update.button",{init:patch("{const s=document.createElement('style');s.textContent='#settings [id*=pdate]{display:none!important}';document.head.append(s);}")}],
      ["broken account screen","account","account.screen",{init:patch("{const real=selectTab;selectTab=(t,o)=>{real(t,o);if(t==='online')document.querySelector('#appMain').append('undefined');};}")}],
      ["tutor without plan","tutor","tutor.advice",{init:patch("tutorPaths=()=>null;")}],
      ["tutor that does not warn","tutor","tutor.coach",{init:patch("coach.look=async()=>null;")}],
      ["tutor without arrows","tutor","tutor.explain",{init:patch("tutorMarks=()=>[];")}],
      ["closed game lost","games","games.resume",{init:patch("for (const key of ['start','save','beat','refresh','pause']) openMatch[key]=()=>{};")}],
      ["found game not kept","data","data.online",{init:patch("importPGNGames=async()=>({added:0,duplicate:0,invalid:0});")}],
      ["English unit missing","english","english.files",{routes:(context,page)=>context.route("**/raw/english-lesson-c7.js",route=>route.request().frame()!==page.mainFrame()?route.fulfill({status:404,body:""}):route.continue())}],
      ["English that accepts anything","english","english.answer",{init:patch("if(window.EnglishCoach){const real=EnglishCoach.analyze;EnglishCoach.analyze=(text,item,...rest)=>real(item.model??text,item,...rest);}")}],
      ["English progress lost","english","english.switch",{init:patch("if(window.EnglishStore)EnglishStore.save=()=>true;")}],
      ["silent administration","account","account.panel",{init:patch("adminLoadScreens=async()=>{};")}]
    ];
    const only=process.env.LANCE_DEVICE_FAULT;
    for (const [name,area,expected,options] of FAULTS) {
      if (only&&!name.includes(only)) continue;
      const {page,context}=await admin(browser,options);await openTests(page);
      const result=await run(page,"focal",{ids:[area]}), found=result.results.filter(item=>item.state==="failed").map(item=>item.id);
      assert(found.includes(expected),name+": expected "+expected+", got "+JSON.stringify(result.results.filter(item=>item.state!=="passed")));
      assert(result.results.find(item=>item.id==="data.untouched").state==="passed",name+": real data");
      assert.match(await page.locator(".device-test-result h2").textContent(),/problema/);
      assert(await page.locator(".device-test-problem").count()>0);
      console.log("Falha provocada acusada: "+name+" → "+found.join(", "));
      await context.close();
    }
    // Permission denied and offline copy missing are read from the device, outside the test area.
    const denied=await admin(browser,{init:"if(window===top)Object.defineProperty(Notification,'permission',{get:()=>'denied'});"});
    await openTests(denied.page);const result=await run(denied.page,"focal",{ids:["notices","files"]});
    assert.equal(result.results.find(item=>item.id==="notices.device").state,"failed");
    assert.equal(result.results.find(item=>item.id==="files.offline").state,"failed");
    // "This worked before": the same test passed in an older version.
    await denied.page.evaluate(()=>{const runs=deviceTests.store();const old={...runs[0],at:runs[0].at-1000,version:"0.9.0",results:runs[0].results.map(item=>({...item,state:"passed"}))};writeSaved("lcDeviceTests",[runs[0],old]);});
    await openTests(denied.page);await denied.page.getByText("Testes anteriores").click();
    await denied.page.locator("details.adm-card button").filter({hasText:"problema"}).click();
    await denied.page.getByText("Isto funcionava na versão 0.9.0.").first().waitFor();
    await denied.context.close();
    // The screen itself in the smallest width and in the other languages.
    for (const [language,title] of [["en","App tests"],["es","Pruebas de la app"]]) {
      const {page,context}=await admin(browser,{width:320,height:640,language});await openTests(page);
      assert.equal(await page.locator("#ttl").textContent(),title);
      const cut=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll("#mobileAdmin button")].filter(node=>node.getClientRects().length&&node.scrollWidth-node.clientWidth>2).map(node=>node.textContent)]);
      assert.deepEqual(cut,[0],language);await context.close();
    }
    console.log("Aviso negado, uso sem internet, comparação com versão anterior e tela em três idiomas a 320 px.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
