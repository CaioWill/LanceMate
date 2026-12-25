// SPDX-License-Identifier: AGPL-3.0-only
// The cause of a mistake, on positions whose answer was decided by hand before the code ran.
// The engine numbers are recorded, so the test is fast and always the same. No chess teacher reviewed the answers.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const app=path.join(__dirname,"../app"),read=name=>fs.readFileSync(path.join(app,name),"utf8"),html=read("index.html");
const between=(begin,end,source=html)=>{const start=source.indexOf(begin),finish=source.indexOf(end,start+begin.length);assert(start>=0&&finish>start,"missing "+begin);return source.slice(start,finish);};
const noop=()=>{};
const context=vm.createContext({console,document:{querySelector:()=>null,querySelectorAll:()=>[],addEventListener:noop},window:{addEventListener:noop},addEventListener:noop,Intl});
const run=code=>vm.runInContext(code,context);
run(between("var Chess = function(","/* export Chess object"));
for (const file of ["raw/endgame-translations.js","core/i18n.js"]) run(read(file));
run('var UI_LANG="pt-BR",prefs={tutorVoice:"simple"},DAY=86400000,TRAINING_GAME_LIMIT=20,RT={n:0};var puzzleProgress=()=>({}),puzzleResultList=()=>[],lessonText=value=>Array.isArray(value)?value[["pt-BR","en","es"].indexOf(uiLanguage)]:value;');
run(between("const PT={K:","function snd(")); run(between("const wp","\n"));
run(between("const escapeHTML =","function botMode("));
for (const file of ["raw/tutor-paths","core/puzzle-tutor","core/tutor","core/tutor-path","core/tutor-cause","core/tutor-voice"]) vm.runInContext(read(file+".js"),context,{filename:file});
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,"fixtures/tutor-causes.json"),"utf8"));
context.cases=cases;
run("var STOCKFISH_SOURCE='Stockfish',fmt=value=>String(value/100);");
const seen=JSON.parse(run(`JSON.stringify(cases.map(({fen,row,book})=>{
  const position=new Chess(fen);
  if (!["mate","missed"].includes(row.theme)&&row.cls>=2) row.cls=moveGrade(moveCost(row.before,row.after),book);
  tutorSoften(position,row);
  const entry=row.cls>=4?tutorCause(position,row):null, told={};
  if (entry) for (const language of ["pt-BR","en","es"]) {uiLanguage=language;for (const voice of TUTOR_VOICES) {const said=tutorExplain(fen,row,{voice});told[language+voice]=[said.title,...said.text,said.better].join(" ");}}
  uiLanguage="pt-BR";
  return {cls:row.cls,point:entry?.point,fact:entry?.fact,told};
}))`));
const wrong=[];
seen.forEach((got,index)=>{
  const {expect,most,fact,move,why}=cases[index];
  if (most!==undefined?got.cls>most:!expect.includes(got.point)||got.cls<4||fact&&got.fact!==fact) wrong.push([move,"→",got.point,got.fact,got.cls,"| expected",expect??"class ≤ "+most,"|",why].join(" "));
  for (const [key,text] of Object.entries(got.told)) assert.doesNotMatch(text,/[{}]|undefined|null|NaN/,key+" "+text);
});
assert.deepEqual(wrong,[]);
assert(cases.filter(item=>item.expect).length>=40); assert(new Set(seen.map(item=>item.point)).size>=18);
// Two readings that name different causes: only the count both of them show is said, and nothing when they do not agree.
context.shared=JSON.parse(fs.readFileSync(path.join(__dirname,"fixtures/tutor-shared.json"),"utf8"));
const counted=JSON.parse(run(`JSON.stringify(shared.map(({fen,rows})=>{
  const position=new Chess(fen), causes=rows.map(row=>tutorMistake(position,row)?.point), entry=tutorShared(position,rows);
  return {causes,point:entry?.point??null,told:entry&&tutorExplain(fen,{...rows[0],shared:entry}).text[0],turned:tutorShared(position,[rows[0],{...rows[1],after:rows[1].before-100}])};
}))`));
assert.deepEqual(counted.map(item=>item.point),context.shared.map(item=>item.expect));
assert.deepEqual(counted.slice(0,2).map(item=>item.told),["Dxe4 permite a sequência que começa com Cxe4 e ganha material.","A sequência que começa com Dxc3 ganhava material, mas o lance foi Tb1."]);
assert.match(counted[4].told,/e5.*Dxe5\+/,"a captura de graça é dita, e não só \"a sequência\"");
assert(counted.every(item=>item.causes[0]!==item.causes[1]&&item.turned===null),"sem queda na avaliação, a conta não explica nada");
// "Loses nothing" only when nothing comes back in the whole line: here the pawn is returned on the eighth move.
assert.deepEqual(JSON.parse(run(`JSON.stringify([["gxh4","Tg7+","Re6","b4","Tcc8","a4","Tg8","Txb7"],["gxh4","Tg7+","Re6","b4","Tcc8","a4"]].map(bestLine=>/sem perder nada/.test(tutorBetter(new Chess("r7/pp2k2p/3p1p1B/2r1pbp1/7P/3P1PR1/PPP2P2/1K1R4 b - - 0 21"),{b:{from:"g5",to:"h4",san:"gxh4"},bestLine}))))`)),[false,true]);
// What only shows on the thirteenth move is not "a sequence that won material": the pawn that falls at once is the reason.
assert.equal(run(`tutorCause(new Chess(${JSON.stringify("r4rk1/p1p2ppp/2b2q2/2P1p3/3p1P2/6P1/PP2NP1P/R2Q1RK1 b - - 1 17")}),${JSON.stringify({"san":"e4","before":403,"after":-44,"b":{"from":"f6","to":"f5","san":"Df5"},"bestLine":["Df5","Dd2","d3","Cc1","Tad8","Cb3","Tfe8","Tae1","Bf3","De3","Be2","Cd2","Bxf1"],"actual":["Dxd4","Df5","Tad1","e3","fxe3","Tab8","b3","h6","Cc3","Tbd8","Dc4","Txd1","Txd1","Dc2"],"cls":6,"theme":"material"})})?.point`),"loose-piece");
// The ruler: the same loss of pawns weighs less when the game is already decided.
const grade=(before,after,book)=>run(`moveGrade(moveCost(${before},${after}),${Boolean(book)})`);
assert.deepEqual([grade(0,-40),grade(0,-60),grade(0,-120),grade(0,-300),grade(900,600),grade(30,-40,true)],[2,4,5,6,4,3]);
console.log("OK •",cases.length,"posições com a causa conferida,",new Set(seen.map(item=>item.point)).size,"tipos, três idiomas e três formas de explicar");
