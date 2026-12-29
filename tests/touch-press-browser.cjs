// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Real touches (CDP), not page.click(): a synthetic click hides the taps that the browser swallows
// while the page is still gliding. One touch must be exactly one action.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/", origin=new URL(url).origin;
const VIEWS=[
  ["floating portrait",360,780,"floating"],["floating small",320,568,"floating"],["floating landscape",780,360,"floating"],["floating tablet",800,1280,"floating"],
  ["classic portrait",360,780,"classic"],["classic landscape",780,360,"classic"],["classic tablet",800,1280,"classic"]
];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const failures=[];
  const check=(name,actual,expected)=>{try{assert.deepEqual(actual,expected);}catch{failures.push(name+": "+JSON.stringify(actual)+", expected "+JSON.stringify(expected));}};
  const open=async(width,height,style,touch=true)=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:"block"});
    await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    const page=await context.newPage(), errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(url);
    await page.evaluate(async style=>{
      await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();
      document.documentElement.dataset.navStyle=style;
      window.actions=[];const real=openShellDestination;
      window.openShellDestination=tab=>{actions.push(tab);return real(tab);};
      window.behind=0;document.querySelector("#appMain").addEventListener("click",()=>{behind++;},true);
      document.head.insertAdjacentHTML("beforeend","<style>#appMain::after{content:'';display:block;height:9000px;flex:none}</style>");
    },style);
    const cdp=touch?await context.newCDPSession(page):null;
    const send=(type,x,y)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y,id:1}]});
    const box=selector=>page.locator(selector).evaluate(node=>{const r=node.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,left:r.left,right:r.right,top:r.top,bottom:r.bottom};});
    const reset=()=>page.evaluate(()=>{actions.length=0;behind=0;});
    const result=()=>page.evaluate(()=>[...actions]);
    // Seven quick steps and a release leave the page gliding.
    const glide=async()=>{
      await page.evaluate(()=>{document.querySelector("#appMain").scrollTop=0;});
      const size=page.viewportSize(), step=Math.min(70,(size.height-190)/7), from=size.height-120;
      await send("touchStart",size.width/2,from);
      for(let i=1;i<=7;i++){await send("touchMove",size.width/2,from-step*i);await page.waitForTimeout(8);}
      await send("touchEnd");
      const moving=await page.evaluate(async()=>{const main=document.querySelector("#appMain"),a=main.scrollTop;for(let i=0;i<12&&main.scrollTop===a;i++)await new Promise(requestAnimationFrame);return main.scrollTop-a;});
      assert.ok(moving>0,"the page must still be gliding, moved "+moving);
    };
    const touchAt=async(x,y,{path=[],hold=30}={})=>{await send("touchStart",x,y);for(const [dx,dy] of path)await send("touchMove",x+dx,y+dy);await page.waitForTimeout(hold);await send("touchEnd");await page.waitForTimeout(120);};
    return {context,page,errors,send,box,reset,result,glide,touchAt};
  };
  const nav=tab=>'#appNav button[data-t="'+tab+'"]';

  for(const [name,width,height,style] of VIEWS){
    const t=await open(width,height,style), {page}=t;
    const one=async(label,tab,act)=>{await t.reset();await act();check(name+", "+label,await t.result(),[tab]);};
    for(const tab of ["jogar","analysis","more","aprender","jogar","aprender"])
      await one("gliding page",tab,async()=>{const b=await t.box(nav(tab));await t.glide();await t.touchAt(b.x,b.y);});
    await page.waitForTimeout(500);
    for(const tab of ["jogar","analysis","more","aprender"]) await one("still page",tab,async()=>{const b=await t.box(nav(tab));await t.touchAt(b.x,b.y);});
    await one("trembling finger","jogar",async()=>{const b=await t.box(nav("jogar"));await t.touchAt(b.x-8,b.y,{path:[[6,2],[12,-3],[18,1],[22,0]]});});
    await one("long touch","analysis",async()=>{const b=await t.box(nav("analysis"));await t.touchAt(b.x,b.y,{hold:900});});
    // The last pixels of the screen and the space around the menu belong to the nearest button.
    // Lying down the phone has the menu on the right side: the edges change place with it.
    const beside=await page.evaluate(()=>document.documentElement.hasAttribute("data-rails"));
    check(name+", menu beside the page",beside,width>height&&height<550);
    if(beside){
      await one("side edge","jogar",async()=>{const b=await t.box(nav("jogar"));await t.touchAt(width-1,b.y);});
      await one("inner edge","aprender",async()=>{const b=await t.box(nav("aprender"));await t.touchAt(b.left-7,b.y);});
      await one("under the last icon","more",async()=>{const b=await t.box(nav("more"));await t.touchAt(b.x,Math.min(height-9,b.bottom+18));});
      await one("between two icons","aprender",async()=>{const b=await t.box(nav("aprender"));await t.touchAt(b.x,b.bottom+12);});
    } else {
    await one("bottom edge","jogar",async()=>{const b=await t.box(nav("jogar"));await t.touchAt(b.x,height-1);});
    await one("left edge","aprender",async()=>{const b=await t.box(nav("aprender"));await t.touchAt(Math.max(1,b.left-14),b.y);});
    await one("right edge","more",async()=>{const b=await t.box(nav("more"));await t.touchAt(Math.min(width-1,b.right+14),b.y);});
    }
    const leaks=await page.evaluate(()=>{const r=document.querySelector("#appNav").getBoundingClientRect(),out=[],around=document.documentElement.hasAttribute("data-rails")?0:11;
      for(let y=Math.ceil(r.top)+1;y<innerHeight;y+=2)for(let x=Math.max(0,Math.ceil(r.left)-around);x<Math.min(innerWidth,r.right+around);x+=3)
        if(!document.elementFromPoint(x,y)?.closest("#appNav,#quickPlay"))out.push([x,y]);
      return out.length;});
    check(name+", points that reach the page behind",leaks,0);
    // Starting on one button and releasing on another is a change of mind.
    await t.reset();
    {const a=await t.box(nav("aprender")),b=await t.box(nav("analysis"));await t.touchAt(a.x,a.y,{path:beside?[[0,40],[0,(b.y-a.y)/2],[0,b.y-a.y]]:[[40,0],[(b.x-a.x)/2,0],[b.x-a.x,0]]});}
    check(name+", released on another button",await t.result(),[]);
    await t.reset();
    {const b=await t.box(nav("jogar"));await t.touchAt(b.x,b.y,{path:beside?[[-60,0],[-160,0]]:[[0,-40],[0,-120]]});}
    check(name+", released outside the menu",await t.result(),[]);
    await t.reset();
    {const b=await t.box(nav("jogar"));await t.touchAt(b.x,b.y,{hold:10});await t.touchAt(b.x,b.y,{hold:10});}
    check(name+", two quick touches",await t.result(),["jogar","jogar"]);
    // Feedback appears with the finger down and nothing but the current tab stays marked.
    {
      await page.evaluate(()=>openShellDestination("aprender"));
      const paint=tab=>page.evaluate(selector=>{const s=getComputedStyle(document.querySelector(selector));return [s.backgroundColor,s.filter,s.boxShadow].join();},nav(tab));
      const rest=await paint("analysis"), b=await t.box(nav("analysis"));
      await t.send("touchStart",b.x,b.y);await page.waitForTimeout(250);
      check(name+", feedback while pressed",await paint("analysis")!==rest,true);
      await t.send("touchMove",beside?b.x-160:b.x,beside?b.y:b.y-150);await t.send("touchEnd");await page.waitForTimeout(250);
      check(name+", nothing marked after leaving",await paint("analysis"),rest);
      await t.touchAt(b.x,b.y);const other=await t.box(nav("jogar"));await t.touchAt(other.x,other.y);await page.waitForTimeout(250);
      check(name+", nothing marked after another tab",await paint("analysis"),rest);
      check(name+", one current tab",await page.locator("#appNav button[data-t].on:visible").count(),1);
      check(name+", no blue flash",await page.evaluate(()=>getComputedStyle(document.querySelector("#appNav button[data-t]")).webkitTapHighlightColor),"rgba(0, 0, 0, 0)");
    }
    // The other fixed buttons have the same cause.
    await page.evaluate(()=>openShellDestination("aprender"));await page.waitForTimeout(100);
    {
      const b=await t.box("#appProfile");await t.reset();await t.glide();await t.touchAt(b.x,b.y);
      check(name+", header while gliding",await t.result(),["profile"]);
      await page.evaluate(()=>{openShellDestination("aprender");window.quick=0;window.confirmExit=()=>{quick++;};});await page.waitForTimeout(150);
      // In its usual corner the button hides while it would cover something. Where a person dragged it, it stays: this is the case under test.
      await page.evaluate(()=>{quickPlayPositions[quickPlayCorner()]=[1,.6];placeQuickPlay();});await page.waitForTimeout(150);
      if(await page.locator("#quickPlay").isVisible()){
        // The button steps aside from a "!" button when the page stops: look at it again before each touch on a still page.
        const still=async()=>{for(let last="",same=0;same<4;){const now=JSON.stringify(await t.box("#quickPlay"));same=now===last?same+1:0;last=now;await page.waitForTimeout(60);}return t.box("#quickPlay");};
        await page.evaluate(()=>{document.querySelector("#appMain").scrollTop=0;});await page.waitForTimeout(160);let f=await still();await t.glide();await t.touchAt(f.x,f.y);
        check(name+", round button while gliding",await page.evaluate(()=>quick),1);
        await page.waitForTimeout(400);f=await still();await t.touchAt(f.x,f.y);
        check(name+", round button on a still page",await page.evaluate(()=>quick),2);
        await t.touchAt(f.x,f.y,{path:[[5,2],[9,3]]});
        check(name+", round button with a trembling finger",await page.evaluate(()=>quick),3);
        await t.touchAt(f.x,f.y,{path:[[-20,-20],[-40,-60]]});
        check(name+", dragging the round button does not start a game",await page.evaluate(()=>quick),3);
      } else check(name+", round button is visible",false,true);
    }
    // Inside the page, the touch that stops the glide must stay just that.
    {
      await page.waitForTimeout(500);
      await page.evaluate(()=>{const cover=document.createElement("button");cover.id="insideButton";cover.type="button";cover.style.cssText="display:block;width:100%;height:8000px";window.inside=0;cover.onclick=()=>{inside++;};document.querySelector("#appMain").append(cover);});
      await t.glide();await t.touchAt(width/2,height/2);
      check(name+", button inside the gliding page",await page.evaluate(()=>inside),0);
    }
    check(name+", page errors",t.errors,[]);
    await t.context.close();
  }

  // The bar with the actions of a study stays at the bottom of the phone screen.
  {
    const t=await open(360,780,"floating"), {page}=t;
    await page.evaluate(async()=>{openLearn("endings");await openGuide("ending",document.querySelector("[data-study]")?.dataset.study??"dama",{card:0});});
    await page.waitForSelector("#guideNext");
    assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector(".guide-actions")).position),"sticky");
    await page.evaluate(()=>{window.steps=0;document.querySelector("#learnActivity").addEventListener("click",event=>{if(event.target.closest("#guideNext"))steps++;},true);});
    // A long study: the bar sticks only while its own article is on the screen.
    await page.evaluate(()=>document.querySelector("#learnActivity article").insertAdjacentHTML("afterbegin","<div style='height:4000px'></div>"));
    await t.glide();const b=await t.box("#guideNext");await t.touchAt(b.x,b.y);
    check("study bar while gliding",await page.evaluate(()=>steps),1);
    await page.waitForTimeout(500);await page.evaluate(()=>document.querySelector("#learnActivity article").insertAdjacentHTML("afterbegin","<div style='height:4000px'></div>"));
    await page.waitForTimeout(100);const c=await t.box("#guideNext");await t.touchAt(c.x,c.y);
    check("study bar on a still page",await page.evaluate(()=>steps),2);
    check("study bar errors",t.errors,[]);
    await t.context.close();
  }

  // Board: a tremble inside the square is a tap; leaving and coming back is giving up the drag.
  {
    const t=await open(360,780,"floating"), {page}=t;
    await page.evaluate(()=>{document.querySelector("#insideButton")?.remove();openShellDestination("analysis");});
    await page.evaluate(()=>{window.taps=[];const real=tap;window.tap=s=>{taps.push(s);return real(s);};
      const board=document.querySelector("#board");board.innerHTML='<button class="sq" data-square="e2" style="position:fixed;left:100px;top:300px;width:44px;height:44px;z-index:99"><span class="pc w">P</span></button>';
      board.dataset.dragSide="w";window.boardDragSide=()=>"w";document.body.append(board);board.hidden=false;board.style.display="block";
      board.querySelector(".sq").onclick=()=>{taps.push("e2");};});
    await t.touchAt(122,322);check("board, plain tap",await page.evaluate(()=>taps.splice(0)),["e2"]);
    await t.touchAt(116,322,{path:[[6,0],[12,3]]});check("board, trembling tap",await page.evaluate(()=>taps.splice(0)),["e2"]);
    await t.touchAt(122,322,{path:[[40,0],[70,0],[30,0],[0,0]]});check("board, drag given up",await page.evaluate(()=>taps.splice(0)),[]);
    await t.context.close();
  }

  // Mouse and keyboard keep working, once per press, and the keyboard focus stays visible.
  {
    const t=await open(1000,800,"floating",false), {page}=t;
    await page.locator(nav("jogar")).click();check("mouse",await t.result(),["jogar"]);
    await t.reset();{const b=await t.box(nav("analysis"));await page.mouse.move(b.x,b.y);await page.mouse.down();await page.mouse.move(b.x,b.y-200);await page.mouse.up();}
    check("mouse released outside",await t.result(),[]);
    await t.reset();await page.locator(nav("aprender")).focus();await page.keyboard.press("Enter");check("keyboard Enter",await t.result(),["aprender"]);
    await t.reset();await page.locator(nav("jogar")).focus();await page.keyboard.press("Space");check("keyboard Space",await t.result(),["jogar"]);
    await t.reset();await page.evaluate(selector=>document.querySelector(selector).click(),nav("more"));check("click from code",await t.result(),["more"]);
    await page.locator(nav("jogar")).focus();await page.keyboard.press("Tab");
    check("keyboard focus is visible",await page.evaluate(()=>{const s=getComputedStyle(document.activeElement);return document.activeElement.closest("#appNav")!==null&&s.outlineStyle!=="none"&&parseFloat(s.outlineWidth)>=2;}),true);
    const rest=await page.evaluate(selector=>getComputedStyle(document.querySelector(selector)).backgroundColor,nav("aprender"));
    await page.locator(nav("aprender")).hover();await page.waitForTimeout(250);
    check("mouse hover still answers",await page.evaluate(selector=>getComputedStyle(document.querySelector(selector)).backgroundColor,nav("aprender"))!==rest,true);
    check("desktop errors",t.errors,[]);
    await t.context.close();
  }
  await browser.close();
  if(failures.length){console.error(failures.length+" failures\n"+failures.join("\n"));process.exit(1);}
  console.log("PASS real touches: gliding and still page, trembling, edges, long, two quick, one action each, in "+VIEWS.length+" views; round button, header, board, mouse and keyboard");
})().catch(error=>{console.error(error);process.exit(1);});
