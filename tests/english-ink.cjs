// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const load=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
const adapter=load("tools/caneta/course-worker.js");
assert.doesNotMatch(adapter,/rereadList|pageWords|answerKey|fetch\(|XMLHttpRequest|EnglishTutor/);
assert.match(adapter,/mathRoute:false/);
assert.match(adapter,/reread:false/);
assert.match(adapter,/score.better\?net:null/);
const file=process.env.LANCE_INK_PACK;
if(!file){console.log("PASS contrato do leitor. Para treinar use LANCE_INK_PACK.");process.exit(0);}
const messages=[],env={performance,atob,TextDecoder,TextEncoder,self:{},postMessage:m=>messages.push(m)};
vm.runInNewContext(load("app/core/english-ink-worker.js"),env);
const pack=fs.readFileSync(file);
for(const name of ["NOTICE","LICENSE"])assert.ok(pack.includes(Buffer.from(load("tools/caneta/grape/"+name))));
const bytes=Uint8Array.from(pack.subarray(0,5689784));
const run=data=>env.self.onmessage({data});
run({bytes});assert.ok(messages[0].ready);
const examples=Array.from({length:5},(_,i)=>({text:"l",strokes:[{t0:i,pts:[20,10,.5,20,30,.5,20+i,50,.5,20+i,70,.5]}]}));
run({line:0,rev:3,ink:examples[0].strokes});
assert.equal(messages[1].rev,3);assert.equal(typeof messages[1].text,"string");
run({bytes,examples});
const {score,net}=messages.at(-1);
assert.equal(score?.heldOut,1);assert.equal(score.trained,4);
assert.equal(Boolean(net),score.after.errors<score.before.errors);
assert.equal(messages.filter(e=>e.step).length,70);
console.log("PASS tinta sintética, treino e reserva",score);
