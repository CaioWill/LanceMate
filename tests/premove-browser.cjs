const {chooseQuickCorner,openSettings,openSettingsSection,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const page=await browser.newPage({serviceWorkers:"block"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    await openSettings(page,"settingsPlay");
    const preference=page.locator('[data-pref="premove"]');
    assert.equal(await preference.inputValue(),"off");
    await preference.selectOption("on");
    const delay=page.locator('[data-pref="botDelay"]');
    assert.equal(await delay.inputValue(),"auto");
    assert.deepEqual(await page.evaluate(()=>[1,5,10,0].map(minutes=>botResponseDelay(minutes))),[120,250,450,450]);
    await delay.selectOption("0");
    assert.equal(await page.evaluate(()=>botResponseDelay(10)),0);
    await openSettingsSection(page,"settingsLook");
    await page.locator('[data-appearance-open="pieces"]').click();
    await page.locator('#appearanceChoiceDialog [data-appearance-value="chessnut"]').click();
    await page.evaluate(()=>{
      maiaMove=(_fen,moves)=>new Promise(resolve=>{
        window.replyBot=san=>{
          const move=moves.find(candidate=>candidate.san===san);
          if (!move) throw new Error("Resposta de teste ilegal: "+san);
          window.replyBot=null;
          resolve(move);
        };
      });
    });
    await page.locator('[data-t="jogar"]').click();
    await chooseQuickCorner(page);
    await page.locator("#quickPlay").click();
    assert.deepEqual(await page.evaluate(()=>clock.left),{w:15*60*1000});
    const sq=square=>page.locator('#board [aria-label="'+square+'"],#board [aria-label^="'+square+' "]');
    const queue=async(from,to)=>{await sq(from).click(); await sq(to).click();};
    const reply=async san=>{
      await page.waitForFunction(()=>typeof window.replyBot==="function");
      await page.evaluate(move=>window.replyBot(move),san);
    };
    const history=()=>page.evaluate(()=>g.history());
    const cancel=page.locator("#cancelPremove");
    await queue("e2","e4");
    assert.equal(await page.evaluate(()=>clock.side),null);
    await queue("g1","f3");
    assert.match(await cancel.textContent(),/g1–f3/);
    await reply("e5");
    await page.waitForFunction(()=>g.history().length===3);
    assert.deepEqual(await history(),["e4","e5","Nf3"]);
    await queue("f1","b5");
    await cancel.click();
    await reply("Nc6");
    await page.waitForFunction(()=>g.history().length===4);
    assert.deepEqual(await history(),["e4","e5","Nf3","Nc6"]);
    assert.equal(await page.evaluate(()=>clock.side),"w");
    await page.locator("#back").waitFor({state:"hidden"});
    await page.locator("#reviewTop").waitFor({state:"hidden"});
    assert(await page.evaluate(()=>{
      // Retained lesson and review state must not affect a live game.
      i=2;
      const state=()=>JSON.stringify([g.fen(),g.history(),clock,outcome]);
      const before=state();
      back(); step(); go(0);
      return state()===before;
    }));

    async function position(fen) {
      await page.evaluate(fen=>{
        if (!g.load(fen)) throw new Error("FEN de teste inválido");
        void respondBot();
      },fen);
    }
    const enPassant="4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1";
    await position(enPassant);
    await queue("e5","d6");
    await reply("Kf7");
    await cancel.waitFor({state:"hidden"});
    assert.deepEqual(await history(),["Kf7"]);
    await position(enPassant);
    await queue("e5","d6");
    await reply("d5");
    await page.waitForFunction(()=>g.history().length===2);
    assert.deepEqual(await history(),["d5","exd6"]);
    assert.equal(await page.evaluate(()=>g.get("d5")),null);

    await position("4k3/8/8/8/8/8/8/4K2R b K - 0 1");
    await queue("e1","g1");
    await reply("Kd7");
    await page.waitForFunction(()=>g.history().length===2);
    assert.deepEqual(await history(),["Kd7","O-O"]);

    await position("4k3/P7/8/8/8/8/8/4K3 b - - 0 1");
    await queue("a7","a8");
    const promotion=page.getByRole("dialog",{name:"Promover peão para"});
    assert.deepEqual(await promotion.locator("[data-piece]").evaluateAll(buttons=>buttons.map(button=>[
      button.querySelector(".pc").className,button.querySelector("img").getAttribute("src")===PIECE_ASSETS.chessnut["w"+button.dataset.piece.toUpperCase()]
    ])),Array.from({length:4},()=>["pc w",true]));
    await promotion.getByRole("button",{name:"Torre",exact:true}).click();
    await reply("Kd7");
    await page.waitForFunction(()=>g.history().length===2);
    assert.deepEqual(await history(),["Kd7","a8=R"]);

    await page.evaluate(()=>{mode="2p";newGame(null,fenPosition("4k3/8/8/8/8/8/p7/4K3 b - - 0 1"));});
    const before=await page.evaluate(()=>g.fen());
    await queue("a2","a1");
    await promotion.getByRole("button",{name:"Cancelar"}).click();
    assert.equal(await page.evaluate(()=>g.fen()),before);
    await sq("a1").click();
    assert.deepEqual(await promotion.locator("[data-piece]").evaluateAll(buttons=>buttons.map(button=>[
      button.querySelector(".pc").className,button.querySelector("img").getAttribute("src")===PIECE_ASSETS.chessnut["b"+button.dataset.piece.toUpperCase()]
    ])),Array.from({length:4},()=>["pc b",true]));
    await promotion.getByRole("button",{name:"Bispo",exact:true}).press("Enter");
    assert.deepEqual(await page.evaluate(()=>g.get("a1")),{type:"b",color:"b"});
    assert.deepEqual(errors,[]);
    console.log("Lance antecipado contra bot: opção, execução, cancelamento, ilegalidade, en passant, roque e subpromoção.");
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
