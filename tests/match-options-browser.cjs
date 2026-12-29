// SPDX-License-Identifier: AGPL-3.0-only
// What the player chooses to see during a game: size of the board, captured pieces, rating and animations.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const base=process.env.LANCE_TEST_URL,DIR=process.env.LANCE_ADMIN_REVIEW_DIR;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    for (const [width,height] of [[390,844],[320,640],[800,1280],[1366,800],[844,390]]) {
      const context=await browser.newContext({viewport:{width,height},serviceWorkers:"block",hasTouch:width<1000}),page=await context.newPage(),errors=[],name=width+"x"+height;
      page.on("pageerror",error=>errors.push(error.message));
      await openWorkspace(page,base);
      const choose=async values=>{await page.evaluate(()=>{matchOpen=false;settingsPages.open("settingsPlay");});for(const [key,value] of Object.entries(values)){if(key==="motion")await page.evaluate(()=>settingsPages.open("settingsAccess"));const input=page.locator("[data-pref="+key+"]");if(value==="on"||value==="off"&&key!=="motion")await input.setChecked(value==="on");else await input.selectOption(value);}};
      const play=async()=>{await page.evaluate(()=>{selectTab("jogar");mode="bot";timeChoice=[0,0];const old=maiaMove;maiaMove=async(fen,moves)=>moves[0];newGame();for(const move of ["e4","d5","exd5"])g.move(move);maiaMove=old;draw();});await page.locator("#board .sq").first().waitFor();};
      const look=()=>page.evaluate(()=>{
        const board=document.querySelector("#board").getBoundingClientRect(),square=document.querySelector("#board .sq").getBoundingClientRect(),strips=[...document.querySelectorAll("#playerTop,#playerBottom")].map(node=>node.getBoundingClientRect());
        return {board:board.width,ratio:board.width/board.height,square:square.width,left:board.left,right:innerWidth-board.right,overflow:document.documentElement.scrollWidth-innerWidth,strips:strips.map(box=>[box.left,box.right]),
          captures:[...document.querySelectorAll(".player-captures")].filter(node=>node.getClientRects().length&&node.children.length).length,match:document.querySelector("#match").textContent,flat:document.documentElement.hasAttribute("data-board-flat")};});
      const photo=async label=>{if(DIR)await page.screenshot({path:DIR+"/partida-"+name+"-"+label+".png"});};
      await play();const full=await look();assert.equal(full.captures,1,name);assert.match(full.match,/Rating/);assert.equal(full.overflow<=0,true,name);await photo("grande");
      // On a computer the width of the panel sets the board, so this choice is not even there.
      if(width>=1100){await page.evaluate(()=>{matchOpen=false;settingsPages.open("settingsPlay");});assert.equal(await page.locator("[data-pref=boardScale]").isVisible(),false);await page.evaluate(()=>{prefs.boardScale="small";applyPrefs();});await play();assert(Math.abs((await look()).board-full.board)<2);await page.evaluate(()=>{prefs.boardScale="full";applyPrefs();});}
      for (const [size,part] of width>=1100?[]:[["medium",.88],["small",.76]]) {
        await choose({boardScale:size});await play();const now=await look();await photo(size);
        assert.equal(now.overflow<=0,true,name+size);assert(Math.abs(now.ratio-1)<.02,name+size+" "+now.ratio);
        if(full.flat){assert(Math.abs(now.board-full.board)<2,name+size);continue;}
        assert(now.board<full.board*(part+.06)&&now.board>full.board*(part-.08),name+size+" "+now.board+" of "+full.board);
        if(width<1100)assert(Math.abs(now.left-now.right)<3,name+size+" centre "+now.left+" "+now.right);
        for(const [left,right] of now.strips)assert(left>=now.left-14&&right<=innerRight(now,width)+14,name+size+" names over the board");
      }
      await choose({...width<1100&&{boardScale:"full"},showCaptures:"off",showRating:"off",motion:"off"});await play();const quiet=await look();await photo("sem");
      assert.equal(quiet.captures,0);assert.doesNotMatch(quiet.match,/Rating/);assert(Math.abs(quiet.board-full.board)<2,name+" "+quiet.board+" "+full.board);
      assert.equal(await page.evaluate(()=>calmMotion()),true);
      await page.reload();await page.evaluate(()=>historyReady);assert.deepEqual(await page.evaluate(()=>[prefs.showCaptures,prefs.showRating,prefs.motion,document.documentElement.dataset.motion]),["off","off","off","off"]);
      await openSettings(page,"settingsPlay");await page.locator("#gameDefaults").click();assert.deepEqual(await page.evaluate(()=>[prefs.boardScale,prefs.showCaptures,prefs.showRating,prefs.motion]),["full","on","on","off"]);
      assert.deepEqual(errors,[]);await context.close();
    }
    console.log("Durante a partida: tamanho do tabuleiro, peças capturadas, rating e animações em cinco telas, guardados e restaurados.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
const innerRight=(now,width)=>width-now.right;
