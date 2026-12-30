// SPDX-License-Identifier: AGPL-3.0-only
// Laboratório fora do curso. Os traços são sintéticos, não são exemplos de treino.
"use strict";
const assert=require("node:assert/strict"),{pathToFileURL}=require("node:url");
const fs=require("node:fs"),path=require("node:path");
const lab=path.join(__dirname,"../tools/caneta");
const source=fs.readFileSync(path.join(lab,"worker.js"),"utf8");
assert.doesNotMatch(source,/rereadList|pageWords|phrases|answerKey|fetch\(|XMLHttpRequest/);
assert.match(source,/mathRoute:false/);assert.match(source,/reread:false/);
const file=process.argv[2]||process.env.LANCE_CANETA_HTML||path.join(process.cwd(),"Caneta-LanceMate.html");
if(!fs.existsSync(file)&&!process.argv[2]&&!process.env.LANCE_CANETA_HTML){
 console.log("PASS adaptador. Para testar o leitor offline, informe o HTML gerado como argumento.");
 process.exit(0);
}
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const html=fs.readFileSync(file,"utf8");
const bytes=Buffer.from(html.match(/const model64="([A-Za-z0-9+/=]+)"/)[1],"base64");
assert.equal(require("node:crypto").createHash("sha256").update(bytes).digest("hex"),"43db407cee241db9ec009a0469e370c5cc68f37568352d6739f46ccf02701692");
const url=pathToFileURL(file).href;
const messages=[],sandbox={WebAssembly:undefined,performance,atob,TextDecoder,TextEncoder,self:{},postMessage:m=>messages.push(m)};
require("node:vm").runInNewContext(fs.readFileSync(path.join(lab,"leitor.js"),"utf8"),sandbox);
sandbox.self.onmessage({data:{bytes:Uint8Array.from(bytes)}});
assert.ok(messages[0].ready&&!messages[0].simd);
sandbox.self.onmessage({data:{line:0,rev:1,ink:[{t0:1,pts:[20,10,.5,20,30,.5,20,50,.5,20,70,.5]}]}});
assert.ok(!messages[1].error&&typeof messages[1].text==="string");
console.log("PASS JavaScript sem WebAssembly",messages[1].ms,"ms");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
  const errors=[],requests=[];
  p.on("pageerror",e=>errors.push(String(e)));
  p.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await p.context().setOffline(true);
  await p.goto(url);
  const check=async expr=>assert.ok(await p.evaluate(expr),expr);
  const loaded=()=>p.waitForFunction(()=>ready&&!lines.some(r=>r.pending),null,{timeout:7000});
  await loaded();
  const cdp=await p.context().newCDPSession(p);
  const stroke=async (x,y,dx,dy,erase=false)=>{
   const b=await p.locator("#pad").boundingBox();
   for(let i=0;i<8;i++) await cdp.send("Input.dispatchMouseEvent",{
    type:i===0?"mousePressed":i===7?"mouseReleased":"mouseMoved",
    x:b.x+x+dx*Math.min(i,6)/6,y:b.y+y+dy*Math.min(i,6)/6,
    button:erase?"right":"left",buttons:i===7?0:erase?2:1,pointerType:"pen",force:.5,clickCount:1
   });
  };
  await p.locator("#pad").tap();await check("!state.ink.length");
  await stroke(80,15,0,48);await stroke(107,15,0,48);await stroke(80,38,27,0);
  await stroke(124,35,0,28);await stroke(124,21,0,1);
  await check('$("save").disabled&&!state.items.length');
  await loaded();await check('value("text").length>0&&!state.items.length');
  console.log("leitura sintética",await p.evaluate('[value("text"),lines[0].ms,$("mode").textContent]'));
  const before=await p.evaluate("lines[0].rev");
  await stroke(110,112,0,30);await loaded();
  assert.equal(await p.evaluate("lines[0].rev"),before);
  await check("state.ink.length===6");
  await stroke(110,112,0,2,true);await check("state.ink.length===5");
  await p.click("#undo");await check("state.ink.length===6");
  await p.click("#eraser");await stroke(110,112,0,2);await check("state.ink.length===5");
  await p.click("#pen");await p.click("#clear");
  await p.waitForTimeout(650);await check('!state.ink.length&&!value("text")');
  await p.click("#undo");await loaded();
  await p.setViewportSize({width:800,height:1280});
  await p.click("#pause");await p.reload();await loaded();
  await check("state.paused&&state.ink.length===5");
  await p.click("#resume");await loaded();await check("!state.items.length");
  await p.click("#wrong");
  await p.fill("#literal","I goed");await p.press("#literal","Enter");
  await check("!state.items.length");
  await p.fill("#literal","I goed");await p.click("#confirm");
  await check('state.items[0].literal==="I goed"&&state.items[0].read!=="I goed"');
  await p.setViewportSize({width:740,height:320});
  await check("document.documentElement.scrollWidth<=innerWidth");
  await p.setViewportSize({width:1280,height:800});
  await p.locator("details summary").first().click();
  await p.click("#eraseAll");await p.click("#keep");await check("state.items.length===1");
  await p.click("#eraseAll");await p.click("#removeOK");await p.reload();await loaded();
  await check("!state.items.length&&!state.ink.length");
  await p.locator("#pen").tap();await p.locator("#pen").tap();
  await check('$("styles").open');
  await p.click('[data-nib="2"]');await p.click('[aria-label="Azul"]');
  await p.locator("#size").fill("4");await p.click("#apply");
  await stroke(60,22,0,26);await check('state.ink[0].inkStyle.nib===2&&style.width===4&&style.color===1');
  await p.click("#eraser");await p.mouse.move(240,290);
  await check('!$("ring").hidden');await p.mouse.move(20,20);await check('$("ring").hidden');
  await p.evaluate(()=>{
    const item={literal:"I goed",read:"I goed",raw:"I god",times:[60],ink:state.ink};
    localStorage.setItem(key,JSON.stringify({items:Array(30).fill(item),ink:[],paused:false}));
  });
  const saved=await p.evaluate("localStorage.getItem(key)");
  await p.reload();await loaded();
  await check('finished()&&style.nib===2&&style.width===4&&style.color===1&&!$("done").hidden&&$("save").hidden');
  await stroke(75,20,0,37);
  await p.click("#results");await check('$("finished").textContent.includes("30 de 30 exatas")');
  await p.click("#backPad");await p.reload();await loaded();await check('state.ink.length===1&&state.items.length===30');
  await p.click("#clear");await check('!state.ink.length');
  assert.equal(await p.evaluate("localStorage.getItem(key)"),saved);
  await p.evaluate(()=>{
    const r=pad.getBoundingClientRect(), w=innerWidth;
    const send=(event,side,x,y)=>window.labStylus(event,side,[[(r.x+x)/w,(r.y+y)/w,.5,performance.now()]]);
    send("start",false,63,24);send("move",false,63,45);send("end",false,63,45);
    send("hover",true,63,29);
  });
  await check('barrel&&!$("ring").hidden&&state.ink.length===1');
  await p.evaluate(()=>{
    const r=pad.getBoundingClientRect(), w=innerWidth;
    const send=(event,side,x,y)=>window.labStylus(event,side,[[(r.x+x)/w,(r.y+y)/w,.5,performance.now()]]);
    send("start",true,63,27);send("move",false,108,24);send("move",false,108,40);send("end",false,108,40);
  });
  await check('!barrel&&$("ring").hidden&&state.ink.length===1&&state.ink[0].pts[0]>80');
  assert.equal(await p.evaluate("localStorage.getItem(key)"),saved);
  console.log("PASS caneta: duplo toque, estilo, círculo, tecla temporária, pauta livre e 30 exemplos preservados.");
  await check('$("colors").children.length===8');
  await p.click("#tip");await p.click("#colors button:last-child");
  await p.fill("#hex","zz");await check('$("setColor").disabled');
  await p.fill("#hex","2F85D1");await p.click("#setColor");await p.click("#apply");
  await check('style.color===7&&style.custom==="#2F85D1"');
  await p.click("#clear");await stroke(100,25,0,33);
  await p.click("#tip");await p.click("#colors button:last-child");
  await p.locator("#spectrum").click({position:{x:200,y:100}});
  await p.fill("#hue","300");await p.click("#setColor");await p.click("#apply");
  await check('style.custom!=="#2F85D1"&&state.ink[0].inkStyle.custom==="#2F85D1"');
  await p.reload();await loaded();
  await check('style.color===7&&state.ink[0].inkStyle.custom==="#2F85D1"');
  const r=await p.locator("#pen").boundingBox();
  for(let j=0;j<2;j++){
   for(const type of ["mousePressed","mouseReleased"])await cdp.send("Input.dispatchMouseEvent",{
    type,button:"left",x:r.x+20,y:r.y+20,buttons:type==="mousePressed"?1:0,clickCount:1,pointerType:"pen"});
   if(j===0){await check('!$("styles").open');await p.waitForTimeout(465);}
  }
  await check('$("styles").open');await p.click("#closeStyle");
  await p.evaluate(()=>{window.labPenTap();window.labPenTap()});await check('$("styles").open');
  for(const [width,height] of [[390,844],[844,390],[740,320],[1280,800]]){
   await p.setViewportSize({width,height});
   await check('$("styles").scrollWidth<=$("styles").clientWidth+1');
   await p.click("#colors button:last-child");
   await check('$("picker").scrollWidth<=$("picker").clientWidth+1');
   await p.click("#cancelColor");
  }
  await p.click("#closeStyle");
  assert.equal(await p.evaluate("localStorage.getItem(key)"),saved);
  console.log("PASS paleta, HEX, estilo por traço, toque duplo de caneta e ponte do Android.");
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log("PASS caneta: leitura offline, dedo, borrachas, linha alterada, desfazer, rotação, retomada, transcrição e exclusão.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
