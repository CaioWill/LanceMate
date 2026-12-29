/* SPDX-License-Identifier: AGPL-3.0-only
 * Original teaching material: CC BY-SA 4.0.
 */
// Endings are guided studies: content/endings-*.txt, opened by core/guide.js.
const STUDIES = CONTENT_INDEX.endings.map(({id,group,level,title})=>({id,group,level,title:title[0]}));
const CONCEPTS = [
  {title:"Afogamento",study:"dama",text:"Se o jogador da vez não tem nenhum lance legal e seu rei não está em xeque, a partida é empatada. Teste como a dama pode limitar casas sem deixar o rei adversário sem jogada."},
  {title:"Oposição",study:"oposicao",text:"Na oposição direta, uma casa separa os reis em uma fileira ou coluna. É um recurso dos finais de peão. A utilidade depende das casas disponíveis e de quem deve jogar."},
  {title:"Interposição",study:"lucena",text:"Interpor uma peça entre o rei e a peça que dá xeque funciona contra damas, torres e bispos. No final de Lucena, a torre pode interromper a sequência de xeques e proteger o peão passado."},
  {title:"Peão passado",study:"peao-distante",text:"Um peão é passado quando não há peões inimigos na sua coluna nem nas colunas adjacentes que possam impedi-lo de avançar. Peças e reis ainda podem bloqueá-lo."},
  {title:"Rede de mate",study:"torre",text:"Peças coordenadas retiram as casas de fuga. O xeque-mate exige que o rei esteja em xeque e que captura, bloqueio e fuga sejam impossíveis."},
  {title:"Bispo da cor errada",study:"bispo-canto",text:"Num final de rei, bispo e peão de torre contra rei, o defensor pode empatar se alcançar o canto de promoção de cor oposta à do bispo. Observe como o peão e os reis limitam as fugas."},
  {title:"Xeques por trás",study:"philidor",text:"Em finais de torre, dê xeque por trás quando houver distância e o peão limitar o movimento do rei adversário. Na defesa de Philidor, a torre muda de função depois do avanço do peão."},
  {title:"Bispos de cores opostas",study:"bispos-opostos",text:"Cada bispo atua em casas de uma só cor. O defensor pode bloquear um peão passado na cor do próprio bispo, se o rei e os demais peões do adversário não conseguirem romper o bloqueio."},
  {title:"Material insuficiente",study:"cavalo-sacrificio",text:"Se nenhuma sequência de lances legais pode levar a xeque-mate, a posição está morta e termina empatada. Rei e cavalo contra rei é um exemplo."},
];
const LIBRARY_TERMS={
  "Desvio":"Atrair uma peça para longe da tarefa de defesa que ela cumpre.",
  "Coluna aberta":"Coluna sem peões, por onde as torres podem penetrar na posição adversária.",
  "Rede de mate":"Coordenação de peças que cobre as casas de fuga e impede as defesas contra o mate.",
  "Xeque descoberto":"Uma peça se move e revela a linha de ataque de outra peça contra o rei.",
  "Peão passado":"Peão que não tem peões adversários à frente na mesma coluna nem nas colunas vizinhas para detê-lo.",
  "Torre na sétima":"Torre que penetra na fileira inicial dos peões adversários. Pode atacar vários alvos pela mesma fileira e limitar o rei na última."
};

function libraryExerciseMove(move) {
  const {game,exercise}=master;
  const lesson=libraryLesson(game);
  if (!exercise||exercise.answered||!playerStudy.personalCurrent(master.studyAuthority)) return;
  recognitionTouch(exercise.recognition);
  exercise.answered=true;
  exercise.tried=move.san;
  exercise.correct=lesson.ok?Boolean(lesson.ok[move.san]):move.san===lesson.moves[0];
  learningMessage(uiText("Você escolheu {move}.",{move:localizedNotation(move.san)}));
  void saveLibraryAttempt(master,exercise);
}
async function saveLibraryAttempt(activity,exercise,retry=false){
  const {game,studyAuthority:authority}=activity;
  const active=()=>master===activity&&master.exercise===exercise&&playerStudy.personalCurrent(authority);
  if(!active()||!exercise.answered||exercise.saving||(retry&&exercise.saveIssue!=="retry"))return;
  exercise.saving=true;
  exercise.saveIssue=null;
  try{
    const pending=persistChapter(game,{},{authority,exercise:exercise.correct});
    if(pending){draw();await pending;}
  }catch(error){
    exercise.saveIssue=error?.message==="STUDY_SCOPE_CONCURRENT"?"changed":"retry";
  }
  exercise.saving=false;
  if(!exercise.saveIssue&&exercise.correct&&playerStudy.personalCurrent(authority)){
    recordTraining("library");
    void recognitionFinish(exercise.recognition,["biblioteca"],{correct:true,source:"library-exercise"});
  }
  if(!active())return;
  draw();
  if(retry)$(exercise.saveIssue==="retry"?"#retryLibrarySave":"#watchSolution")?.focus();
}
let studio=null;
const libraryState=readSaved("lcLibrary",{});
const LIBRARY_TOPICS={
  attack:"Ataque",defense:"Defesa",position:"Xadrez posicional",endgames:"Finais",
  masters:"Grandes mestres",classics:"Partidas clássicas",mistakes:"Aprendizado com erros"
};
let libraryTopic="all";
// A game that is now part of the app is not listed again from an installed pack.
function libraryGames() { return [...MASTER_GAMES,...collectionItems("games").filter(item=>!MASTER_GAMES.some(game=>game.id===item.id))]; }
function libraryLesson(game) { return game.exercise; }
function libraryName(game) { return game.name; }
function libraryVariations(game) { return game.variations??[]; }
// Built-in texts have the three languages; the ones in downloaded packs are in Portuguese.
function libraryPassage(text) {
  return Array.isArray(text)?{text:guideWords(text),lang:uiLanguage}:{text:text??"",lang:"pt-BR"};
}
function libraryPassageHTML({text,lang}) {
  return '<span lang="'+lang+'">'+escapeHTML(text).replaceAll(" // ","<br><br>")+'</span>';
}
function libraryTopics(game) {
  return game.topics||["classics"];
}
function dueLibraryGames(games=libraryGames(),now=Date.now()) {
  return games.flatMap(game=>{
    const {answered,review}=savedChapter(game);
    if (!libraryLesson(game)||(!review&&!answered)) return [];
    const due=Number.isFinite(review?.due)?review.due:0;
    return reviewDue(due,now)?[{game,due}]:[];
  }).sort((a,b)=>a.due-b.due).map(({game})=>game);
}
/* Catalog composition from library2() in the approved entrega (proposta2.js). */
function libraryCatalogStatus(game,due) {
  const saved=savedChapter(game), labels=[];
  if (Number.isInteger(saved.bookmark)) labels.push(uiText("Posição marcada"));
  if (saved.last>0) labels.push(uiText("Leitura em andamento"));
  if (due.includes(game)) labels.push(uiText("Revisão disponível."));
  return labels.length?'<small class="library-card-status">'+escapeHTML(labels.join(" · "))+'</small>':"";
}
function libraryCatalogTitle(game) {
  const event=libraryPassage(game.event).text;
  const parts=event.split(" · ");
  return (game===MASTER_GAMES[0]||game===MASTER_GAMES[1])&&parts.length>1?parts.at(-1):libraryName(game);
}
function renderLibraryMenu(menu) {
  loadGames().catch(()=>{});
  const games=libraryGames(), due=dueLibraryGames(games);
  const topics=Object.entries(LIBRARY_TOPICS).filter(([topic])=>games.some(game=>libraryTopics(game).includes(topic)));
  if (libraryTopic!=="all"&&!topics.some(([topic])=>topic===libraryTopic)) libraryTopic="all";
  const available=games.map((game,index)=>({game,index}))
    .filter(({game})=>libraryTopic==="all"||libraryTopics(game).includes(libraryTopic));
  const featured=[...available].sort((a,b)=>{
    const x=savedChapter(a.game), y=savedChapter(b.game);
    const opened=item=>Number.isFinite(item.openedAt)?item.openedAt:0;
    return opened(y)-opened(x)||Number(y.last>0)-Number(x.last>0)||a.index-b.index;
  })[0];
  const rest=available.filter(item=>item!==featured);
  const bookInfo=game=>{
    return uiText("Partida comentada · {count} partes",{count:game.parts??game.chapters.length});
  };
  const feature=featured?(()=>{
    const {game,index}=featured, saved=savedChapter(game);
    const title=libraryCatalogTitle(game), year=libraryPassage(game.event).text.match(/\b\d{4}\b/)?.[0];
    const action=uiText(saved.last>0||Number.isFinite(saved.openedAt)?"Continuar leitura":"Começar leitura");
    return '<article class="bookcover" aria-labelledby="libraryFeatureTitle"><div class="cover-art" aria-hidden="true">'+
      '<span>'+escapeHTML(uiText("Clássicos do xadrez"))+'</span><strong>♞</strong><small>'+String(index+1).padStart(2,"0")+
      (year?' · '+year:'')+'</small></div><div class="library-feature-content"><div class="eyebrow">'+escapeHTML(bookInfo(game))+'</div>'+
      '<h2 id="libraryFeatureTitle">'+escapeHTML(title)+'</h2><p>'+escapeHTML(libraryName(game))+' · '+
      libraryPassageHTML(libraryPassage(game.theme))+'</p>'+libraryCatalogStatus(game,due)+
      '<button class="primary library-read" type="button" data-master="'+index+'" aria-label="'+escapeHTML(action+' — '+libraryName(game))+'">'+
      learnIcon("arrow",true)+escapeHTML(action)+'</button></div></article>';
  })():"";
  const shortcuts=[['note','Enciclopédia','Consulte regras e conceitos com exemplos.','encyclopedia'],
    ['note','Caderno de estudos','Guarde posições, anotações e dúvidas para estudar com o tutor.','notebook'],
    ['download','Coleções','Instale puzzles e partidas comentadas para usar offline.','collections'],
    ['board','Meu repertório','Treine linhas próprias e importe ou exporte PGN.','repertoire'],
    ['board','Estudos de posição','Veja a posição, pense e depois confira a explicação.','studies']];
  menu.insertAdjacentHTML("beforeend",'<header class="learnhead library-catalog-head"><div><div class="eyebrow">'+uiText("Acervo de formação")+'</div><h1>'+uiText("Biblioteca")+'</h1></div>'+
    '<button class="quiet" type="button" id="libraryImport" title="'+escapeHTML(uiText("Importar PGN para o histórico"))+'">'+learnIcon("download",true)+uiText("Importar PGN")+'</button></header>'+
    '<div class="library-shelf">'+(due.length?'<section class="settings-card library-review-card"><h2>'+uiText("Revisão da Biblioteca")+'</h2>'+
    '<p>'+uiText(due.length===1?"{count} exercício disponível.":"{count} exercícios disponíveis.",{count:due.length})+'</p>'+
    '<button class="primary" id="libraryReview">'+escapeHTML(uiText("Revisar {game}",{game:libraryName(due[0])}))+'</button></section>':"")+
    bookShelfHTML()+'<section aria-labelledby="libraryShelfHeading"><div class="library-shelf-header">'+
    '<h2 id="libraryShelfHeading">'+uiText("Partidas comentadas")+'</h2>'+
    '<label>'+uiText("Tema")+' <select id="libraryTopic"><option value="all">'+uiText("Todos os temas")+'</option>'+
    topics.map(([topic,label])=>'<option value="'+topic+'">'+escapeHTML(uiText(label))+'</option>').join("")+'</select></label></div>'+feature+
    '<div class="explorelist library-books">'+rest.map(({game,index})=>{
      return '<button type="button" class="task" data-master="'+index+'"><span class="taskicon">'+learnIcon("library")+'</span><span class="tasktext"><strong>'+escapeHTML(libraryName(game))+'</strong>'+
        libraryPassageHTML(libraryPassage(game.event))+
        libraryPassageHTML(libraryPassage(game.theme))+libraryCatalogStatus(game,due)+
        '</span>'+learnIcon("chevron",true)+'</button>';
    }).join("")+'</div></section><section class="library-resources" aria-labelledby="libraryResourcesHeading"><h2 id="libraryResourcesHeading">'+uiText("Ferramentas de estudo")+'</h2><div class="explorelist library-shortcuts">'+
    shortcuts.map(([icon,title,description,section])=>learnTask(icon,title,description,"","library:"+section)).join("")+'</div></section></div>');
  const heading=menu.querySelector(".library-catalog-head"), back=menu.querySelector("#learnHome");
  learnBackIcon(back);
  heading.prepend(back);
  placeQuickPlayConventional(heading);
  const filter=$("#libraryTopic");
  filter.value=libraryTopic;
  filter.onchange=()=>{
    libraryTopic=filter.value;
    renderLearnMenu();
    $("#libraryTopic").focus({preventScroll:true});
  };
  $("#libraryImport").onclick=()=>{settingsPages.open("pgnOpen");$("#pgnOpen")?.click();};
  bookShelfActions(menu);
  if (due.length) $("#libraryReview").onclick=()=>openMaster(due[0],true);
  menu.querySelectorAll("[data-master]").forEach(button=>button.onclick=()=>openMaster(games[button.dataset.master]));
  menu.querySelectorAll('[data-learn-action^="library:"]').forEach(button=>button.onclick=()=>openLearn(button.dataset.learnAction.slice(8)));
}

function libraryKey(game) { return game.id||String(MASTER_GAMES.indexOf(game)); }
function savedChapter(game) {
  const item=libraryState[libraryKey(game)];
  return record(item)?item:{};
}
function persistChapter(game,changes,{authority=master?.studyAuthority??playerStudy.capture(),note=null,exercise=null}={}) {
  if(!playerIdentity.deviceCurrent(authority))return Promise.reject(Error("STUDY_SCOPE_UNAVAILABLE"));
  const id=libraryKey(game);
  const changedChapter=prev=>{
    if(note&&((prev.notes?.[note.index]??"")!==note.previous))throw Error("STUDY_SCOPE_CONCURRENT");
    const next={...prev,...changes};
    if(note)next.notes={...prev.notes,[note.index]:note.value};
    if(exercise!==null){
      const review=prev.review;
      if(!Number.isFinite(review?.due)||reviewDue(review.due))next.review=nextPracticeReview(review,exercise);
      if(exercise){next.answered=true;next.answeredAt=prev.answeredAt??Date.now();}
    }
    return next;
  };
  // Preserve other chapters from disk and refuse to overwrite a changed one.
  const live=JSON.parse(localStorage.getItem("lcLibrary")??"{}");
  if(!record(live)||!record(libraryState)||(live[id]!==undefined&&!record(live[id]))||
     JSON.stringify(live[id])!==JSON.stringify(libraryState[id]))throw Error("STUDY_SCOPE_CONCURRENT");
  const next=changedChapter(live[id]??{});
  writeSaved("lcLibrary",{...live,[id]:next});
  libraryState[id]=next;
  syncTouch("chess");
}
function saveChapterProgress(game,changes,options){
  try{const pending=persistChapter(game,changes,options);if(pending)pending.catch(()=>{const status=$("#libraryStatus");if(status&&master?.game===game)status.textContent=uiText("Não foi possível salvar o progresso da aula. Tente novamente.");});}
  catch(_){const status=$("#libraryStatus");if(status)status.textContent=uiText("Não foi possível salvar o progresso da aula. Tente novamente.");}
}
function showLibraryVariation(line,cursor) {
  const board=new Chess();
  let move=null;
  for (const san of [...master.game.moves.slice(0,line.ply),...line.steps.slice(0,cursor).map(([san])=>san)]) {
    move=board.move(san);
    if (!move) return;
  }
  if (master.index!==line.ply) saveChapterProgress(master.game,{last:line.ply});
  master.index=line.ply; master.branch=false; master.exercise=null;
  master.variant={line,cursor};
  g=board; sel=null;hint=null;AN=move&&cursor?{from:move.from,to:move.to}:null;
  const next=board.moves({verbose:true}).find(candidate=>candidate.san===line.steps[cursor]?.[0]);
  arrows=next?[[next.from,next.to,"#1F9D55"]]:[];
  const original=cursor?line.steps[cursor-1]?.[1]:line.intro;
  const passage=libraryPassage(original);
  if (line.lang) passage.lang=line.lang;
  msg((cursor?"<b>"+localizedNotation(move.san)+"</b>"+(passage.text?" · ":""):"")+
    (passage.text?libraryPassageHTML(passage):""),false,passage);
  draw();
}
function playFromLibrary() {
  if (openMatch.blocks(playFromLibrary)) return;
  if (g.game_over()) return;
  const position=validatedRecordMoves(g.history());
  const origin={master,g,flip,AN,arrows,hint,scroll:$("main").scrollTop,message:$("#msg").innerHTML};
  selectTab("jogar");
  studyReturn=origin;
  mode="historical";
  timeChoice=[0,0];
  newGame(null,position);
  $("#returnLibrary").focus();
}
async function returnLibrary() {
  const origin=studyReturn;
  if (!origin) return;
  selectTab("aprender");const epoch=TK;
  await playerStudy.ensure();
  if(TK!==epoch||tab!=="aprender")return;
  const authority=playerStudy.capture();
  if(origin.master.studyAuthority&&!playerStudy.returnAllowed(origin.master.studyAuthority,authority))return;
  origin.master.studyAuthority=authority;
  learnSection="masters";
  ({master,g,flip,AN,arrows,hint}=origin);
  $("#msg").innerHTML=origin.message;
  draw();
  $("main").scrollTop=origin.scroll;
  $("#libraryPlay")?.focus({preventScroll:true});
}
function libraryTools() {
  const {game,index,branch,exercise,variant}=master;
  const store=savedChapter(game);
  const chapters=game.chapters;
  const lesson=libraryLesson(game);
  const lines=libraryVariations(game);
  const displayedLine=variant?.line;
  const chapter=[...chapters].reverse().find(item=>item.ply<=index);
  const chapterText=chapter&&libraryPassage(chapter.text);
  const chapterTitle=(item,n)=>item.title?libraryPassageHTML(libraryPassage(item.title)):
    escapeHTML(uiText("Capítulo {number}",{number:n+1}));
  const saveNotice=exercise?.saving?"Salvando revisão…":
    exercise?.saveIssue==="changed"?"A Biblioteca mudou. Reabra o aplicativo para conferir a revisão.":
    exercise?.saveIssue?"Não foi possível salvar a resposta. Tente novamente.":"";
  const variationTitle=line=>libraryPassage(line.title);
  const showReading=!exercise||exercise.answered;
  const panel=$("#learnActivity");
  if (chapter&&showReading) {
    $("#libraryChapterTitle").innerHTML=chapterTitle(chapter,chapters.indexOf(chapter));
    $("#libraryChapterTitle").insertAdjacentHTML("afterend",'<details id="libraryChapters"'+(master.chaptersOpen?' open':'')+'>'+
      '<summary>'+learnIcon("learn",true)+escapeHTML(uiText("Capítulos"))+'</summary>'+
      '<div class="library-reader-index" role="group" aria-label="'+escapeHTML(uiText("Capítulos"))+'">'+
      chapters.map((item,n)=>'<button type="button" data-chapter="'+item.ply+'"'+(item===chapter?' aria-current="location"':'')+'>'+
        chapterTitle(item,n)+'</button>').join("")+'</div></details>');
    $("#libraryChapters").ontoggle=event=>{
      if (event.target.isConnected) master.chaptersOpen=event.target.open;
    };
    const chapterCount=document.createElement("span");
    chapterCount.className="book-chapter-count";
    chapterCount.textContent=(chapters.indexOf(chapter)+1)+" / "+chapters.length;
    chapterCount.setAttribute("aria-label",uiText("Capítulo {number}",{number:chapters.indexOf(chapter)+1})+" / "+chapters.length);
    $(".library-reader-meta").append(chapterCount);
  }
  panel.insertAdjacentHTML("beforeend",libraryAskHTML()+
    (showReading&&chapterText&&chapter.ply!==index?'<section class="study-tools bookchapter"><article class="library-reader-chapter"><h3>'+
     uiText("Sobre o capítulo")+'</h3><p>'+libraryPassageHTML(chapterText)+'</p>'+
     '<div class="action-grid"><button id="readChapter">'+uiText("Ouvir capítulo")+'</button></div></article></section>':"")+
    '<section class="study-tools bookcontext3">'+
    (variant?'<div id="bookVariantSteps" class="booknav3">'+
        '<button type="button" class="secondary" id="guidedPrevious"'+(variant.cursor===0?' disabled':'')+'>'+learnIcon("back",true)+uiText("Anterior na variante")+'</button>'+
        '<button type="button" class="primary" id="guidedNext"'+(variant.cursor===displayedLine.steps.length?' disabled':'')+'>'+learnIcon("chevron",true)+uiText("Próximo na variante")+'</button></div>':
      (showReading?lines:[]).map((line,n)=>'<section class="study-guide">'+
        '<h3>'+libraryPassageHTML(variationTitle(line))+'</h3><div class="action-grid action-grid-adaptive"><button '+(n===0?'id="guidedOpen" ':'')+'data-library-variation="'+n+
        '" aria-label="'+escapeHTML(uiText("Abrir variante comentada")+": "+variationTitle(line).text)+'">'+uiText("Abrir variante comentada")+'</button></div></section>').join(""))+
    '<div class="bookextras3"><button id="studyBranch">'+uiText(variant?.line.returnExercise?"Voltar ao exercício":branch||variant?"Voltar à partida":"Explorar variante")+'</button>'+
    '<button id="studyEval">'+uiText("Analisar posição")+'</button><button id="studyBookmark">'+uiText("Marcar posição")+'</button>'+
    (!exercise&&!g.game_over()?'<button id="libraryPlay">'+uiText("Jogar daqui contra o Maia")+'</button>':"")+
    (Number.isInteger(store.bookmark)?'<button id="studyJumpBookmark">'+uiText("Ir ao marcador")+'</button>':"")+'</div>'+
    '<label for="libraryNote">'+uiText("Minhas notas")+'</label><textarea id="libraryNote" rows="2" maxlength="1000"></textarea>'+
    '<p id="libraryStatus" role="status">'+(branch?uiText("Explorando uma variante independente."):"")+'</p></section>'+
    (lesson?'<section class="study-tools bookexercise'+(exercise?' insight':'')+'">'+
      '<h3 id="libraryQuestion" tabindex="-1">'+uiText("O que você jogaria?")+'</h3>'+
      (exercise?'<p>'+libraryPassageHTML(libraryPassage(lesson.question))+'</p>':'<p>'+uiText("Encontre o lance decisivo nesta partida.")+'</p>')+
      (exercise?.answered?'<p role="status">'+escapeHTML(exercise.correct?uiText("Você encontrou o lance da partida."):
        uiText("{move} é outra ideia. Compare com o lance da partida.",{move:localizedNotation(exercise.tried)}))+
        ' '+libraryPassageHTML(libraryPassage(libraryFeedback(lesson,exercise)))+'</p>':"")+
      (saveNotice?'<p role="status" id="librarySaveStatus">'+uiText(saveNotice)+'</p>':"")+
      '<div class="action-grid action-grid-adaptive">'+
      (exercise?.saveIssue==="retry"?'<button type="button" id="retryLibrarySave">'+uiText("Tentar salvar novamente")+'</button>':"")+
      (exercise?.answered?'<button id="watchSolution">'+uiText("Ver sequência no tabuleiro")+'</button>':"")+
      '<button id="libraryExercise">'+uiText(exercise?"Recomeçar exercício":store.review||store.answered?"Revisar exercício":"Iniciar exercício")+'</button></div>'+
      (!saveNotice&&Number.isFinite(store.review?.due)?'<p>'+ escapeHTML(reviewDue(store.review.due)?uiText("Revisão disponível."):
        uiText("Próxima revisão em {time}.",{time:new Date(store.review.due).toLocaleString(uiLanguage)}))+'</p>':"")+
      (!exercise||exercise.answered?'<details><summary>'+uiText("Ensinamento da partida e glossário")+'</summary><p>'+
        libraryPassageHTML(libraryPassage(lesson.takeaway))+'</p><dl>'+
        lesson.terms.map(term=>'<dt>'+escapeHTML(uiText(term))+'</dt><dd>'+escapeHTML(uiText(LIBRARY_TERMS[term]))+'</dd>').join("")+'</dl></details>':"")+
      '</section>':""));
  libraryAskActions();
  if ($("#readChapter")) {
    $("#readChapter").disabled=!VOZ||!deviceVoice.has();
    $("#readChapter").onclick=()=>speak(chapterText.text,chapterText.lang);
  }
  if($("#retryLibrarySave")){
    const activity=master;
    $("#retryLibrarySave").onclick=()=>saveLibraryAttempt(activity,exercise,true);
  }
  if ($("#libraryExercise")) $("#libraryExercise").onclick=()=>{
    showMaster(lesson.ply,true);
    $("#appMain").scrollTop=0;
    $("#libraryQuestion").focus({preventScroll:true});
  };
  if ($("#watchSolution")) $("#watchSolution").onclick=()=>{
    const steps=lesson.moves.map((move,i)=>[move,[
      lesson.comments?.[i]??(i===0?lesson.feedback:""),
      i===lesson.moves.length-1?lesson.takeaway:""
    ].filter(Boolean).map(text=>libraryPassage(text).text).join(" ")]);
    const lang=libraryPassage(lesson.question).lang;
    showLibraryVariation({title:uiText("Solução do exercício"),lang,intro:libraryPassage(lesson.question).text,ply:lesson.ply,steps,
      exerciseSource:lesson,returnExercise:master.tutorOrigin?exercise:null},0);
    $("#appMain").scrollTop=0;
    $("#guidedNext")?.focus({preventScroll:true});
  };
  if ($("#libraryPlay")) $("#libraryPlay").onclick=playFromLibrary;
  panel.querySelectorAll("[data-chapter]").forEach(button=>button.onclick=()=>{
    const ply=Number(button.dataset.chapter);
    master.chaptersOpen=true;
    showMaster(ply);
    $('[data-chapter="'+ply+'"]')?.focus({preventScroll:true});
  });
  panel.querySelectorAll("[data-library-variation]").forEach(button=>button.onclick=()=>{
    showLibraryVariation(lines[Number(button.dataset.libraryVariation)],0);
    $("#appMain").scrollTop=0;
    $("#guidedNext")?.focus({preventScroll:true});
  });
  if (variant) {
    const navigate=(selector,cursor)=>{
      showLibraryVariation(variant.line,cursor);
      ($(selector+":enabled")||$("#studyBranch")).focus({preventScroll:true});
    };
    $("#guidedPrevious").onclick=()=>navigate("#guidedPrevious",variant.cursor-1);
    $("#guidedNext").onclick=()=>navigate("#guidedNext",variant.cursor+1);
  }
  $("#studyBranch").onclick=()=>{
    if (master.variant) {
      if(variant.line.returnExercise){
        showMaster(index,true,variant.line.returnExercise);
        $("#watchSolution")?.focus();
        return;
      }
      showMaster(index);
      const guidedIndex=lines.indexOf(variant.line);
      $(guidedIndex===-1?"#libraryExercise":'[data-library-variation="'+guidedIndex+'"]')?.focus();
    } else if (master.branch) {
      showMaster(index);
      $("#studyBranch")?.focus({preventScroll:true});
    } else {
      master.exercise=null; master.branch=true;
      msg(uiText("Explore lances no tabuleiro. A partida original continua disponível.")); draw();
      $("#appMain").scrollTop=0;
      $("#studyBranch")?.focus({preventScroll:true});
    }
  };
  $("#studyBookmark").onclick=async()=>{const activity=master;try{await persistChapter(game,{bookmark:index});if(master!==activity)return;draw();$("#libraryStatus").textContent=uiText("Posição marcada.");}catch(_){if(master===activity&&$("#libraryStatus"))$("#libraryStatus").textContent=uiText("Não foi possível salvar o progresso da aula. Tente novamente.");}};
  if ($("#studyJumpBookmark")) $("#studyJumpBookmark").onclick=()=>showMaster(store.bookmark);
  const field=$("#libraryNote"),noteStatus=$("#libraryStatus"),activity=master;
  let previous=typeof store.notes?.[index]==="string"?store.notes[index]:"";
  field.value=previous;
  field.onchange=async()=>{
    if(!field.isConnected||master!==activity||!playerStudy.personalCurrent(activity.studyAuthority))return;
    const value=field.value.trim();
    try{
      await persistChapter(game,{},{authority:activity.studyAuthority,note:{index,previous,value}});
      previous=value;
      if(field.isConnected&&field.value.trim()===value)noteStatus.textContent=uiText("Nota salva.");
    }catch(error){
      if(field.isConnected&&field.value.trim()===value)noteStatus.textContent=uiText(error?.message==="STUDY_SCOPE_CONCURRENT"?
        "A nota não foi salva. Copie seu texto antes de sair e confira as alterações em outra aba.":
        "Não foi possível salvar a nota. Copie o texto antes de sair.");
    }
  };
  const showLibraryReport=()=>{
    const report=master.boardEvaluation;
    if(report?.fen!==g.fen()||!report.result)return;
    const result=report.result,pv=result.pv?.length?line(report.fen,result.pv,5,localizedNotation).s.join(" "):"";
    $("#libraryStatus").textContent=[uiText(result.source),result.provisional?uiText("Provisória"):"",pv].filter(Boolean).join(" · ");
  };
  showLibraryReport();
  $("#studyEval").onclick=async()=>{
    const fen=g.fen(), marker=master;
    const request={fen};marker.boardEvaluation=request;renderBoardEvaluation();
    $("#libraryStatus").textContent=uiText("Analisando esta posição…");
    const result=await evalFen(fen);
    if (tab!=="aprender"||master!==marker||marker.boardEvaluation!==request||g.fen()!==fen||!$("#libraryStatus")) return;
    request.result=result;renderBoardEvaluation();
    if(result){showLibraryReport();revealBoardEvaluation("studyEval");}else $("#libraryStatus").textContent=uiText("Avaliação indisponível.");
  };
}

function libraryScore(panel,game,index) {
  const pairs=[];
  for (let start=0;start<game.moves.length;start+=2) {
    const moves=game.moves.slice(start,start+2).map((san,offset)=>{
      const ply=start+offset+1;
      const notation=localizedNotation(san);
      const label=(start/2+1)+(offset?'… ':'. ')+notation;
      return '<button type="button" data-library-ply="'+ply+'"'+(ply===index?' aria-current="step"':'')+'>'+
        '<span class="sr-only">'+escapeHTML(label)+'</span><span aria-hidden="true">'+escapeHTML(notation)+'</span></button>';
    }).join("");
    pairs.push('<li><span>'+(start/2+1)+'.</span>'+moves+'</li>');
  }
  panel.querySelector(".master-controls").insertAdjacentHTML("afterend",
    '<details class="library-reader-score"'+(master.scoreOpen?' open':'')+'><summary>'+uiText("Lances da partida")+
    '</summary><ol>'+pairs.join("")+'</ol></details>');
  const score=panel.querySelector(".library-reader-score"), list=score.querySelector("ol");
  const active=list.querySelector('[aria-current="step"]');
  const reveal=()=>{
    if (score.open&&active) list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight/2);
  };
  score.ontoggle=()=>{
    if (!score.isConnected||!master) return; // toggle is asynchronous; the reader may be closed.
    master.scoreOpen=score.open;
    reveal();
  };
  list.onclick=event=>{
    const move=event.target.closest("[data-library-ply]");
    if (!move) return;
    master.scoreOpen=score.open;
    showMaster(Number(move.dataset.libraryPly));
    panel.querySelector('[data-library-ply="'+move.dataset.libraryPly+'"]')?.focus({preventScroll:true});
  };
  reveal();
}

function fenPosition(fen) {
  const value=fen.trim().replace(/\s+/g," "), validator=new Chess();
  if (!validator.validate_fen(value).valid||!validator.load(value)) throw new Error("FEN inválida.");
  const pieces=validator.board().flat().filter(Boolean);
  if (["b","w"].some(color=>pieces.filter(p=>p.type==="k"&&p.color===color).length!==1)||
    validator.board()[0].concat(validator.board()[7]).some(p=>p?.type==="p")) {
    throw new Error("A posição deve ter dois reis e nenhum peão na primeira ou oitava fileira.");
  }
  const reverse=value.split(" ");
  reverse[1]=reverse[1]==="w"?"b":"w";
  reverse[3]="-";
  if (new Chess(reverse.join(" ")).in_check()) throw new Error("O lado que acabou de jogar está em xeque.");
  return validator;
}
function learningMessage(message,error=false) {
  const text=uiText(message);
  msg('<span lang="'+uiLanguage+'">'+escapeHTML(text)+'</span>',error,{text,lang:uiLanguage});
}
/* FEN imports use the same position and metadata validation as the real editor. */
function validateLabFen(value) {
  const fields=value.trim().split(/\s+/);
  if(fields.length!==6||!/^[prnbqkPRNBQK1-8/]+$/.test(fields[0])) throw new Error("FEN inválida.");
  if(!fields.slice(4).every(n=>/^\d+$/.test(n)&&Number.isSafeInteger(Number(n)))||Number(fields[5])<1) throw new Error("Informe um contador de meios-lances a partir de zero e um número de lance a partir de um.");
  const position=fenPosition(value), editor=editorState(position);
  const rights=fields[2];
  if(rights!=="-"&&[...rights].some(right=>!editorRights(editor).includes(right))) throw new Error("Direitos de roque incompatíveis com as peças da posição.");
  return editorPosition(editor);
}
function cancelLabAnalysis() {
  if(studio?.labAnalysis?.controller) studio.labAnalysis.controller.abort();
  if(studio) studio.labAnalysis=null;
  cancelNotebookAnalysis();
}
function renderLabAnalysis() {
  const status=$("#labAnalysisStatus"), run=$("#labAnalyze"), cancel=$("#labCancelAnalysis");
  if(!status||!run||!cancel) return;
  const report=studio.labAnalysis?.fen===g.fen()?studio.labAnalysis:null;
  const moveFocus=report?.controller?document.activeElement===run:document.activeElement===cancel;
  run.disabled=Boolean(report?.controller);cancel.hidden=!report?.controller;
  if(moveFocus) (report?.controller?cancel:run).focus({preventScroll:true});
  renderBoardEvaluation();
  status.textContent=report?.controller?uiText("Analisando esta posição…"):report?.cancelled?uiText("Operação cancelada."):report?.result?[
    uiText(report.result.source),report.result.provisional?uiText("Provisória"):null,
    report.result.pv?.length?line(report.fen,report.result.pv,6,localizedNotation).s.join(" "):null
  ].filter(Boolean).join(" · "):report?uiText("Avaliação indisponível."):"";
}
async function analyzeLabPosition() {
  const activity=studio,fen=g.fen(),controller=new AbortController();
  cancelLabAnalysis();
  const report={fen,controller};activity.labAnalysis=report;renderLabAnalysis();
  const result=await evalFen(fen,"deep",controller.signal);
  if(studio!==activity||activity.labAnalysis!==report||g.fen()!==fen||activity.editor||tab!=="aprender") return;
  report.controller=null;report.result=result;report.cancelled=controller.signal.aborted;renderLabAnalysis();if(result&&!report.cancelled)revealBoardEvaluation("labAnalyze");contentReportRefresh("lab");
}
// A presentation uses the open lab board. Its first ply is also the limit for going back.
function labPresentation(panel) {
  const activity=studio, demo=activity.labDemo, board=g;
  const current=()=>tab==="aprender"&&learnSection==="lab"&&studio===activity&&studio.labDemo===demo&&g===board;
  const moves=board.history().slice(demo.start);
  const line=moves.map((move,i)=>{
    const ply=i+demo.black;
    const number=demo.number+Math.floor(ply/2);
    const prefix=ply%2===0?number+". ":i===0?number+"… ":"";
    return prefix+localizedNotation(move);
  }).join(" ");
  panel.innerHTML='<article class="fen-lab"><header class="unit-intro"><div class="eyebrow">'+uiText("Analisar posição")+'</div>'+
    '<h2 tabindex="-1">'+uiText("Demonstração")+'</h2><p class="lede">'+
    uiText(pen?"Marque a origem e o destino da seta.":"Jogue pelos dois lados ou use setas.")+'</p></header>'+
    '<section class="fen-card"><div class="action-grid">'+
    '<button type="button" id="demoArrows" aria-pressed="'+pen+'">'+uiText("Setas")+'</button>'+
    '<button type="button" id="studioFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button>'+
    '<button type="button" id="demoUndo">'+uiText("Voltar um lance")+'</button>'+
    '<button type="button" id="studioReset">'+uiText("Recomeçar")+'</button></div></section>'+
    (line?'<section class="fen-card"><h3>'+uiText("Lances da demonstração")+'</h3><p id="demoMoves" dir="ltr">'+escapeHTML(line)+'</p></section>':"")+
    '<button type="button" id="studioBack" class="learn-back" hidden>'+uiText("Voltar")+'</button></article>';
  const refocus=id=>$(id)?.focus({preventScroll:true});
  function clearMarks() {
    sel=null; pf=null; pen=false; arrows=[]; hint=null; AN=null;
  }
  function rewind(all) {
    if(!current()||!moves.length) return;
    for(let i=0;i<(all?moves.length:1);i++)board.undo();
    clearMarks();st();draw();
    refocus(moves.length>1&&!all?"#demoUndo":"#demoArrows");
  }
  $("#demoUndo").disabled=$("#studioReset").disabled=!moves.length;
  $("#demoUndo").onclick=()=>rewind(false);
  $("#studioReset").onclick=()=>rewind(true);
  $("#demoArrows").onclick=()=>{
    if(!current())return;
    sel=null;$("#pen").click();refocus("#demoArrows");
  };
  $("#studioFlip").onclick=()=>{
    if(!current())return;
    flip=!flip;sel=null;pf=null;draw();refocus("#studioFlip");
  };
  $("#studioBack").onclick=()=>{
    if(!current())return;
    clearMarks();delete activity.labDemo;draw();
    $("#studioDemo").focus();
  };
}
let labAdvancedOpen=false;
function labPanel() {
  const panel=$("#learnActivity");
  if(studio.labDemo)return labPresentation(panel);
  panel.innerHTML='<article class="fen-lab"><header class="unit-intro"><h2 tabindex="-1">'+uiText("Analisar posição")+'</h2><p class="lede">'+uiText("Jogue pelos dois lados para explorar a posição.")+'</p></header><section class="fen-card"><button class="primary lab-build" id="studioEditor">'+uiText("Montar posição")+'</button><div class="action-grid"><button id="labUndo">'+uiText("Voltar um lance")+'</button><button id="studioReset">'+uiText("Recomeçar")+'</button><button id="studioFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button><button id="studioNotebook">'+uiText("Salvar no caderno")+'</button></div></section>'+
    (!window.LanceDesktopEngine?'<section class="fen-card lab-analysis"><h3>'+uiText("Análise da posição")+'</h3><div class="action-grid"><button id="labAnalyze">'+uiText("Análise rápida")+'</button><button id="labCancelAnalysis" hidden>'+uiText("Cancelar")+'</button></div><p role="status" id="labAnalysisStatus"></p></section>':"")+
    '<section class="fen-card"><details id="labAdvanced"><summary>'+uiText("Opções avançadas")+'</summary><label for="studioFen">'+uiText("Posição FEN")+'</label><textarea id="studioFen" rows="2" spellcheck="false" autocapitalize="none"></textarea><p id="labFenStatus" role="status"></p><button id="studioLoad">'+uiText("Carregar posição")+'</button></details></section>'+
    '<button type="button" class="learn-back" id="studioBack" hidden>'+uiText("Voltar")+'</button></article>';
  const advanced=$("#labAdvanced");advanced.open=labAdvancedOpen;advanced.ontoggle=()=>{if(advanced.isConnected)labAdvancedOpen=advanced.open;};
  const field=$("#studioFen");field.value=studio.fenDraft??g.fen();
  const demo=document.createElement("button");
  demo.id="studioDemo";demo.type="button";demo.textContent=uiText("Mostrar para alguém");
  $("#studioNotebook").after(demo);
  demo.onclick=()=>{
    if(!demo.isConnected||tab!=="aprender"||learnSection!=="lab"||!studio||studio.editor||studio.notebook||studio.study)return;
    if(studio.desktopOperation||field.value.trim()!==g.fen()){
      advanced.open=true;
      $("#labFenStatus").textContent=uiText(studio.desktopOperation?
        "Aguarde o fim da operação ou cancele antes de demonstrar.":"Carregue a posição editada antes de demonstrar.");
      $("#labFenStatus").scrollIntoView({block:"nearest"});
      return;
    }
    cancelLabAnalysis();
    studio.labDemo={start:g.history().length,black:Number(g.turn()==="b"),number:Number(g.fen().split(" ")[5])};
    sel=null;pf=null;pen=false;arrows=[];hint=null;AN=null;
    if(g.game_over())learningMessage(g.in_checkmate()?"Xeque-mate.":"Empate.");
    else st();
    draw();$("#appMain").scrollTop=0;
    $("#fenWorkspaceHeading h2")?.focus({preventScroll:true});
  };
  field.oninput=()=>{studio.fenDraft=field.value;field.removeAttribute("aria-invalid");$("#labFenStatus").textContent="";};
  $("#studioLoad").onclick=()=>{try{openStudio(null,validateLabFen(field.value).fen());$("#fenWorkspaceHeading h2")?.focus({preventScroll:true});}catch(error){$("#labFenStatus").textContent=errorText(error);field.setAttribute("aria-invalid","true");field.setAttribute("aria-describedby","labFenStatus");field.focus();}};
  $("#studioEditor").onclick=beginEditor;
  // The laboratory is a board: its back leaves it, instead of stopping at a screen with one button.
  $("#studioBack").onclick=()=>{openLearn(learnSection);$("#learnHome")?.click();};
  $("#labUndo").disabled=$("#studioReset").disabled=!g.history().length;
  $("#labUndo").onclick=()=>{
    if(!g.undo())return;
    sel=null;pf=null;arrows=[];hint=null;AN=null;cancelLabAnalysis();delete studio.fenDraft;st();draw();
    ($("#labUndo").disabled?$("#studioFlip"):$("#labUndo")).focus({preventScroll:true});
  };
  $("#studioReset").onclick=()=>{openStudio(null,studio.fen);$("#studioReset").focus({preventScroll:true});};
  $("#studioFlip").onclick=()=>{flip=!flip;sel=null;draw();$("#studioFlip").focus({preventScroll:true});};
  $("#studioNotebook").onclick=()=>editNotebook(null,g.fen());
  if($("#labAnalyze")) {$("#labAnalyze").onclick=analyzeLabPosition;$("#labCancelAnalysis").onclick=()=>{studio.labAnalysis?.controller?.abort();};renderLabAnalysis();}
  if(window.LanceDesktopEngine) bindDesktopAnalysis(panel,studio);
}
function openStudio(study=null,fen=new Chess().fen(),notebook=null) {
  if (study) return openGuide("ending",study.id);
  const position=fenPosition(fen);
  cancelLabAnalysis();
  TK++; lock=false; sel=null; arrows=[]; hint=null; AN=null;
  g=position;
  studio={study,notebook,fen:g.fen(),side:g.turn(),done:false,step:0,...(notebook?{studyAuthority:playerStudy.capture()}:{})};
  flip=g.turn()==="b";
  learningMessage("Jogue pelos dois lados para explorar a posição.");
  draw(); $("main").scrollTop=0;
  if (notebook) $("#studyPositionHeading h2, #learnActivity h2")?.focus({preventScroll:true});
}
function openLab() {openLearn("lab");$("#openStudio").click();}
function studioPanel() {
  if (studio.editor) return renderEditor($("#learnActivity"));
  if (studio.curriculum) return curriculumPanel();
  if (studio.diagnostic) return diagnosticPanel();
  if (studio.guide) return guidePanel();
  if (studio.notebook) return notebookPanel();
  if (learnSection==="lab") return labPanel();
  const notebook=studio.notebook;
  const name=notebook?.title??uiText("Analisar posição");
  $("#learnActivity").innerHTML='<button class="learn-back" id="studioBack">'+uiText("‹ Voltar")+'</button><h2 tabindex="-1">'+
    escapeHTML(name)+'</h2>'+
    '<div class="row"><button id="studioReset">'+uiText("Recomeçar")+'</button><button id="studioFlip">'+uiText("Inverter tabuleiro")+'</button></div>'+
    '<button id="studioNotebook">'+uiText("Salvar no caderno")+'</button>'+
    (notebook?'<section class="study-tools">'+
      (notebook.note?'<p>'+escapeHTML(notebook.note)+'</p>':"")+
      (notebook.question?'<p>'+uiText(notebook.resolvedAt?"Dúvida resolvida":"Minha dúvida")+' · '+escapeHTML(notebook.question)+'</p>'+
        '<button id="notebookQuestionToggle">'+uiText(notebook.resolvedAt?"Reabrir dúvida":"Marcar dúvida como resolvida")+'</button>'+
        '<p role="status" id="notebookQuestionStatus"></p>':"")+
      '<button id="notebookAnalyze">'+uiText("Analisar posição com o tutor")+'</button>'+
      '<p role="status" id="notebookAnalysisStatus">'+escapeHTML(
        studio.notebookAnalysis?.fen===g.fen()?studio.notebookAnalysis.text:"")+'</p></section>':"")+
    '<label for="studioFen">'+uiText("Posição FEN")+'</label><input id="studioFen" type="text">'+
      '<button id="studioLoad">'+uiText("Carregar posição")+'</button><button id="studioEditor">'+uiText("Montar posição")+'</button>';
  $("#studioBack").onclick=()=>openLearn(learnSection);
  $("#studioReset").onclick=()=>openStudio(null,studio.fen,studio.notebook);
  $("#studioFlip").onclick=()=>{flip=!flip;sel=null;draw();};
  if ($("#studioNotebook")) $("#studioNotebook").onclick=()=>editNotebook(null,g.fen());
  if ($("#notebookAnalyze")) $("#notebookAnalyze").onclick=tutorNotebookPosition;
  if ($("#notebookQuestionToggle")) $("#notebookQuestionToggle").onclick=toggleNotebookQuestion;
  if ($("#studioFen")) {
    $("#studioEditor").onclick=beginEditor;
    $("#studioFen").value=g.fen();
    $("#studioLoad").onclick=()=>{
      try { openStudio(null,$("#studioFen").value); }
      catch (error) { learningMessage(errorKey(error),true); }
    };
    if (window.LanceDesktopEngine&&!notebook) bindDesktopAnalysis($("#learnActivity"),studio);
  }
}

async function bindDesktopAnalysis(panel,activity) {
  const engine=window.LanceDesktopEngine;
  const state=await engine.status().catch(()=>null);
  if (!state?.supported||studio!==activity||!panel.querySelector("#studioFen")||panel.querySelector("#desktopAnalysis")) return;
  const fen=g.fen();
  panel.insertAdjacentHTML("beforeend",'<section class="study-tools" id="desktopAnalysis"><h3>'+uiText("Análise da posição")+'</h3>'+
    '<p>'+uiText("A análise completa é opcional. O download do Stockfish usa 81,4 MB, e ela pode usar mais memória que a rápida.")+'</p>'+
    '<div class="row"><button data-desktop-engine="lite">'+uiText("Análise rápida")+'</button>'+
    '<button data-desktop-engine="'+(state.installed?"native":"install")+'">'+
      uiText(state.installed?"Análise completa":"Baixar Stockfish completo")+'</button>'+
    '<button id="desktopEngineCancel">'+uiText("Cancelar")+'</button></div><p id="desktopEngineStatus" role="status"></p></section>');
  const area=panel.querySelector("#desktopAnalysis");
  if(activity.desktopReport?.result&&activity.desktopReport.fen===g.fen())contentReportRefresh("lab");
  const status=area.querySelector("#desktopEngineStatus");
  const buttons=area.querySelectorAll("[data-desktop-engine]");
  const cancel=area.querySelector("#desktopEngineCancel");
  const operation=activity.desktopOperation;
  cancel.hidden=!operation||operation==="lite";
  cancel.onclick=()=>engine.cancel().catch(()=>{});
  status.textContent=operation?uiText(operation==="install"?"Baixando o motor…":"Analisando esta posição…"):
    activity.desktopReport?.fen===fen?activity.desktopReport.text:"";
  for (const button of buttons) {
    button.disabled=Boolean(operation);
    button.onclick=async()=>{
      const action=button.dataset.desktopEngine;
      if (activity.desktopOperation) return;
      activity.desktopOperation=action;activity.desktopReport=null;renderBoardEvaluation();
      for (const control of buttons) control.disabled=true;
      cancel.hidden=action==="lite";
      status.textContent=uiText(action==="install"?"Baixando o motor…":"Analisando esta posição…");
      const timer=action==="install"?setInterval(async()=>{
        const update=await engine.status().catch(()=>null);
        const display=activity===studio?$("#desktopEngineStatus"):null;
        if (display&&activity.desktopOperation==="install"&&Number.isFinite(update?.progress)) {
          display.textContent=uiText("Download do motor: {percent}%",{percent:update.progress});
        }
      },500):null;
      let text=uiText("Avaliação indisponível."),evaluation=null;
      try {
        if (action==="install") {
          const result=await engine.install(uiLanguage);
          text=uiText(result.ok?"Stockfish completo instalado.":result.cancelled?"Operação cancelada.":"Não foi possível instalar o motor. Confira a internet e o espaço e tente de novo.");
        } else {
          let result=action==="native"?await evalDesktopFen(fen):await evalFen(fen,"deep");
          if (!result&&action==="native"&&activity===studio&&g.fen()===fen) result=await evalFen(fen,"deep");
          if (result) {
            evaluation=result;
            const pv=result.pv?.length?line(fen,result.pv,5,localizedNotation).s.join(" "):"";
            text=[uiText(result.source),result.provisional?uiText("Provisória"):null,pv].filter(Boolean).join(" · ");
          }
        }
      } catch (error) {
        if (error.name==="AbortError") text=uiText("Operação cancelada.");
      } finally {
        clearInterval(timer);
        activity.desktopOperation=null;
        activity.desktopReport={fen,text,result:evaluation};
        if(activity===studio)renderBoardEvaluation();
        if (activity===studio&&$("#desktopAnalysis")) {
          $("#desktopAnalysis").remove();
          void bindDesktopAnalysis(panel,activity);
        }
      }
    };
  }
}

function studioMove(m) {
  if (!studio||studio.done) return;
  if (studio.curriculum) return curriculumMove(m);
  if (studio.diagnostic) return diagnosticSubmit(m);
  if (studio.guide) return guideMove(m);
  if (!play(m)) return;
  arrows=[]; hint=null;
  cancelLabAnalysis();delete studio.fenDraft;
  if(studio.labDemo&&g.game_over())learningMessage(g.in_checkmate()?"Xeque-mate.":"Empate.");
  else st();
  draw();
}
/* The approved prototype has only illustrative links for these sections.
   Reuse its learnhead, explorelist and readingpage with the complete real catalogue. */
function studyCatalog(menu,section) {
  const endings=section==="endings", heading=document.createElement("header");
  heading.className="learnhead study-catalog-head";
  heading.innerHTML='<div><div class="eyebrow">'+uiText(endings?"Formação individual":"Acervo de formação")+'</div><h1>'+uiText(endings?"Finais":"Enciclopédia")+'</h1><p class="lede">'+uiText(endings?"Entenda a ideia, pratique contra o motor, veja o erro comum e aplique em outra posição.":"Conceitos e definições")+'</p></div>';
  const back=menu.querySelector("#learnHome");learnBackIcon(back);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
  if(endings)endingsMenu(menu);
  else {
    const list=document.createElement("div");list.className="readingpage encyclopedia-list";
    // The index is short and folded: it leads to the concept, and each concept leads back to it.
    list.innerHTML='<details class="concept-index"><summary>'+uiText("Índice")+'<small>'+uiText("{count} conceitos",{count:CONCEPTS.length})+'</small></summary><ol>'+CONCEPTS.map((term,index)=>'<li><button type="button" data-concept="'+index+'">'+escapeHTML(uiText(term.title))+'</button></li>').join("")+'</ol></details>'+
      CONCEPTS.map(term=>'<section class="concept-entry"><div class="concept-top"><div class="eyebrow">'+uiText("Conceito")+'</div><button type="button" class="concept-back">'+uiText("Índice")+'</button></div><h2 tabindex="-1">'+escapeHTML(uiText(term.title))+'</h2><p>'+escapeHTML(uiText(term.text))+'</p><button class="secondary" data-study="'+term.study+'">'+learnIcon("board",true)+uiText("Ver no tabuleiro")+'</button></section>').join("");menu.append(list);
    const index=list.querySelector(".concept-index"), entries=list.querySelectorAll(".concept-entry");
    index.querySelectorAll("[data-concept]").forEach(button=>button.onclick=()=>{
      const entry=entries[Number(button.dataset.concept)];
      entry.scrollIntoView({block:"start"});entry.querySelector("h2").focus({preventScroll:true});
    });
    entries.forEach((entry,at)=>entry.querySelector(".concept-back").onclick=()=>{
      index.open=true;index.scrollIntoView({block:"nearest"});
      index.querySelector('[data-concept="'+at+'"]').focus();
    });
    [...list.querySelectorAll(".concept-entry")].forEach((entry,index)=>contentReportAction(entry,()=>tab==="aprender"&&learnSection==="encyclopedia"&&entry.isConnected?crContext("study",CONCEPTS[index].study,"encyclopedia-entry-"+index):null));
  }
}
function learnMore(menu,section) {
  if (section==="endings"||section==="encyclopedia") studyCatalog(menu,section);
  if(section==="lab") {
    const heading=document.createElement("header");heading.className="learnhead lab-catalog-head";
    heading.innerHTML='<div><h1>'+uiText("Analisar posição")+'</h1><p class="lede">'+uiText("Monte uma posição ou jogue pelos dois lados.")+'</p></div>';
    const back=menu.querySelector("#learnHome");learnBackIcon(back);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
    menu.insertAdjacentHTML("beforeend",'<section class="explorelist">'+[["openEditor","Montar posição","Arraste as peças para qualquer casa e analise."],["openStudio","Começar da posição inicial","Jogue pelos dois lados e peça a análise."]].map(([id,title,text])=>'<button class="task" id="'+id+'"><span class="taskicon">'+learnIcon("board")+'</span><span class="tasktext"><strong>'+uiText(title)+'</strong><span>'+uiText(text)+'</span></span>'+learnIcon("chevron",true)+'</button>').join("")+'</section>');
  }
  menu.querySelectorAll("[data-study]").forEach(button=>button.onclick=()=>{
    const study=STUDIES.find(item=>item.id===button.dataset.study);
    void openGuide("ending",study.id);
  });
  if ($("#openEditor")) $("#openEditor").onclick=()=>{openStudio();beginEditor();};
  if ($("#openStudio")) $("#openStudio").onclick=()=>{openStudio();$("#fenWorkspaceHeading h2")?.focus({preventScroll:true});}; // never the text field: it would open the keyboard
}
