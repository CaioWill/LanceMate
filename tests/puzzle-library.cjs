// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Ten thousand solved puzzles must fit the account copy (500 KB), keep every pending review
// and stay readable by v1.0.1, which only knows ten themes.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const app=path.join(__dirname,"..","app");
const read=file=>fs.readFileSync(path.join(app,file),"utf8");
const html=read("index.html");
const context=vm.createContext({console,JSON,Math,Date,Map,Set,Object,Array,Number,String,Promise,DAY:86400000,record:value=>Boolean(value)&&typeof value==="object"&&!Array.isArray(value),
  readSaved:(key,fallback)=>fallback,installedCollections:new Map(),collectionItems:()=>[],TK:0,tab:"aprender",uiText:text=>text,
  fetch:async file=>({ok:true,json:async()=>JSON.parse(read(file))})});
const list=html.slice(html.indexOf("const PUZZLES"),html.indexOf("\n",html.indexOf("const PUZZLES")));
vm.runInContext(list+"\n"+read("raw/puzzles.js")+"\n"+read("core/progress.js")+"\n"+read("core/puzzle-library.js")+
  "\nObject.assign(globalThis,{PUZZLE_THEMES,PUZZLE_BASE_THEMES,PUZZLE_LIBRARY_COUNT,PUZZLE_BANDS,PUZZLE_EXTRA_THEMES,PUZZLE_THEME_BASE,progressData,updatePuzzleProgress,puzzleResult,puzzleResultList,duePuzzles,loadPuzzleBand,choosePuzzle,puzzleThemeStats,puzzleWeakTheme,puzzleSkipped})",context);

(async()=>{
  const bands=await Promise.all([0,1,2,3,4,5].map(context.loadPuzzleBand));
  const entries=bands.flatMap(map=>[...map.values()]);
  assert.equal(entries.length,context.PUZZLE_LIBRARY_COUNT);
  assert(entries.length>=10000);
  assert.equal(context.PUZZLE_BASE_THEMES.length,10);
  for (const id of Object.keys(context.PUZZLE_EXTRA_THEMES)) assert(context.PUZZLE_BASE_THEMES.includes(context.PUZZLE_THEME_BASE[id]),id);
  const data=context.progressData, clock=Date.now;
  let now=clock();
  Date.now=()=>now;
  const missed=[];
  entries.slice(0,10000).forEach((entry,index)=>{
    now+=60000;
    const [id,fen,rating,total,,theme,themes]=entry, wrong=index%5===0;
    if (wrong) missed.push(id);
    assert(context.updatePuzzleProgress(data,{id,rating,theme,themes,marks:[wrong?"retry":"correct"]}));
  });
  const size=Buffer.byteLength(JSON.stringify(data));
  assert(size<300*1024,"progress with 10,000 puzzles: "+size);
  assert.equal([...context.puzzleResultList(data)].length,10000);
  // v1.0.1 reads `results` and ignores the rest.
  for (const result of Object.values(data.results)) {
    assert(context.PUZZLE_BASE_THEMES.includes(result.theme));
    assert.equal(typeof result.solved,"boolean");
    assert(Number.isInteger(result.step)&&result.step>=-1&&result.step<=3&&Number.isSafeInteger(result.due));
  }
  // Every missed puzzle comes back for review, including the ones that were packed.
  now+=20*60000;
  const due=new Set(context.duePuzzles(true,now).map(([id])=>id));
  assert.deepEqual(missed.filter(id=>!due.has(id)),[]);
  assert.equal(context.duePuzzles(true,now+5*86400000).length,10000);
  // Reviewing a packed puzzle moves it back to the recent list only once.
  const packedId=missed.find(id=>!Object.hasOwn(data.results,id)), entry=entries.find(([id])=>id===packedId);
  const before=context.puzzleResult(data,packedId);
  assert.equal(before.solved,false);
  assert(context.updatePuzzleProgress(data,{id:packedId,rating:entry[2],theme:entry[5],themes:entry[6],marks:["correct"]}));
  const after=context.puzzleResult(data,packedId);
  assert.equal(after.step,0); assert.equal(after.solved,false); assert(after.due>now);
  assert.equal([...context.puzzleResultList(data)].length,10000);
  // A player who keeps missing one theme gets it more often, near the right level.
  data.results={};data.packed="";data.rating=1300;
  const forks=entries.filter(entry=>entry[5]==="fork").slice(0,12), others=entries.filter(entry=>entry[5]!=="fork").slice(0,40);
  for (const [id,,rating,,,theme,themes] of forks) context.updatePuzzleProgress(data,{id,rating,theme,themes,marks:["retry"]});
  for (const [id,,rating,,,theme,themes] of others) context.updatePuzzleProgress(data,{id,rating,theme,themes,marks:["correct"]});
  data.rating=1300;
  assert.equal(context.puzzleWeakTheme(data).theme,"fork");
  const filter={min:100,max:4000,theme:"all",length:0,collection:"all"}, pool=[...bands[2].values()];
  let count=0,sum=0;
  for (let index=0;index<400;index++) {const pick=context.choosePuzzle(pool,filter,"tutor");count+=pick[5]==="fork";sum+=pick[2];assert(!Object.hasOwn(data.results,pick[0]));}
  const share=pool.filter(entry=>entry[5]==="fork").length/pool.length;
  assert(count/400>share*1.6,"weak theme share "+count/400+" against "+share);
  assert(Math.abs(sum/400-1320)<60,"average rating "+sum/400);
  // One isolated mistake is not a weakness.
  data.results={};context.updatePuzzleProgress(data,{id:forks[0][0],rating:1000,theme:"fork",marks:["retry"]});
  assert.equal(context.puzzleWeakTheme(data),null);
  Date.now=clock;
  console.log("Biblioteca de puzzles: "+entries.length+" posições; 10.000 resolvidos ocupam "+Math.round(size/1024)+" KB, com todas as revisões.");
})().catch(error=>{console.error(error);process.exitCode=1;});
