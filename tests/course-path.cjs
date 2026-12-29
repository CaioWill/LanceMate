// SPDX-License-Identifier: AGPL-3.0-only
// The chess course path covers the whole catalogue: every chapter, lesson, ending, opening, puzzle theme and annotated
// game is in exactly one stage, and the next step always exists until the last one is done. No network, no accounts.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const app=path.join(__dirname,"../app");
const read=file=>fs.readFileSync(path.join(app,file),"utf8");
const saved={}, done=new Set(), started=new Set(), points={};
const env=vm.createContext({console,document:{addEventListener(){}},readSaved:(_,fallback)=>fallback,prefs:{},structuredClone,
  playerStudy:{reading:work=>work(),available:()=>true,plan:()=>({}),capture:()=>1,personalCurrent:()=>true}});
const run=code=>vm.runInContext(code,env), list=code=>[...run(code)];
for (const file of ["raw/content-index","raw/curriculum","raw/diagnostic","raw/endgame-translations","core/i18n","raw/lessons","core/lessons","core/tutor","core/curriculum"]) vm.runInContext(read(file+".js"),env,{filename:file});
// Only the list of themes and the constants the path reads.
const themes=read("core/progress.js").match(/const PUZZLE_THEMES ?=[\s\S]*?\n};/)[0];
run(themes);run(read("core/puzzle-library.js").match(/const PUZZLE_EXTRA_THEMES=[\s\S]*?\n};/)[0]+"Object.assign(PUZZLE_THEMES,PUZZLE_EXTRA_THEMES);");run("const TUTOR_PATH_PUZZLES=5;");
Object.assign(env,{curriculumProgress:id=>saved[id]??{},tutorRefState:([kind,id])=>({first:done.has(kind+":"+id)?1:0,started:started.has(kind+":"+id)}),
  puzzleProgress:()=>({}),puzzleResultList:()=>[],diagnosticAnswers:()=>env.answers,answers:[]});
vm.runInContext(read("core/course-path.js"),env,{filename:"core/course-path.js"});
run("var MASTER_GAMES=CONTENT_INDEX.games.map(({id})=>({id,name:id}))");
env.savedChapter=game=>({answered:done.has("game:"+game.id),last:0});
run("lessonStep=function(id){return {state:tutorRefState(['lesson',id]).first?'done':'new',stage:'example'};}");
run("pathPuzzlePoints=()=>puzzlePoints");env.puzzlePoints=points;

const steps=list("COURSE_PATH").flatMap(stage=>stage.steps.map(([kind,id])=>kind+":"+id));
assert.equal(new Set(steps).size,steps.length,"a step appears twice: "+steps.filter((step,at)=>steps.indexOf(step)!==at));
const catalogue={
  book:list("CONTENT_INDEX.books.flatMap(book=>book.chapters.map(chapter=>book.id+'/'+chapter.id))"),
  lesson:list("lessonOrder()"),lessonAll:list("Object.keys(CURRICULUM_LESSONS)"),
  ending:list("CONTENT_INDEX.endings.map(item=>item.id)"),opening:list("CONTENT_INDEX.openings.map(item=>item.id)"),
  game:list("CONTENT_INDEX.games.map(item=>item.id)"),puzzles:list("Object.keys(PUZZLE_THEMES)")
};
assert.deepEqual([...catalogue.lesson].sort(),[...catalogue.lessonAll].sort());delete catalogue.lessonAll;
for (const [kind,ids] of Object.entries(catalogue)) {
  const own=steps.filter(step=>step.startsWith(kind+":")).map(step=>step.slice(kind.length+1));
  assert.deepEqual(own.filter(id=>!ids.includes(id)),[],"unknown "+kind);
  assert.deepEqual([...ids].filter(id=>!own.includes(id)),[],"missing "+kind);
}
// A book is read in its own order.
for (const book of run("CONTENT_INDEX.books")) {
  const order=[...book.chapters].map(chapter=>"book:"+book.id+"/"+chapter.id);
  assert.deepEqual(steps.filter(step=>order.includes(step)),order,"chapters out of order in "+book.id);
}
// Walking it: from nothing to the last step, always one next step and never the same one twice.
const finish=([kind,id])=>{if (kind==="puzzles") points[id]=5;else done.add(kind+":"+id);};
const now=level=>run("coursePath("+JSON.stringify(level??"beginner")+")");
assert.equal(now().begun,false);assert.equal(String(now().next.ref),"book,first-steps/squares");
let walked=0;
for (let state=now();state.next;state=now()) {
  assert.equal(state.next.ref.join(":"),steps[walked]);
  finish(state.next.ref);walked++;assert(walked<=steps.length);
}
assert.equal(walked,steps.length);assert.equal(now().current,null);assert.equal(now().done,steps.length);
done.clear();for (const id of Object.keys(points)) delete points[id];
// Where it starts: the diagnosis and the level skip ahead; doubts about the rules never do; what was skipped comes back at the end.
const start=(answers,level)=>{env.answers=answers;const state=now(level);return state.current.id;};
const all=Array(6).fill("found"), miss=at=>all.map((answer,index)=>index===at?"skipped":answer);
assert.equal(start([]),"start");assert.equal(start(all.slice(0,3)),"start");
assert.equal(start(miss(0)),"start");assert.equal(start(miss(1),"advanced"),"start");
assert.equal(start(miss(3)),"tactics");assert.equal(start(all),"opening");
assert.equal(start([],"intermediate"),"opening");assert.equal(start([],"advanced"),"strategy");
env.answers=all;
for (let state=now();state.next&&state.current.index>=2;state=now()) finish(state.next.ref);
assert.equal(now().current.id,"start","what was skipped is offered after the last stage");
// Opening one thing of a skipped stage does not pull the player back; following it does.
done.clear();for (const id of Object.keys(points)) delete points[id];
finish(["book","first-steps/squares"]);assert.equal(now().current.id,"opening");
finish(["book","first-steps/lines"]);finish(["book","first-steps/knight-queen"]);assert.equal(now().current.id,"start");
// The player's choice wins over everything.
saved["course-path-v1"]={stage:"attack"};assert.equal(now().current.id,"attack");assert.equal(now().begun,true);delete saved["course-path-v1"];
// What was opened and not finished comes first inside the stage.
env.answers=[];done.clear();started.add("ending:dama");assert.equal(String(now().next.ref),"ending,dama");
for (const lang of ["pt-BR","en","es"]) for (const stage of run("COURSE_PATH")) for (const text of [stage.title,stage.about]) assert.equal(text.length,3);
const count=Object.fromEntries(Object.entries(catalogue).map(([kind,ids])=>[kind,ids.length]));
console.log("OK • percurso do xadrez:",steps.length,"passos em",run("COURSE_PATH").length,"etapas cobrem",JSON.stringify(count));
