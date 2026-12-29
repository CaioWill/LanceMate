// SPDX-License-Identifier: AGPL-3.0-only
// Node integration of the real rule engine, Stockfish Lite, diagnostic, history queue
// and exercise handlers. DOM, storage and navigation shell are test doubles.
// Never reads real player data and does not certify the browser or IndexedDB.
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const app = path.join(__dirname, "../app");
const read = name => readFileSync(path.join(app,name),"utf8");
const html = read("index.html");
function between(begin,end,source=html) {
  const start=source.indexOf(begin), finish=source.indexOf(end,start+begin.length);
  assert(start>=0 && finish>start, "missing source region "+begin);
  return source.slice(start,finish);
}
function oneLine(begin,source) { return between(begin,"\n",source); }
class LocalWorker {
  constructor(file) {
    assert.equal(file,"runtime/stockfish-19-lite-single.js");
    this.engine=require(path.join(app,file))();
    this.engine.listener=data=>setImmediate(()=>this.onmessage({data}));
  }
  postMessage(command) { this.engine.processCommand(command); }
  terminate() { this.engine.terminate?.(); }
}
const elements = new Map();
function $(selector) {
  if (!elements.has(selector)) elements.set(selector,{
    isConnected:true,get lastElementChild(){return $("last")},querySelector:$,querySelectorAll:()=>[],focus(){},prepend(){},
    hasAttribute(name){return name==="tabindex"&&this.tabIndex!==undefined;},
    getClientRects:()=>[],insertBefore(){},insertAdjacentHTML(){},setAttribute(){},append(){}
  });
  return elements.get(selector);
}
let counted=0; // the days in a row hear of the review
const ctx=vm.createContext({console,syncTouch(){},Worker:LocalWorker,DOMException,setTimeout,clearTimeout,
  studyDays:{done:course=>{assert.equal(course,"chess");counted++;}},
  window:{LanceFiles:{},addEventListener(){}},addEventListener(){},document:{addEventListener(){},querySelector:s=>s===".tutorpage"?$(s):null,createElement:()=>$("made")},
  history:{state:{lanceContextReturn:true}},$,requestAnimationFrame:fn=>fn(),assert,
  openingData:JSON.parse(read("raw/openings.json"))});
function run(code,filename) { return vm.runInContext(code,ctx,{filename}); }
run(`
  const state={saved:{},answers:["found","found","missed","found","found","found"],probe:null};
  const readSaved=(k,v)=>state.saved[k]??v,writeSaved=(k,v)=>{state.saved[k]=v};
  const localStorage={getItem:k=>JSON.stringify(state.saved[k])??null};
  const playerStudy={available:()=>true,reading:work=>work(),capture:()=>1,
    personalCurrent:a=>a===1,bindPlan(){},curriculum:id=>id==="training-diagnostic-v1"?
      {answers:state.answers}:id==="training-diagnostic-probe-mate-in-one-v1"?{answer:state.probe}:{}};
  const playerIdentity={capture:()=>1,sameReturnOwner:(a,b)=>a===b};
  const prefs={performance:"balanced",trainingMinutes:20,trainingConfigured:"yes"};
  const getOpenings=async()=>openingData,inBook=()=>false;
  ${oneLine("const reviewDue=",read("core/puzzle-library.js"))}
  const RT={n:0,me:500}, P={},quickConventional={};
  let TK=0,tab="aprender",R=null,flip=false,lock=false,g,sel,pen,pf,arrows,hint,AN,SP;
  let studio=null,master=null,puzzle=null,learnSection="home";
  const restoreMarker=()=>0,gameInProgress=()=>false,openingLessonActive=()=>false;
  const selectTab=t=>tab=t, openLearn=s=>learnSection=s;
  const PATH_RECORD="course-path-v1",coursePath=()=>({begun:false}),pathStep=()=>null;
  const noop=()=>{},studyDayStrip={html:()=>"",put(){},moved(){}},learnBackIcon=()=>"",reviewPlace=noop,list=()=>[],dueLibraryGames=list,repertoireItems=list,dueLessons=list,
    guideDueList=list,recognitionAnalysed=noop,tutorTaught=()=>true,autoAnalysis={start:noop,line:()=>"",state:()=>({enabled:false})},reviewConfirm={rest:noop},lanceRules=true,
    appShell={course:()=>"chess",part:()=>null,full:()=>false,busy:()=>false};
  const draw=noop,snd=noop,recognitionGameMove=noop,leaveGame=noop,cancelHistoryScan=noop,
    cancelReviewAnalysis=noop,renderNotebookQuestions=noop,contentReportAction=noop;
  function show(){g=validatedRecordMoves(R.g.mv.slice(0,R.idx),R.g.initialFen)}
  function msg(value){state.html=value;$("#exerciseReviewStatus").textContent=""}
`,"shell-double");
for (const file of ["raw/content-index","raw/diagnostic","raw/curriculum","raw/endgame-translations","core/i18n","raw/lessons","core/lessons","core/engines","core/tutor",
  "core/diagnostic","core/curriculum","core/history","core/progress","core/learning-home",
  "core/context-navigation"]) run(read(file+".js"),file);
run(between("const record =","function validateBackup(",read("core/data.js")),"core/data");
run(between("const PUZZLE_RESULTS_KEPT","function forgetPackedPuzzle(",read("core/puzzle-library.js")),"core/puzzle-library");
run([
  between("var Chess = function(","/* export Chess object"),
  oneLine("const G={k:"),between("function save(trainingDays","function sqName("),
  between("const PT={K:","function snd("),between("function mat(c,col)","function fmt(cp)"),
  oneLine("function moveCode(m)"),between("const escapeHTML =","function botMode("),
  between("const TIPS =","function explainMove("),
  between("function validAnalysis(","function profileHTML("),
  between("function openHistoryGame(","function switchReview("),
  between("function positionKey(","function cancelReviewAnalysis("),
  between("function go(n)","function show()"),
  between("function startExercise(","function start(p)"),
  between("const MASTER_GAMES =","const LEARN_SECTIONS ="),
  between("const PUZZLE_LEVELS =","let learnSection=")
].join("\n"),"index.html");
for (const file of ["raw/tutor-paths","core/puzzle-tutor","core/tutor-memory","core/tutor-cause","core/tutor-voice","core/tutor-board","core/tutor-path","core/tutor-student"]) run(read(file+".js"),file);
run("var historyTitle=()=>\"Partida\";tutorStudyMistakes=()=>new Map();tutorRating=()=>null;tutorRefState=()=>({first:0,last:0,missed:0});","study-double");
run(`
  // Only replace unrelated renderers, retaining renderTraining and its own actions.
  renderDiagnostic=renderDiagnosticTime=renderTutorEvidence=renderTutorCompetences=noop;
  const writes=[];
  historyStore={
    append:async game=>({value:1}),
    patch:async(id,changes,positions)=>{
      if(state.fail)throw new DOMException("Quota","QuotaExceededError");
      writes.push(JSON.parse(JSON.stringify(positions)));
    },
    remove:async()=>{}
  };
  const analyze=async(mv,r)=>{
    const game={mv,m:"2p",variant:"2p",mine:"b",r};
    await addHistoryGame(game);
    const rows=await analyzeGame(game,TK,noop,"full");
    assert.equal(rows?.length,mv.length);
    await historyWrites;
    return game;
  };
`,"history-double");
async function main() {
  await run(`(async()=>{
    const short=await analyze(["f3","e5","g4","Nc6","h3","Qh4#"],"Pretas venceram");
    assert(validatedRecordMoves(short.mv).in_checkmate());
    const answers=diagnosticAnswers();
    for (const probe of [null,"found"]) {
      state.probe=probe; state.answers[2]="found";
      const {priority,observation}=trainingEvidence([short]);
      assert.equal(priority,null);
      assert.equal(observation?.ply,4);
      assert.equal(observation.probeAnswer,probe);
    }
    state.probe=null; state.answers[2]="missed";
    const simple=trainingEvidence([short]).priority;
    assert.equal(simple?.probe,"mate-in-one");
    assert.equal(simple.ply,4);
    const square={key:"square-scheduled",ply:1,held:false,game:{drills:{0:{level:1,due:Date.now()+DAY}}}};
    const both=diagnosticGameEvidence([short],answers.map((a,i)=>i===4?"missed":a),[square]);
    assert.equal(both.priority?.probe,"mate-in-one");
    assert.equal(both.observation?.deferred,true);
    assert.equal(both.observation.reviewDue,square.game.drills[0].due);
    console.log("diagnostic negatives and scheduled square + available mate OK");
    // A test continuation only. Historical score remains unchanged.
    const prefix=MASTER_GAMES[2].moves.slice(0,-1);
    const line=prefix.concat(["Ra7","Qc8","Ra2","Qb8","Ra7","Qc8","Ra2","Qb8"]);
    assert(validatedRecordMoves(line).in_threefold_repetition());
    assert(!validatedRecordMoves(line.slice(0,-1)).game_over());
    const long=await analyze(line,"Empate");
    const k=prefix.length,fen=validatedRecordMoves(prefix).fen();
    const after=new Chess(fen);after.move("Ne2+");
    const e=await evalFen(after.fen(),"full");
    console.log(JSON.stringify({fen,k,best:long.an[k].b,played:long.an[k].san,
      theme:long.an[k].theme,provisional:long.an[k].provisional,afterNe2:{mate:e.mate,cp:e.cp,provisional:e.provisional}}));
    assert(e.mate<0&&!e.provisional&&!after.in_checkmate());
    assert.equal(trainingEvidence([long]).priority?.ply,k+1);
    const baseline=JSON.stringify([RT,progressData.rating,answers,long.mv]);
    const reset=()=>{
      writes.length=0;delete long.drills;delete P.$training;state.saved={};
      tab="aprender";learnSection="home";R=null;contextualClear();
    };
    const start=async(origin="home")=>{
      learnSection=origin;
      if(origin==="home"){
        const next=journeyNext([long]);assert.equal(next.kind,"priority");next.start();
      }else{
        renderTraining($("#learnMenu"),[long]);await $("#tutorNextStart").onclick({});
      }
      assert.equal(tab,"rev");assert.equal(g.turn(),"b");assert.equal(flip,true);
      assert.equal(R.exercise.k,k);assert.equal(R.exercise.fromTutor,true);
      assert.equal(g.fen(),fen);assert(!/exerciseOutcome|[BART]a3#|[RT]c2#/.test(state.html));
    };
    const move=async san=>{
      const candidate=g.moves({verbose:true}).find(m=>m.san===san);
      assert(candidate);await checkExercise(candidate);await historyWrites;
    };
    reset();
    for(const origin of ["home","training"]){
      await start(origin);endExercise();
      assert.equal(tab,"aprender");assert.equal(learnSection,origin);
      assert.equal(writes.length,0);assert.equal(long.drills,undefined);
    }
    $("#trainingPrioritySource").onclick();
    assert.equal(R.idx,k+1);assert.equal(R.exercise,null);assert.equal(R.g.mv[k],"Ra7");
    console.log("home, plan, cancel, source OK (DOM double)");
    reset();openHistoryGame(long);startExercise(k+1,true);
    await move("Ne2+");
    assert.equal(long.drills[k].level,1);
    console.log("generic accepts forced mate continuation OK");
    reset();await start();await move("Ne2+");
    console.log(JSON.stringify({directStrong:{miss:R.exercise.miss,done:!!R.exercise.done,level:long.drills?.[k]?.level,writes:writes.length}}));
    assert(R.exercise.miss&&!R.exercise.done&&writes.length===0);
    assert(!long.drills&&!/exerciseOutcome|[BA]a3#|[RT]c2#/.test(state.html));
    assert(state.html.includes(lessonText(mateUnsolvedFeedback(after))));
    assert.equal(g.fen(),fen);
    const priority=trainingEvidence([long]).priority;
    const gameWithStaleReference={...long,an:long.an.map((j,i)=>i===k?
      {...j,b:{from:"c3",to:"e2",san:"Ce2+"}}:j)};
    assert(!tutorPriorityPracticeEligible({...priority,game:gameWithStaleReference}));
    const probe=DIAGNOSTIC_PROBES["mate-in-one"];
    const example=new Chess(probe.fen);
    assert.equal(example.moves().filter(s=>s.endsWith("#")).sort().join(" "),"Qe8# Qg7#");
    for(const lang of ["pt-BR","en","es"]){
      uiLanguage=lang;
      for(const answer of ["Ba3#","Rc2#","retry","reveal"]){
        reset();await start("training");
        assert(state.html.includes(uiText("Mate em um lance")));
        const assist=["retry","reveal"].includes(answer),now=Date.now();
        if(assist){
          await move(answer==="retry"?"Ne2+":"Ra7");
          assert(R.exercise.miss&&!R.exercise.done&&!long.drills);
          assert(!/exerciseOutcome|[BA]a3#|[RT]c2#/.test(state.html));
        }
        if(answer==="reveal"){revealExercise();await historyWrites;}
        else await move(assist?"Rc2#":answer);
        assert(R.exercise.done);
        assert.equal(g.in_checkmate(),answer!=="reveal");
        assert(state.html.includes("exerciseOutcome"));
        if(answer==="reveal")assert(state.html.includes(storedNotation(long.an[k].b.san)));
        else assert(state.html.includes(localizedNotation(g.history().at(-1))));
        const drill=long.drills[k];
        assert.equal(drill.level,assist?0:1);
        assert(drill.due>=now+DAY&&drill.due<=Date.now()+DAY);
        assert.equal($("#exerciseReviewStatus").textContent,curriculumReviewStatus(drill));
        assert.equal(trainingTotals().today.counts.reviews,assist?0:1);
        revealExercise();assert.equal(writes.length,1);
        assert.equal(writes[0].drills[k].due,drill.due);
        endExercise();assert.equal(learnSection,"training");
        assert.equal(trainingEvidence([long]).priority,null);
        assert.equal(trainingEvidence([long]).observation.reviewDue,drill.due);
        assert(!tutorPriorityPracticeEligible(priority,drill.due-1));
        assert(tutorPriorityPracticeEligible(priority,drill.due));
        assert.equal(JSON.stringify([RT,progressData.rating,diagnosticAnswers(),long.mv]),baseline);
      }
      console.log(lang,"two immediate mates, retry, reveal, one write, deadline and return OK");
    }
    uiLanguage="pt-BR";
    reset();await start();state.fail=true;await move("Rc2#");
    assert.equal(writes.length,0);assert.equal(failedHistoryWrites.size,1);
    assert.equal($("#exerciseReviewStatus").textContent,uiText("Não foi possível confirmar o salvamento da revisão. Consulte o aviso do histórico."));
    console.log("write failure",$("#exerciseReviewStatus").textContent,"reviews",trainingTotals().today.counts.reviews);
    assert.equal(trainingTotals().today.counts.reviews,0);
    const pending=trainingEvidence([long]).observation;
    assert(pending.deferred&&pending.reviewUnconfirmed);assert.equal(pending.reviewDue,undefined);
    state.fail=false;retryHistoryWrites();await historyWrites;
    assert.equal(trainingEvidence([long]).observation.reviewDue,long.drills[k].due);
    assert.equal(writes.length,1);assert.equal(failedHistoryWrites.size,0);
    reset();await start();await removeHistoryGame(long);await move("Rc2#");
    const staleStatus=$("#exerciseReviewStatus").textContent;
    console.log("stale",JSON.stringify({writes:writes.length,staleStatus,reviews:trainingTotals().today.counts.reviews}));
    assert.equal(writes.length,0);
    assert.equal(staleStatus,uiText("A partida saiu do histórico. A revisão não foi salva."));
    assert.equal(trainingTotals().today.counts.reviews,0);
    reset();await addHistoryGame(long);await start();
    const removing=removeHistoryGame(long);
    await move("Ba3#");await removing;
    assert.equal(writes.length,0);assert.equal(trainingTotals().today.counts.reviews,0);
    assert.equal($("#exerciseReviewStatus").textContent,staleStatus);
    console.log("failure, retry, stale and enqueued removal OK");
    assert.equal(JSON.stringify([RT,progressData.rating,diagnosticAnswers(),long.mv]),baseline);
  })()`,"priority-scenarios");
}
main().then(()=>assert(counted>0,"a saved review counts for the days in a row")).catch(error=>{console.error(error);process.exitCode=1});
