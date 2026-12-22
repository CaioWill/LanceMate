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
const INTERNAL=/testemunh|testigo|witness|neste universo|compromet|compromisso|rubrica|rubric|sintétic|sintétic|synthetic|hipotétic|hipotétic|hypothetic|pendente|pendiente|pending|avaliação independente|registr[eo] |lacuna|fixture|\bgate\b|\bautor(al|ia)\b|\bL[1-4]\b|\b[A-Z]{1,2}\d\d(\.|-)?[uv]?\d*\b|payload|history unknown|história unknown|\bcorpus\b|dossi[eê]r?\b|dosier|\bWDL\b|\bFEN\b|isGameOver|\bEP\b|predicad|\bpredicate|ragchess|candidatos indicados|listed candidates|assessment|inédit|exposição (?:instrucional|conhecida)|known (?:instructional )?exposure|certific|certify|horizonte|\bhorizon\b|semilance|medias? jugadas? examin|contadores editoriais|editorial counters|contadores editoriales|\bteto ilustrativo\b/i;
// "Peões pendentes" is the Portuguese name of hanging pawns, not an unfinished task.
const playerText=text=>text.replace(/peões pendentes/gi,"peões");
const ILLEGAL=/ilega(?:l|is|les)|illegal/i;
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

const bare=san=>san.replace(/[+#]$/,"");
const board=game=>game.fen().split(" ").slice(0,4).join(" ");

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
  // Moves played before the diagram: each order must be legal and reach exactly this position.
  for (const line of item.before||[]) {
    const game=new Chess(), reached=[game.fen()];
    let broken=false;
    for (const san of line) {
      if (!move(game,san)) {found.push("lance ilegal na ordem anterior: "+line.join(" "));broken=true;break;}
      reached.push(game.fen());
    }
    if (broken) continue;
    if (board(game)!==board(root)) {found.push("a ordem anterior não chega ao diagrama: "+line.join(" "));continue;}
    positions.push(...reached);
  }
  // A move shown as impossible must really be impossible after the legal moves before it,
  // and every language has to say so.
  const impossible=new Set();
  for (const line of item.illegal||[]) {
    const game=load(item.fen), last=line[line.length-1];
    if (!line.length||line.slice(0,-1).some(san=>{const done=move(game,san);if(done)positions.push(game.fen());return !done;}))
      {found.push("sequência inválida antes do lance impossível: "+line.join(" "));continue;}
    if (game.moves().some(san=>bare(san)===bare(last))||move(game,last)) {found.push("lance dito impossível é legal: "+line.join(" "));continue;}
    impossible.add(bare(last));
    LANGUAGES.forEach((language,index)=>{
      const text=(item.question?.[index]||"")+" "+(item.reason?.[index]||"");
      const cited=/^[a-h][1-8]$/.test(last)?tokens(text,SQUARE):tokens(text,MOVE);
      if (!ILLEGAL.test(text)||!cited.some(san=>bare(san)===bare(last))) found.push("lance impossível sem aviso em "+language+": "+last);
    });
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
  for (const san of impossible) legal.add(san);
  for (const field of ["title","question","reason"]) {
    if (!Array.isArray(item[field])||item[field].length!==3||!item[field].every(text=>typeof text==="string"&&text.trim()))
      {found.push("faltam idiomas em "+field);continue;}
    item[field].forEach((raw,index)=>{
      const text=playerText(raw);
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
