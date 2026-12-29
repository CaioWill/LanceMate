// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Ajuda: the answers exist in the three languages, each button opens the screen it promises, the search finds what people write,
// "back" leaves one step at a time and nothing overflows, in the two courses and without internet.
require("./silencio.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_HELP_PHOTOS;
/* what each button must show: the tab and something that is only on that screen */
const PROMISE={
  home:["aprender",()=>learnSection==="home"],plan:["aprender",()=>learnSection==="training"],lessons:["aprender",()=>learnSection==="curriculum"],
  encyclopedia:["aprender",()=>learnSection==="encyclopedia"],puzzles:["aprender",()=>learnSection==="puzzles"],notebook:["aprender",()=>learnSection==="notebook"],
  firstBook:["aprender",()=>learnSection==="book"&&openBookId===BOOKS[0].id],
  library:["aprender",()=>learnSection==="masters"],lab:["aprender",()=>learnSection==="lab"],play:["jogar",()=>!$("#playSetup").hidden],history:["hist",()=>!$("#hl").hidden],
  clock:["help",()=>document.querySelector("#physicalClock[open],dialog[open]")!==null],
  english:["english",()=>appShell.part()==="aprender"],englishExplore:["english",()=>appShell.part()==="aprender"&&Boolean(document.querySelector("#englishFrame")?.contentDocument?.querySelector("[data-m=explore][aria-pressed=true]"))],cards:["english",()=>appShell.part()==="cartoes"],tutor:["english",()=>appShell.part()==="tutor"],
  look:["config","settingsLook"],chess:["config","settingsPlay"],englishSettings:["config","settingsEnglish"],notices:["config","settingsNotify"],access:["config","settingsAccess"],data:["config","settingsAccount"],
  account:["online",()=>onlineRoom.accountView],share:["help",()=>document.querySelector("#shareApp[open]")!==null],support:["help",()=>document.querySelector("dialog.app-support[open]")!==null],team:["help",()=>document.querySelector("#helpTeamSheet[open]")!==null]
};
const SEARCH=[["sem som","sound"],["não sai áudio","sound"],["trocar de celular","phone"],["bakup","backup"],["é de graça?","price"],["notificacao nao chega","noNotice"],["iphone","install"],["instalar no computador","install"],["jogar com amigo","online two"],["letra pequena","text"],
  ["modo escuro","dark"],["não entendeu o que eu falei","understood"],["pode estar certa","maybe"],["travou","crash"],["importar lichess","import"],["por que voltou","review"],["microfone","speech"],["meu progresso sumiu","gone"],
  ["dark mode","dark"],["change phone","phone"],["no sound","sound"],["cambiar de móvil","phone"],["sin internet","offline"],["começar do zero no inglês","reset"]],SEARCH_ALL=[["apagar conta","deleteAccount"],["dois irmãos no mesmo tablet","people"],["meu filho usa o mesmo celular","people"],["share the tablet with my sister","people"],["revanche","onlineOn"],["sala","onlineOn"],["ligação caiu","callFell"],["esqueci minha senha","password"]];

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [width,height,language,theme,textSize,course] of [[320,640,"es","dark","extra","chess"],[384,781,"pt-BR","light","normal","chess"],[384,781,"pt-BR","dark","normal","english"],[781,352,"en","light","normal","english"],[800,1280,"pt-BR","light","large","chess"],[1280,800,"en","dark","normal","chess"]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<1100,serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=[width,height,language,theme,course].join(" ");
      // Someone who already chose a level in English: before that, every road of the course leads to the choice.
      await context.addInitScript(()=>{if(!localStorage.t_ingles){localStorage.t_ingles=1;localStorage.lcEnglish=JSON.stringify({v:2,began:true,unit:"c5"});}});
      page.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(page,base);
      await page.evaluate(([language,appearance,textSize,course])=>{Object.assign(prefs,{language,appearance,textSize});applyPrefs();appShell.setCourse(course);if (course==="english") appShell.show("aprender");else selectTab("more");},[language,theme,textSize,course]);
      // The course is a page inside the app package: it is there without the internet, so it arrives here before the network goes.
      await page.evaluate(()=>appShell.load());await page.waitForFunction(()=>appShell.lesson());
      if (course==="english") await page.evaluate(()=>selectTab("more"));
      await context.setOffline(true);
      const shot=name=>photos?page.screenshot({path:photos+"/"+width+"-"+course+"-"+name+".png"}):null;
      if (width<1100) {await page.locator("#moreHelp").click();} else await page.locator('#appNav [data-t="help"]').click();
      await page.locator("#helpPage").waitFor();
      const tidy=async name=>{
        const bad=await page.evaluate(()=>{
          const bad=[],main=$("#appMain"),box=element=>element.getBoundingClientRect();
          if (main.scrollWidth>main.clientWidth+1) bad.push("sideways "+main.scrollWidth+">"+main.clientWidth);
          for (const element of document.querySelectorAll("#helpPage button,#helpPage p,#helpPage input,#ttl")) {
            if (!element.checkVisibility()) continue;const r=box(element);
            if (r.width>2&&r.left<-1||r.right>innerWidth+1) bad.push("outside "+element.textContent.slice(0,30));
            if (r.width>2&&element.scrollWidth>element.clientWidth+2) bad.push("cut "+(element.id||element.textContent.slice(0,30))+" "+element.scrollWidth+">"+element.clientWidth);
            if (element.matches("button")&&(r.height<43.5||r.width<43.5)) bad.push("small "+(element.id||element.textContent.slice(0,30))+" "+r.width+"x"+r.height);
          }
          for (const icon of document.querySelectorAll("#helpPage svg")) if (icon.checkVisibility()) {const r=box(icon),o=box(icon.closest("button,.help-search"));if (r.left<o.left||r.right>o.right||r.top<o.top-1||r.bottom>o.bottom+1) bad.push("icon out of place");}
          for (const line of document.querySelectorAll("#helpPage p:not(.sr-only)")) if (line.checkVisibility()&&getComputedStyle(line).textAlignLast!=="center") bad.push("last line not centred");
          const text=$("#helpPage").innerText;if (/undefined|\{|\}/.test(text)) bad.push("raw text");
          const nav=$("#appNav"),end=$("#helpTeam");main.scrollTop=main.scrollHeight;const m=box(nav),e=box(end);
          // Lying down the menu stands at the side: the end of the page has to be on the screen and beside it, not above it.
          if (innerWidth<1100&&(m.height>m.width?e.bottom>innerHeight+1||e.right>m.left+1&&e.left<m.right-1:e.bottom>m.top+1)) bad.push("under the menu "+[e.right,e.bottom,m.left,m.top]);main.scrollTop=0;
          return bad;
        });
        assert.deepEqual(bad,[],where+" "+name);
      };
      await tidy("start");await shot("inicio");
      const order=await page.locator("[data-help-topic]").evaluateAll(list=>list.map(item=>item.dataset.helpTopic));
      assert.equal(order.length,8,where);assert.equal(order[1],course==="english"?"english":"learn",where);
      // Every subject: all closed, one opens at a time, the title is the name of the subject.
      for (const topic of order) {
        await page.locator('[data-help-topic="'+topic+'"]').click();
        assert.equal(await page.locator("#ttl").textContent(),await page.evaluate(id=>lessonText(HELP_TOPICS[id][0]),topic),where);
        const items=page.locator("[data-help]"),count=await items.count();
        assert.ok(count>=3,where+" "+topic+" "+count);assert.equal(await page.locator('[data-help][aria-expanded="true"]').count(),0);
        for (let index=0;index<count;index++) {
          await items.nth(index).click();
          assert.equal(await page.locator('[data-help][aria-expanded="true"]').count(),1,where+" "+topic);
          if (index===0||width===320) await tidy(topic+" "+index);
        }
        if (topic==="data") {await items.first().click();await shot("assunto");}
        assert.equal(await page.evaluate(()=>helpBack()),true);
        assert.equal(await page.evaluate(()=>document.activeElement.dataset.helpTopic),topic,where+" focus goes back to the subject");
      }
      // Search in any of the three languages, with and without accents, with a slip of the finger.
      const input=page.locator("#helpQuery");
      if (course==="chess") for (const [query,expected] of SEARCH) {
        await input.fill(query);
        const first=await page.locator("[data-help]").evaluateAll(list=>list.map(item=>item.dataset.help)).then(list=>list[0]);
        assert.ok(expected.split(" ").includes(first),where+" “"+query+"” found "+first+", not "+expected);
      }
      if (course==="chess") {
        // The questions that exist only with an account or with the call, which this server does not have.
        const firsts=await page.evaluate(list=>list.map(([query])=>helpSearch(query,HELP_ITEMS.filter(item=>item.id!=="online"))[0]?.id),SEARCH_ALL);
        assert.deepEqual(firsts,SEARCH_ALL.map(([,id])=>id),where);
      }
      await input.fill("sem som");await tidy("search");await shot("busca");
      assert.equal(await page.locator('[data-help][aria-expanded="true"]').count(),1,where+" the first answer opens by itself");
      await input.fill("xyzabc");assert.equal(await page.locator("[data-help]").count(),0);assert.ok(await page.locator(".help-none").isVisible());await tidy("nothing");
      await page.locator("#helpClear").click();assert.equal(await page.locator("[data-help-topic]").count(),8);
      assert.equal(await page.evaluate(()=>document.activeElement.id),"helpQuery");
      // Back: search, then the screen before.
      await input.fill("voz");await page.evaluate(()=>window.lanceNativeBack());assert.equal(await page.evaluate(()=>tab+help.query),"help",where);
      await page.locator('[data-help-topic="start"]').click();await page.evaluate(()=>window.lanceNativeBack());assert.equal(await page.locator("[data-help-topic]").count(),8);
      await page.evaluate(()=>window.lanceNativeBack());assert.equal(await page.evaluate(()=>tab),"more",where);
      assert.equal(await page.evaluate(()=>appShell.course()),course,where+" help does not change the course");
      // Each button opens what it promises.
      if (width===384&&course==="chess"||width===1280) {
        const used=await page.evaluate(()=>[...new Set(HELP_ITEMS.map(item=>item.go).filter(Boolean))]);
        for (const go of used) {
          if (go==="voices"&&!await page.evaluate(()=>HELP_WHEN.voices())) continue;
          const [tab,seen]=go==="voices"?["config","settingsVoices"]:PROMISE[go];
          const item=await page.evaluate(go=>HELP_ITEMS.find(item=>item.go===go),go);
          await page.evaluate(({t,id})=>{for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();if (window.tab!=="help") selectTab("help");renderHelp({topic:t,open:id});},{t:item.t,id:item.id});
          if (item.when) await page.evaluate(({id})=>{if (!$('[data-help="'+id+'"]')) HELP_ITEMS.find(item=>item.id===id).when="";helpPaint();},item);
          await page.locator('#help-'+item.id+' [data-help-go="'+go+'"]').click();
          if (typeof seen==="string") {
            // On a phone the name of the subject is the title of the screen; beside the list it is the title of the column.
            const place=seen!=="settingsVoices"&&width<850?"ttl":seen;
            assert.ok(await page.evaluate(id=>document.getElementById(id).closest(".settings-group").checkVisibility(),seen),where+" "+go);
            assert.equal(await page.evaluate(()=>document.activeElement.id),place,where+" "+go);
            if(place==="ttl")assert.equal(await page.locator("#ttl").textContent(),await page.locator("#"+seen).textContent(),where+" "+go);
            assert.ok(await page.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=0&&r.top<innerHeight;},place),where+" "+go+" is on the screen");
          } else await page.waitForFunction(seen).catch(()=>assert.fail(where+" "+go+" did not open"));
          assert.equal(await page.evaluate("tab"),tab,where+" "+go);
        }
        await page.evaluate(()=>{for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();settingsPages.open("settingsHelp");});
        await page.locator("#settingsHelpOpen").click();assert.equal(await page.evaluate("tab"),"help");
        await page.locator("#helpTeam").click();await shot("equipe");
        assert.ok((await page.locator(".help-address").textContent()).includes("github.com/CaioWill/LanceMate"));
        const link=page.locator("#helpTeamLink");assert.equal(await link.getAttribute("href"),"https://github.com/CaioWill/LanceMate/issues");assert.ok((await link.boundingBox()).height>=44,where);
        for (const answer of [true,false]) { // as on Android: the app opens the address, by touch and by the keyboard
          await page.evaluate(answer=>{window.opened=0;window.LanceFiles={...window.LanceFiles,openTeam:()=>{window.opened++;return answer;}};helpTeam();},answer);
          await page.locator("#helpTeamLink").click();await page.locator("#helpTeamLink").focus();await page.keyboard.press("Enter");
          assert.equal(await page.evaluate(()=>window.opened),2);assert.equal(Boolean(await page.locator("#helpTeamStatus").textContent()),!answer,where);
        }
        await page.evaluate(()=>{delete window.LanceFiles;});
        for (const answer of [true,false]) { // as on the computer: the address and the button go the same way
          await page.evaluate(answer=>{window.opened=0;window.LanceDesktopSupport={team:async()=>{window.opened++;if (!answer) throw new Error("no");return true;}};helpTeam();},answer);
          for (const id of ["helpTeamLink","helpTeamOpen"]) {await page.locator("#helpTeamStatus").evaluate(node=>{node.textContent="";});await page.locator("#"+id).click();await page.waitForTimeout(40);assert.equal(Boolean(await page.locator("#helpTeamStatus").textContent()),!answer,where+" "+id);}
          assert.equal(await page.evaluate(()=>window.opened),2);
        }
        await page.evaluate(()=>{delete window.LanceDesktopSupport;});
        await page.locator("#helpTeamBack").click();
      }
      // Names of screens inside the answers exist in the dictionary, so they are the ones the person sees.
      assert.deepEqual(await page.evaluate(()=>{
        const names=new Set([...HELP_ITEMS.flatMap(item=>item.a),...Object.values(HELP_GO).flatMap(go=>go[0])].flatMap(text=>[...text.matchAll(/\{([^}]+)\}/g)].map(match=>match[1])));
        return [...names].filter(name=>!Object.hasOwn(UI_MESSAGES,name)&&!["Puzzles","Online","Vozes"].includes(name));
      }),[],where);
      assert.deepEqual(await page.evaluate(()=>HELP_ITEMS.filter(item=>[item.q,item.a].some(list=>list.length!==3||list.some(text=>!text.trim()||/[—–]/.test(text)))||item.a.some(text=>text.length>320||(text.match(/\{[^}]+\}/g)||[]).sort().join()!==(item.a[0].match(/\{[^}]+\}/g)||[]).sort().join())).map(item=>item.id)),[]);
      assert.deepEqual(errors,[],where);
      await context.close();
    }
    console.log("help: 6 sizes, 8 subjects, every button, "+SEARCH.length+" searches");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
