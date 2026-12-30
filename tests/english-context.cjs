// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A prática não cria IDs de progresso. Uma leitura por conjunto e duas palavras reais por leitura.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const raw=path.join(__dirname,"../app/raw");
globalThis.EnglishMoreSets=new Function(fs.readFileSync(path.join(raw,"english-more-index.js"),"utf8")+";return EnglishMoreSets;")();
require("../app/raw/english-points.js");
const M=require("../app/core/english-more.js");
(async()=>{
  const units=new Set(),stories=new Set(),words=new Set(),targets=new Set(),titles=new Set();
  let view=null,session=null,voice=true,loaded=0;
  const d={cards:{},M:{done:{}},size:10};
  const mr=M.attach({D:()=>d,view:()=>view,setView:v=>{view=v;},hear:()=>voice,
    begin:(title,items,set,from)=>{session={items,set,from};},
    load:async id=>{loaded++;require(path.join(raw,M.file(id)));}});
  for(const [i,[n,,,unit,,story]] of EnglishMoreSets.entries()){
    const id="m"+(i+1);units.add(unit);
    await mr.act.maisunidade({dataset:{s:id}});
    const m=M.add(id);
    assert(story&&m.scene,id);
    for(const w of m.words){
      const cue=M.expression(w);
      assert(cue,w.id);
      assert(cue.parts.length>=2&&cue.parts.some(t=>t.trim()),w.id);
      const shown=new RegExp("\\b"+cue.answer+"\\b","i");
      assert(!cue.parts.some(t=>shown.test(t)),w.id+" revela a resposta");
      if(w.id==="m135:so-far")assert.deepEqual(cue.parts,["",", so good"]);
      if(w.re.test(w.col)){
        assert.equal(cue.parts.join(cue.answer).toLowerCase(),w.col.toLowerCase(),w.id);
      }else{
        const [x,y]=cue.answer.split(" ");
        assert.equal(cue.parts[0]+x+cue.parts[1]+y+cue.parts[2],w.col,w.id);
      }
    }
    if(story){
      const [text,q,a,b,why]=m.scene;
      stories.add(unit);
      const item=mr.inUnit(unit).find(o=>o.id===id);
      assert.equal(item.story,m.scene[5]||M.name(id));
      assert(!titles.has(item.story),item.story);titles.add(item.story);
      for(const w of [a,b])targets.add(w);
      assert(q.endsWith("?")&&why.length>20&&a!==b,id);
      for(const w of [a,b])assert(new RegExp("\\b"+w+"\\b","i").test(text),id+" "+w);
      mr.act.maisler();mr.act.maiscena();
      assert.equal(session.items.length,2);
      assert.equal(session.items[1].m,"ouvir");
      assert.deepEqual(session.items.map(x=>m.words.find(w=>w.s.id===x.id).en).sort(),[a,b].sort());
      assert.equal(session.from,"unidade");
    }
    d.cards={};d.M.done={};
    const progress=()=>mr.inUnit(unit).find(o=>o.id===id);
    assert.equal(progress().v,0);
    for(const w of m.words)d.cards[w.id]={lv:1};
    assert.equal(progress().v,.5);
    // Mesmo com as frases pendentes, a fila de cartões procura outro conjunto.
    assert.notEqual(mr.due([unit])?.id,id);
    voice=false;
    for(let k=0;k<n;k+=5){
      mr.act.maispratica();
      assert.equal(session.set,id);
      assert.equal(session.items.length,Math.min(n-k,5));
      for(const item of session.items){
        assert.equal(item.m,undefined);
        assert(!words.has(item.id),item.id);
        words.add(item.id);d.M.done[item.id]={ok:true,ts:1};
      }
    }
    assert.equal(progress().v,1);
    voice=true;
  }
  assert.equal(titles.size,142);assert.equal(targets.size,284);assert.equal(words.size,3550);assert.equal(units.size,58);assert.deepEqual(stories,units);
  d.cards={};d.M.done={};loaded=0;
  assert.equal(await mr.extra("c1",[]),undefined);assert.equal(loaded,0);
  d.cards={"m45:sun":{lv:1},"m45:moon":{lv:1},"m45:sky":{lv:0},"m67:mango":{lv:1}};
  d.M.done={"m45.S2":{ok:false,ts:1}};
  assert.equal((await mr.extra("c1",[])).id,"m45.S1");
  assert.equal(await mr.extra("c1",["m45.S1"]),undefined);
  console.log("PASS",titles.size,"leituras,",targets.size,"alvos,",words.size,"expressões e frases em rodadas sem repetição,",EnglishMoreSets.length,"conjuntos.");
})().catch(e=>{console.error(e);process.exitCode=1;});
