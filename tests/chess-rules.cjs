// SPDX-License-Identifier: AGPL-3.0-only
/* The rules of the game against the published counts of legal positions (perft), move by move: castling, en passant, promotion, pins and
   checks. And what ends a game. node tests/chess-rules.cjs */
const assert=require("node:assert/strict"),{Chess}=require("../tools/chess-rules.cjs");
const count=(g,depth)=>{const list=g.moves({verbose:true});if(depth===1)return list.length;let n=0;for(const m of list){assert(g.move({from:m.from,to:m.to,promotion:m.promotion}),JSON.stringify(m));n+=count(g,depth-1);g.undo();}return n;};
// chessprogramming.org/Perft_Results
const KNOWN=[["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",[20,400,8902]],
  ["r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",[48,2039]],
  ["8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",[14,191,2812]],
  ["r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1",[6,264,9467]],
  ["r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1",[6,264,9467]],
  ["rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8",[44,1486]],
  ["r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10",[46,2079]]];
let total=0;
for(const [fen,wanted] of KNOWN)wanted.forEach((n,i)=>{const g=new Chess(fen),before=g.fen();assert.equal(count(g,i+1),n,fen+" depth "+(i+1));assert.equal(g.fen(),before,"undo gives the position back");total+=n;});
const end=fen=>{const g=new Chess(fen);return [g.in_checkmate(),g.in_stalemate(),g.insufficient_material(),g.game_over()].map(Number).join("");};
assert.equal(end("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3"),"1001","checkmate");
assert.equal(end("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"),"0101","stalemate");
for(const [fen,dead] of [["8/8/8/4k3/8/8/8/4K3 w - - 0 1",1],["8/8/8/4k3/8/8/8/3BK3 w - - 0 1",1],["8/8/8/4k3/8/8/8/3NK3 w - - 0 1",1],["8/8/8/4k3/8/8/8/3RK3 w - - 0 1",0],["8/8/8/4k3/8/8/4P3/4K3 w - - 0 1",0],["8/8/8/4k3/8/8/8/2NNK3 w - - 0 1",0]])
  assert.equal(new Chess(fen).insufficient_material(),Boolean(dead),fen);
{const g=new Chess();for(const m of ["Nf3","Nf6","Ng1","Ng8","Nf3","Nf6","Ng1"])g.move(m);assert.equal(g.in_threefold_repetition(),false);g.move("Ng8");assert.equal(g.in_threefold_repetition(),true);}
{const g=new Chess("7k/8/8/8/8/8/R7/K7 w - - 99 80");assert.equal(g.in_draw(),false);g.move("Rb2");assert.equal(g.in_draw(),true,"fifty moves");}
console.log("Regras de xadrez: "+total+" posições iguais à contagem publicada, e os fins de partida.");
