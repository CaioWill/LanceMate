/* SPDX-License-Identifier: AGPL-3.0-only */
const {spawn}=require("node:child_process");
const {createInterface}=require("node:readline");
const {verifiedStockfish}=require("./stockfish-package.cjs");

function validFen(fen) {
  if (typeof fen!=="string"||fen.length>100||/[^a-zA-Z0-9 /-]/.test(fen)) return false;
  if (!/^[prnbqkPRNBQK1-8]+(?:\/[prnbqkPRNBQK1-8]+){7} [wb] (?:-|K?Q?k?q?) (?:-|[a-h][36]) \d{1,6} [1-9]\d{0,5}$/.test(fen)) return false;
  const [placement,side,rights,ep]=fen.split(" ");
  if (!rights||/[pP]/.test(placement.split("/").filter((_,i)=>i===0||i===7).join(""))) return false;
  if (ep!=="-"&&ep[1]!== (side==="w"?"6":"3")) return false;
  const ranks=placement.split("/");
  const board=ranks.map(rank=>rank.replace(/[1-8]/g,n=>".".repeat(Number(n))));
  if (board.some(rank=>rank.length!==8)) return false;
  const pieces=board.join("");
  if ((pieces.match(/[Kk]/g)||[]).length!==2||!pieces.includes("K")||!pieces.includes("k")) return false;
  if (/[A-Z]{17}/.test(pieces.replace(/[^A-Z]/g,""))||/[a-z]{17}/.test(pieces.replace(/[^a-z]/g,""))) return false;
  const castling={K:[7,7,"K","R"],Q:[7,0,"K","R"],k:[0,7,"k","r"],q:[0,0,"k","r"]};
  return rights==="-"||[...rights].every(right=>{
    const [rank,file,king,rook]=castling[right];
    return board[rank][4]===king&&board[rank][file]===rook;
  });
}

async function analyzePosition(engineDir,fen,signal) {
  if (!validFen(fen)) throw new Error("Posição inválida para o motor nativo.");
  const bounded=AbortSignal.any([signal,AbortSignal.timeout(25000)]);
  const binary=await verifiedStockfish(engineDir,bounded);
  bounded.throwIfAborted();
  const child=spawn(binary,[],{stdio:["pipe","pipe","ignore"],env:{LANG:"C"},signal:bounded});
  try {
    return await new Promise((resolve,reject)=>{
      const output=createInterface({input:child.stdout});
      const lines=[];
      let phase="uci";
      child.once("error",reject);
      child.stdin.once("error",reject);
      child.once("close",()=>reject(new Error("O motor nativo encerrou a busca.")));
      output.on("line",line=>{
        if (line.length>4096||lines.length>500) return reject(new Error("Resposta do motor acima do limite."));
        if (phase==="uci"&&line==="uciok") {
          phase="ready";
          child.stdin.write("setoption name Threads value 1\nsetoption name Hash value 16\nsetoption name MultiPV value 3\nsetoption name UCI_ShowWDL value true\nisready\n");
        } else if (phase==="ready"&&line==="readyok") {
          phase="search";
          child.stdin.write("position fen "+fen+"\ngo nodes 550000\n");
        } else if (phase==="search"&&line.startsWith("info depth ")) {
          lines.push(line);
        } else if (phase==="search"&&line.startsWith("bestmove ")) {
          resolve({lines,best:line.split(" ")[1]});
        }
      });
      child.stdin.write("uci\n");
    });
  } finally {
    child.kill();
  }
}

module.exports={analyzePosition};
