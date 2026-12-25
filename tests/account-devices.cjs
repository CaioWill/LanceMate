// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Aparelhos e uma conta de faz de conta, para os testes da junção: sem rede e sem tela.
const assert=require("node:assert/strict"),{readFileSync}=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const M=require("../app/core/account-merge.js");
const box={record:x=>x!==null&&typeof x==="object"&&!Array.isArray(x),DAY:864e5,structuredClone,window:{addEventListener(){}},document:{addEventListener(){}},console};vm.createContext(box);
const source=readFileSync(path.join(__dirname,"../app/core/puzzle-library.js"),"utf8");
const progress=readFileSync(path.join(__dirname,"../app/core/progress.js"),"utf8");
vm.runInContext(progress.slice(progress.indexOf("const PUZZLE_THEMES"),progress.indexOf("function puzzleHintText"))+"\n"+source.slice(source.indexOf("*/")+2)+"\nglobalThis.tools={list:puzzleResultList,get:puzzleResult,drop:forgetPackedPuzzle,compact:compactPuzzleResults};",box);
const tools=box.tools,plain=x=>JSON.parse(JSON.stringify(x));
let clock=Date.UTC(2026,11,25,12),serial=0;
const rng=seed=>()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
const id=n=>String(n).padStart(32,"0");
const blank=()=>({games:[],notebook:[],repertoire:[],lc:{ver:0,pr:0,pv:0},library:{},puzzles:{},chess:null,choices:{},times:{},lessons:{},marks:{},rates:{}});
const cloud=()=>({doc:blank(),revision:0});
/* skew: quanto o relógio deste aparelho está errado */
class Device{
  constructor(name,skew=0){Object.assign(this,{name,skew,doc:blank(),seen:{},language:"pt-BR"});}
  now(){return clock+this.skew;}
  play(points,extra={}){const c=this.doc.chess??{n:0,me:500};this.doc.chess={n:c.n+1,me:Math.max(100,c.me+points)};const g={playedAt:this.now(),m:"bot",mv:["e4","e5","Nf3"],c:"w",r:"Empate",variant:"bot",fav:0,dl:points,ratingAfter:{...this.doc.chess},s:++serial,...extra};g.mv=[...g.mv,"#"+serial];this.doc.games.unshift(g);return M.gameId(g);}
  game(gid){return this.doc.games.find(g=>M.gameId(g)===gid);}
  drop(gid){this.doc.games=this.doc.games.filter(g=>M.gameId(g)!==gid);this.doc.marks.g={...this.doc.marks.g,[gid]:M.after(Math.abs(this.doc.marks.g?.[gid]??0),this.now())};}
  note(gid,ply,text){const g=this.game(gid);g.notes={...g.notes};if(text)g.notes[ply]=text;else delete g.notes[ply];}
  puzzle(pid,ok,points){const p=this.doc.puzzles;p.results??={};const had=tools.get(p,pid);if(!had)p.rating=(p.rating??1000)+points;tools.drop(p,pid);p.results[pid]={solved:had?.solved??ok,solvedAt:had?had.solvedAt:ok?this.now():undefined,at:this.now(),theme:"mate",step:ok?1:-1,due:this.now()+(ok?4*864e5:6e5)};tools.compact(p);}
  write(nid,text){const old=this.doc.notebook.find(x=>x.id===nid);const x={id:nid,fen:"8/8/8/8/8/8/8/K1k5 w - - 0 1",title:"T"+nid.slice(-3),note:text,question:"",updatedAt:M.after(old?.updatedAt,this.now())};this.doc.notebook=[x,...this.doc.notebook.filter(y=>y.id!==nid)];}
  erase(nid){const x=this.doc.notebook.find(y=>y.id===nid);if(!x)return;this.doc.notebook=this.doc.notebook.filter(y=>y!==x);this.doc.marks.i={...this.doc.marks.i,[nid]:[M.after(this.doc.marks.i?.[nid]?.[0],this.now()),M.mark(x)]};}
  choose(k,v){this.doc.choices[k]=v;}
  stamp(){this.doc.times=M.stampChoices(this.doc.choices,this.doc.times,this.seen.c??{},this.now());}
  merge(copy){this.stamp();return M.join(this.doc,copy,this.seen,{now:this.now(),device:this.name,language:this.language,tools});}
  keep(got){const {games,...rest}=got.local;let list=this.doc.games.filter(g=>!games.remove.includes(g));for(const [g,entries] of games.change){const i=list.indexOf(g),{notes,drills,mateAttempts,...bare}=g,next={...bare};for(const [k,v] of Object.entries(entries)){const [l,...r]=k.split("."),f={n:"notes",d:"drills",m:"mateAttempts"}[l];if(f)(next[f]??={})[r.join(".")]=v;else next[k]=v;}list[i]=next;}
    list=[...list,...games.add].sort((a,b)=>b.playedAt-a.playedAt);this.doc=plain({...rest,games:list});this.seen=plain(got.seen);}
  /* fall: "answer" grava na conta e cai antes da resposta; "send" só envia, sem receber */
  sync(account,fall){
    const got=this.merge(plain(account.doc)),send=()=>{if(got.moved.games||got.moved.rest.length){account.doc=plain(got.account);account.revision++;return true;}return false;};
    if(fall==="answer"||fall==="send"){Object.assign(this.doc,plain(got.hold));send();return true;}
    this.keep(got);return send()||got.changed.length>0;
  }
}
const settle=(account,devices,most=6)=>{for(let i=1;i<=most;i++)if(!devices.map(d=>d.sync(account)).some(Boolean))return i;assert.fail("não para de se corrigir: "+devices.map(d=>JSON.stringify(d.merge(plain(account.doc)).moved)));};
const view=d=>({games:d.doc.games.map(g=>[M.gameId(g),Object.fromEntries(Object.entries({n:g.notes,d:g.drills,f:g.fav||0}).filter(([,v])=>v&&Object.keys(v).length!==0||v===1))]).sort((a,b)=>a[0]<b[0]?-1:1),notebook:d.doc.notebook,repertoire:[...d.doc.repertoire].sort((a,b)=>a.id<b.id?-1:1).map(x=>({...x,lines:[...x.lines].sort((a,b)=>a.id<b.id?-1:1)})),lc:d.doc.lc,library:d.doc.library,lessons:d.doc.lessons,choices:d.doc.choices,chess:d.doc.chess,puzzles:[...tools.list(d.doc.puzzles)].map(([k,x])=>[k,x.solved,x.step,Math.floor(x.due/864e5)]).sort(),rating:d.doc.puzzles.rating});
const equal=(...devices)=>{for(const d of devices.slice(1))assert.deepEqual(plain(view(d)),plain(view(devices[0])),d.name+" e "+devices[0].name);};
const tick=(ms=6e4)=>{clock+=ms;};
module.exports={M,tools,plain,rng,id,blank,cloud,Device,settle,view,equal,tick,now:()=>clock};
