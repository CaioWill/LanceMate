// SPDX-License-Identifier: AGPL-3.0-only
// "Construção coletiva" goes up at 1, 3 and 10 suggestions, who had "Construtor de legado" keeps the silver, and the three
// platinums count real totals and never themselves.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext({viewport:{width:384,height:832},serviceWorkers:"block"}),page=await context.newPage(),errors=[];
    page.on("pageerror",error=>errors.push(error.message));await openWorkspace(page,base);
    const seen=await page.evaluate(()=>{
      const item=id=>RECOGNITION_CATALOG.find(a=>a.id===id),award=id=>({id,version:1,date:Date.now(),seen:true});
      const level=(count,ids)=>recognitionLevel(item("comunidade"),{events:[],awards:ids.map(award)},count);
      const eligible=platinumEligible(),parts=platinumParts("platina-ingles"),chess=platinumParts("platina-xadrez");
      return {
        marks:[0,1,2,3,9,10,40].map(count=>level(count,count?["comunidade"]:[])),
        legacy:[1,3,10].map(count=>level(count,["comunidade","legado"])),
        twice:[level(1,["comunidade","legado"]),level(1,["comunidade","legado"])],
        merged:item("legado").merged,
        left:eligible.filter(a=>a.platinum||a.thanks||a.merged||a.limited).map(a=>a.id),
        many:eligible.length>20,
        goals:[item("platina-xadrez").goal===chess.reduce((sum,part)=>sum+part[2],0),item("platina-ingles").goal===parts.reduce((sum,part)=>sum+part[2],0),item("platina-lancemate").goal===2+eligible.length],
        totals:parts.map(part=>part[2]),
        // Nothing done: no platinum, and the general one does not count itself.
        empty:["platina-xadrez","platina-ingles","platina-lancemate"].map(id=>recognitionCount(item(id),{events:[],awards:[]})),
        partial:platinumParts("platina-lancemate",{events:[],awards:[award("platina-xadrez"),award("platina-lancemate")]}).map(part=>part[1])
      };
    });
    assert.deepEqual(seen,{marks:[0,1,1,2,2,3,3],legacy:[2,2,3],twice:[2,2],merged:"comunidade",left:[],many:true,goals:[true,true,true],totals:[58,3,12,300],empty:[0,0,0],partial:[1,0,0]});
    // On the screen there is one medal of the suggestions, and the three platinums.
    await page.evaluate(()=>selectTab("achievements"));await page.locator(".achievement-overview").waitFor();
    const names=await page.evaluate(()=>document.querySelector("#appMain").textContent);
    assert.ok(!names.includes("Construtor de legado"),"merged medal is not listed");
    assert.deepEqual(errors,[]);await context.close();
  } finally {await browser.close();}
  console.log("Conquistas v4: 1, 3 e 10; legado vira prata; três platinas com os totais reais.");
})().catch(error=>{console.error(error);process.exitCode=1;});
