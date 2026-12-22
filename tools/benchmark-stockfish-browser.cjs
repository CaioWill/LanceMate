// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {createReadStream,statSync}=require("node:fs");
const {createServer}=require("node:http");
const {resolve}=require("node:path");
const {positions}=require("./benchmark-stockfish.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

const [lite,full]=process.argv.slice(2);
assert(lite?.endsWith(".js")&&full?.endsWith(".js"),
  "Usage: node tools/benchmark-stockfish-browser.cjs LITE.js FULL.js");
const files=new Map();
for (const [name,entry] of [["lite",lite],["full",full]]) {
  files.set("/"+name+".js",[resolve(entry),"text/javascript"]);
  files.set("/"+name+".wasm",[resolve(entry.replace(/\.js$/,".wasm")),"application/wasm"]);
}
const server=createServer((req,res)=>{
  if (req.url==="/") return res.writeHead(200,{"Content-Type":"text/html"}).end("<!doctype html><title>Stockfish benchmark</title>");
  const file=files.get(req.url);
  if (!file) return res.writeHead(404).end();
  const [path,mime]=file;
  res.writeHead(200,{"Content-Type":mime,"Content-Length":statSync(path).size,"Cache-Control":"no-store"});
  createReadStream(path).pipe(res);
});

function measure({engine,positions}) {
  return (async()=>{
    const start=performance.now(), worker=new Worker("/"+engine+".js");
    let pending, rejectPending, received=[];
    worker.onmessage=event=>{
      received.push(...String(event.data).trim().split(/\r?\n/));
      pending?.();
    };
    worker.onerror=event=>rejectPending?.(new Error(event.message||"Stockfish worker failed"));
    const request=async(command,pattern)=>{
      let latest;
      const result=new Promise((resolve,reject)=>{
        rejectPending=reject;
        pending=()=>{
          for (const value of received.splice(0)) {
            if (/^info depth/.test(value)) latest=value;
            if (pattern.test(value)) return resolve({value,latest});
          }
        };
      });
      const timeout=setTimeout(()=>rejectPending(new Error("UCI timeout: "+command)),30000);
      worker.postMessage(command);
      try {return await result;}
      finally {clearTimeout(timeout); pending=rejectPending=null;}
    };
    try {
      await request("uci",/^uciok$/);
      worker.postMessage("setoption name Hash value 16");
      worker.postMessage("setoption name MultiPV value 3");
      await request("isready",/^readyok$/);
      const readyMs=Math.round(performance.now()-start), samples=[];
      for (const [position,fen] of positions) {
        worker.postMessage("ucinewgame");
        await request("isready",/^readyok$/);
        worker.postMessage("position fen "+fen);
        const before=performance.now();
        const {value,latest}=await request("go nodes 110000",/^bestmove /);
        samples.push({position,ms:Math.round(performance.now()-before),best:value.split(" ")[1],
          depth:Number(latest?.match(/\bdepth (\d+)/)?.[1])||null});
      }
      return {engine,readyMs,samples,crossOriginIsolated};
    } finally {worker.terminate();}
  })();
}

(async()=>{
  await new Promise((resolve,reject)=>{
    server.once("error",reject);
    server.listen(0,"127.0.0.1",resolve);
  });
  let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
    const origin="http://127.0.0.1:"+server.address().port;
    const runs=[];
    for (const order of [["lite","full"],["full","lite"],["lite","full"]]) {
      for (const engine of order) {
        const page=await browser.newPage();
        try {
          await page.goto(origin);
          const report=await page.evaluate(measure,{engine,positions});
          assert.equal(report.crossOriginIsolated,false);
          assert.equal(report.samples.find(sample=>sample.position==="pawn-ending").best,"e5d5");
          assert.equal(report.samples.find(sample=>sample.position==="forced-mate").best,"d2e3");
          runs.push(report);
        } finally {await page.close();}
      }
    }
    console.log(JSON.stringify({browser:browser.version(),runs},null,2));
  } finally {
    try {await browser?.close();}
    finally {server.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
