// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// content/*.txt -> app/raw/*.json. See content/README.md for the format.
const fs=require("node:fs"),path=require("node:path");
const {Chess,root}=require("./chess-rules.cjs");
const {buildGames,summary,body}=require("./build-games.cjs");
const TARGETS={endings:["endings-1","endings-2"],lessons:["lessons-1","lessons-2"],"opening-guides":["openings-1","openings-2","openings-3"],
  ...Object.fromEntries([1,2,3,4,5,6].map(n=>["book-"+n,["book-"+n]]))};
const META=new Set(["title","goal","subtitle","about","forwhom","skill","where","plan","ideaw","ideab","structure","pieces","deviation","trap","context","conclusion","event","summary"]);

function parse(file) {
  const lines=fs.readFileSync(path.join(root,"content",file+".txt"),"utf8").split("\n"), items=[];
  let item=null,chapter=null,card=null,last=null;
  const fail=(index,text)=>{throw new Error(`content/${file}.txt:${index+1}: ${text}`);};
  // Three languages on three lines, or on one line separated by " || ".
  const text=(value,index)=>{if (!value.trim()) fail(index,"empty text");last=value.split(" || ").map(part=>part.trim());if (last.length!==1&&last.length!==3) fail(index,"needs three languages");last.line=index;return last;};
  const holder=()=>chapter??item;
  lines.forEach((raw,index)=>{
    const line=raw.trimEnd();
    if (!line||line.startsWith("#")) return;
    let match;
    if (match=/^=== (\S+)$/.exec(line)) {item={id:match[1]};items.push(item);chapter=card=last=null;return;}
    if (!item) fail(index,"text before the first item");
    if (line.startsWith("| ")||line==="|") {if (!last||last.length>2) fail(index,"unexpected translation line");last.push(line.slice(2).trim());return;}
    if (last&&last.length!==3) fail(last.line,"needs three languages");
    if (match=/^--- (?:\((\w[\w-]*)\) )?(.+)$/.exec(line)) {chapter={id:match[1]??String((item.chapters?.length??0)+1),title:text(match[2],index),cards:[]};(item.chapters??=[]).push(chapter);card=null;return;}
    // Opening line: "~ base Name", or "~ v8 Name" (your choice) and "~ o4 Name" (the opponent's), after 8 or 4 plies of the base.
    if (match=/^~ (base|[vo]\d+) (.+)$/.exec(line)) {
      card={n:text(match[2],index)};
      if (match[1]!=="base") Object.assign(card,{q:match[1][0],f:Number(match[1].slice(1))});
      (item.lines??=[]).push(card);return;
    }
    if (match=/^\[(\w+)(?: ([^\]]+))?\](?: (.+))?$/.exec(line)) {
      const [,k,mode,fen]=match;
      card={k};
      if (mode) card.m=mode;
      if (fen) {
        const board=new Chess();
        // "@e4 e5 Nf3" is the position after these moves.
        if (fen[0]==="@") {for (const san of fen.slice(1).split(" ")) if (!board.move(san)) fail(index,"illegal move "+san);}
        else if (!board.load(fen)) fail(index,"invalid FEN");
        card.fen=board.fen();
      }
      (holder().cards??=[]).push(card);last=null;return;
    }
    if (match=/^> (.+?)(?:: (.+))?$/.exec(line)) {
      if (!card) fail(index,"move outside a card");
      (card.moves??=[]).push(match[2]?[match[1],text(match[2],index)]:[match[1]]);if (!match[2]) last=null;return;
    }
    if (match=/^([+-]) (\S+): (.+)$/.exec(line)) {
      if (!card) fail(index,"answer outside a card");
      const list=match[1]==="+"?"ok":"no";
      const value=text(match[3],index);
      for (const san of match[2].split(",")) (card[list]??={})[san]=value;
      return;
    }
    if (match=/^\?: (.+)$/.exec(line)) {card.other=text(match[1],index);return;}
    if (match=/^(\w+): (.+)$/.exec(line)) {
      const [,key,value]=match;
      if (["text","hint","q","after"].includes(key)) {if (!card) fail(index,"text outside a card");card[key]=text(value,index);return;}
      if (key==="about"&&card&&!card.k) {card.d=text(value,index);return;}
      if (key==="judge") {card.judge=value;return;}
      if (META.has(key)) {holder()[key]=text(value,index);return;}
      holder()[key]=/^\d+$/.test(value)?Number(value):value;last=null;return;
    }
    fail(index,"unknown line: "+line.slice(0,60));
  });
  if (last&&last.length!==3) fail(last.line,"needs three languages");
  return items;
}
// Every move is replayed and stored in the exact SAN of the app.
function check(items,file) {
  for (const item of items) for (const line of item.lines??[]) {
    const base=item.lines[0].moves, board=new Chess(), moves=line===item.lines[0]?line.moves:base.slice(0,line.f).concat(line.moves);
    for (const step of moves) {const move=board.move(step[0]);if (!move) throw new Error(file+"/"+item.id+" "+line.n[0]+": illegal "+step[0]);step[0]=move.san;}
  }
  for (const item of items) for (const holder of item.chapters??[item]) for (const card of holder.cards??[]) {
    const where=file+"/"+item.id+(holder===item?"":"/"+holder.id)+" ["+card.k+"] "+(card.fen??"");
    const board=new Chess(card.fen);
    for (const step of card.moves??[]) {
      const played=step[0].split(" ").map(san=>{const move=board.move(san);if (!move) throw new Error(where+": illegal "+san+" in "+step[0]);return move.san;});
      step[0]=played.join(" ");
    }
    if (card.k==="ask") {
      const position=new Chess(card.fen);
      for (const list of ["ok","no"]) if (card[list]) card[list]=Object.fromEntries(Object.entries(card[list]).map(([san,value])=>{
        const move=position.move(san);if (!move) throw new Error(where+": illegal answer "+san);position.undo();return [move.san,value];}));
      if (!card.ok) throw new Error(where+": no right answer");
    }
  }
  return items;
}
exports.parse=parse;exports.check=check;exports.TARGETS=TARGETS;
// Titles only. The page needs them at once; the lessons themselves are fetched when opened.
function contentIndex(games) {
  const items=name=>fs.existsSync(path.join(root,"app/raw",name+".json"))?JSON.parse(fs.readFileSync(path.join(root,"app/raw",name+".json"),"utf8")):[];
  const index={endings:items("endings").map(({id,group,level,title})=>({id,group,level,title}))};
  // Names are search keys, so their moves are already written in each language here.
  const LETTERS=[{K:"R",Q:"D",R:"T",N:"C"},{},{K:"R",Q:"D",R:"T",B:"A",N:"C"}];
  const plain=parts=>parts?.map((part,language)=>part.replace(/\{([^}]+)\}/g,(_,san)=>san.replace(/[KQRBN]/g,piece=>LETTERS[language][piece]??piece)));
  index.openings=items("opening-guides").map(({id,side,level,title,about,forwhom,lines})=>({id,side,level,title:plain(title),about:plain(about),forwhom:plain(forwhom),
    lines:lines.map(({n,q,f,d,moves})=>({n:plain(n),q,f,d:plain(d),m:moves.map(([san])=>san).join(" ")}))}));
  index.games=games.map(summary);
  const books=[1,2,3,4,5,6].flatMap(n=>items("book-"+n));
  if (books.length) index.books=books.map(({id,title,subtitle,level,chapters})=>({id,level,title,subtitle,chapters:chapters.map(({id,title,cards})=>({id,title,asks:cards.filter(card=>card.k==="ask").length}))}));
  fs.writeFileSync(path.join(root,"app/raw/content-index.js"),"/* Generated by tools/build-content.cjs from content/. Texts: CC BY-SA 4.0. */\nconst CONTENT_INDEX={\n"+
    Object.entries(index).map(([key,list])=>key+":[\n"+list.map(entry=>JSON.stringify(entry)).join(",\n")+"\n]").join(",\n")+"\n};\n");
}
if (require.main===module) {
  for (const [target,sources] of Object.entries(TARGETS)) {
  const present=sources.filter(name=>fs.existsSync(path.join(root,"content",name+".txt")));
  if (!present.length) continue;
  const items=present.flatMap(name=>check(parse(name),name));
  // Lessons are small and other screens read their titles at start, so they are a script.
  const script=target==="lessons",out=path.join(root,"app/raw",target+(script?".js":".json"));
  fs.writeFileSync(out,(script?"/* Generated by tools/build-content.cjs from content/. Texts: CC BY-SA 4.0. */\nconst STUDY_LESSONS=":"")+"[\n"+items.map(item=>JSON.stringify(item)).join(",\n")+"\n]"+(script?";":"")+"\n");
  console.log(target+".json: "+items.length+" itens, "+Math.round(fs.statSync(out).size/1024)+" KB");
}
  const games=buildGames();
  fs.writeFileSync(path.join(root,"app/raw/games.json"),"[\n"+games.map(game=>JSON.stringify(body(game))).join(",\n")+"\n]\n");
  console.log("games.json: "+games.length+" partidas, "+Math.round(fs.statSync(path.join(root,"app/raw/games.json")).size/1024)+" KB");
  contentIndex(games);
}
