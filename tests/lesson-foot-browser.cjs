// SPDX-License-Identifier: AGPL-3.0-only
// The buttons at the foot of a lesson follow the menu setting: in a capsule when it floats, against the edge when it is fixed. One button alone stands loose.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs");
const {frameOf}=require("./english-page.cjs");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
const settle=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));

const look=(p,bar)=>p.evaluate(bar=>{
  const e=document.querySelector(bar),box=n=>n.getBoundingClientRect(),r=box(e),s=getComputedStyle(e),boxed=getComputedStyle(e,"::before").content!=="none"||parseFloat(s.borderLeftWidth)>0||s.boxShadow!=="none";
  // The colour of a button is its own and lets nothing through.
  const probe=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
  const solid=b=>{const q=getComputedStyle(b);probe.clearRect(0,0,1,1);probe.fillStyle=q.backgroundColor;probe.fillRect(0,0,1,1);return probe.getImageData(0,0,1,1).data[3]===255&&q.opacity==="1";};
  const board=box(document.querySelector("#board"));
  return {boxed,sticky:getComputedStyle(e).position,line:parseFloat(getComputedStyle(e).borderTopWidth),
    board:r.left>=board.right-1||r.top>=board.bottom-1,wide:document.documentElement.scrollWidth-innerWidth,
    buttons:[...e.querySelectorAll("button")].filter(b=>b.getClientRects().length).map(b=>{const q=box(b);return {id:b.id,primary:b.classList.contains("primary"),left:q.left,right:q.right,top:q.top,bottom:q.bottom,h:q.height,radius:parseFloat(getComputedStyle(b).borderTopLeftRadius),solid:solid(b),off:b.disabled,look:getComputedStyle(b).backgroundColor,cut:b.scrollWidth>b.clientWidth+1};}),
    vw:innerWidth,vh:innerHeight};
},bar);

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [width,height,language,textSize,theme] of [[390,844,"pt-BR","normal","light"],[360,740,"es","extra","dark"],[800,1280,"en","large","light"],[844,390,"pt-BR","normal","dark"],[740,360,"es","extra","light"],[1280,800,"pt-BR","normal","light"]]) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<1100,colorScheme:theme,serviceWorkers:"block"});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      const p=await context.newPage(),errors=[];p.on("pageerror",error=>errors.push(error.message));p.setDefaultTimeout(8000);
      await openWorkspace(p,url);
      const flat=width>height&&width<1100,tall=height>width;
      for (const nav of ["floating","classic"]) {
        await p.evaluate(([language,textSize,navStyle])=>{Object.assign(prefs,{language,textSize,navStyle});applyPrefs();selectTab("aprender");openLearn("encyclopedia");},[language,textSize,nav]);
        await p.locator('[data-study="philidor"]').click();await p.waitForFunction(()=>studio?.guide);
        for (const part of [0,3]) {
          await p.locator('[data-guide-part="'+part+'"]').evaluate(b=>b.click());await settle(p);
          const m=await look(p,".guide-actions"),info=[width,height,language,textSize,nav,part].join(" ")+" "+JSON.stringify(m);
          assert(m.wide<=1&&m.board&&m.buttons.every(b=>b.h>=44&&!b.cut),info);
          if (nav==="floating"&&width<1100) {
            assert(m.boxed===m.buttons.length>1&&m.line===0&&m.sticky==="sticky",info);
            for (const b of m.buttons) assert(b.radius>=20&&b.solid&&b.left>=11&&b.right<=m.vw-11&&m.vh-b.bottom>=8,info);
            // A button that is off does not look like one that is on.
            for (const b of m.buttons.filter(b=>b.off)) assert(m.buttons.every(o=>o.off||o.look!==b.look),info);
          } else {
            assert(!m.boxed,info);
            if (flat||tall) assert(m.line===1&&m.sticky==="sticky",info);
          }
          // Going on stays on the right.
          const on=m.buttons.find(b=>b.primary);
          if (on) assert(m.buttons.every(b=>b===on||on.left>=b.right-1||on.top>=b.bottom-1),info);
        }
        // Lying down, the diagnostic has one button and a puzzle has two.
        if (flat) {
          await p.evaluate(()=>{selectTab("aprender");openLearn("training");openDiagnostic(0);});await settle(p);
          const one=await look(p,".diag4 > .action-grid");
          assert(one.buttons.length===1&&!one.boxed&&one.board&&one.wide<=1,nav+" diagnóstico "+JSON.stringify(one));
          await p.evaluate(()=>{selectTab("aprender");openLearn("puzzles");startPuzzle({id:"t1",fen:"6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",rating:900,total:1,tree:{a1a8:null},theme:"backRankMate"});});await settle(p);
          const two=await look(p,".puzzle-actions");
          assert(two.buttons.length>1&&two.boxed===(nav==="floating")&&two.board&&two.wide<=1,nav+" puzzle "+JSON.stringify(two));
        }
      }
      assert.deepEqual(errors,[]);await context.close();console.log("PASS",width,height,language,textSize,theme);
    }

    // The English lesson, which lives in its own page, follows the same choice, and its button does not move. The box is there for two buttons or more, and where it holds text with them.
    const seen={};
    for (const navStyle of ["floating","classic"]) {
      const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:"block"});
      await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
      await context.addInitScript(navStyle=>{localStorage.setItem("lcPrefs",JSON.stringify({language:"pt-BR",welcomeDone:true,navStyle}));localStorage.setItem("lcCourse",JSON.stringify("english"));},navStyle);
      const p=await context.newPage();await p.goto(url);
      const frame=await frameOf(p);
      if (await p.locator("#welcomeSkip").isVisible()) await p.locator("#welcomeSkip").click();
      await frame.locator("[data-a=start][data-m=teste]").click();await frame.locator(".en-foot #enNext").waitFor();await settle(p);
      seen[navStyle]=await frame.evaluate(()=>{const r=document.querySelector("#enNext").getBoundingClientRect();return {style:document.documentElement.dataset.navStyle,at:[r.left,r.right,r.bottom],pill:getComputedStyle(document.querySelector(".en-foot>div"),"::before").content!=="none"};});
      seen[navStyle].withText=await frame.evaluate(()=>{const d=document.querySelector(".en-foot>div"),t=document.createElement("p");t.textContent="the";d.prepend(t);const has=()=>getComputedStyle(d,"::before").content!=="none",text=has();t.remove();d.prepend(d.querySelector("button").cloneNode(true));return [text,has()];});
      await context.close();
    }
    assert.deepEqual([seen.floating.withText,seen.classic.withText],[[true,true],[false,false]]);
    assert.deepEqual([seen.floating.style,seen.classic.style],["floating","classic"]);
    assert(!seen.floating.pill&&!seen.classic.pill,JSON.stringify(seen));assert.deepEqual(seen.floating.at,seen.classic.at);
    console.log("PASS inglês");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
