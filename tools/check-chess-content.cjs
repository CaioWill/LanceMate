// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Fails on: illegal move, invalid FEN, wrong solution, repeated id/position/text, missing language,
// different moves between languages, tutor link to nothing, file outside the offline lists.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {Chess,root,html}=require("./chess-rules.cjs");
const problems=[],table=[];
const problem=text=>problems.push(text);
const app=file=>path.join(root,"app",file),read=file=>fs.readFileSync(app(file),"utf8");
const kb=files=>Math.round(files.reduce((sum,file)=>sum+fs.statSync(app(file)).size,0)/1024);

/* Puzzles */
const bands=[1,2,3,4,5,6].map(n=>"raw/puzzles-"+n+".json");
{
  const ids=new Set(),positions=new Map(),themes=new Map(),source=read("core/puzzle-library.js");
  let count=0;
  bands.forEach(file=>{
    for (const line of JSON.parse(read(file))) {
      const parts=line.split(" "),[id,a,b,c,d,moves,rating,tags]=parts,fen=[a,b,c,d,"0 1"].join(" ");
      count++;
      if (parts.length!==8||!/^[\w]{5}$/.test(id)) {problem("puzzle mal formado: "+line);continue;}
      if (ids.has(id)) problem("puzzle repetido: "+id);
      ids.add(id);
      if (positions.has(fen)) problem("mesma posição em "+id+" e "+positions.get(fen));
      positions.set(fen,id);
      if (!(rating>=500&&rating<=2700)) problem("nível fora da faixa: "+id);
      const board=new Chess();
      if (!board.load(fen)) {problem("FEN inválido: "+id);continue;}
      const list=moves.match(/[a-h][1-8][a-h][1-8][qrn]?/g)??[];
      if (list.join("")!==moves||list.length%2!==1) problem("solução mal formada: "+id);
      for (const uci of list) if (!board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]})) {problem("lance ilegal em "+id+": "+uci);break;}
      themes.set(tags[0],(themes.get(tags[0])??0)+1);
      if (/[aqr]/.test(tags[0])&&!board.in_checkmate()) problem("mate que não é mate: "+id);
    }
  });
  if (Number(/PUZZLE_LIBRARY_COUNT=(\d+)/.exec(source)?.[1])!==count) problem("PUZZLE_LIBRARY_COUNT não bate com os arquivos");
  if (count<10000) problem("menos de 10.000 puzzles");
  if (themes.size<20) problem("menos de 20 temas");
  table.push(["Puzzles",count,themes.size+" temas; o menor tem "+Math.min(...themes.values())+"; "+kb(bands)+" KB"]);
}

/* Guided studies: endings, books and openings share the same cards (see content/README.md) */
const LANGUAGES=["pt","en","es"],seenText=LANGUAGES.map(()=>new Map()),EMPTY=/boa jogada|bom lance|melhora a posição|good move|improves the position|buena jugada|mejora la posición/i;
function checkText(parts,where,{unique=true}={}) {
  if (!Array.isArray(parts)||parts.length!==3||parts.some(part=>typeof part!=="string"||!part.trim())) return problem("falta idioma em "+where);
  const tokens=parts.map(part=>(part.match(/\{[^}]+\}/g)??[]).sort().join());
  if (new Set(tokens).size!==1) problem("lances diferentes entre idiomas em "+where+": "+tokens.join(" / "));
  if (parts[0].length>24&&(parts[0]===parts[1]||parts[1]===parts[2]||parts[0]===parts[2])) problem("texto igual em dois idiomas em "+where);
  parts.forEach((part,index)=>{
    const words=part.replace(/\{[^}]+\}/g,"");
    if (/\b(?:[KQRBNDTAC]x?[a-h][1-8]|[a-h]x[a-h][1-8]|O-O)/.test(words)) problem("lance fora das chaves em "+where+" ("+LANGUAGES[index]+"): "+words.slice(0,70));
    if (EMPTY.test(part)) problem("comentário vazio em "+where+": "+part.slice(0,70));
    if (!unique||part.length<=24) return;
    if (seenText[index].has(part)) problem("texto repetido em "+where+" e "+seenText[index].get(part)+": "+part.slice(0,60));
    else seenText[index].set(part,where);
  });
}
// Notation tokens must be legal at some point of the card.
function checkCard(card,where,positions) {
  const board=new Chess();
  if (!board.load(card.fen)) return problem("FEN inválido em "+where);
  if (board.game_over()&&card.k!=="read") problem("posição já terminada em "+where);
  for (const key of ["text","hint","other"]) if (card[key]) checkText(card[key],where+" "+key);
  if (!card.text&&card.k!=="mistake") problem("sem explicação em "+where);
  for (const [index,[line,text]] of (card.moves??[]).entries()) {
    for (const san of line.split(" ")) if (board.move(san)?.san!==san) return problem("lance ilegal em "+where+": "+san);
    if (text) checkText(text,where+" lance "+(index+1));
  }
  if (card.k==="ask") {
    const legal=new Set(new Chess(card.fen).moves()),right=Object.keys(card.ok??{});
    if (!right.length||!card.hint||!card.other&&[...legal].some(san=>!card.ok[san]&&!card.no?.[san])) problem("exercício incompleto em "+where);
    for (const list of ["ok","no"]) {
      const shared=new Set();
      for (const [san,text] of Object.entries(card[list]??{})) {
        if (!legal.has(san)) problem("resposta ilegal em "+where+": "+san);
        if (list==="no"&&right.includes(san)) problem("resposta certa e errada em "+where+": "+san);
        if (!shared.has(text[0])) checkText(text,where+" "+san);
        shared.add(text[0]);
      }
    }
    const key=card.fen.split(" ").slice(0,4).join(" ");
    if (positions.has(key)) problem("exercício repetido em "+where+" e "+positions.get(key));
    positions.set(key,where);
  }
}
const load=name=>fs.existsSync(app("raw/"+name+".json"))?JSON.parse(read("raw/"+name+".json")):null;
const askPositions=new Map();
{
  const items=load("endings"),ids=new Set(items.map(item=>item.id));
  if (ids.size!==items.length) problem("final com ID repetido");
  for (const id of ["torre","dama","oposicao","quadrado","lucena","philidor","bispo-canto","bispos","bispos-opostos","cavalo-canto","cavalo-sacrificio"]) if (!ids.has(id)) problem("final antigo sumiu: "+id);
  for (const item of items) {
    const where="final "+item.id;
    checkText(item.title,where,{unique:true}); checkText(item.goal,where+" objetivo");
    const kinds=item.cards.map(card=>card.k);
    for (const kind of ["read","play","mistake","ask"]) if (!kinds.includes(kind)) problem(where+" sem parte "+kind);
    item.cards.forEach((card,index)=>checkCard(card,where+" parte "+(index+1),askPositions));
  }
  const study=read("core/study.js");
  for (const [,id] of study.matchAll(/study:"([\w-]+)"/g)) if (!ids.has(id)) problem("ligação para final que não existe: "+id);
  table.push(["Finais",items.length,items.reduce((sum,item)=>sum+item.cards.length,0)+" partes; "+kb(["raw/endings.json"])+" KB"]);
}

/* Lessons: 5 published in raw/curriculum.js and the ones of content/lessons-*.txt */
{
  const source=vm.createContext({});
  vm.runInContext(read("raw/curriculum.js")+"\n"+read("raw/lessons.js")+"\nglobalThis.old=[OPPOSITION_LESSON,SQUARE_RULE_LESSON,LUCENA_LESSON,PHILIDOR_LESSON,MATE_CALCULATION_LESSON];globalThis.items=STUDY_LESSONS;",source);
  const items=JSON.parse(JSON.stringify(source.items)),published=["king-pawn-opposition","pawn-square","lucena-bridge","philidor-third-rank","mate-two-calculation"];
  const ids=new Set(published.concat(items.map(item=>item.id)));
  if (ids.size!==published.length+items.length) problem("aula com ID repetido");
  const curriculum=read("core/curriculum.js"),screen=read("core/lessons.js");
  for (const id of published) if (!curriculum.includes('"'+id+'"')) problem("aula antiga sumiu: "+id);
  for (const lesson of JSON.parse(JSON.stringify(source.old))) for (const stage of ["practice","transfer","recall"]) {
    const {fen,solutions}=lesson[stage],legal=new Chess(fen).moves();
    for (const san of solutions??[]) if (!legal.includes(san)) problem("resposta ilegal em aula antiga: "+san);
  }
  for (const item of items) {
    const where="aula "+item.id;
    checkText(item.title,where); checkText(item.goal,where+" objetivo");
    if (item.cards.map(card=>card.k).join()!=="read,read,ask,ask,ask") problem(where+" fora do formato");
    if (!item.cards[0].moves?.length) problem(where+" sem lances no exemplo");
    if (new Set(item.cards.slice(2).map(card=>card.fen)).size!==3) problem(where+" repete a posição do exercício");
    item.cards.forEach((card,index)=>checkCard(card,where+" parte "+(index+1),askPositions));
  }
  const path=[...screen.slice(screen.indexOf("const LESSON_PATH="),screen.indexOf("const lessonOrder")).matchAll(/"([a-z]+(?:-[a-z]+)+)"/g)].map(match=>match[1]);
  if (path.length!==ids.size||path.some(id=>!ids.has(id))||new Set(path).size!==path.length) problem("o caminho das aulas não tem cada aula uma vez");
  if (ids.size<20) problem("menos de 20 aulas: "+ids.size);
  table.push(["Aulas",ids.size,ids.size*5+" partes; "+kb(["raw/curriculum.js","raw/lessons.js"])+" KB"]);
}

/* Openings */
{
  // Saved progress uses "opening id:line number": the lines published before may grow, never move.
  const PUBLISHED={sic:"v8Nc3 v8Nc3 v8Nc3 o2c3 o4Bb5+",caro:"v8Ng3 o4e5 o4exd5",gdr:"v8e3 o6cxd5 v3dxc4 v3c6",ita:"o5Nf6 v6b4",lon:"v9Nc6 o1Nf6",
    esp:"v9Be7 o5Nf6",fra:"o4e5 o4exd5 v4Nc3",esc:"v3Nf6 v5Qd6",ind:"v10Be2 o8f4",pas:"o2Qh5"};
  const items=load("opening-guides"),ids=new Set(items.map(item=>item.id)),lineKeys=new Map();
  if (ids.size!==items.length) problem("abertura com ID repetido");
  if (Object.keys(PUBLISHED).some((id,index)=>items[index]?.id!==id)) problem("a ordem das aberturas antigas mudou");
  let lines=0;
  for (const item of items) {
    const where="abertura "+item.id;
    for (const key of ["title","about","forwhom"]) checkText(item[key],where+" "+key);
    if (!["w","b"].includes(item.side)||!["beginner","intermediate","advanced"].includes(item.level)) problem(where+": cor ou nível inválido");
    if (item.id!=="pas"&&item.lines.length-1<4) problem(where+": menos de 4 variantes");
    const signature=item.lines.slice(1).map(line=>line.q+line.f+line.moves[0][0]).join(" ");
    if (PUBLISHED[item.id]&&!signature.startsWith(PUBLISHED[item.id])) problem(where+": variantes antigas mudaram de lugar");
    const names=new Set();
    item.lines.forEach((line,index)=>{
      const name=where+" linha "+index,board=new Chess(),base=item.lines[0].moves;
      lines++;
      checkText(line.n,name,{unique:false});
      if (names.has(line.n[0])) problem(name+": nome repetido"); names.add(line.n[0]);
      if (index) checkText(line.d,name+" descrição");
      if (index&&(!["v","o"].includes(line.q)||!(line.f>0&&line.f<=base.length))) problem(name+": ponto de partida inválido");
      // The side that chooses the variation is the side that moves first in it.
      if (index&&line.f<base.length&&(line.f%2===0?"w":"b")!==(line.q==="v"?item.side:item.side==="w"?"b":"w")) problem(name+": quem escolhe não é quem joga");
      for (const [san] of base.slice(0,index?line.f:0).concat(line.moves)) if (board.move(san)?.san!==san) {problem("lance ilegal em "+name+": "+san);break;}
      const key=board.fen().split(" ")[0];
      if (lineKeys.has(key)&&item.id!=="pas") problem(name+" termina igual a "+lineKeys.get(key)); lineKeys.set(key,name);
      line.moves.forEach(([san,text])=>checkText(text,name+" "+san,{unique:text[0].length>45}));
    });
    if (item.cards.map(card=>card.k).join()!=="read,read,mistake,ask") problem(where+": partes do estudo incompletas");
    item.cards.forEach((card,index)=>checkCard(card,where+" parte "+(index+1),askPositions));
  }
  const count=items.length-1;
  if (count<24) problem("menos de 24 aberturas");
  table.push(["Aberturas",count,lines+" linhas, mais o Mate do Pastor; "+kb(["raw/opening-guides.json"])+" KB"]);
}

/* Books */
{
  const books=[1,2,3,4,5,6].flatMap(n=>load("book-"+n)??[]),ids=new Set(books.map(book=>book.id));
  let chapters=0,asks=0;
  if (ids.size!==books.length) problem("livro com ID repetido");
  if (books.length<6) problem("faltam livros: "+books.length+" de 6");
  for (const book of books) {
    checkText(book.title,"livro "+book.id);checkText(book.subtitle,"livro "+book.id+" subtítulo");
    if (![1,2,3].includes(book.level)) problem("livro sem nível: "+book.id);
    if (new Set(book.chapters.map(chapter=>chapter.id)).size!==book.chapters.length) problem("capítulo com ID repetido em "+book.id);
    if (book.chapters.length<9||book.chapters.at(-1).id!=="review") problem("livro "+book.id+" precisa de 8 capítulos e da revisão");
    for (const chapter of book.chapters) {
      const where="livro "+book.id+"/"+chapter.id,kinds=chapter.cards.map(card=>card.k),questions=kinds.filter(kind=>kind==="ask").length;
      if (!/^[a-z][a-z0-9-]*$/.test(chapter.id)) problem("ID de capítulo inválido: "+where);
      chapters++;asks+=questions;
      checkText(chapter.title,where+" título",{unique:chapter.id!=="review"});checkText(chapter.summary,where+" resumo");
      if (chapter.id==="review"?questions<8:questions<3||questions>5||!kinds.includes("read")) problem(where+": "+questions+" exercícios, exemplo "+kinds.includes("read"));
      chapter.cards.forEach((card,index)=>checkCard(card,where+" parte "+(index+1),askPositions));
    }
  }
  table.push(["Livros",books.length,chapters+" capítulos, "+asks+" exercícios; "+kb([1,2,3,4,5,6].map(n=>"raw/book-"+n+".json").filter(file=>fs.existsSync(app(file))))+" KB"]);
}

/* Annotated games. The order is part of the saved progress: old games never move. */
{
  const PUBLISHED=["0","1","2","capablanca-tartakower-1924","xadrez-classico-v1/reti-tartakower-1910"];
  const source=vm.createContext({});vm.runInContext(read("raw/content-index.js")+"\nglobalThis.index=CONTENT_INDEX;",source);
  const index=JSON.parse(JSON.stringify(source.index.games)),items=load("games"),scores=new Map(),names=new Set();
  if (index.length!==items.length||index.some((game,at)=>game.id!==items[at].id)) problem("índice das partidas diferente dos textos");
  if (PUBLISHED.some((id,at)=>index[at]?.id!==id)) problem("a ordem das partidas antigas mudou");
  if (new Set(index.map(game=>game.id)).size!==index.length) problem("partida com ID repetido");
  if (index.length<20) problem("menos de 20 partidas: "+index.length);
  const terms=new Set([.../const LIBRARY_TERMS=\{([\s\S]*?)\n\};/.exec(read("core/study.js"))[1].matchAll(/^  "([^"]+)":/gm)].map(match=>match[1]));
  let notes=0,questions=0,lines=0;
  index.forEach((game,at)=>{
    const where="partida "+game.id,item=items[at],moves=game.score.split(" "),board=new Chess();
    checkText(game.event,where+" evento");checkText(game.theme,where+" tema");
    if (names.has(game.name)) problem("partida repetida: "+game.name);names.add(game.name);
    if (scores.has(game.score)) problem("mesmos lances em "+where+" e "+scores.get(game.score));scores.set(game.score,where);
    if (!/^https:\/\//.test(game.source)) problem(where+" sem fonte");
    if (!game.topics?.length||!["1–0","0–1","½–½"].includes(game.result)) problem(where+": tema ou resultado inválido");
    for (const san of moves) if (board.move(san)?.san!==san) {problem("lance ilegal em "+where+": "+san);break;}
    if (board.in_checkmate()&&game.result!==(board.turn()==="b"?"1–0":"0–1")) problem(where+": resultado não combina com o mate");
    const after=ply=>{const position=new Chess();moves.slice(0,ply).forEach(san=>position.move(san));return position;};
    if (item.chapters[0].ply!==0||item.chapters.at(-1).ply!==moves.length||item.chapters.length!==game.parts) problem(where+": falta introdução ou conclusão");
    item.chapters.forEach((chapter,n)=>{if (n&&chapter.ply<=item.chapters[n-1].ply) problem(where+": partes fora de ordem");checkText(chapter.title,where+" título "+n,{unique:n!==item.chapters.length-1});checkText(chapter.text,where+" parte "+n);});
    for (const [ply,text] of Object.entries(item.notes)) {notes++;checkText(text,where+" lance "+ply);}
    if (Object.keys(item.notes).length<Math.min(8,moves.length/4)||Object.keys(item.asks).length<2||!item.variations.length) problem(where+": poucos comentários, perguntas ou variantes");
    for (const [ply,ask] of Object.entries(item.asks)) {
      questions++;
      const name=where+" pergunta "+ply,legal=after(Number(ply)).moves();
      for (const key of ["q","hint","other"]) checkText(ask[key],name+" "+key);
      if (!ask.ok[moves[ply]]&&!ask.no?.[moves[ply]]) problem(name+": o lance da partida não é comentado");
      for (const list of ["ok","no"]) {const shared=new Set();for (const [san,text] of Object.entries(ask[list]??{})) {if (!legal.includes(san)) problem("resposta ilegal em "+name+": "+san);if (list==="no"&&ask.ok[san]) problem("resposta certa e errada em "+name);if (!shared.has(text[0])) checkText(text,name+" "+san);shared.add(text[0]);}}
    }
    const {ply,length,takeaway,terms:used}=item.exercise;
    if (game.review!==ply||!item.asks[ply]?.ok[moves[ply]]||ply+length>moves.length) problem(where+": exercício de revisão inválido");
    checkText(takeaway,where+" ensinamento");
    for (const term of used) if (!terms.has(term)) problem(where+": termo sem explicação: "+term);
    for (const line of item.variations) {
      lines++;
      const position=after(line.ply);
      checkText(line.title,where+" variante");checkText(line.intro,where+" variante "+line.title[0]);
      for (const [san,text] of line.steps) {if (position.move(san)?.san!==san) {problem("lance ilegal em "+where+" variante: "+san);break;}checkText(text,where+" variante "+san,{unique:text[0].length>45});}
    }
  });
  table.push(["Partidas comentadas",items.length,notes+" lances comentados, "+questions+" perguntas, "+lines+" variantes; "+kb(["raw/games.json"])+" KB"]);
}

/* Offline lists */
{
  const sw=read("sw.js"),lan=fs.readFileSync(path.join(root,"online/lan-assets.mjs"),"utf8");
  for (const file of fs.readdirSync(app("raw")).filter(name=>/^(puzzles-|endings|lessons|opening-guides|games|book-).*\.json$/.test(name)).map(name=>"raw/"+name)) {
    if (!sw.includes(file)) problem("fora da lista offline do app: "+file);
    if (!lan.includes(file)) problem("fora da lista da rede local: "+file);
  }
}
/* The tutor: every mistake it recognises leads to a lesson, puzzles and a chapter or ending that exist */
{
  const context=vm.createContext({});
  vm.runInContext(read("raw/content-index.js")+read("raw/tutor-paths.js")+";globalThis.data={CONTENT_INDEX,TUTOR_PATHS,TUTOR_THEME_PATH,TUTOR_VOICE}",context);
  const {CONTENT_INDEX:index,TUTOR_PATHS:paths,TUTOR_THEME_PATH:themes,TUTOR_VOICE:voices}=context.data, plain=value=>JSON.parse(JSON.stringify(value));
  const lessons=new Set([...(read("core/lessons.js").match(/const LESSON_PATH=[\s\S]*?\];/)[0].matchAll(/"([a-z][a-z-]+)"/g))].map(match=>match[1]));
  const exists={lesson:id=>lessons.has(id),ending:id=>index.endings.some(entry=>entry.id===id),opening:id=>index.openings.some(entry=>entry.id===id),
    book:id=>{const [book,chapter]=id.split("/");return index.books.some(entry=>entry.id===book&&entry.chapters.some(item=>item.id===chapter));}};
  const library=read("core/puzzle-library.js"), themeIds=[...library.match(/PUZZLE_LETTERS=Object\.fromEntries\(\[([\s\S]*?)\]/)[1].matchAll(/"(\w+)"/g)].map(match=>match[1]);
  const code=read("core/tutor-path.js"), cause=read("core/tutor-cause.js"), recogniser=code.slice(code.indexOf("function tutorEndingPoint"),code.indexOf("const tutorGameCache"))+cause;
  const points=new Set([...recogniser.matchAll(/"([a-z]+(?:-[a-z]+)+)"/g)].map(match=>match[1]));
  for (const point of [...points,"clock"]) if (!voices[point]) problem("o tutor reconhece "+point+", mas não sabe explicar");
  for (const point of [...points,"clock"]) if (!paths[point]) problem("o tutor reconhece "+point+", mas não tem caminho para ele");
  let links=0;
  for (const [id,entry] of Object.entries(paths)) {
    const where="tutor "+id, path=plain(entry);
    if (!points.has(id)&&id!=="clock") problem(where+": nenhum erro leva a este caminho");
    for (const field of ["lesson","then","back"]) {
      const [kind,target]=path[field]??[];
      if (!exists[kind]?.(target)) problem(where+": ligação para algo que não existe ("+field+" "+kind+":"+target+")"); else links++;
    }
    if (path.back.join()===path.lesson.join()||path.back.join()===path.then.join()) problem(where+": voltar um passo leva ao mesmo lugar");
    if (path.puzzles!==null) {if (!themeIds.includes(path.puzzles)) problem(where+": tema de puzzle desconhecido "+path.puzzles); else links++;}
    checkText(path.title,where+" título");
    for (const [name,fact] of Object.entries(path.facts??{único:path.fact})) checkText(fact,where+" fato "+name);
    if (path.why.length!==3) problem(where+": precisa de três explicações diferentes");
    const voice=plain(voices[id]??{});
    checkText(voice.idea,where+" ideia"); checkText(voice.look,where+" o que olhar");
    for (const [fact,text] of Object.entries(voice.looks??{})) if (!path.facts?.[fact]) problem(where+": conselho para um fato que não existe: "+fact); else checkText(text,where+" o que olhar "+fact);
    path.why.forEach((text,at)=>checkText(text,where+" explicação "+(at+1)));
  }
  for (const theme of themeIds) if (!paths[themes[theme]]) problem("tema de puzzle sem caminho no tutor: "+theme);
  table.push(["Tutor",Object.keys(paths).length+" tipos de erro",links+" ligações conferidas, "+Object.keys(paths).length*3+" explicações; "+kb(["raw/tutor-paths.js"])+" KB"]);
}

for (const row of table) console.log("| "+row.join(" | ")+" |");
if (problems.length) {for (const text of problems.slice(0,80)) console.log("PROBLEMA "+text);console.log(problems.length+" problemas");process.exit(1);}
console.log("Conteúdo de xadrez conferido.");
