// SPDX-License-Identifier: AGPL-3.0-only
// Selection only. No saved accounts, engine or network. The UI proof opens both real boards.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const env=vm.createContext({
  document:{addEventListener(){}},readSaved:(_,fallback)=>fallback,prefs:{trainingConfigured:"no"},
  playerStudy:{curriculum:()=>({}),reading:work=>work(),available:()=>true},
  DAY:86400000,libraryName:x=>x.name,repertoireItems:()=>[],dueLessons:()=>[]
});
const run=code=>vm.runInContext(code,env);
// The path itself is proved in course-path.cjs: here only what it says to the choice.
env.PATH_RECORD="course-path-v1";env.pathStep=path=>path.step??null;env.coursePath=()=>route;let route={begun:false,step:null};
run(fs.readFileSync(path.join(__dirname,"../app/core/puzzle-library.js"),"utf8").match(/const reviewDue=.+/)[0].replace("const ","var "));
for(const file of ["raw/curriculum","raw/diagnostic","raw/endgame-translations","core/i18n","raw/lessons","core/lessons","core/tutor","core/curriculum","core/diagnostic","core/progress","core/learning-home"]){
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../app",file+".js"),"utf8"),env,{filename:file});
}
let reviewed,scheduled,library;
env.trainingEvidence=()=>reviewed;
env.curriculumReviewDue=()=>scheduled;
env.dueLibraryGames=()=>library?[library]:[];
env.trainingTotals=()=>({week:{done:0}});
const matches=run("CURRICULUM_RECOMMENDATIONS"),lessons=run("CURRICULUM_LESSONS");
let scenarios=0,provenance=0;
for(const lang of ["pt-BR","en","es"]){
  run("uiLanguage="+JSON.stringify(lang));
  for(const unit of matches){
    const reasons=[{variant:"pgn",initialFen:"given"},{variant:"diagnostic"},{initialFen:"given"},{}].map(game=>
      env.curriculumRecommendationReason({unit,game,evidence:{square:"e1",pawn:"a3",entry:"b4"}}));
    assert.equal(new Set(reasons).size,4);
    assert.match(reasons[0],/^Imported game|^Partida importada/);
    for(const line of reasons){assert.doesNotMatch(line,/\{|\}|undefined|partida sua|your recent games|tus partidas/);provenance++;}
  }
  const unit=matches[0];
  const signal={label:"Mate em um lance",count:1,probe:"mate-in-one",initialAnswer:"found"};
  library={name:"Partida A"};
  scheduled=[{id:"king-pawn-opposition",lesson:lessons["king-pawn-opposition"]}];
  reviewed={priority:{...signal,count:2},answers:["found"],timeEvidence:{repeat:{ply:2}},
    puzzleDue:true,diagnosticReview:{stage:"example",title:"Lição A",index:4},
    recommendations:new Map([[unit.id,{unit,game:{variant:"pgn"}}]]),application:{title:"Lição B"},observation:signal,count:2};
  function check(expected){
    const a=run("journeyNext")([]),b=env.trainingFocus(reviewed,scheduled,library,env.trainingOpeningReview());
    assert.equal(a.kind,expected);assert.equal(b.kind,expected);
    for(const key of ["title","action","reason"]){
      assert(a[key]);assert.equal(a[key],b[key]);assert.doesNotMatch(b[key],/\{|\}|undefined/);
    }
    assert.equal(typeof b.start,"function");scenarios++;
  }
  // The repeated mistake leads; a mate in one missed twice is the same mistake and is retried on its own board.
  const leads={kind:"path",title:"Peças",action:"Ver a aula",reason:"Lance 3",start(){}};
  env.tutorPathFocus=()=>leads;reviewed.paths={active:[{id:"loose-piece"}]};check("path");
  reviewed.paths={active:[{id:"mate-one-missed"}]};check("priority");
  reviewed.paths={active:[]};check("priority");reviewed.priority=null;
  check("diagnostic");reviewed.answers=Array(run("DIAGNOSTIC_TASKS.length")).fill("found");
  check("clock");reviewed.timeEvidence.repeat=null;
  // A repeated mistake leads, unless a review is more than two days late.
  env.tutorPathFocus=paths=>({kind:"path",title:"Peças",action:"Ver a aula",reason:"Lance 3",start(){},paths});
  env.openTutorRef=()=>{};env.tutorRefTitle=()=>"Garfo";
  reviewed.paths={active:[{}]};check("path");
  reviewed.guideDue=[{kind:"book",id:"a/b",due:Date.now()-1000}];check("path");
  scheduled[0].due=Date.now()-3*86400000;check("recall");
  reviewed.paths.active=[];
  check("recall");scheduled=[];
  check("guide-review");reviewed.guideDue=[];
  check("diagnostic-review");reviewed.diagnosticReview.stage="transfer";check("diagnostic-review");reviewed.diagnosticReview=null;
  check("recommendation");reviewed.recommendations.clear();
  check("application");reviewed.application=null;
  check("probe");reviewed.observation=null;
  check("library");library=null;
  env.repertoireItems=()=>[{id:"group",title:"Centro",lines:[{id:"later",title:"futura"},{id:"now",title:"Rei"}]}];
  env.openingProgress=k=>({pv:1,due:k==="group:now"?100:Date.now()+86400000});
  env.dueLessons=()=>[{k:0,li:-1,p:{due:150},v:{n:"Linha"}}];
  env.OP=[{id:"base",nome:"Defesa"}];env.openingPassage=text=>({text});
  check("puzzle-review");reviewed.puzzleDue=false;
  check("opening-review");assert.equal(env.trainingOpeningReview().key,"group:now");
  env.repertoireItems=()=>[];
  check("opening-review");assert.equal(env.trainingOpeningReview().key,"base:base");
  env.dueLessons=()=>[];
  assert.equal(env.trainingFocus(reviewed,scheduled,library),null);
  assert.equal(run("journeyNext")([]).kind,"free");
  // With a path there is always a next step, and what the tutor asked for above came before it.
  route={begun:true,step:{kind:"path-step"}};assert.equal(run("journeyNext")([]).kind,"path-step");route={begun:false,step:null};
  reviewed.answers=[];reviewed.count=0;assert.equal(run("journeyNext")([]).kind,"initial");
}
console.log("OK •",scenarios,"escolhas, 2 estados sem atividade por idioma,",provenance,"justificativas de origem em PT-BR/EN/ES");
