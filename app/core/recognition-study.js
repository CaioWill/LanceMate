/* SPDX-License-Identifier: AGPL-3.0-only */
/* Study achievements. Each one counts from now on, only when the app itself saw the answer: first
 * attempt, no hint. Nothing is awarded for progress made before this version existed. */
const RECOGNITION_STRATEGY_BOOK="clear-strategy",RECOGNITION_ENDINGS=["quadrado","oposicao","lucena","philidor"];

// The first run of this version: games played before it never count.
const recognitionStudySince=(()=>{
  const saved=readSaved("lcStudyAwards",null);
  if(Number.isSafeInteger(saved)&&saved>0)return saved;
  const now=Date.now();
  try{writeSaved("lcStudyAwards",now);}catch(_){}
  return now;
})();

// A tournament of the Arena played to the end by the person, whatever the result.
async function recognitionTournament(started) {
  try{
    const capture=recognitionBegin("tournament","cup:"+started);recognitionTouch(capture);
    return await recognitionFinish(capture,["torneio"],{finished:true});
  }catch(_){return false}
}
// One fact, once: the same exercise never counts twice for the same achievement.
async function recognitionTask(criterion,key,kind) {
  try{
    const scope=recognitionPlace()||recognitionOnDevice(),id="task:"+criterion+":"+key;
    if(!scope||!/^[a-z0-9:_./-]{1,160}$/i.test(criterion+":"+key))return false;
    const data=await recognitionTransaction(scope);
    if(recognitionTold(data,criterion)>=recognitionTop(criterion)||data.events.some(event=>event.id===id)||
      data.awards.find(award=>award.id===criterion)?.more?.includes(recognitionShort(id,criterion)))return false;
    const capture=recognitionBegin("study-task",id);
    recognitionTouch(capture);
    return await recognitionFinish(capture,[criterion],{correct:true,kind});
  }catch(_){return false}
}
// Solved at the first attempt, without a hint, and never seen before in the account or device.
function recognitionPuzzle(activity,seen,first) {
  if(seen||activity.assisted||activity.review||!activity.marks.length||activity.marks.some(mark=>mark!=="correct"))return;
  const theme=activity.theme||"mate";
  if(theme==="fork")void recognitionTask("garfo",activity.id,"puzzle");
  if(theme==="defensiveMove")void recognitionTask("defesa",activity.id,"puzzle");
  if(first==="n")void recognitionTask("cavalos",theme,"puzzle");
}
// Application and review of a lesson have a single attempt. `previous` is the progress before it.
function recognitionLesson(id,stage,previous,now=Date.now()) {
  if(stage==="transfer"&&previous.transfer===undefined){
    if(["answer-check","special-moves"].includes(id))void recognitionTask("fundamentos",id,"lesson");
    if(id===MATE_CALCULATION_ID)void recognitionTask("calculo","transfer","lesson");
  }
  if(stage==="recall"&&previous.due<=now){
    void recognitionTask("revisao","lesson-"+id,"review");
    if(id===MATE_CALCULATION_ID)void recognitionTask("calculo","recall","lesson");
  }
  if(stage==="visualization"&&!previous.visualization)void recognitionTask("calculo","visualization","lesson");
}
// A whole study from the first page, every question right the first time and no hint.
function recognitionGuide(guide,previous,now=Date.now()) {
  const asked=guide.cards.filter(card=>card.k==="ask"||card.k==="play").length;
  if(!asked||guide.right!==asked||guide.wrong||guide.helped)return;
  if(guide.kind==="ending"&&RECOGNITION_ENDINGS.includes(guide.id))void recognitionTask("finais",guide.id,"study");
  if(guide.kind==="book"&&guide.id.startsWith(RECOGNITION_STRATEGY_BOOK+"/")&&!guide.id.endsWith("/review"))void recognitionTask("estrategia",guide.id,"study");
  if(previous.doneAt&&previous.due<=now)void recognitionTask("revisao",guide.kind+"-"+guide.id,"review");
}
// Practice against the engine, finished without a move that gives the result away.
function recognitionPractice(guide,card,mated) {
  if(guide.kind!=="ending"||guide.slips||guide.helped)return;
  if(card.m==="draw"){if(!mated)void recognitionTask("impossivel",guide.id,"practice");return;}
  if(!mated)return;
  void recognitionTask("mate",guide.id,"practice");
  void recognitionTask("fundamentos","mate","practice");
}
// Called when the analysis of a game is ready: the opening studied before it and the mistakes that stopped.
function recognitionAnalysed(game) {
  try{
    const color=historyColor(game),played=matchDate(game);
    if(!color||!played||played<recognitionStudySince||["pgn","lichess","chesscom"].includes(game.variant)||!validAnalysis(game))return;
    const opening=tutorOpeningFor(game),studied=opening?tutorRefState(["opening",opening]):null;
    if(studied?.first&&studied.first<played){
      const own=game.an.filter((row,ply)=>recordTurn(game,ply)===color).slice(0,8);
      if(own.length===8&&own.every(row=>row.cls!==null&&!row.provisional&&row.cls<5))
        void recognitionTask("aplicacao",(game.playedAt||played).toString(36)+"-"+opening,"game");
    }
    for(const path of tutorPaths(H).done){
      const later=H.filter(item=>historyColor(item)&&!["pgn","lichess","chesscom"].includes(item.variant)&&validAnalysis(item)&&(matchDate(item)??0)>Math.max(path.finished,recognitionStudySince)).length;
      if(path.games>=2&&later>=3)void recognitionTask("evolucao",path.id,"game");
    }
  }catch(_){/* An achievement never interrupts the analysis. */}
}
