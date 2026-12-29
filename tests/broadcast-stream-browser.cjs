// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",origin=new URL(url).origin;
(async()=>{const b=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});try{
for(const [width,height] of [[390,844],[800,1280],[1280,850]])for(const native of [false,true]){
const c=await b.newContext({viewport:{width,height},serviceWorkers:"block",bypassCSP:true});await c.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());const p=await c.newPage();const errors=[];p.on("pageerror",e=>errors.push(e.message));
await p.goto(url);await p.evaluate(async(native)=>{await historyReady;document.querySelector("#welcomeOffline")?.click();document.querySelector("#welcomeSkip")?.click();selectTab("jogar");tab="broadcast";
const make=(id,moves,result="*")=>'[Event "Teste"]\n[White "Ana"]\n[Black "Bruno"]\n[GameURL "https://lichess.org/broadcast/t/r/Round001/'+id+'"]\n[Result "'+result+'"]\n\n'+moves+' '+result;
const first=make("Game0001","1. e4 {[%clk 0:05:00]} e5 {[%clk 0:04:59]}"),other=make("Game0002","1. d4 d5");
window.fixture={make,first,other,requests:[],aborted:0};const original=window.fetch.bind(window);
window.fetch=async(input,opts={})=>{const u=String(input);if(!u.includes("/api/stream/broadcast/"))return original(input,opts);fixture.requests.push(u);if(fixture.fail)return new Response("",{status:429});return new Response(new ReadableStream({start(controller){fixture.controller=controller;opts.signal.addEventListener("abort",()=>{fixture.aborted++;controller.error(new DOMException("Aborted","AbortError"));},{once:true});}}),{status:200});};
if(native)window.LanceFiles={};Object.assign(broadcast,{tour:{tour:{name:"Teste"}},round:{id:"Round001",name:"Rodada",finished:false},games:parseBroadcastPGN(first+"\n\n"+other),last:new Date()});selectBroadcastGame("Game0001");
},native);
await p.waitForFunction(()=>broadcast.streaming);assert.equal(await p.evaluate(()=>fixture.requests.length),1);
assert.match(await p.evaluate(()=>fixture.requests[0]),native?/^\.\/live\/api\/stream\//:/^https:\/\/lichess.org\/api\/stream\//);
const emit=async(source)=>p.evaluate(source=>fixture.controller.enqueue(new TextEncoder().encode(source)),source);
const packet=await p.evaluate(()=>fixture.make("Game0001","1. e4 {[%clk 0:05:00]} e5 {[%clk 0:04:59]} 2. Nf3 {[%clk 0:04:51]} Nc6 {[%clk 0:04:49]}")+"\n\n\n");
await emit(packet.slice(0,80));assert.equal(await p.evaluate(()=>broadcast.index),2);
await emit(packet.slice(80));await p.waitForFunction(()=>broadcast.index===4);assert.match(await p.locator("#livePlayerBottom").textContent(),/0:04:51/);assert.match(await p.locator("#livePlayerTop").textContent(),/0:04:49/);
await p.locator("#livePrev").click();await p.locator("#liveBranch").click();await p.evaluate(()=>submitMove(g.moves({verbose:true})[0]));const fen=await p.evaluate(()=>g.fen());
await emit(await p.evaluate(()=>fixture.make("Game0001","1. e4 e5 2. Nf3 Nc6 3. Bb5 a6")+"\n\n\n"+fixture.make("Game0002","1. d4 d5 2. c4")+"\n\n\n"));await p.waitForFunction(()=>broadcast.game.moves.length===6);assert.equal(await p.evaluate(()=>g.fen()),fen);assert.equal(await p.evaluate(()=>broadcast.games.length),2);
await p.locator("#liveReturn").click();assert.equal(await p.evaluate(()=>broadcast.index),6);await p.evaluate(()=>selectBroadcastGame("Game0002"));assert.equal(await p.evaluate(()=>broadcast.index),3);assert.equal(await p.evaluate(()=>fixture.requests.length),1);
await p.evaluate(()=>fixture.controller.close());await p.waitForFunction(()=>!broadcast.streaming&&broadcast.timer);assert.equal(await p.evaluate(()=>broadcast.stream),null);
await p.evaluate(()=>{fixture.fail=true;clearTimeout(broadcast.timer);streamBroadcastRound()});await p.waitForFunction(()=>broadcast.error.includes("Limite"));assert.equal(await p.evaluate(()=>broadcast.stream),null);assert(await p.evaluate(()=>broadcast.timer>0));
await p.evaluate(()=>{fixture.fail=false;clearTimeout(broadcast.timer);streamBroadcastRound()});await p.waitForFunction(()=>broadcast.streaming);await p.locator(await p.evaluate(()=>boardFlat.on)?"#reviewFocusBack":"#competitionBack").click();assert.equal(await p.evaluate(()=>broadcast.stream),null);assert.equal(await p.evaluate(()=>fixture.aborted),1);
assert.deepEqual(errors,[]);await c.close();console.log("PASS",width,height,native?"Android bridge route":"Web", "chunk, clock, follow, branch, switch, fallback, abort");
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
