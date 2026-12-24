// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Takes again the pictures of the site and of the README, from the app as it is now.
//   LANCE_TEST_URL=http://127.0.0.1:3780/ node tools/site-photos.cjs [picture]
// Needs playwright and a Chromium (LANCE_CHROMIUM), as the browser tests do. Only invented games appear.
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),fs=require("node:fs"),path=require("node:path");
const out=path.join(__dirname,"../website/assets"),base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",only=process.argv[2];
const WIDTH=360,HEIGHT=740;
// The English course, from the same screens the layout test visits. The course itself is always in Portuguese.
const {STATES,studied}=require("../tests/english-states.cjs"),{inCourse}=require("../tests/english-page.cjs"),state=name=>STATES.find(item=>item[0]===name);
const COURSE={
  english:["aprender"],
  word:["cartao-aberto"],
  fix:["frase",async page=>{await page.fill("#ans","The man who live downstairs is a plumber.");await page.locator("[data-a=check]").first().click();await page.locator(".en-res h1").waitFor();}]
};
// Each scene runs inside the app, after a week of invented games.
const SCENES={
  home:()=>openLearn("home"),
  tutor:async()=>{const game=H.find(item=>item.mv.includes("Bxc7"));selectTab("hist");openHistoryGame(game);R.self=false;R.tutor=true;go(5);},
  plan:()=>{selectTab("aprender");openLearn("training");},
  puzzle:async()=>{selectTab("aprender");openLearn("puzzles");await new Promise(done=>setTimeout(done,600));const item=[...puzzleBaseEntries().values()].find(entry=>entry[5]==="fork");startPuzzleEntry(item);},
  play:()=>{
    selectTab("jogar");mode="fixed";activeLevel=BOT_LEVELS[3];timeChoice=[0,0];newGame();TK++;BS.c="w";flip=false;
    g=validatedRecordMoves("e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O".split(" "));lock=false;arrows=[];st();draw();
  }
};
async function sample() {
  prefs.autoAnalysis="off";
  const day=86400000;
  const keep=async(moves,rows,days)=>{
    const board=new Chess(),mv=moves.split(" "),an=mv.map((san,index)=>{const move=board.move(san);
      return {san,from:move.from,to:move.to,b:{from:move.from,to:move.to,san:pt(san)},cls:1,acc:99,drop:0,theme:"position",change:0,gain:0,actual:[],bestLine:[pt(san)],depth:[12,12],provisional:false,before:20,after:20,source:STOCKFISH_SOURCE,sure:1,...(rows[index]||{})};});
    await addHistoryGame({m:"bot",variant:"bot",c:"w",r:"Pretas venceram",time:"10+0",d:"",playedAt:Date.now()-days*day,mv,av:ANALYSIS_VERSION,an});
  };
  for(let index=0;index<6;index++)await keep("d4 d5 Bf4 Nc6 Bxc7 Qxc7 e3 e6",{4:{cls:6,before:30,after:-280,theme:"material",change:-200,b:{from:"e2",to:"e3",san:"e3"},bestLine:["e3","e6"],actual:["Dxc7","e3","e6"]}},6-index);
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM||undefined}),converter=await(await browser.newContext()).newPage();
  let total=0;
  for(const language of ["pt-BR","en","es"])for(const theme of ["light","dark"]){
    const keepPhoto=async(name,shot)=>{
      const png=shot.toString("base64");
      const webp=await converter.evaluate(async source=>{const image=new Image();image.src="data:image/png;base64,"+source;await image.decode();const canvas=document.createElement("canvas");canvas.width=image.width;canvas.height=image.height;canvas.getContext("2d").drawImage(image,0,0);return canvas.toDataURL("image/webp",.82).split(",")[1];},png);
      const file=Buffer.from(webp,"base64");total+=file.length;fs.writeFileSync(path.join(out,name+"-"+language+"-"+theme+".webp"),file);
    };
    const context=await browser.newContext({viewport:{width:WIDTH,height:HEIGHT},deviceScaleFactor:2,colorScheme:theme,serviceWorkers:"block",isMobile:true,hasTouch:true,locale:language});
    const page=await context.newPage();page.on("pageerror",error=>{throw error;});
    await page.goto(base);
    await page.evaluate(async({language,theme})=>{
      await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();
      prefs.language=language;prefs.appearance=theme;applyPrefs();
    },{language,theme});
    await page.evaluate(sample);
    for(const [name,scene] of Object.entries(SCENES)){
      if(only&&only!==name)continue;
      await page.evaluate(scene);await page.waitForTimeout(700);
      await page.evaluate(()=>document.activeElement?.blur());
      await keepPhoto(name,await page.screenshot());
    }
    await context.close();
    const course=await browser.newContext({viewport:{width:WIDTH,height:HEIGHT},deviceScaleFactor:2,colorScheme:theme,serviceWorkers:"block",isMobile:true,hasTouch:true,locale:language,reducedMotion:"reduce"});
    await course.addInitScript(({language,theme})=>{
      localStorage.setItem("lcPrefs",JSON.stringify({appearance:theme,language}));localStorage.setItem("lcCourse",'"english"');
      const seed=sessionStorage.getItem("seed");if(seed){sessionStorage.removeItem("seed");localStorage.setItem("lcEnglish",seed);}
    },{language,theme});
    const lesson=inCourse(await course.newPage());lesson.on("pageerror",error=>{throw error;});await lesson.goto(base+"raw/english.html");
    for(const [name,[from,more]] of Object.entries(COURSE)){
      if(only&&only!==name)continue;
      const [,data,act]=state(from),seed=studied();seed.began=true;data?.(seed);
      await lesson.evaluate(text=>sessionStorage.setItem("seed",text),JSON.stringify(seed));await lesson.reload();await lesson.locator(".en-hero").first().waitFor();
      await act?.(lesson);await more?.(lesson);await lesson.waitForTimeout(500);await lesson.evaluate(()=>document.activeElement?.blur());
      await keepPhoto(name,await lesson.screenshot());
    }
    await course.close();
  }
  // The picture that appears when somebody shares the link.
  const share=await(await browser.newContext({viewport:{width:1200,height:630}})).newPage(),data=(file,type)=>"data:"+type+";base64,"+fs.readFileSync(file).toString("base64");
  await share.setContent('<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#1e2929;color:#edf0e7;font-family:Nunito,system-ui,sans-serif;display:grid;grid-template:630px/1fr 420px;gap:40px;padding:0 70px;align-items:center}'+
    '@font-face{font-family:Nunito;src:url('+data(path.join(__dirname,"../app/raw/nunito-latin.woff2"),"font/woff2")+');font-weight:200 1000}h1{font-size:76px;letter-spacing:-3px;line-height:1.02;margin:26px 0 18px}p{font-size:33px;line-height:1.35;color:#c0ccc2}.b{display:flex;align-items:center;gap:18px;font-size:40px;font-weight:800}.b img{width:76px}.f{width:400px;border:10px solid #81998b;border-radius:44px;align-self:start;margin-top:64px}</style>'+
    '<div><div class="b"><img src="'+data(path.join(__dirname,"../app/raw/lancemate-monogram.svg"),"image/svg+xml")+'">LanceMate</div><h1>Evolua a cada lance.</h1><p>Xadrez e inglês, grátis,<br>sem anúncio e sem internet.</p></div><img class="f" src="'+data(path.join(out,"tutor-pt-BR-light.webp"),"image/webp")+'">');
  await share.evaluate(()=>document.fonts.ready);await share.waitForTimeout(300);await share.screenshot({path:path.join(out,"previa.png")});
  console.log("Fotos: "+Math.round(total/1024)+" KB em "+out);await browser.close();
})().catch(error=>{console.error(error.message);process.exit(1);});
