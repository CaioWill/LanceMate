// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The same medal goes from bronze to silver and gold: counting, notices, two devices, old versions, and the window of one medal.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),{recognitionRoutes,signRecognition}=require("./recognition-helpers.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",photos=process.env.PHOTOS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:384,height:832},hasTouch:true,serviceWorkers:"block"}),state=await recognitionRoutes(context,base),page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    await page.evaluate(()=>{
      window.wipe=()=>recognitionTransaction(recognitionPlace(),data=>{data.events=[];data.awards=[];data.showcase=[];data.celebrate=true;return {changed:true};});
      window.solve=async(from,to,criterion="garfo")=>{const out=[];for(let n=from;n<=to;n++)out.push(await recognitionTask(criterion,"p"+n,"puzzle"));return out;};
      window.now=async(id="garfo")=>{const data=await recognitionTransaction(recognitionPlace()),item=RECOGNITION_CATALOG.find(a=>a.id===id);return [recognitionCount(item,data),recognitionLevel(item,data),recognitionAwards(data).filter(a=>a.id===id).length];};
      window.titles=()=>[...document.querySelectorAll(".app-notice:not(.leaving)")].map(n=>n.querySelector("strong").textContent+" | "+n.querySelector(".app-notice-body").textContent);
      window.shut=()=>{appNotice.drop(()=>true);recognitionNotice=null;};
      selectTab("profile");
    });
    const now=id=>page.evaluate(id=>now(id),id),notice=async text=>{await page.waitForFunction(text=>titles().some(t=>text.test?text.test(t):t===text),text,{timeout:6000});const all=await page.evaluate(()=>{const all=titles();shut();return all;});assert.equal(all.length,1);};
    const quiet=async()=>{await page.waitForTimeout(350);assert.deepEqual(await page.evaluate(()=>titles()),[]);};
    const count=async()=>{await page.evaluate(()=>selectTab("achievements"));return page.locator(".achievement-overview").textContent();};

    // Bronze, more of the same, silver, gold, and then it stops. The medal is always one.
    await page.evaluate(()=>solve(1,2));assert.deepEqual(await now(),[2,0,0]);await quiet();
    await page.evaluate(()=>solve(3,3));assert.deepEqual(await now(),[3,1,1]);await notice("Nova conquista | Olhar duplo");
    await page.evaluate(()=>solve(1,14));assert.deepEqual(await now(),[14,1,1],"the same exercise again does not count");await quiet();
    await page.evaluate(()=>solve(15,15));assert.deepEqual(await now(),[15,2,1]);await notice("Sua medalha agora é Prata | Olhar duplo · Prata");await quiet();
    await page.evaluate(()=>solve(1,49));assert.deepEqual(await now(),[49,2,1]);await quiet();
    await page.evaluate(()=>solve(50,50));assert.deepEqual(await now(),[50,3,1]);await notice("Sua medalha agora é Ouro | Olhar duplo · Ouro");
    assert.deepEqual(await page.evaluate(()=>solve(51,52)),[false,false]);assert.deepEqual(await now(),[50,3,1]);await quiet();
    // The same after closing and opening the app.
    await openWorkspace(page,base);await page.evaluate(()=>historyReady);
    assert.deepEqual(await page.evaluate(async()=>{const data=await recognitionTransaction(recognitionPlace()),item=RECOGNITION_CATALOG.find(a=>a.id==="garfo");return [recognitionLevel(item,data),data.awards[0].seen,data.events.length,data.awards[0].more.length];}),[3,true,3,47]);

    // What the old version finds in the ledger and in the copy is what it knows: the facts up to the goal.
    const old=await page.evaluate(async()=>{const copy=recognitionCopy(await recognitionTransaction(recognitionPlace()));return {keys:Object.keys(copy),events:copy.events.length,size:JSON.stringify(copy).length};});
    assert.deepEqual([old.keys,old.events],[["schema","events","awards"],3]);
    // The biggest ledger fits in the account: every medal of this device in gold.
    const biggest=await page.evaluate(()=>{
      const data=recognitionEmpty("x"),hex=n=>(n*7919+1).toString(16).padStart(8,"0").repeat(4);
      for(const [id,rule] of Object.entries(RECOGNITION_RULES)){
        const own=n=>rule.source==="study-task"?"task:"+id+":"+hex(n).slice(0,20):rule.source==="tournament"?"cup:"+(1.7e12+n):rule.source==="course"?"course:"+id:rule.source==="library-exercise"?"library:"+n:hex(n+Object.keys(RECOGNITION_RULES).indexOf(id)*1000);
        for(let n=0;n<rule.goal;n++)data.events.push({id:own(n),source:rule.source,criteria:[id],version:1,authority:"local",state:"confirmed-local",date:1.8e12,provenance:RECOGNITION_PROOFS[1],dependencies:RECOGNITION_DEPENDENCIES[rule.source].split(","),
          conditions:{mode:"bot",terminal:true,plies:120,maia:60,correct:true,finished:true,count:9,...(RECOGNITION_SPEEDS[id]?{speed:id}:{}),...(RECOGNITION_OPENINGS[id]?{opening:id}:{}),...(id==="najdorf"?{line:id}:{})}});
        const room=rule.source==="course"?0:recognitionTop(id)-rule.goal;
        data.awards.push({id,version:1,date:1.8e12,seen:true,...(room?{more:Array.from({length:room},(_,n)=>recognitionShort(own(n+rule.goal),id)).sort()}:{})});
      }
      recognitionValidate(data,"x");return JSON.stringify(recognitionCopy(data)).length;
    });
    assert(biggest<120000,"the biggest copy has "+biggest);

    // Two devices, in either order, end the same, and one of them on the old version takes nothing away nor answers for ever.
    const two=await page.evaluate(()=>{
      const make=(from,to)=>{const data=recognitionEmpty("d");for(let n=from;n<=to;n++){const id="task:garfo:q"+String(n).padStart(2,"0"),own=recognitionFacts(data,"garfo").length;
        if(own<3){data.events.push({id,source:"study-task",criteria:["garfo"],version:1,authority:"local",state:"confirmed-local",date:1.8e12+n,conditions:{correct:true,kind:"puzzle"},provenance:RECOGNITION_PROOFS[1],dependencies:RECOGNITION_DEPENDENCIES["study-task"].split(",")});
          if(own===2)data.awards.push({id:"garfo",version:1,date:1.8e12+n,seen:true});}else recognitionMore(data,"garfo",id);}return recognitionValidate(data,"d");};
      const a=make(1,10),b=make(8,20),one=structuredClone(a),other=structuredClone(b);
      recognitionJoin(one,recognitionCopy(b));recognitionJoin(other,recognitionCopy(a));
      const copies=[one,other].map(data=>JSON.stringify(recognitionCopy(recognitionValidate(data,"d")))),again=structuredClone(one);recognitionJoin(again,recognitionCopy(other));
      const news=[one,other].map(data=>data.awards[0].seen),bare=JSON.parse(copies[0]);for(const award of bare.awards){delete award.more;delete award.best;}
      const mine=JSON.parse(copies[0]),line=syncCourse.awards,answers=[line.same(mine,bare)];line.told(mine);answers.push(line.same(mine,bare));
      recognitionJoin(again,bare);const more=structuredClone(mine);more.awards[0].more.push("zzz");answers.push(line.same(more,bare));line.told({awards:[]});
      return {same:copies[0]===copies[1],count:recognitionTold(one,"garfo"),still:JSON.stringify(recognitionCopy(again))===copies[0],news,answers};
    });
    assert.deepEqual(two,{same:true,count:20,still:true,news:[false,false],answers:[false,true,false]});

    // Course: up with the count of the course, it stays when the course is not on this device, and tells once.
    await page.evaluate(()=>{window.titles=()=>[...document.querySelectorAll(".app-notice:not(.leaving)")].map(n=>n.querySelector("strong").textContent+" | "+n.querySelector(".app-notice-body").textContent);window.shut=()=>{appNotice.drop(()=>true);recognitionNotice=null;};
      window.now=async id=>{const data=await recognitionTransaction(recognitionPlace()),item=RECOGNITION_CATALOG.find(a=>a.id===id);return [recognitionCount(item,data),recognitionLevel(item,data),recognitionAwards(data).filter(a=>a.id===id).length];};
      window.speak=n=>{localStorage.setItem("lcEnglish",JSON.stringify({v:2,calls:{u:Array.from({length:n},(_,i)=>"c"+i)}}));return recognitionCourse();};selectTab("profile");});
    await page.evaluate(()=>speak(1));await notice("Nova conquista | Alô?");assert.deepEqual(await now("en-ligacao"),[1,1,1]);
    await page.evaluate(()=>speak(9));await quiet();await page.evaluate(()=>speak(10));await notice("Sua medalha agora é Prata | Alô? · Prata");await page.evaluate(()=>recognitionCourse());await quiet();
    await page.evaluate(()=>localStorage.removeItem("lcEnglish"));assert.deepEqual(await now("en-ligacao"),[10,2,1]);
    // Celebrations off: the medal goes up in silence, also when they come back on.
    await page.evaluate(()=>recognitionTransaction(recognitionPlace(),data=>{data.celebrate=false;return {changed:true};}));await page.evaluate(()=>speak(30));assert.deepEqual(await now("en-ligacao"),[30,3,1]);await quiet();
    await page.evaluate(()=>recognitionTransaction(recognitionPlace(),data=>{data.celebrate=true;return {changed:true};}));await page.evaluate(()=>{recognitionPending=true;return recognitionMaybeCelebrate();});await quiet();
    // Who had a silver or gold medal from before the levels keeps the metal.
    assert.deepEqual(await page.evaluate(()=>{const at=(id,count,date)=>recognitionLevel(RECOGNITION_CATALOG.find(a=>a.id===id),{events:[],awards:[{id,date}]},count),before=RECOGNITION_LEVELS_SINCE-1,after=RECOGNITION_LEVELS_SINCE;
      return [at("veterano",50,before),at("veterano",50,after),at("classica",3,before),at("classica",3,after),at("classica",30,before),at("blitz",5,before),at("primeiro",1,after)];}),[3,1,2,1,3,1,0]);

    // The collection counts one for each medal, whatever the level.
    assert.equal(await count(),"2 de 39 conquistas");

    // The window: by touch and by keyboard; outside, Back, Esc and the button close it, and the focus comes back.
    await page.evaluate(()=>selectTab("achievements"));const medal=page.locator('[data-recognition-medal="garfo"]'),window_=page.locator("dialog.app-medal");
    await medal.tap();await window_.waitFor();const text=await window_.innerText();
    for(const part of [/Olhar duplo/,/Ouro/,/Nível máximo\. Você chegou a 50\./,/Resolva de primeira/,/Recompensa/,/Bronze\s*3\s*Prata\s*15\s*Ouro\s*50/])assert.match(text,part);
    await page.waitForTimeout(400);await page.touchscreen.tap(190,20);await window_.waitFor({state:"detached"});assert.equal(await page.evaluate(()=>document.activeElement.dataset.recognitionMedal),"garfo");
    for(const close of [()=>page.keyboard.press("Escape"),()=>page.evaluate(()=>{window.lanceNativeBack();}),()=>page.keyboard.press("Enter")]){
      await medal.focus();await page.keyboard.press("Enter");await window_.waitFor();assert.equal(await page.evaluate(()=>document.activeElement.textContent),"Fechar");await page.waitForTimeout(400);
      await close();await window_.waitFor({state:"detached"});assert.deepEqual(await page.evaluate(()=>[tab,document.activeElement.dataset.recognitionMedal]),["achievements","garfo"]);
    }

    // On its card the medal answers too, and the focus comes back to that one. What was not won has nothing more to show.
    const onCard=page.locator('[data-achievement="garfo"] [data-recognition-open="garfo"]');await onCard.scrollIntoViewIfNeeded();
    const place=await page.evaluate(()=>{const won=document.querySelector('[data-achievement="garfo"] .achievement-medal').getBoundingClientRect(),card=document.querySelector('[data-achievement="garfo"]').getBoundingClientRect(),no=document.querySelector(".achievement-card:not(.earned) .achievement-medal"),other=no.getBoundingClientRect(),its=no.closest(".achievement-card").getBoundingClientRect();
      return {same:Math.abs(won.left-card.left-other.left+its.left)<1&&won.width===other.width&&won.height===other.height,locked:document.querySelectorAll(".achievement-card:not(.earned) [data-recognition-open]").length};});
    assert.deepEqual(place,{same:true,locked:0});
    await onCard.tap();await window_.waitFor();assert.match(await window_.innerText(),/Olhar duplo[^]*Ouro/);await page.waitForTimeout(400);await page.keyboard.press("Escape");await window_.waitFor({state:"detached"});
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.recognitionOpen),"garfo");

    // Any number of medals: one width, even rows, the middle in the middle, and the window whole in every screen.
    await page.evaluate(()=>localStorage.removeItem("lcEnglish"));
    const seed=n=>page.evaluate(async n=>{const ids=["primeiro","maia","garfo","blitz","classica","veterano","biblioteca","torneio","defesa","dias-semana","en-ligacao","en-dias"].slice(0,n),date=RECOGNITION_LEVELS_SINCE+1;
      await recognitionTransaction(recognitionPlace(),data=>{data.events=[];data.awards=[];data.showcase=[];
        for(const id of ids){const rule=RECOGNITION_RULES[id];for(let k=0;k<rule.goal;k++){const source=rule.source,key=(k+1+ids.indexOf(id)*256).toString(16).padStart(32,"0");
          data.events.push({id:source==="study-task"?"task:"+id+":k"+k:source==="course"?"course:"+id:source==="tournament"?"cup:1700000000000":source==="library-exercise"?"library:x":key,source,criteria:[id],version:1,authority:"local",state:"confirmed-local",date,
            conditions:{mode:"bot",terminal:true,plies:9,maia:9,correct:true,finished:true,count:12,...(RECOGNITION_SPEEDS[id]?{speed:id}:{})},provenance:RECOGNITION_PROOFS[1],dependencies:RECOGNITION_DEPENDENCIES[source].split(",")});}
          data.awards.push({id,version:1,date,seen:true});}
        for(let k=0;k<14;k++)recognitionMore(data,"garfo","task:garfo:m"+k);
        return {changed:true};});await renderAchievements();},n);
    for(const [width,height,size,theme,language] of [[320,640,"extra","dark","es"],[320,640,"normal","light","pt-BR"],[384,832,"normal","dark","pt-BR"],[384,832,"extra","light","en"],[844,390,"normal","dark","pt-BR"],[800,1280,"large","light","pt-BR"],[1280,800,"normal","dark","en"]]){
      await page.setViewportSize({width,height});await page.evaluate(([textSize,appearance,language])=>{Object.assign(prefs,{textSize,appearance,language});applyPrefs();},[size,theme,language]);
      for(const n of [0,1,2,3,4,5,7,12]){
        await seed(n);await page.waitForFunction(()=>[...document.querySelectorAll(".achievement-hero-badges img")].every(i=>i.complete&&i.naturalWidth));
        const seen=await page.evaluate(()=>{const box=document.querySelector(".achievement-hero-badges");if(!box)return {count:0};const own=box.getBoundingClientRect(),cells=[...box.children].map(c=>c.getBoundingClientRect()),rows=[...Map.groupBy(cells,c=>Math.round(c.top)).values()],middle=(own.left+own.right)/2;
          return {count:cells.length,same:cells.every(c=>Math.abs(c.width-cells[0].width)<1&&c.height>=44),middle:rows.every(row=>Math.abs((row[0].left+row.at(-1).right)/2-middle)<1),even:rows.every(row=>rows[0].length-row.length<rows.length&&row.length<=rows[0].length),in:cells.every(c=>c.left>=own.left-1&&c.right<=own.right+1),page:document.documentElement.scrollWidth<=innerWidth};});
        assert.deepEqual(seen,n?{count:n,same:true,middle:true,even:true,in:true,page:true}:{count:0},[width,height,size,n].join(" "));
        if(photos&&width===384&&size==="normal"&&[4,5].includes(n))await page.screenshot({path:photos+"/colecao-"+n+".png"});
      }
      for(const id of ["garfo","primeiro","dias-semana","blitz"]){
        await page.locator('[data-recognition-medal="'+id+'"]').click();await window_.waitFor();await page.waitForTimeout(420);
        const seen=await window_.evaluate(d=>{const r=d.getBoundingClientRect(),body=d.querySelector(".app-window-body");
          const cut=[];const walk=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);while(walk.nextNode())for(const m of walk.currentNode.data.matchAll(/\p{L}+/gu)){const g=document.createRange();g.setStart(walk.currentNode,m.index);g.setEnd(walk.currentNode,m.index+m[0].length);if(new Set([...g.getClientRects()].map(b=>Math.round(b.top))).size>1)cut.push(m[0]);}
          return {in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight+1,wide:body.scrollWidth<=body.clientWidth+1,cut,button:d.querySelector(".app-window-buttons button").getBoundingClientRect().height>=44};});
        assert.deepEqual(seen,{in:true,wide:true,cut:[],button:true},[width,height,size,language,id].join(" "));
        if(photos&&(width===384||width===844)&&["garfo","dias-semana"].includes(id))await page.screenshot({path:photos+"/medalha-"+id+"-"+width+"-"+size+".png"});
        await window_.locator(".app-window-buttons button").click();await window_.waitFor({state:"detached"});
      }
    }
    // With the account: the counts come from the server; without them nothing is made up.
    await page.evaluate(()=>{Object.assign(prefs,{language:"pt-BR",textSize:"normal"});applyPrefs();});await page.setViewportSize({width:384,height:832});
    const answer=(online,games)=>{state.recognition={badge:null,counts:{online,competitivo:games,comunidade:0,qualidade:0,legado:0,pioneiro:0},awards:{online:"2026-12-29T12:00:00Z",...(games>=3?{competitivo:"2026-12-29T12:00:00Z"}:{})}};};
    answer(24,0);await signRecognition(page,"a",true);await page.evaluate(()=>{recognitionTransaction(recognitionPlace(),d=>{d.celebrate=true;return {changed:true};});selectTab("achievements");});await notice("Nova conquista | Além do tabuleiro");
    answer(25,0);await page.evaluate(()=>{selectTab("profile");selectTab("achievements");});await notice("Sua medalha agora é Prata | Além do tabuleiro · Prata");
    await page.evaluate(()=>{selectTab("profile");selectTab("achievements");});await page.waitForTimeout(500);await quiet();
    // A game erased there takes no level away; the medal stays silver.
    answer(3,0);await page.evaluate(()=>{selectTab("profile");selectTab("achievements");});await page.waitForTimeout(500);assert.deepEqual(await now("online"),[25,2,1]);
    assert.deepEqual(errors,[]);console.log("Medalhas com níveis: contagem, avisos, dois aparelhos, versão antiga, janela e colunas");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
