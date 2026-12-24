// SPDX-License-Identifier: AGPL-3.0-only
// Games written by other programs: comments, escaped lines, zeros in castling and long moves; and where the reading stopped.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=file=>fs.readFileSync(path.join(root,file),"utf8");
const html=read("app/index.html"),from=html.indexOf("var Chess = function");
const fill=(text,values={})=>text.replace(/\{(\w+)\}/g,(whole,key)=>values[key]??whole);
const box=vm.createContext({UI_MESSAGES:{},uiText:fill,shownError:(text,values)=>new Error(fill(text,values))});
vm.runInContext(html.slice(from,html.indexOf("</script>",from)).replace(/if \(typeof exports/g,"if (false&&typeof exports")+"\n"+read("app/core/pgn-reader.js")+
  "\n;globalThis.load=text=>{const chess=new Chess();pgnReader.load(chess,text);return [chess.history().join(' '),chess.header().Result||''];};",box);
const moves=text=>box.load(text)[0],stops=(text,message)=>assert.throws(()=>box.load(text),error=>message.test(error.message),text);
assert.equal(moves("1. e4 e5 2. Nf3 Nc6 *"),"e4 e5 Nf3 Nc6");
assert.equal(moves("1. e4 ; king pawn (not a variation {nor a comment\n1... e5 {a ; b} 2. Nf3 *"),"e4 e5 Nf3");
assert.equal(moves("% written by a program\n[Event \"x\"]\n[Result \"1-0\"]\n\n1. e4 e5\n% another line\n2. Nf3 1-0"),"e4 e5 Nf3");
assert.equal(moves("1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. 0-0 Be7 5. d3 0-0 *"),"e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Be7 d3 O-O");
assert.equal(moves("1. d4 d5 2. Nc3 Nc6 3. Bf4 Bf5 4. Qd2 Qd7 5. 0-0-0 0-0-0 *"),"d4 d5 Nc3 Nc6 Bf4 Bf5 Qd2 Qd7 O-O-O O-O-O");
assert.equal(moves("1. e2-e4 e7-e5 2. Ng1-f3 Nb8-c6 3. Bf1-b5 a7-a6 4. Bb5xc6 d7xc6 5. 0-0 *"),"e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O");
assert.equal(moves('[SetUp "1"]\n[FEN "8/P6k/8/8/8/8/7K/8 w - - 0 40"]\n\n40. a7-a8=Q *'),"a8=Q");
assert.equal(moves("1. e4 (1. d4 d5 (1... Nf6 2. c4)) 1... c5 $1 2. Nf3?! d6 !? 3. d4 cxd4 0-1"),"e4 c5 Nf3 d6 d4 cxd4");
assert.equal(moves("1.d4 d5 2.e4 dxe4 3.f4 exf3 e.p. *"),"d4 d5 e4 dxe4 f4 exf3");
stops("1. e4 e5 2. Nf3 Nc9 *",/lance 2 das pretas: Nc9/);
stops("1. 0-0 *",/lance 1 das brancas: 0-0/);
stops('[SetUp "1"]\n[FEN "8/P6k/8/8/8/8/7K/8 w - - 0 40"]\n\n40. a7-a8 *',/lance 40 das brancas/);
stops("",/partida válida/);stops("{only a comment} *",/partida válida/);
// A long hostile file stops quickly.
const start=Date.now();stops("("+"(".repeat(20000)+" 1. e4",/./);assert.ok(Date.now()-start<2000);
console.log("PGN: quatro formas aceitas, variações, posição própria e o lance em que parou.");
