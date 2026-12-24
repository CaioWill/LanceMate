// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Annotated games: content/games-*.txt -> app/raw/games.json. See content/README.md for the format.
const fs=require("node:fs"),path=require("node:path");
const {Chess,root}=require("./chess-rules.cjs");
const SOURCES=["games-1","games-2","games-3","games-4","games-5"];
// "12w" is White's 12th move, "12b" is Black's. The number of moves played after it.
const played=ref=>{const [,number,side]=/^(\d+)([wb])$/.exec(ref)??[];if (!number) throw new Error("bad move reference "+ref);return (number-1)*2+(side==="w"?1:2);};

function parseGames(file) {
  const items=[];let game=null,block=null,last=null;
  const fail=(index,text)=>{throw new Error(`content/${file}.txt:${index+1}: ${text}`);};
  const text=(value,index)=>{last=value.split(" || ").map(part=>part.trim());if (![1,3].includes(last.length)||last.some(part=>!part)) fail(index,"needs three languages");last.line=index;return last;};
  fs.readFileSync(path.join(root,"content",file+".txt"),"utf8").split("\n").forEach((raw,index)=>{
    const line=raw.trimEnd();let match;
    if (!line||line.startsWith("#")) return;
    if (line.startsWith("| ")) {if (!last||last.length>2) fail(index,"unexpected translation line");last.push(line.slice(2).trim());return;}
    if (last&&last.length!==3) fail(last.line,"needs three languages");
    if (match=/^=== (\S+)$/.exec(line)) {game={id:match[1],chapters:[],notes:{},asks:{},variations:[]};items.push(game);block=last=null;return;}
    if (!game) fail(index,"text before the first game");
    const moves=game.score?.split(" ")??[];
    const at=(ref,san,extra=0)=>{const ply=played(ref);if (ply>moves.length+extra) fail(index,ref+" is after the end");if (san&&moves[ply-1]!==san) fail(index,ref+" is "+moves[ply-1]+", not "+san);return ply;};
    if (match=/^@ (0|\d+[wb]) (.+)$/.exec(line)) {block={ply:match[1]==="0"?0:at(match[1]),title:text(match[2],index)};game.chapters.push(block);return;}
    if (match=/^> (\d+[wb]) (\S+): (.+)$/.exec(line)) {const ply=at(match[1],match[2]);if (game.notes[ply]) fail(index,"two comments on one move");game.notes[ply]=text(match[3],index);return;}
    if (match=/^\?(!?) (\d+[wb]): (.+)$/.exec(line)) {
      const ply=at(match[2])-1;
      block={q:text(match[3],index)};if (game.asks[ply]) fail(index,"two questions on one move");game.asks[ply]=block;
      if (match[1]) game.exercise={ply,ask:block};
      return;
    }
    if (match=/^& (\d+[wb]) (.+)$/.exec(line)) {block={ply:at(match[1],null,1)-1,title:text(match[2],index),steps:[]};game.variations.push(block);return;}
    if (match=/^> (\S+): (.+)$/.exec(line)) {if (!block?.steps) fail(index,"move outside a variation");block.steps.push([match[1],text(match[2],index)]);return;}
    if (match=/^([+-]) (\S+): (.+)$/.exec(line)) {if (!block?.q) fail(index,"answer outside a question");const value=text(match[3],index);for (const san of match[2].split(",")) (block[match[1]==="+"?"ok":"no"]??={})[san]=value;return;}
    if (match=/^\?: (.+)$/.exec(line)) {block.other=text(match[1],index);return;}
    if (match=/^(\w+): (.+)$/.exec(line)) {
      const [,key,value]=match;last=null;
      if (key==="text") {if (block.steps) block.intro=text(value,index);else block.text=text(value,index);return;}
      if (key==="hint") {block.hint=text(value,index);return;}
      if (["event","about","takeaway"].includes(key)) {game[key]=text(value,index);return;}
      if (key==="terms") {game.terms=value.split(",");return;}
      if (key==="topics") {game.topics=value.split(",");return;}
      if (key==="line") {game.line=Number(value);return;}
      if (key==="arrows") {block.arrows=value.split(" ").map(uci=>[uci.slice(0,2),uci.slice(2,4),"#1F9D55"]);return;}
      if (["name","result","source","score","judge"].includes(key)) {(key==="judge"?block:game)[key]=value;return;}
    }
    fail(index,"unknown line: "+line.slice(0,70));
  });
  if (last&&last.length!==3) fail(last.line,"needs three languages");
  return items;
}
function buildGames() {
  const present=SOURCES.filter(name=>fs.existsSync(path.join(root,"content",name+".txt"))), games=present.flatMap(parseGames);
  for (const game of games) {
    const board=new Chess(),moves=game.score.split(" ");
    const legal=(position,san,where)=>{const move=position.move(san);if (!move) throw new Error(game.id+": illegal "+san+" "+where);return move.san;};
    const after=ply=>{const position=new Chess();for (const san of moves.slice(0,ply)) position.move(san);return position;};
    game.score=moves.map(san=>legal(board,san,"in the score")).join(" ");
    for (const line of game.variations) {const position=after(line.ply);for (const step of line.steps) step[0]=legal(position,step[0],"in "+line.title[0]);}
    for (const [ply,ask] of Object.entries(game.asks)) for (const list of ["ok","no"]) if (ask[list]) ask[list]=Object.fromEntries(Object.entries(ask[list]).map(([san,value])=>[legal(after(Number(ply)),san,"in a question"),value]));
    if (!game.exercise||!game.takeaway) throw new Error(game.id+": no review question or takeaway");
    const {ply,ask}=game.exercise;
    game.exercise={ply,length:game.line??1,takeaway:game.takeaway,terms:game.terms??[]};
    delete game.line;delete game.takeaway;delete game.terms;
  }
  return games;
}
const summary=({id,name,event,about,result,topics,source,score,chapters,exercise})=>({id,name,event,theme:about,result,topics,source,score,parts:chapters.length,review:exercise.ply});
const body=({id,chapters,notes,asks,variations,exercise})=>({id,chapters,notes,asks,variations,exercise});
module.exports={buildGames,summary,body,SOURCES};
