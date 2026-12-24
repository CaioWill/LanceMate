#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Mede, com gravações anotadas por professores, os limites de cada palavra (clara, incerta, perdida) e quantas frases passam em cada nível.
// Uso: node tools/speech-limits.cjs PASTA_DO_PACOTE PASTA_DO_SPEECHOCEAN762 [train|test] [quantas] [começo]
// PASTA_DO_PACOTE tem model.int8.onnx e tokens.txt. O conjunto speechocean762 é público (openslr.org/101) e fica fora do repositório.
// Cada gravação é conferida com a frase certa e com a frase de outra gravação. Escolha com "train" e prove com "test".
const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),[,,pack,base,set="test",many=150,first=0]=process.argv;
if(!base)return console.error("Uso: node tools/speech-limits.cjs PACOTE SPEECHOCEAN762 [train|test] [quantas] [começo]");
const ort=require(root+"/app/runtime/ort.wasm.min.js"),S=require(root+"/app/core/english-speech-core.js");
ort.env.wasm.wasmPaths=root+"/app/runtime/";ort.env.wasm.numThreads=1;
const V=S.vocabulary(fs.readFileSync(path.join(pack,"tokens.txt"),"utf8")),rows=f=>fs.readFileSync(path.join(base,set,f),"utf8").trim().split("\n").map(l=>l.split(/\s+/));
const text=Object.fromEntries(rows("text").map(([id,...w])=>[id,w.join(" ").toLowerCase()])),grade=JSON.parse(fs.readFileSync(path.join(base,"resource/scores.json"),"utf8"));
const read=f=>{const b=fs.readFileSync(path.join(base,f));let at=12;while(b.toString("latin1",at,at+4)!=="data")at+=8+b.readUInt32LE(at+4);const n=b.readUInt32LE(at+4)>>1;return Float32Array.from({length:n},(_,i)=>b.readInt16LE(at+8+2*i)/32768);};
(async()=>{
  const session=await ort.InferenceSession.create(fs.readFileSync(path.join(pack,"model.int8.onnx"))),all=rows("wav.scp"),step=Math.floor(all.length/many),ids=all.filter((_,i)=>i%step===+first).slice(0,many),good=[],bad=[],other=[],levels=Object.keys(S.LEVELS),passed={};
  const count=(group,result)=>{const o=passed[group]=passed[group]||{n:0};o.n++;for(const l of levels)o[l]=(o[l]||0)+S.passes(result,S.LEVELS[l]);};
  for(const [i,[id,file]] of ids.entries()){
    const f=S.features(read(file)),out=(await session.run({audio_signal:new ort.Tensor("float32",f.data,[1,S.MELS,f.frames]),length:new ort.Tensor("int64",BigInt64Array.of(BigInt(f.frames)),[1])})).logprobs;
    const words=text[id].split(" "),mine=S.align(out.data,out.dims[1],words,V),swap=S.align(out.data,out.dims[1],text[ids[(i*7+13)%ids.length][0]].split(" ").slice(0,words.length+2),V);
    mine?.words.forEach((w,k)=>{const g=grade[id].words[k]?.accuracy;(g>=8?good:g<4?bad:[]).push(w.own-w.free);});
    const right=text[id],note=grade[id].total;count(note>=8?"frase certa, nota 8 a 10":note>=5?"frase certa, nota 5 a 7":"frase certa, nota 0 a 4",S.judge(out.data,out.dims[1],right,V));
    for(const k of [7,31,53]){const wrong=text[ids[(i*k+13)%ids.length][0]];if(wrong!==right)count("frase trocada",S.judge(out.data,out.dims[1],wrong,V));}
    swap?.words.forEach(w=>{if(!words.includes(w.word))other.push(w.own-w.free);});
  }
  const under=(l,t)=>(100*l.filter(s=>s<t).length/l.length).toFixed(1)+"%";
  console.log(`${set}: ${ids.length} gravações · ${good.length} palavras boas, ${bad.length} ruins, ${other.length} de outra frase`);
  for(const [name,t] of [["abaixo de clara",S.LIMIT.sure],["perdida",S.LIMIT.lost]])console.log(`${name} (${t}): boas ${under(good,t)} · ruins ${under(bad,t)} · outra frase ${under(other,t)}`);
  for(const [group,o] of Object.entries(passed))console.log(`passa, ${group} (${o.n}): ${levels.map(l=>`${l} ${(100*o[l]/o.n).toFixed(1)}%`).join(" · ")}`);
})();
