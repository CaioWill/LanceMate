// SPDX-License-Identifier: AGPL-3.0-only
// O motor do próprio app joga as posições de livros, aulas, finais e diagnóstico.
// Regra: o lance que a lição ensina, e a resposta que ela aceita, não podem piorar a posição de quem joga.
// Na carta "mistake", o primeiro lance é o erro de propósito; os lances que o castigam também têm de ser bons.
// Uso: node tests/chess-lessons-engine.cjs [parte do título]   (APP=outra/pasta para conferir outra árvore)
"use strict";
const {spawn}=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const A=path.resolve(process.env.APP||path.join(__dirname,"../app")),only=process.argv[2],DEPTH=14,LOSS=8,WON=250; // com 2,5 peões ou mais depois do lance, a posição continua ganha
/* Lances mais fracos que a lição mostra de propósito. Cada um precisa dizer por quê. */
const MEANT=new Map(Object.entries(require("./chess-lessons-meant.json")));
const html=fs.readFileSync(A+"/index.html","utf8"),from=html.indexOf("var Chess = function("),X=vm.createContext({});
vm.runInContext(html.slice(from,html.indexOf("/* export Chess object",from))+";this.Chess=Chess",X);const Chess=X.Chess;
const load=(file,name)=>{const c=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(A+"/raw/"+file,"utf8")+`;this.OUT=${name}`,c);return JSON.parse(JSON.stringify(c.OUT));};
const all=[];
for(let i=1;i<7;i++)for(const b of JSON.parse(fs.readFileSync(A+`/raw/book-${i}.json`,"utf8")))for(const c of b.chapters)all.push([`Livro ${i} · ${c.title[0]}`,c.cards]);
for(const e of JSON.parse(fs.readFileSync(A+"/raw/endings.json","utf8")))all.push(["Final · "+e.title[0],e.cards]);
for(const e of load("lessons.js","STUDY_LESSONS"))all.push(["Aula · "+e.title[0],e.cards]);
all.push(["Diagnóstico",load("diagnostic.js","DIAGNOSTIC_TASKS").map(t=>({k:"ask",fen:t.fen,ok:Object.fromEntries(t.solutions.map(s=>[s,""]))}))]);
const engine=spawn(process.execPath,[A+"/runtime/stockfish-19-lite-single.js"],{stdio:["pipe","pipe","ignore"]});
let rest="",lines=[],wake=null;
engine.stdout.on("data",d=>{rest+=d;let k;while((k=rest.indexOf("\n"))>=0){const l=rest.slice(0,k).trim();rest=rest.slice(k+1);lines.push(l);if(/^(bestmove|readyok)/.test(l)&&wake){const w=wake,o=lines;wake=null;lines=[];w(o);}}});
const ask=s=>new Promise(r=>{wake=r;engine.stdin.write(s+"\n");}),seen=new Map();
/* a conta é sempre de quem está na vez */
async function score(fen){
  if(seen.has(fen))return seen.get(fen);
  const g=new Chess(fen);let v;
  if(!g.moves().length)v=g.in_checkmate()?-1e5:0;
  else for(const l of await ask(`ucinewgame\nposition fen ${fen}\ngo depth ${DEPTH}`)){const m=l.match(/score (cp|mate) (-?\d+)(?! (?:upper|lower))/);if(m)v=m[1]==="cp"?+m[2]:(m[2]>0?1e5:-1e5)-100*m[2];}
  seen.set(fen,v);return v;
}
const chance=c=>100/(1+Math.exp(-.00368208*Math.max(-1000,Math.min(1000,c))));
(async()=>{
  await ask("uci\nisready");const wrong=[],used=new Set();let n=0;
  const check=async(where,fen,san)=>{
    const g=new Chess(fen);assert(g.move(san,{sloppy:true}),where+": lance proibido "+san);n++;
    const before=await score(fen),after=-(await score(g.fen())),lost=chance(before)-chance(after);
    if(lost<LOSS||after>=WON)return;const key=fen.split(" ").slice(0,2).join(" ")+" "+san;
    if(MEANT.has(key))used.add(key);else wrong.push(`${where}: ${san} piora de ${(before/100).toFixed(1)} para ${(after/100).toFixed(1)} | ${key}`);
  };
  for(const [name,cards] of all){if(only&&!name.includes(only))continue;for(const [i,c] of cards.entries()){
    const where=`${name}, parte ${i+1}`,g=new Chess(c.fen);let first=c.k==="mistake";
    for(const [step] of c.moves||[])for(const san of step.split(" ")){if(!first)await check(where,g.fen(),san);first=false;assert(g.move(san,{sloppy:true}),where+": lance proibido "+san);}
    if(c.k==="ask")for(const san of Object.keys(c.ok||{}))await check(where,c.fen,san);
  }}
  engine.kill();
  if(process.env.LISTA)console.log(wrong.join("\n"));
  assert.deepEqual(wrong,[],"lição que ensina um lance ruim");
  if(!only&&!process.env.APP)assert.deepEqual([...MEANT.keys()].filter(k=>!used.has(k)),[],"exceção que já não é usada");
  console.log(`Lições de xadrez no motor: aprovado. ${n} lances conferidos.`);
})().catch(e=>{engine.kill();console.error(e.message);process.exit(1);});
