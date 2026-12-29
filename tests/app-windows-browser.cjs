// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The app's own windows. Every <select> of the page opens our list and never the one of the browser; the value stays in the
// <select>, which sends input and change once; keyboard, screen reader, Android's back, long lists, three languages, light and dark.
require("./silencio.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.LANCE_WINDOW_PHOTOS;
const LIST="dialog.app-choice[open]",ASK="dialog.app-ask[open]",core=path.join(__dirname,"../app/core");
/* Every question of the app, read from the code. */
const QUESTIONS=fs.readdirSync(core).filter(name=>name.endsWith(".js")).flatMap(name=>[...fs.readFileSync(path.join(core,name),"utf8").matchAll(/\{title:\s*"([^"]+\?)",\s*text:\s*"([^"]+)",\s*yes:\s*"([^"]+)"(?:,\s*no:\s*"([^"]+)")?\s*\}/g)].map(([,title,text,yes,no])=>({title,text,yes,...(no?{no}:{})})));
/* Each screen with a <select>, and how many it has at least. */
const SCREENS={
  look:[()=>settingsPages.open("settingsLook"),2],settings:[()=>settingsPages.open("settingsPlay"),6],notices:[()=>settingsPages.open("settingsNotify"),1],access:[()=>settingsPages.open("settingsAccess"),3],play:[()=>selectTab("jogar"),0],
  arena:[()=>selectTab("arena"),5],puzzles:[()=>{selectTab("aprender");openLearn("puzzles");document.querySelector("#filterTheme").closest("details").open=true;},2],lab:[()=>{selectTab("aprender");openLearn("lab");},0],
  library:[()=>{selectTab("aprender");openLearn("masters");},1],openings:[()=>{selectTab("aprender");openLearn("openings");},2],
  training:[()=>{selectTab("aprender");openLearn("training");document.querySelectorAll("#appMain details").forEach(node=>{node.open=true;});},0],history:[()=>selectTab("hist"),0]
};

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const look=async([width,height,language,theme,textSize])=>{
      const touch=width<1100,context=await browser.newContext({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=[width,height,language,theme].join(" ");
      page.setDefaultTimeout(8000);page.on("pageerror",error=>errors.push(error.message));
      page.on("dialog",dialog=>{errors.push("system window: "+dialog.message());void dialog.dismiss();});
      await openWorkspace(page,base);
      await page.evaluate(([language,theme,textSize])=>{prefs.language=language;prefs.appearance=theme;prefs.textSize=textSize;savePrefs();applyPrefs();applyUILanguage(language);},[language,theme,textSize]);
      const press=async locator=>{await locator.scrollIntoViewIfNeeded();if (touch) await locator.tap();else await locator.click();};
      const settled=()=>page.waitForTimeout(380); // the list ignores the second touch of a double tap
      const risen=()=>page.evaluate(selector=>Promise.all(document.querySelector(selector).getAnimations().map(item=>item.finished)),LIST);
      const names=[],problems=[],check=(right,text)=>{if (!right) problems.push(text);};
      for (const [screen,[open,least]] of Object.entries(SCREENS)) {
        await page.evaluate(open);await page.waitForTimeout(250);
        const all=page.locator("select:visible:enabled"),count=await all.count();
        check(count>=least,screen+": "+count);
        for (let index=0;index<count;index++) {
          const select=all.nth(index),before=await select.evaluate(node=>({value:node.value,options:node.options.length,shown:node.selectedOptions[0]?.label}));
          await press(select);await page.locator(LIST).waitFor();await risen();
          const list=await page.evaluate(selector=>{
            const dialog=document.querySelector(selector),box=dialog.getBoundingClientRect(),items=[...dialog.querySelectorAll("[role=option]")],now=dialog.querySelector("[aria-selected=true]"),seen=now?.getBoundingClientRect(),view=dialog.querySelector(".app-window-body").getBoundingClientRect();
            return {title:dialog.querySelector("h2").textContent,count:items.length,now:now?.textContent,focus:document.activeElement===(now&&!now.disabled?now:items.find(item=>!item.disabled)),inside:box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight+1&&box.top>=0,
              tick:!now||(({top,bottom,left})=>{const row=now.getBoundingClientRect();return top>=row.top&&bottom<=row.bottom&&left>row.left+row.width/2;})(now.querySelector("svg").getBoundingClientRect()),
              wide:items.every(item=>item.scrollWidth<=item.clientWidth+1),tall:Math.min(...items.map(item=>item.getBoundingClientRect().height)),seen:!seen||seen.top>=view.top-1&&seen.bottom<=view.bottom+1};
          },LIST);
          check(list.count===before.options&&list.now?.trim()===before.shown?.trim(),screen+" "+JSON.stringify([list,before]));
          check(list.inside&&list.wide&&list.seen&&list.focus&&list.tick&&list.tall>=44,screen+" "+JSON.stringify(list));
          check(list.title&&list.title.length<70&&!["Escolha uma opção","Choose an option","Elige una opción"].includes(list.title),screen+" title "+list.title);
          names.push(screen+": "+list.title);
          if (photos&&index<3) await page.screenshot({path:photos+"/lista-"+screen+index+"-"+width+"-"+theme+".png"});
          await page.keyboard.press("Escape");await page.locator(LIST).waitFor({state:"detached"});
          assert.equal(await select.evaluate(node=>document.activeElement===node&&node.value),before.value);
        }
      }
      assert.deepEqual(problems,[],where);
      if (language!=="pt-BR") for (const name of names) assert.doesNotMatch(name,/ção|Escolh|Tamanho|Ritmo d|Minhas|Partidas/,where+" "+name);
      if (photos) console.log(names.join("\n"));

      /* choosing writes in the <select> and tells the page once */
      await page.evaluate(SCREENS.arena[0]);const format=page.locator("#arenaFormat");
      await page.evaluate(()=>{window.told=[];for (const type of ["input","change"]) document.addEventListener(type,event=>window.told.push(type+" "+event.target.id+" "+event.target.value),true);});
      const wanted=await format.evaluate(node=>node.options[1].value);
      await press(format);await settled();await press(page.locator(LIST+" [role=option]").nth(1));await page.locator(LIST).waitFor({state:"detached"});
      assert.deepEqual(await page.evaluate(()=>window.told),["input arenaFormat "+wanted,"change arenaFormat "+wanted]);
      assert.equal(await page.locator("#arenaFormat").evaluate(node=>node.value),wanted);
      /* the same choice again says nothing */
      await page.evaluate(()=>{window.told=[];});await press(page.locator("#arenaFormat"));await settled();await press(page.locator(LIST+" [aria-selected=true]"));
      assert.deepEqual(await page.evaluate(()=>window.told),[]);
      /* outside, and Android's back, close without choosing */
      await press(page.locator("#arenaFormat"));await settled();await page.mouse.click(5,5);await page.locator(LIST).waitFor({state:"detached"});
      await press(page.locator("#arenaFormat"));assert.equal(await page.evaluate(()=>window.lanceNativeBack()),true);await page.locator(LIST).waitFor({state:"detached"});
      assert.equal(await page.evaluate(()=>tab+window.told.length),"arena0");
      /* the second touch of a double tap chooses nothing */
      await page.locator("#arenaFormat").evaluate((node,selector)=>{appWindows.choose(node);document.querySelector(selector+" [role=option]").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:2}));},LIST);
      assert.equal(await page.locator(LIST).count(),1);await page.keyboard.press("Escape");
      /* keyboard: opens, walks, finds by letter and chooses */
      await page.locator("#arenaFormat").focus();await page.keyboard.press("ArrowDown");await page.locator(LIST).waitFor();
      await page.keyboard.press("Home");const first=await page.evaluate(()=>document.activeElement.textContent);
      await page.keyboard.press("ArrowDown");const second=await page.evaluate(()=>document.activeElement.textContent);assert.notEqual(first,second);
      await page.keyboard.press("Home");await page.keyboard.type(second.slice(0,2).toLowerCase());assert.equal(await page.evaluate(()=>document.activeElement.textContent.slice(0,2)),second.slice(0,2));
      await page.keyboard.press("Tab");assert.equal(await page.evaluate(selector=>Boolean(document.activeElement.closest(selector)),LIST),true);
      await page.keyboard.press("Enter");await page.locator(LIST).waitFor({state:"detached"});
      assert.equal(await page.evaluate(()=>document.activeElement.id),"arenaFormat");
      /* drawn again while open: the choice goes to the new one; taken away: nothing breaks */
      await page.evaluate(()=>{const box=document.createElement("div");box.id="probe";box.innerHTML='<label>Prova<select id="probeSelect"><optgroup label="Um"><option value="a">A</option><option value="b" disabled>B</option></optgroup><option value="c">Ç</option></select></label>';document.querySelector("#appMain").prepend(box);});
      await press(page.locator("#probeSelect"));
      const groups=await page.evaluate(selector=>[document.querySelector(selector+" [role=group]").getAttribute("aria-label"),document.querySelectorAll(selector+" [role=option]:disabled").length,document.querySelector(selector+" h2").textContent],LIST);assert.deepEqual(groups,["Um",1,"Prova"]);
      await page.evaluate(()=>{const box=document.querySelector("#probe");box.innerHTML=box.innerHTML;});await page.keyboard.type("c");await page.keyboard.press("Enter");
      assert.equal(await page.locator("#probeSelect").evaluate(node=>node.value),"c");
      await press(page.locator("#probeSelect"));await page.evaluate(()=>document.querySelector("#probe").remove());await page.keyboard.press("Home");await page.keyboard.press("Enter");await page.locator(LIST).waitFor({state:"detached"});
      /* over another window */
      if (touch) {
        await page.evaluate(()=>{const other=document.createElement("dialog");other.id="probeWindow";other.innerHTML='<label>Dentro<select><option>1</option><option>2</option></select></label>';document.body.append(other);other.showModal();});
        await press(page.locator("#probeWindow select"));assert.equal(await page.evaluate(()=>window.lanceNativeBack()),true);
        assert.deepEqual(await page.evaluate(selector=>[document.querySelector(selector)===null,document.querySelector("#probeWindow").open],LIST),[true,true]);await page.evaluate(()=>document.querySelector("#probeWindow").remove());
      }
      if (process.env.LANCE_AXE_SOURCE) {
        await page.addScriptTag({path:process.env.LANCE_AXE_SOURCE});await page.locator("#arenaFormat").evaluate(node=>appWindows.choose(node));await page.waitForTimeout(300);
        const found=await page.evaluate(selector=>axe.run(document.querySelector(selector)).then(result=>result.violations.map(item=>item.id+" "+item.nodes[0].html.slice(0,140))),LIST);assert.deepEqual(found,[],where);await page.keyboard.press("Escape");
      }
      /* every question fits, in the three languages; the safe answer has the focus */
      assert(QUESTIONS.length>=13,"questions "+QUESTIONS.length);
      const asked=await page.evaluate(async([list,selector,language])=>{
        const bad=[];
        for (const question of list) {
          const answer=appAsk(question),dialog=document.querySelector(selector);await Promise.all(dialog.getAnimations().map(item=>item.finished));
          const box=dialog.getBoundingClientRect(),buttons=[...dialog.querySelectorAll("button")],body=dialog.querySelector(".app-window-body"),texts=[dialog.querySelector("h2"),dialog.querySelector("p"),...buttons].map(node=>node.textContent);
          if (box.left<0||box.right>innerWidth||box.top<0||body.scrollWidth>body.clientWidth+1||body.scrollHeight>body.clientHeight+1&&innerHeight>500) bad.push([question.title,"size",box.top,body.scrollHeight,body.clientHeight]);
          if (buttons.length!==2||buttons.some(button=>button.offsetHeight<44||button.scrollWidth>button.clientWidth+1)||document.activeElement!==buttons[0]) bad.push([question.title,"buttons"]);
          if (language!=="pt-BR"&&["title","text","yes"].some(key=>uiText(question[key])===question[key]&&!["Reiniciar","Restaurar","Bloquear","Reunir","Guardar","Continuar","Descartar"].includes(question[key]))) bad.push([question.title,"not translated"]);
          if (texts.some(text=>/undefined|\{|—/.test(text))) bad.push([question.title,"text"]);
          if (await Promise.race([answer,Promise.resolve("open")])!=="open") bad.push([question.title,"answered alone"]);
          const second=await appAsk(question);if (second!==null) bad.push([question.title,"two at once"]);
          buttons[0].click();if (await answer!==false) bad.push([question.title,"cancel"]);
        }
        return bad;
      },[QUESTIONS,ASK,language]);
      assert.deepEqual(asked,[],where);
      assert.equal(await page.evaluate(async question=>{const answer=appAsk(question);window.lanceNativeBack();return answer;},QUESTIONS[0]),null);
      if (photos) for (const [name,index] of [["primeira",0],["longa",QUESTIONS.findIndex(item=>item.yes==="Reunir")]]) {await page.evaluate(question=>{void appAsk(question);},QUESTIONS[index]);await page.waitForTimeout(300);await page.screenshot({path:photos+"/pergunta-"+name+"-"+width+"-"+theme+".png"});await page.keyboard.press("Escape");}
      /* every kind of notice, in the language and the letters of this screen */
      const notices=await page.evaluate(async()=>{
        const bad=[];selectTab("aprender");openLearn("home");notifications.configure({quiet:false,details:true});
        for (const type of ["invite","contact","turn","matched","round","champion","study","review","update","damaged","refreshed"]) {
          notifications.clear();document.querySelector(".app-notice")?.remove();notifications.notify(type,{key:type,params:{name:"@um_nome_bem_comprido_mesmo",count:12}});
          const node=document.querySelector("#noticeBanner");if (!node) {bad.push([type,"nothing"]);continue;}
          await Promise.all(node.getAnimations().map(item=>item.finished));const box=node.getBoundingClientRect();
          if (box.left<0||box.right>innerWidth||box.top<0||box.bottom>innerHeight*.6||[...node.querySelectorAll("strong,.app-notice-body")].some(part=>part.scrollWidth>part.clientWidth+1)) bad.push([type,"size",box.bottom]);
          if ([...node.querySelectorAll("button")].some(button=>button.offsetHeight<44||button.offsetWidth<44)) bad.push([type,"buttons"]);
        }
        return bad;
      });
      assert.deepEqual(notices,[],where);
      if (photos) await page.screenshot({path:photos+"/aviso-"+width+"-"+theme+".png"});
      await page.locator(".app-notice .app-notice-close").click();
      /* the Arena: no keeps it, a double tap does not end it, yes ends it, and one that changed meanwhile is left alone */
      await page.evaluate(SCREENS.arena[0]);await press(page.locator("#arenaStart"));await page.waitForFunction(()=>arena.session);
      await page.evaluate(selector=>{window.asked=arena.session;void arenaStop();document.querySelector(selector+" .main").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:2}));},ASK);
      assert.equal(await page.locator(ASK).count(),1);await settled();await press(page.locator(ASK+" button").first());
      assert.equal(await page.evaluate(()=>arena.session===window.asked),true);
      await page.evaluate(()=>{void arenaStop();});await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>window.lanceNativeBack()),true);assert.equal(await page.evaluate(()=>arena.session===window.asked),true);
      assert.equal(await page.evaluate(async selector=>{const real=arena.session,stop=arenaStop();arena.session={...real};document.querySelector(selector+" .main").click();await stop;const kept=Boolean(arena.session);arena.session=real;return kept;},ASK),true);
      await page.evaluate(()=>{void arenaStop();});await settled();await press(page.locator(ASK+" .main"));await page.waitForFunction(()=>!arena.session);
      assert.deepEqual(errors,[],where);await context.close();console.log("lista",where,names.length);
    };
    // Four people at once, each in a window of their own.
    const results=await Promise.allSettled([[390,780,"pt-BR","light","normal"],[320,640,"es","dark","extra"],[1300,800,"en","dark","normal"],[844,390,"pt-BR","light","normal"]].map(look)),failed=results.filter(item=>item.status==="rejected");
    if (failed.length) throw new AggregateError(failed.map(item=>item.reason),failed.map(item=>String(item.reason.message).slice(0,900)).join("\n---\n"));
    console.log("Janelas do app: todo <select> abre a lista do app, e "+QUESTIONS.length+" perguntas de sim ou não, em três línguas, claro e escuro.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
