// SPDX-License-Identifier: AGPL-3.0-only
// Run on Linux with the Lite and Full single-threaded Stockfish.js entry points.
const {spawn}=require("node:child_process");
const {readFileSync}=require("node:fs");
const {resolve}=require("node:path");
const {createInterface}=require("node:readline");
const {performance}=require("node:perf_hooks");

const positions=[
  ["opening","rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"],
  ["middlegame","r2q1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R1BQ1RK1 w - - 0 1"],
  ["pawn-ending","8/3k4/8/4K3/3P4/8/8/8 w - - 0 1"],
  ["forced-mate","6Q1/8/8/8/8/8/3K4/5k2 w - - 0 1"]
];

async function measure(entry) {
  const start=performance.now();
  const wasm=entry.endsWith(".js");
  const engine=spawn(wasm?process.execPath:entry,wasm?[entry]:[],{stdio:["pipe","pipe","inherit"]});
  const finished=new Promise((resolve,reject)=>{
    engine.once("error",reject);
    engine.once("close",resolve);
  });
  const output=createInterface({input:engine.stdout});
  const iterator=output[Symbol.asyncIterator]();
  async function until(pattern) {
    let info;
    for (;;) {
      const {value,done}=await iterator.next();
      if (done) throw new Error("Engine exited before "+pattern);
      if (/^info depth.*\bscore (cp|mate) /u.test(value)) info=value;
      if (pattern.test(value)) return {value,info};
    }
  }
  const send=command=>engine.stdin.write(command+"\n");
  const watchdog=setTimeout(()=>engine.kill("SIGKILL"),90000);
  try {
    send("uci");
    await until(/^uciok$/);
    send("setoption name Threads value 1");
    send("setoption name Hash value 16");
    send("setoption name MultiPV value 3");
    send("isready");
    await until(/^readyok$/);
    const readyMs=Math.round(performance.now()-start), samples=[];
    for (const [position,fen] of positions) {
      send("ucinewgame");
      send("isready");
      await until(/^readyok$/);
      send("position fen "+fen);
      const before=performance.now();
      send("go nodes 110000");
      const {value,info}=await until(/^bestmove /);
      samples.push({position,ms:Math.round(performance.now()-before),best:value.split(" ")[1],
        depth:Number(info?.match(/\bdepth (\d+)/)?.[1])||null});
    }
    const rss=readFileSync("/proc/"+engine.pid+"/status","utf8");
    send("quit");
    if (await finished!==0) throw new Error("Engine failed during benchmark shutdown");
    return {readyMs,peakRssKiB:Number(rss.match(/^VmHWM:\s+(\d+)/m)?.[1]),samples};
  } finally {
    clearTimeout(watchdog);
    output.close();
    if (engine.exitCode===null) engine.kill();
  }
}

module.exports={positions};

if (require.main===module) (async()=>{
  const [lite,full,native]=process.argv.slice(2);
  if (!lite||!full) throw new Error("Usage: node tools/benchmark-stockfish.cjs LITE.js FULL.js [NATIVE]");
  const engines={lite:resolve(lite),full:resolve(full)}, runs=[];
  if (native) engines.native=resolve(native);
  const orderings=native?[["lite","full","native"],["full","native","lite"],["native","lite","full"]]:
    [["lite","full"],["full","lite"],["lite","full"]];
  for (const order of orderings) {
    for (const name of order) runs.push({engine:name,...await measure(engines[name])});
  }
  console.log(JSON.stringify(runs,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
