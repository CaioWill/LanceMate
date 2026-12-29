// SPDX-License-Identifier: AGPL-3.0-only
/* What is live, the clocks and the followed players, without a browser and without the network: node tests/broadcast-live.cjs */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=file=>fs.readFileSync(path.join(__dirname,"../app",file),"utf8");
const rules=/<script id="chessRules">([\s\S]*?)<\/script>/.exec(read("index.html"))[1];
const saved=new Map(),told=[],over=[],switches={follow:true,reach:"on"};
const context=vm.createContext({console,window:{},CustomEvent:Event,URL,setTimeout:()=>0,clearTimeout(){},setInterval:()=>1,clearInterval(){},addEventListener(){},UI_MESSAGES:{},uiLanguage:"pt-BR",tab:"jogar",navigator:{onLine:true},
  document:{addEventListener(){},getElementById:()=>null,hidden:false},uiText:(text,vars={})=>text.replace(/\{(\w+)\}/g,(_,key)=>vars[key]),escapeHTML:String,learnIcon:()=>"",record:value=>Boolean(value)&&typeof value==="object"&&!Array.isArray(value),
  readSaved:(key,none)=>saved.has(key)?JSON.parse(saved.get(key)):none,writeSaved:(key,value)=>saved.set(key,JSON.stringify(value)),errorKey:error=>error.message,
  notifications:{notify:(type,options)=>told.push([type,options.params.game,options.params.name,options.passing]),gone:(type,matches)=>over.push([type,matches]),settings:()=>({system:true,quiet:true,quietFrom:"22:00",quietTo:"08:00",categories:{follow:switches.follow}}),configure:value=>{Object.assign(switches,value.categories);return true;},reach:()=>switches.reach,reaches:()=>switches.reach==="on"},appNotice:{show(){}}});
const run=code=>vm.runInContext(code,context);
for(const source of [rules,read("core/broadcast.js"),read("core/broadcast-live.js"),read("core/broadcast-follow.js")])vm.runInContext(source,context);
const plain=value=>JSON.parse(JSON.stringify(value));

{ // the state comes from the source, never from the name of the list
  const state=(result,round,moved)=>context.broadcastGameState(result,round,moved);
  assert.equal(state("*",{ongoing:true},true),"playing");assert.equal(state("*",{ongoing:true},false),"waiting");assert.equal(state("1-0",{ongoing:true},true),"over");
  assert.equal(state("*",{finished:true},true),"unknown");assert.equal(state("*",{ongoing:false},true),"waiting");
}
const pgn=(moves,result="*")=>'[Event "T"]\n[White "Ana"]\n[Black "Bruno"]\n[GameURL "https://lichess.org/broadcast/t/r/Round001/Game0001"]\n[Result "'+result+'"]\n\n'+moves+" "+result;
{ // the clock runs only for who is thinking, at the last move, with fresh data and a known moment
  const [game]=context.parseBroadcastPGN(pgn("1. e4 {[%clk 1:30:30]} e5 {[%clk 1:30:00]}")), now=1e12;
  const clock=(side,more={})=>{const {state,text}=context.broadcastClock(game,side,{index:2,live:true,fresh:true,since:now-65000,now,...more});return state+" "+text;};
  assert.equal(clock(0),"running 1:29:25");assert.equal(clock(1),"recorded 1:30:00","who has moved waits");
  assert.equal(clock(0,{index:1}),"recorded 1:30:30","reviewing");assert.equal(clock(0,{live:false}),"recorded 1:30:30","over");
  assert.equal(clock(0,{fresh:false}),"stale 1:30:30","connection lost");assert.equal(clock(0,{since:0}),"stale 1:30:30","moment unknown");
  assert.equal(clock(0,{since:now+5000}),"running 1:30:30","never more than the record");
  assert.equal(clock(0,{since:now-6000000}),"stale 1:30:30","at zero the source decides");
  const [odd]=context.parseBroadcastPGN(pgn("1. e4 {[%clk 5:00]} e5 {[%clk 4:59]}"));assert.equal(context.broadcastClock(odd,0,{index:2,live:true,fresh:true,since:now-1000,now}).state,"stale","a time that can be read in two ways does not run");
  const [none]=context.parseBroadcastPGN(pgn("1. e4 e5"));assert.equal(context.broadcastClock(none,0,{index:2,live:true,fresh:true,since:now,now}).state,"none");
  assert.deepEqual([0,59.9,3599,3600,36000].map(seconds=>run("clockText")(seconds)),["0:00:00","0:00:59","0:59:59","1:00:00","10:00:00"]);
  // The thinking time of the summary counts only for the same position.
  context.game=game;run("broadcast.games=[game]");
  const summary=fen=>context.broadcastSummary({round:{id:"Round001",ongoing:true},games:[{id:"Game0001",players:[],fen,status:"*",lastMove:"e7e5",thinkTime:20}]},now);
  context.hearBroadcastRound(summary("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"));assert.equal(run("broadcast.heard.size"),0);
  context.hearBroadcastRound(summary("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2"));assert.deepEqual(plain(run('broadcast.heard.get("Game0001")')),{ply:2,since:now-20000});
}
{ // the keys of the list of moves
  const to=(key,index)=>context.moveKey(key,index,80);
  assert.deepEqual([to("ArrowLeft",0),to("ArrowRight",80),to("ArrowUp",10),to("ArrowDown",79),to("Home",40),to("End",40),to("a",40)],[0,80,8,80,0,80,null]);
}
{ // two people with the same name are two people; one game is one notice, also when both are followed
  const follow=run("broadcastFollow"),ana={name:"Pereira, Ana",fide:111},bruno={name:"Costa, Bruno",fide:222};
  assert.equal(follow.toggle(ana),true);assert.equal(follow.toggle(bruno),true);assert.equal(follow.toggle({name:"",fide:0}),false);
  assert.equal(follow.has({name:"Pereira, Ana",fide:999}),false);assert.equal(follow.has({name:"Pereira, Ana",fide:0}),false);assert.equal(follow.has({name:"Pereira, A.",fide:111}),true);
  assert.equal(follow.keyOf({name:"  JOSÉ,  da Silva ",fide:0}),follow.keyOf({name:"Jose da silva",fide:0}));
  const row={tour:{id:"Tour0001"},round:{id:"Round001"}},game=(id,state,white=ana,black=bruno)=>({id,state,white,black}),take=(...games)=>follow.take(row,{round:{},games});
  take(game("Game0001","waiting"));assert.equal(told.length,0,"not before it starts");
  take(game("Game0001","playing"));take(game("Game0001","playing"));assert.deepEqual(told,[["followed","Game0001","Ana Pereira × Bruno Costa",true]]);assert.equal(follow.playing().length,1);
  take(game("Game0001","over"));assert.equal(follow.playing().length,0);assert.equal(over.at(-1)[1]({game:"Game0001"}),true);
  take(game("Game0001","playing"));assert.equal(told.length,1,"a connection that comes back does not tell again");
  take();assert.equal(follow.playing().length,0,"a game that left the round leaves the top");
  assert.equal(follow.toggle(ana,"Game0002"),true);assert.equal(follow.toggle(ana,"Game0002"),true);take(game("Game0002","playing",ana,{name:"X",fide:5}));assert.equal(told.length,1,"the game on the screen is already known");
  follow.toggle(ana);assert.equal(follow.playing().length,0,"unfollowed, it leaves at once");
  saved.set("lcFollow",'{"players":[{"key":"x","name":1},null],"told":"no"}');assert.equal(follow.has(ana),false,"a damaged store does not stop the page");
}
{ // one switch: turned off in Settings, nothing is told, and the game still is at the top
  const follow=run("broadcastFollow"),eva={name:"Lima, Eva",fide:333},row={tour:{id:"Tour0001",name:"Aberto"},round:{id:"Round002"}},game=(id,player=eva)=>({id,state:"playing",white:player,black:{name:"X",fide:5}});
  saved.clear();follow.toggle(eva);told.length=0;switches.follow=false;
  follow.take(row,{games:[game("Game0010")]});assert.equal(told.length,0);assert.equal(follow.playing().length,1);assert.equal(follow.noticeState().state,"off");
  switches.follow=true;follow.take(row,{games:[game("Game0010")]});assert.equal(told.length,0,"turned on again, the old game is not news");
  assert.deepEqual(["on","off","blocked","unsupported"].map(reach=>{switches.reach=reach;return follow.noticeState().state;}),["on","inside","blocked","inside"]);switches.reach="on";
  // Many boards of one round start together: one notice.
  follow.take(row,{games:["Game0011","Game0012","Game0013","Game0014"].map(id=>game(id))});assert.deepEqual(told,[["followed","","Eva Lima e mais 3",true]]);
  // The old switch of this list passes to the one of Settings, once.
  saved.set("lcFollow",JSON.stringify({players:[{key:"f333",name:"Eva"}],notify:false,told:[]}));follow.start();assert.equal(switches.follow,false);assert.equal(JSON.parse(saved.get("lcFollow")).notify,undefined);switches.follow=true;
}
{ // the search: what is sent, and who is shown
  const follow=run("broadcastFollow"),words=text=>plain(follow.searchWords(text));
  assert.deepEqual(words("  Carlsen,  Magnus "),{words:["carlsen","magnus"]});assert.deepEqual(words("Łukasz Polgár"),{words:["lukasz","polgar"]});assert.deepEqual(words("1503014"),{words:["1503014"]});assert.deepEqual(words("J. Santos"),{words:["j","santos"]});
  for(const none of ["","  ","a","'&"])assert.equal(words(none).error,"Escreva pelo menos duas letras.");assert.match(words("Карлсен").error,/letras latinas/);
  const found=(rows,...typed)=>plain(follow.sortFound(rows,typed)),one=(id,name,more={})=>({id,name,...more}),rows=[one(1503014,"Carlsen, Magnus",{title:"GM",federation:"NOR",year:1990,standard:2840}),one(7,"Carlsen, Magnus"),one(8,"Carlsen, Ana"),{id:0,name:"x"},null,{id:9}];
  assert.deepEqual(found(rows,"magnus","carlsen").people.map(item=>item.fide),[1503014,7],"same name, two people");assert.deepEqual(found(rows,"carl","mag").people.map(item=>item.fide),[1503014,7]);
  assert.deepEqual([found(rows,"magnus","silva").partial,found(rows,"magnus","silva").people.length],[true,3]);assert.deepEqual(found([],"zzz"),{people:[],partial:false,full:false});assert.deepEqual(found("<html>","zz").people,[]);
  // In a round that was read, also a piece of the name.
  context.read=context.broadcastSummary({round:{id:"Round003",ongoing:true},games:[{id:"Game0020",status:"*",players:[{name:"Nakamura, Hikaru",fideId:2016192},{name:"Só Nome"}]}]});run('broadcastRounds.set("Round003",read)');
  assert.deepEqual(found([],"nakam").people.map(item=>item.fide),[2016192]);
  assert.deepEqual(["Carlsen, Magnus","Magnus Carlsen","Souza, Filho, João",""].map(name=>context.personName(name)),["Magnus Carlsen","Magnus Carlsen","Souza, Filho, João",""]);
}
console.log("Ao vivo: situação das partidas, relógios, teclas da lista, jogadores seguidos, avisos e busca.");
