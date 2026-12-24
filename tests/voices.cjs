// SPDX-License-Identifier: AGPL-3.0-only
// Vozes em inglês: a lista, os arquivos do pacote, as amostras e a conta que deixa a fala mais lenta.
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const app=path.join(__dirname,"../app"),{VOICES,RATE,stretch,stretcher,trim,join,lone,first}=require(app+"/core/voices-core.js");require(app+"/core/packs-list.js");
assert.equal(VOICES.length,16);assert.equal(new Set(VOICES.map(v=>v.name)).size,16);assert.deepEqual(["f","m"].map(g=>VOICES.filter(v=>v.group===g).length),[8,8]);
const files=LancePackList["vozes-en-1"].files.map(f=>f[0]);
for(const name of ["model.q8.gguf","tokenizer.json","config.json","engine-fast.wasm.gz","engine.wasm.gz",...VOICES.map(v=>v.name+".safetensors")])assert(files.includes(name),name);
assert.equal(files.length,21,"nenhum arquivo a mais no pacote");
for(const v of VOICES){const size=fs.statSync(app+"/raw/voices/"+v.name.toLowerCase()+".mp3").size;assert(size>8000&&size<30000,v.name+" "+size);}
const messages=fs.readFileSync(app+"/core/i18n.js","utf8");for(const v of VOICES)for(const text of [v.country,v.manner])assert(messages.includes(JSON.stringify(text)+":["),"sem tradução: "+text);

/* um "a" sustentado de 150 Hz com silêncio nas pontas */
const tone=Float32Array.from({length:RATE*2},(_,i)=>i<RATE*.3||i>RATE*1.7?0:.4*Math.sin(2*Math.PI*150*i/RATE)+.2*Math.sin(2*Math.PI*300*i/RATE));
const pitch=x=>{let c=0;const a=x.length*.4|0,b=x.length*.6|0;for(let i=a;i<b;i++)if(x[i]>=0!==x[i-1]>=0)c++;return c/2/((b-a)/RATE);},peak=x=>x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
for(const times of [1.5,1.9]){
  const slow=stretch(tone,times);
  assert(Math.abs(slow.length/tone.length-times)<.2*times,"duração "+slow.length/tone.length);
  assert(Math.abs(pitch(slow)-pitch(tone))<4,"mesmo tom");assert(peak(slow)<=peak(tone)*1.1,"não estoura");
  const live=stretcher(times),parts=[];for(let i=0;i<tone.length;i+=1920)parts.push(live.push(tone.subarray(i,i+1920)));parts.push(live.end());
  assert(Math.abs(join(parts).length-slow.length)<RATE*.05,"aos poucos dá o mesmo tamanho");
}
assert.equal(stretch(new Float32Array(0),1.9).some(v=>v),false);
const cut=trim(tone);assert(cut.length<tone.length&&cut.length>RATE*1.4,"tira só o silêncio");assert.equal(trim(new Float32Array(2400)).length,0);
// palavra solta: "is" vinha com dois segundos de silêncio e um som perdido no fim
{const beep=s=>Float32Array.from({length:RATE*s},(_,i)=>.3*Math.sin(i/6)),hush=s=>new Float32Array(RATE*s),is=join([hush(.1),beep(.42),hush(2),beep(.2)]);
const one=first(is);assert(one.length>RATE*.5&&one.length<RATE*.7,"fica só a palavra");assert.equal(first(join([hush(.5),beep(.4),hush(.15),beep(.3),hush(.1)])),null,"pausa curta dentro da palavra não corta");assert.equal(first(hush(2)),null);
assert.deepEqual(["is","gotten home","get used to","She is my mother.","Yes, I do."].map(lone),[true,true,true,false,false]);}
console.log("Vozes: 16, com pacote, amostras, três línguas e fala lenta no mesmo tom.");
