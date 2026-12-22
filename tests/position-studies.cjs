// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Automated admission rules for app/raw/position-studies.js. Legality, coherence between
// the three languages and plain player-facing wording are checked; teaching quality is not.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const {Chess}=require(process.env.CHESS_JS_PATH||path.join(__dirname,"../online/node_modules/chess.js"));

const MOVE=/(?<![\w-])(O-O-O|O-O|[KQRBN][a-h1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|[a-h]x[a-h][1-8](?:=[QRBN])?[+#]?|[a-h][18]=[QRBN][+#]?)(?![\w-])/g;
const SQUARE=/(?<![a-zA-Z0-9])[a-h][1-8](?![0-9])/g;
// Authoring apparatus, proof bookkeeping and internal identifiers never reach the player.
const INTERNAL=/testemunh|testigo|witness|neste universo|compromet|compromisso|rubrica|rubric|sintétic|sintétic|synthetic|hipotétic|hipotétic|hypothetic|pendente|pendiente|pending|avaliação independente|registr[eo] |lacuna|fixture|\bgate\b|\bautor(al|ia)\b|\bL[1-4]\b|\b[A-Z]{1,2}\d\d(\.|-)?[uv]?\d*\b|payload|history unknown|história unknown/i;
// Two or more moves written in a row, which can be replayed on the board.
const RUN=/(?:(?<![\w-])(?:O-O-O|O-O|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[+#]?(?![\w-])(?: |(?=[.,;:)?!])|$)){2,}/g;
const APPARATUS=/\bC[12]\b|[Aa]utoanális|[Ss]elf-analysis|[Aa]utoanálisis|[Pp]refix|[Pp]refij|\b[Uu]niversos?\b|\bUniverse\b|\buniverse\b|\b[Ff]olhas?\b|\b[Hh]ojas?\b|\bleaf\b|\b(?:the|these|both|two|all|their) leaves\b|\bleaves (?:differ|are)\b|\braiz\b|\braíz\b|\broot\b|\bcheque\b(?! de pago)/;
const LANGUAGES=["pt-BR","en","es"];

function load(fen) {
  try {const game=new Chess(); return game.load(fen)===false?null:game;} catch (_) {return null;}
}
function move(game,san) {
  try {return game.move(san)||null;} catch (_) {return null;}
}
function flipped(fen) {
  const parts=fen.split(" "); parts[1]=parts[1]==="w"?"b":"w"; parts[3]="-";
  return load(parts.join(" "));
}
const tokens=(text,pattern)=>[...text.matchAll(pattern)].map(match=>match[0]).sort();

/** Returns the reasons why a study cannot be shown; an empty list admits it. */
function problems(item) {
  const found=[];
  const root=load(item.fen);
  if (!root) return ["posição inválida"];
  if (!Array.isArray(item.lines)) return ["linhas ausentes"];
  const positions=[item.fen];
  for (const line of item.lines) {
    const game=load(item.fen);
    if (!Array.isArray(line)||!line.length) {found.push("linha vazia");continue;}
    for (const san of line) {
      if (!move(game,san)) {found.push("lance ilegal na linha: "+line.join(" "));break;}
      positions.push(game.fen());
    }
  }
  for (const text of [...(item.question||[]).slice(0,1),...(item.reason||[]).slice(0,1)]) {
    for (const [run] of String(text).matchAll(RUN)) {
      for (const start of [...positions]) {
        const game=load(start)&&(load(start).moves().some(san=>san.replace(/[+#]$/,"")===run.split(" ")[0].replace(/[+#]$/,""))?load(start):flipped(start));
        if (!game) continue;
        for (const san of run.trim().split(" ")) {
          if (!move(game,san)) break;
          positions.push(game.fen());
        }
      }
    }
  }
  const legal=new Set();
  for (const fen of positions) for (const game of [load(fen),flipped(fen)])
    if (game) for (const san of game.moves()) legal.add(san.replace(/[+#]$/,""));
  for (const field of ["title","question","reason"]) {
    if (!Array.isArray(item[field])||item[field].length!==3||!item[field].every(text=>typeof text==="string"&&text.trim()))
      {found.push("faltam idiomas em "+field);continue;}
    item[field].forEach((text,index)=>{
      if (INTERNAL.test(text)) found.push("linguagem interna em "+field+" "+LANGUAGES[index]+": "+text.match(INTERNAL)[0]);
      if (APPARATUS.test(text)) found.push("linguagem de autoria em "+field+" "+LANGUAGES[index]+": "+text.match(APPARATUS)[0]);
      if (field==="title") return;
      for (const token of tokens(text,MOVE))
        if (!legal.has(token.replace(/[+#]$/,""))) found.push("lance citado sem posição que o permita: "+token);
      for (const [pattern,what] of [[MOVE,"lances"],[SQUARE,"casas"]])
        if (index&&tokens(text,pattern).join()!==tokens(item[field][0],pattern).join())
          found.push(what+" diferentes em "+field+" "+LANGUAGES[index]);
    });
  }
  if (!found.length&&item.reason.some((text,index)=>item.question[index].includes(text))) found.push("resposta no enunciado");
  if (!found.length&&item.reason[0].length<40) found.push("explicação curta demais");
  return [...new Set(found)];
}

function studies() {
  const file=path.join(__dirname,"../app/raw/position-studies.js");
  const context={};
  vm.runInNewContext(fs.readFileSync(file,"utf8")+";this.data=POSITION_STUDIES;this.areas=POSITION_AREAS;",context);
  return JSON.parse(JSON.stringify({data:context.data,areas:context.areas}));
}

module.exports={problems,MOVE,SQUARE};

if (require.main===module) {
  const {data,areas}=studies();
  assert.ok(data.length>0);
  const rejected=data.map(item=>[item.id,problems(item)]).filter(([,list])=>list.length);
  assert.deepEqual(rejected,[]);
  assert.equal(new Set(data.map(item=>item.id)).size,data.length,"identificadores repetidos");
  assert.equal(new Set(data.map(item=>item.fen+item.question[0])).size,data.length,"estudos repetidos");
  for (const item of data) assert.ok(areas[item.area]?.length===3,"área sem nome: "+item.area);
  console.log("Estudos de posição: "+data.length+" admitidos, "+Object.keys(areas).length+" temas, três idiomas e linhas legais.");
}
