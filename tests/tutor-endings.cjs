// SPDX-License-Identifier: AGPL-3.0-only
// Exercise the same legal moves and explanatory code used in review and the notebook.
// Engine judgements here isolate presentation. Real full analysis is covered in the browser.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=file=>fs.readFileSync(path.join(__dirname,"../app",file),"utf8");
const html=read("index.html");
function fragment(start,end) {
  const i=html.indexOf(start),j=html.indexOf(end,i+start.length);
  assert(i>=0&&j>i,start);
  return html.slice(i,j);
}
const context=vm.createContext({});
vm.runInContext([
  fragment("var Chess = function(","/* export Chess object"),
  fragment("const PT={","function snd("),
  fragment("function moveCode(","\n"),fragment("const escapeHTML =","\n"),
  fragment("function fmt(cp)","function summary()"),
  read("core/engines.js").split("\n").find(line=>line.startsWith("const STOCKFISH_SOURCE =")),
  read("raw/endgame-translations.js"),read("core/i18n.js"),read("core/tutor.js"),
  fragment("const CHANCE=","\nfunction "),
  fragment("const TIPS =","function validAnalysis(")
].join("\n"),context);
const {Chess,explainMove,tutorEvidence,tutorPlan,tutorDirectOpposition,tutorOppositionOpportunity}=context;
const source=vm.runInContext("STOCKFISH_SOURCE",context);
const empty="8/4k3/8/8/4K3/8/4P3/8 w - - 0 1";
const occupied="8/4k3/4P3/8/4K3/8/8/8 w - - 0 1";
const lastPawn="8/4k3/8/4p3/3K4/8/8/8 w - - 0 1";
const stalemate="7k/5K2/8/6P1/8/8/8/8 w - - 0 1";
const judgment={source,san:"Kd4",b:{from:"e4",to:"e5",san:"Re5"},cls:4,actual:[],bestLine:[],theme:"opening",provisional:false};
function plan(fen,san){
  const before=new Chess(fen),after=new Chess(fen),m=after.move(san);
  assert(m&&!before.game_over(),fen+" "+san);
  const end=after.fen(),value=tutorPlan(before,after,m);
  assert.equal(before.fen(),fen);assert.equal(after.fen(),end);
  return value;
}
for(const [lang,material,stale,mate,against] of [
  ["pt-BR",/material insuficiente/,/afogamento/,/Xeque-mate/,/Compare com Rg6/],
  ["en",/insufficient material/,/stalemate/,/Checkmate/,/Compare with Kg6/],
  ["es",/material insuficiente/,/ahogado/,/Jaque mate/,/Compara con Rg6/]
]){
  vm.runInContext("uiLanguage="+JSON.stringify(lang),context);
  const final=plan(lastPawn,"Kxe5");assert.match(final,material);
  assert.equal(explainMove(lastPawn,{...judgment,cls:1,san:"Kxe5",gain:100,b:{san:"Rxe5"}}),final);
  assert.match(plan("8/4k3/8/4p3/3K4/8/B7/8 w - - 0 1","Kxe5"),material);
  const draw=plan(stalemate,"g6");assert.match(draw,stale);
  const error={...judgment,san:"g6",cls:6,b:{from:"f7",to:"g6",san:"Rg6"},bestLine:["Rg6","Rg8"]};
  const line=explainMove(stalemate,error);
  assert(line.startsWith(draw));assert.match(line,against);
  assert(!line.includes(vm.runInContext("uiText(TIPS.opening)",context)));
  const provisional={...error,provisional:true,cls:null};
  assert(explainMove(stalemate,provisional).includes(draw));
  assert(!explainMove(stalemate,provisional).match(against));
  const checkmate="7k/5K2/6Q1/8/8/8/8/8 w - - 0 1";
  assert.match(explainMove(checkmate,{san:"Qg7#"}),mate);
  assert.match(plan(checkmate,"Qg7#"),mate);
  assert.match(plan(empty,"Ke5"),/oposi|opposi/i);
  assert.equal(plan(occupied,"Ke5"),"");
  assert.equal(plan("8/8/8/5Pk1/4K3/8/8/8 w - - 0 1","Ke5"),"");
  assert.equal(plan("8/8/8/4k3/8/4p3/4K3/8 b - - 0 1","Ke4"),"");
  for(const [fen,expected] of [[empty,true],[occupied,false]]){
    const pos=new Chess(fen);
    assert.equal(tutorOppositionOpportunity(pos,judgment),expected);
    assert.equal(tutorOppositionOpportunity(pos,{...judgment,provisional:true}),false);
    assert.equal(pos.fen(),fen);
    assert.equal(!!tutorEvidence(fen,judgment).alternative,expected);
  }
  console.log(lang,"material, stalemate, comparison, mate, opposition and provisional feedback OK");
}
vm.runInContext('uiLanguage="pt-BR"',context);
assert.match(plan("4k3/5r2/8/5N2/8/8/8/4K3 w - - 0 1","Nd6+"),/xeque de d6 e também ataca a torre em f7/);
assert.equal(plan("4k3/5q2/8/8/4N3/8/8/4R1K1 w - - 0 1","Ng5+"),"");
assert.match(plan("4k3/8/4p3/3P4/8/8/8/4K3 w - - 0 1","dxe6"),/cria um peão passado em e6/);
assert.doesNotMatch(plan("4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1","e4"),/peão passado/);
assert.match(plan("4k3/7p/8/8/P7/8/8/R3K3 w - - 0 1","Rb1"),/coluna “b”, livre de peões/);
assert.match(plan(new Chess().fen(),"e4"),/controla d5 e f5/);
console.log("fork, discovered check, passed pawn, en passant, open file and centre OK");
// Pure geometry over all directed pairs of distinct squares. This is not
// a claim that every pair or pawn placement is a legal game position.
let pairs=0,blocked=0,free=0;
for(const side of ["w","b"])for(let i=0;i<64;i++)for(let j=0;j<64;j++){
  if(i===j)continue;
  const board=Array.from({length:8},()=>Array(8).fill(null));
  const x=i%8,y=i>>3,u=j%8,v=j>>3,square="abcdefgh"[x]+(8-y);
  board[y][x]={type:"k",color:side==="w"?"b":"w"};
  board[v][u]={type:"k",color:side};
  const opposing=(x===u||y===v)&&Math.abs(i-j)===(x===u?16:2);
  assert.equal(tutorDirectOpposition(board,square,side),opposing);
  pairs++;
  if(!opposing)continue;
  free++;
  for(const color of ["w","b"]){
    board[(v+y)/2][(u+x)/2]={type:"p",color};
    assert.equal(tutorDirectOpposition(board,square,side),false);blocked++;
  }
}
console.log({pairs,free,blocked});
