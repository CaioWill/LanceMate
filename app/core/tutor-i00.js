/* SPDX-License-Identifier: AGPL-3.0-only */
/* I00: read-only host adapter. No real V4 writer, identity mapping or planner.
   The disposable validation host is attached only by the loopback test fixture. */
const I00_COPY={
 expired:["A autorização de leitura expirou. O conteúdo foi removido. Você pode reabrir este mesmo estudo mediante nova autorização.","The reading authorization expired. The content was removed. You may reopen this same study with fresh authorization.","La autorización de lectura caducó. El contenido se retiró. Puedes volver a abrir este mismo estudio con una autorización nueva."],
 reopen:["Reabrir estudo","Reopen study","Volver a abrir el estudio"],
 phase:["Etapa","Phase","Fase"],
 phasePrevious:["Etapa anterior","Previous phase","Fase anterior"],
 phaseNext:["Próxima etapa","Next phase","Fase siguiente"],
 phaseLoading:["Carregando etapa autorizada…","Loading authorized phase…","Cargando fase autorizada…"],
 readingPage:["Página de estudos","Study page","Página de estudios"],
 readingCatalog:["Estudos instrucionais","Instructional studies","Estudios instructivos"],
 readingAvailable:["estudos disponíveis para leitura experimental.","studies available for experimental reading.","estudios disponibles para lectura experimental."],
 readingChoose:["Escolha livremente um estudo. Não é uma recomendação individual nem registra progresso.","Choose a study freely. This is not an individual recommendation and does not record progress.","Elige libremente un estudio. No es una recomendación individual ni registra progreso."],
 readingContinue:["Continuar leitura","Continue reading","Continuar lectura"],
 readingAgain:["Ler novamente","Read again","Volver a leer"],
 readingSelect:["Escolher estudo","Choose study","Elegir estudio"],
 readingLast:["Última referência aberta nesta sessão:","Last reference opened in this session:","Última referencia abierta en esta sesión:"],
 readingReferenceHelp:["Referência ou identificador de atividade","Reference or activity identifier","Referencia o identificador de actividad"],
 readingDenied:["Não foi possível abrir o estudo neste contexto. Escolha novamente.","Could not open the study in this context. Choose again.","No se pudo abrir el estudio en este contexto. Elige de nuevo."],
 readingLocate:["Localizar referência","Find reference","Buscar referencia"],
 readingNotFound:["Referência indisponível neste catálogo experimental.","Reference unavailable in this experimental catalog.","Referencia no disponible en este catálogo experimental."],
 readingArea:["Área de estudo","Study area","Área de estudio"],
 readingAllAreas:["Todas as áreas","All areas","Todas las áreas"],
 readingAreaOther:["Outros estudos","Other studies","Otros estudios"],
 readingAreaCount:["Estudos nesta área:","Studies in this area:","Estudios en esta área:"],
 readingPreviousPage:["Página anterior","Previous page","Página anterior"],
 readingNextPage:["Próxima página","Next page","Página siguiente"],
 title:["Roque: direitos e condições","Castling: rights and conditions","Enroque: derechos y condiciones"],
 study:["Estudo instrucional · sem avaliação","Instructional study · not assessed","Estudio instructivo · sin evaluación"],
 local:["Exemplos do currículo. Nenhuma observação ou progresso será gravado.","Curriculum examples. No observation or progress will be recorded.","Ejemplos del currículo. No se registrarán observaciones ni progreso."],
 preview:["Prévia local · perfil sintético","Local preview · synthetic profile","Vista local · perfil sintético"],
 recommend:["Estudo sugerido pelo Tutor V2, sem avaliação de domínio.","Study suggested by Tutor V2, without mastery assessment.","Estudio sugerido por Tutor V2, sin evaluación de dominio."],
 pending:["Consultando a recomendação…","Consulting recommendation…","Consultando la recomendación…"],
 unavailable:["Não há recomendação verificada neste contexto. O estudo livre permanece disponível.","No verified recommendation in this context. Free study remains available.","No hay recomendación verificada en este contexto. El estudio libre sigue disponible."],
 finish:["Concluir leitura","Finish reading","Finalizar lectura"],
 example:["Exemplo","Example","Ejemplo"],
 next:["Próximo exemplo","Next example","Siguiente ejemplo"],
 previous:["Exemplo anterior","Previous example","Ejemplo anterior"],
 rules:["Regras do roque","Castling rules","Reglas del enroque"],
 application:["Aplicação nesta posição","Application in this position","Aplicación en esta posición"],
 conclusion:["Conclusão","Conclusion","Conclusión"],
 historyTitle:["Histórico da posição","Position history","Historial de la posición"],
 historyFollow:["Acompanhar no tabuleiro","Follow on the board","Seguir en el tablero"],
 historySelect:["Sequência","Sequence","Secuencia"],
 historyGameProse:["a sequência da partida","the game sequence","la secuencia de la partida"],
 bookIdea:["Ideia central","Key idea","Idea central"],
 bookContext:["Contexto da posição","Position context","Contexto de la posición"],
 bookGame:["Partida histórica","Historical game","Partida histórica"],
 bookAlternative:["Variante alternativa","Alternative variation","Variante alternativa"],
 bookLimits:["Limites da análise","Limits of the analysis","Límites del análisis"],
 bookComplement:["Informações complementares","Additional information","Información complementaria"],
 bookPlayGame:["Reproduzir continuação","Replay continuation","Reproducir continuación"],
 bookPlayAlternative:["Explorar variante","Explore variation","Explorar variante"],
 bookGameReference:["esta sequência","this sequence","esta secuencia"],
 bookAlternativeReference:["Esta sequência","This sequence","Esta secuencia"],
 historyAlternativeProse:["A sequência alternativa","The alternative sequence","La secuencia alternativa"],
 historyNotation:["Notação das sequências","Sequence notation","Notación de las secuencias"],
 historyPositionDetails:["Detalhes técnicos da posição","Technical position details","Detalles técnicos de la posición"],
 historyInitial:["Início do histórico","Start of history","Inicio del historial"],
 historyAnchor:["Posição da explicação","Position discussed","Posición de la explicación"],
 historyEarlier:["Posição anterior à explicação. Volte à posição estudada para acompanhar o texto.","Earlier position. Return to the position discussed to follow the explanation.","Posición anterior a la explicación. Vuelve a la posición estudiada para seguir el texto."],
 historyGame:["Continuação da partida","Game continuation","Continuación de la partida"],
 historyAlternative:["Alternativa de análise","Analysis alternative","Alternativa de análisis"],
 historyEnd:["Fim da sequência","End of sequence","Fin de la secuencia"],
 historyCompare:["Acompanhe a sequência no tabuleiro. O texto explica a posição de partida e suas consequências.","Follow the sequence on the board. The text explains the starting position and its consequences.","Sigue la secuencia en el tablero. El texto explica la posición de partida y sus consecuencias."],
 historyStep:["Lance","Move","Jugada"],
 historyTechnical:["Detalhes técnicos do histórico","Technical history details","Detalles técnicos del historial"],
 historyReconstructed:["Reconstrução dos lances fornecidos a partir da posição inicial.","Replay of the supplied moves from the starting position.","Reconstrucción de las jugadas proporcionadas desde la posición inicial."],
 readingActions:["Ir às ações da leitura","Go to reading actions","Ir a las acciones de lectura"],
 readingTop:["Voltar à explicação","Return to explanation","Volver a la explicación"],
 editorial:["Explicação do tutor","Tutor explanation","Explicación del tutor"]
};
const i00Text=k=>lessonText(I00_COPY[k]);
const i00Seconds=()=>[10,20,40].includes(Number(prefs.trainingMinutes))?Number(prefs.trainingMinutes)*60:null;
let i00Source=null,i00Request=null,i00ReturnState=null;
let i00ReadingSource=null,i00Reading=null,i00Expiry=null,i00ReadingPage=0,i00ReadingChoice=null,i00ReadingBrowse=null,i00ReadingArea="";
const I00_READING_AREAS={
 R:["Regras e fundamentos","Rules and fundamentals","Reglas y fundamentos"],
 N:["Reconhecimento de padrões","Pattern recognition","Reconocimiento de patrones"],
 T:["Tática","Tactics","Táctica"],
 C:["Cálculo","Calculation","Cálculo"],
 E:["Finais","Endgames","Finales"],
 V:["Avaliação da posição","Position evaluation","Evaluación de la posición"],
 A:["Atividade das peças","Piece activity","Actividad de las piezas"],
 K:["Segurança do rei","King safety","Seguridad del rey"],
 S:["Estrutura de peões","Pawn structure","Estructura de peones"],
 P:["Planejamento","Planning","Planificación"],
 O:["Aberturas e repertório","Openings and repertoire","Aperturas y repertorio"],
 M:["Decisões críticas","Critical decisions","Decisiones críticas"],
 X:["Conversão de vantagens","Converting advantages","Conversión de ventajas"],
 D:["Defesa","Defense","Defensa"],
 H:["Gestão do tempo","Time management","Gestión del tiempo"],
 Q:["Rotina de estudo","Study routine","Rutina de estudio"],
 J:["Análise de partidas","Game analysis","Análisis de partidas"]
};
function i00ReadingAreaOf(row){
 const key=/^activity\.([a-z])[0-9]{2}\./i.exec(row.activity.id)?.[1]?.toUpperCase();
 return Object.hasOwn(I00_READING_AREAS,key)?key:"other";
}
function i00ReadingAreaLabel(key){return key==="other"?i00Text("readingAreaOther"):lessonText(I00_READING_AREAS[key]);}
function i00ReadingAllowed(){return i00Allowed()&&!onlineRoom.pending&&!onlineRoom.connected&&!document.querySelector("dialog[open]")&&learnSection==="curriculum";}
function i00ReadingNavigationAllowed(){
 return !!i00ReadingSource&&i00Allowed()&&!onlineRoom.pending&&!onlineRoom.connected&&!document.querySelector("dialog[open]")&&playerIdentity.describe().kind==="visitor";
}
// Only a volatile selection of a reference already in the catalog, never a
// reading record, phase, DTO, lease, mastery signal, or local-storage entry.
function i00ForgetReadingChoice(){i00ReadingChoice=null;i00ReadingBrowse=null;i00ReadingPage=0;i00ReadingArea="";}
function i00ReadingBrowseCurrent(){
 if(!i00ReadingBrowse)return;
 const b=i00ReadingBrowse;
 if(!i00ReadingNavigationAllowed()||b.source!==i00ReadingSource||b.lang!==uiLanguage||!playerIdentity.sameReturnOwner(b.identity,playerIdentity.capture()))i00ForgetReadingChoice();
}
function i00RememberReadingBrowse(){
 i00ReadingBrowseCurrent();
 if(!i00ReadingBrowse)i00ReadingBrowse={source:i00ReadingSource,identity:playerIdentity.capture(),lang:uiLanguage};
}
function i00LastReadingChoice(){
 const choice=i00ReadingChoice;if(!choice)return null;
 if(!i00ReadingNavigationAllowed()||choice.source!==i00ReadingSource||choice.lang!==uiLanguage||!playerIdentity.sameReturnOwner(choice.identity,playerIdentity.capture())){
  i00ForgetReadingChoice();return null;
 }
 return choice.source.rows.find(r=>r.case===choice.case)??null;
}
function i00OpenReadingCatalog(origin,source,identity,epoch,lang,again=false){

 if(source!==i00ReadingSource||epoch!==TK||lang!==uiLanguage||!playerIdentity.current(identity)||!i00ReadingNavigationAllowed()||studio||learnSection!==origin)return;
 const row=again?i00LastReadingChoice():null;
 const state={origin,selector:"#dr01ContinueReading",scrollTop:$("#appMain").scrollTop};
 openLearn("curriculum");
 if(!i00ReadingAllowed())return;
 if(row){void i00StartReading(row,null,state);return;}
 const catalog=$("#dr01Catalog");
 catalog?.scrollIntoView({block:"start"});
 $("#dr01CatalogTitle")?.focus({preventScroll:true});
}
function i00RenderReadingNavigation(card,origin){
 if(!i00ReadingSource||!card||learnSection!==origin||origin==="home"&&learnMode!=="path")return;
 const source=i00ReadingSource,identity=playerIdentity.capture(),epoch=TK,lang=uiLanguage;
 const allowed=i00ReadingNavigationAllowed(),label=card.querySelector(".eyebrow"),heading=card.querySelector("h2");
 label.textContent=i00Text("preview");heading.textContent=i00Text("readingCatalog");
 // Adapt the existing plan card, do not run a recommendation consultation.
 const last=allowed?i00LastReadingChoice():null;
 const summary=card.querySelector(":scope > p");
 if(summary)summary.textContent=allowed?source.rows.length+" "+i00Text("readingAvailable")+" "+i00Text("readingChoose")+(last?" "+i00Text("readingLast")+" "+last.case+".":""):i00Text("readingDenied");
 for(const n of card.querySelectorAll("#trainingMinutes,#trainingTimeConfirm,#trainingDetails,.progressline"))(n.id==="trainingMinutes"?n.closest("label")??n:n).hidden=true;
 let actions=card.querySelector(".journey-actions");
 if(!actions){actions=document.createElement("div");actions.className="journey-actions action-grid action-grid-adaptive";card.append(actions);}
 const evidence=card.querySelector("#tutorViewEvidence");
 actions.replaceChildren();
 const button=document.createElement("button");button.type="button";button.className="primary";button.id="dr01ContinueReading";button.textContent=last?i00Text("readingAgain")+" · "+last.case:i00Text("readingContinue");button.disabled=!allowed;
 button.onclick=()=>i00OpenReadingCatalog(origin,source,identity,epoch,lang,!!last);actions.append(button);
 if(last){const choose=document.createElement("button");choose.type="button";choose.className="quiet";choose.id="dr01ChooseReading";choose.textContent=i00Text("readingSelect");choose.onclick=()=>i00OpenReadingCatalog(origin,source,identity,epoch,lang);actions.append(choose);}
 if(evidence){evidence.hidden=!!last;if(!last)actions.append(evidence);}
 else if(origin==="home"&&!last){const plan=document.createElement("button");plan.type="button";plan.className="quiet";plan.textContent=uiText("Ver plano de hoje");plan.onclick=()=>openLearn("training");actions.append(plan);}
 card.dataset.journeyState="dr01-reading-catalog";
}

function i00AttachReading(source){
 if(location.hostname!=="127.0.0.1"||!new URLSearchParams(location.search).has("dr01")||source?.kind!=="dr01-reading"||typeof source.call!=="function")throw Error("DR01_HOST");
 i00ReadingSource=source;i00ForgetReadingChoice();if(tab==="aprender"&&!studio)renderLearnMenu();
}
function i00ReadingContextCurrent(a){return !!a&&a.source===i00ReadingSource&&i00ReadingAllowed()&&a.lang===uiLanguage&&a.epoch===TK&&playerIdentity.current(a.identity);}
function i00ReadingCurrent(a){
 return !!a&&i00Reading===a&&!a.controller.signal.aborted&&i00ReadingContextCurrent(a)&&(!a.lease||Date.now()<a.lease.expires);
}
function i00ExpiryCurrent(e){return !!e&&i00Expiry===e&&!studio&&!i00Reading&&i00ReadingContextCurrent(e);}
function i00ExpiryClear(){const e=i00Expiry;i00Expiry=null;if(e){e.controller.abort();void e.source.call("revoke",{lease:e.lease.lease}).catch(()=>{});}}
function i00ExpireReading(a){
 if(i00Reading!==a||!a.source.reopen||!a.lease||Date.now()<a.lease.expires||!i00ReadingContextCurrent(a)||!studio?.dr01)return false;
 // Discard DTO/board immediately. Retain only a short-lived capability reference
 // and ephemeral scroll offset, never a learner record or content.
 const e={source:a.source,identity:a.identity,owner:a.owner,lang:a.lang,epoch:a.epoch,request:a.request,context:a.context,returnState:a.returnState,lease:a.lease,controller:new AbortController(),readScroll:$("#appMain").scrollTop,confirmed:false};
 i00ExpiryClear();i00Expiry=e;i00ReadingClear(false,true);
 queueMicrotask(()=>{if(i00ExpiryCurrent(e))draw();});
 const body={owner:e.owner,context:e.context,request:e.request,lease:e.lease.lease};
 void (async()=>{try{const status=await e.source.call("expiry",body,e.controller.signal);if(!i00ExpiryCurrent(e)||status?.status!=="expired")throw Error("DR01_EXPIRY");e.confirmed=true;draw();$("#dr01Reopen")?.focus({preventScroll:false});}
 catch{if(i00Expiry===e){i00ExpiryClear();draw();i00ReturnState=e.returnState;i00RestoreReturnFocus();}}})();
 return true;
}
function i00ReadingClear(redraw=true,keepExpired=false){
 const a=i00Reading;if(!a)return;i00Reading=null;
 const waiting=$("#dr01Catalog");
 if(waiting){waiting.removeAttribute("aria-busy");waiting.querySelector("#dr01OpeningStatus")?.remove();for(const control of waiting.querySelectorAll("[data-dr01-opening-disabled]")){control.disabled=false;delete control.dataset.dr01OpeningDisabled;}}
 a.controller.abort();if(a.timer)clearInterval(a.timer);if(a.raf)cancelAnimationFrame(a.raf);
 if(a.lease&&!keepExpired)void a.source.call("revoke",{lease:a.lease.lease}).catch(()=>{});
 a.dto=null;a.history=null;a.historyLines=[];$("#dr01HistoryControls")?.remove();window.speechSynthesis?.cancel();
 if(studio?.dr01){studio.dr01Phase=null;studio.messageLanguage=null;studio=null;$("#msg").replaceChildren();$("#learnActivity").replaceChildren();$("#fenWorkspaceHeading").replaceChildren();g=new Chess();sel=null;pf=null;arrows=[];hint=null;AN=null;flip=false;for(const n of $("#board").querySelectorAll("button")){n.replaceChildren();n.removeAttribute("aria-label");}for(const id of ["boardDescriptionStatus","boardDescriptionWhite","boardDescriptionBlack","boardDescriptionArrows"])$("#"+id)?.replaceChildren();if(redraw)queueMicrotask(()=>{if(!studio&&tab==="aprender"&&learnSection==="curriculum")draw();});}
}
function i00ReadingGuard(){
 i00ReadingBrowseCurrent();
 if(i00ReadingChoice)i00LastReadingChoice();
 if(i00Expiry&&!i00ExpiryCurrent(i00Expiry))i00ExpiryClear();
 const a=i00Reading;if(!a)return;
 if(!i00ReadingCurrent(a)){
  if(i00ExpireReading(a))return;
  const state=a.returnState,was=!!studio?.dr01;i00ReadingClear();
  if(was&&tab==="aprender"&&learnSection==="curriculum"){i00ReturnState=state;queueMicrotask(()=>{if(!studio&&tab==="aprender"&&learnSection==="curriculum"){draw();i00RestoreReturnFocus();}});}
 }
}
function i00ReadingBody(a){return {owner:a.owner,context:a.context,request:a.request,lease:a.lease.lease};}
function i00ValidateReadingDTO(a,dto){
 if(!dto||dto.kind!=="instruction"||dto.cue!=="demonstrated"||!Array.isArray(dto.products)||dto.products.length!==0||
  !(dto.position?.fen||(a.extended&&dto.position===null))||typeof dto.text!=="string"||Object.keys(dto).sort().join(",")!=="cue,kind,position,products,text")throw Error("DR01_DTO");
}
// DR01 didactic replay. The current DTO is the only source. Do not fetch
// history, infer an unknown starting diagram, or interpret prose as variants.
function i00HistoryLine(text){
 const labels=["Histórico local reproduzível (UCI): ","Reproducible local history (UCI): ","Historial local reproducible (UCI): "];
 const matches=text.split("\n").filter(line=>labels.some(label=>line.startsWith(label)));
 if(matches.length!==1)return null;
 const line=matches[0],label=labels.find(x=>line.startsWith(x)),moves=line.slice(label.length).split(/ +/);
 if(!moves.length||moves.length>512||!moves.every(x=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x)))return null;
 return {line,moves};
}
function i00HistoryPreview(dto){
 if(!dto?.position?.fen||dto.kind!=="instruction"||dto.cue!=="demonstrated"||dto.products.length)return null;
 const source=i00HistoryLine(dto.text);if(!source)return null;
 try{
  const chess=new Chess(),steps=[{fen:chess.fen(),move:null}];
  for(const uci of source.moves){
   const m=chess.move({from:uci.slice(0,2),to:uci.slice(2,4),...(uci.length===5?{promotion:uci[4]}:{})});
   if(!m)return null;
   steps.push({fen:chess.fen(),move:{from:m.from,to:m.to,piece:m.piece,color:m.color,flags:m.flags,captured:m.captured,promotion:m.promotion}});
  }
  if(chess.fen()!==dto.position.fen)return null;
  return {steps,index:steps.length-1,kind:"history",anchor:steps.length-1};
 }catch{return null;}
}
// BH05: the source explicitly labels these two lines and their common
// starting position. This is not a parser of arbitrary didactic prose.
function i00HistoryBranches(dto,caseId,lang){
 if(caseId!=="BH05"||!dto?.position?.fen||dto.kind!=="instruction"||dto.cue!=="demonstrated"||dto.products.length)return [];
 const marks={
  "pt-BR":[["Na partida, "," concede c3/f4"],[". "," é uma alternativa de análise, não lance histórico:"]],
  en:[["In the game, "," concedes c3/f4"],[". "," is an analysis alternative, not game play:"]],
  es:[["En partida "," concede c3/f4"],[". "," es alternativa de análisis, no partida:"]]
 }[lang];if(!marks)return [];
 const result=[];
 for(const [i,[start,end]] of marks.entries()){
  const at=dto.text.indexOf(end);if(at<0||dto.text.indexOf(end,at+1)>=0)return [];
  const begin=dto.text.lastIndexOf(start,at);if(begin<0)return [];
  const notation=dto.text.slice(begin+start.length,at);
  const moves=notation.split(" ");
  if(moves.length!==(i===0?9:2)||!moves.every(m=>/^[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?$/.test(m)))return [];
  try{
   const chess=fenPosition(dto.position.fen),steps=[{fen:chess.fen(),move:null}];
   for(const san of moves){const m=chess.move(san);if(!m)return [];steps.push({fen:chess.fen(),move:{from:m.from,to:m.to,piece:m.piece,color:m.color,flags:m.flags,captured:m.captured,promotion:m.promotion}});}
   result.push({steps,index:0,anchor:0,kind:i===0?"game":"alternative",notation});
  }catch{return [];}
 }
 return result;
}
function i00HistoryChoose(a,kind,fromText=false){
 if(i00HistoryCurrent()!==a)return;
 const selected=a.historyLines.find(x=>x.kind===kind);if(!selected)return;
 a.history=selected;selected.index=selected.anchor;
 window.speechSynthesis?.cancel();sel=null;pf=null;hint=null;AN=null;arrows=[];g=fenPosition(a.dto.position.fen);
 draw();if(i00HistoryCurrent()!==a)return;i00HistoryControls();$("#dr01HistoryLine")?.focus({preventScroll:true});if(fromText)$("#dr01HistoryControls")?.scrollIntoView({block:"end"});
}
function i00HistoryCurrent(){
 const a=i00Reading;
 return studio?.dr01&&i00ReadingCurrent(a)&&!a.navigating&&a.dto&&a.history?a:null;
}
function i00HistoryStatus(h){
 const step=h.steps[h.index],m=step.move;
 if(!m)return i00Text(h.kind==="history"?"historyInitial":"historyAnchor");
 const action=m.flags.includes("k")?uiText("roque pequeno"):m.flags.includes("q")?uiText("roque grande"):
  uiText("{piece} de {from} para {to}",{...m,piece:uiText(PIECE_NAMES[m.piece])});
 const origin=h.steps[0].fen.split(" "),half=h.index-1+(origin[1]==="b"?1:0),number=Number(origin[5])+Math.floor(half/2);
 return [i00Text("historyStep")+" "+number+(m.color==="w"?". ":"… ")+action+".",
  m.captured?uiText("Capturou {piece}.",{piece:uiText(PIECE_NAMES[m.captured])}):"",
  m.promotion?uiText("Promoção a {piece}.",{piece:uiText(PIECE_NAMES[m.promotion])}):""].filter(Boolean).join(" ");
}
function i00HistoryControls(){
 $("#dr01HistoryControls")?.remove();
 const a=i00HistoryCurrent();if(!a)return;
 const h=a.history,atAnchor=h.index===h.anchor;
 const panel=document.createElement("section");panel.id="dr01HistoryControls";panel.className="dr01-history-controls";
 panel.innerHTML='<h3>'+escapeHTML(i00Text("historyFollow"))+'</h3><p class="small">'+escapeHTML(i00Text("historyReconstructed"))+'</p><p role="status" id="dr01HistoryStatus"></p><div class="row master-controls"></div>';
 $("#boardFrame").after(panel);
 const group=panel.querySelector(".master-controls");
 if(a.historyLines.length>1){
  const label=document.createElement("label"),select=document.createElement("select");select.id="dr01HistoryLine";
  label.textContent=i00Text("historySelect");for(const line of a.historyLines){const opt=document.createElement("option");opt.value=line.kind;opt.textContent=i00Text(line.kind==="history"?"historyTitle":line.kind==="game"?"historyGame":"historyAlternative");select.append(opt);}select.value=h.kind;
  select.onchange=()=>i00HistoryChoose(a,select.value);label.append(select);panel.querySelector("h3").after(label);
  panel.querySelector(".small").textContent=i00Text(h.kind==="history"?"historyReconstructed":"historyCompare");
 }
 const actions=h.kind==="history"?[["start",i00Text("historyInitial"),0],["back",uiText("Anterior"),h.index-1],["next",uiText("Próximo"),h.index+1],["anchor",i00Text("historyAnchor"),h.steps.length-1]]:[["anchor",i00Text("historyAnchor"),0],["back",uiText("Anterior"),h.index-1],["next",uiText("Próximo"),h.index+1],["end",i00Text("historyEnd"),h.steps.length-1]];
 for(const [id,label,target] of actions){
  const b=document.createElement("button");b.type="button";b.dataset.dr01History=id;
  // The visible endpoints describe this replay, not the end of the full historical game.
  const step=id==="anchor"?(h.kind==="history"?"end":"start"):id;
  b.dataset.step=step;b.setAttribute("aria-label",label);
  if(step==="start"||step==="end")b.textContent=step==="start"?"|‹":"›|";
  else {b.className=step==="back"?"secondary":"primary on";b.innerHTML=learnIcon(step==="back"?"back":"chevron",true)+escapeHTML(label);}
  b.disabled=target<0||target>=h.steps.length||target===h.index;
  b.onclick=()=>i00HistoryStep(a,target,id);group.append(b);
 }
 syncBookControlsLayout();
 $("#dr01HistoryStatus").textContent=(atAnchor?i00Text("historyAnchor")+" · ":"")+h.index+" / "+(h.steps.length-1)+" · "+i00HistoryStatus(h);
 const explanation=$("#dr01EarlierNotice");if(explanation){explanation.hidden=atAnchor;explanation.textContent=i00Text(h.kind==="history"?"historyEarlier":"historyCompare");}
}
function i00HistoryStep(a,target,control){
 if(i00HistoryCurrent()!==a||!Number.isSafeInteger(target)||target<0||target>=a.history.steps.length||target===a.history.index)return;
 const h=a.history,step=h.steps[target];h.index=target;
 window.speechSynthesis?.cancel();sel=null;pf=null;hint=null;AN=null;
 g=fenPosition(step.fen);
 // Reuse the existing board's arrows. This is the move just replayed, never a hint.
 arrows=step.move&&target!==h.anchor?[[step.move.from,step.move.to,"#E0A526"]]:[];
 draw();
 if(i00HistoryCurrent()!==a)return;
 i00HistoryControls();
 const buttons=$("#dr01HistoryControls");
 (buttons?.querySelector('[data-dr01-history="'+control+'"]:enabled')||buttons?.querySelector("button:enabled"))?.focus({preventScroll:true});
 if(target!==h.anchor)speak(i00HistoryStatus(h),uiLanguage);
}
function i00ReadingPosition(dto){
 $("#dr01HistoryControls")?.remove();if(i00Reading){i00Reading.history=null;i00Reading.historyLines=[];}
 sel=null;pen=false;pf=null;arrows=[];hint=null;AN=null;window.speechSynthesis?.cancel();
 g=dto?.position?fenPosition(dto.position.fen):new Chess();flip=!!dto?.position&&g.turn()==="b";
}
async function i00ChangeReadingPhase(target){
 const a=i00Reading;
 if(!i00ReadingCurrent(a)||!studio?.dr01||!a.extended||a.navigating||
   !Number.isSafeInteger(target)||Math.abs(target-a.request.phase)!==1||target<0||target>=a.phaseCount)return;
 const state=a.returnState,request=a.request;
 a.navigating=true;a.dto=null;studio.dr01Phase=null;i00ReadingPosition(null);
 $("#msg").replaceChildren();msg('<p role="status">'+escapeHTML(i00Text("phaseLoading"))+'</p>');draw();
 try{
  const r=await a.source.call("advance",{...i00ReadingBody(a),target},a.controller.signal);
  if(!i00ReadingCurrent(a)||!studio?.dr01||a.request!==request)throw Error("DR01_STALE");
  if(r?.phase!==target)throw Error("DR01_PHASE");i00ValidateReadingDTO(a,r.dto);
  a.request={...request,phase:target};
  if(!await a.source.call("verify",i00ReadingBody(a),a.controller.signal)||!i00ReadingCurrent(a))throw Error("DR01_VERIFY");
  a.dto=r.dto;studio.dr01Phase=r.dto;studio.step=target;i00ReadingPosition(r.dto);a.navigating=false;
  i00ShowText(r.dto);draw();$("#appMain").scrollTop=0;$("#fenWorkspaceHeading h2")?.focus({preventScroll:true});
 }catch{
  if(i00Reading===a){if(i00ExpireReading(a))return;i00ReadingClear();i00ReturnState=state;draw();i00RestoreReturnFocus();}
 }
}
async function i00StartReading(row,resume=null,returnOverride=null){
 if(!i00ReadingSource||!i00ReadingAllowed()||studio||i00Reading)return;
 if(resume&&(!i00ExpiryCurrent(resume)||!resume.confirmed||row.case!==resume.request.case))return;
 if(!resume)i00ExpiryClear();else {i00Expiry=null;resume.controller.abort();}
 const identity=playerIdentity.capture(),owner=playerIdentity.functionalOwner(identity);
 if(!owner||owner.kind!=="visitor"||playerIdentity.describe(identity).kind!=="visitor"||!playerIdentity.current(identity))return;
 const lang=uiLanguage,source=i00ReadingSource,controller=new AbortController(),epoch=TK;
 const extended=Number.isSafeInteger(row.phaseCount)&&row.phaseCount>=1&&row.phaseCount<=3,phaseCount=extended?row.phaseCount:1;
 const phase=resume?.request.phase??0;
 if(!Number.isSafeInteger(phase)||phase<0||phase>=phaseCount)return;
 const request={case:row.case,activity:row.activity,edition:row.edition,package:row.package,language:lang,phase,hint:0,scope:"instruction-read-only"};
 const context={kind:"instruction-read-only",tab:"aprender",section:"curriculum",allowed:true,epoch};
 const returnState=resume?.returnState??returnOverride??{origin:"curriculum",selector:'[data-dr01-case="'+row.case+'"]',scrollTop:$("#appMain").scrollTop};
 const a=i00Reading={source,identity,owner,lang,epoch,controller,request,context,returnState,lease:null,dto:null,extended,phaseCount,navigating:false};
 const waiting=$("#dr01Catalog");
 if(waiting){
  waiting.setAttribute("aria-busy","true");
  const status=document.createElement("p");status.id="dr01OpeningStatus";status.setAttribute("role","status");status.textContent=i00Text("phaseLoading");
  waiting.querySelector("h2")?.after(status);
  for(const control of waiting.querySelectorAll("button,input,select")){if(!control.disabled){control.disabled=true;control.dataset.dr01OpeningDisabled="";}}
 }
 const guard=()=>{if(!i00ReadingCurrent(a))throw Error("DR01_STALE")};
 const body=()=>i00ReadingBody(a);
 const raf=()=>{if(i00Reading!==a)return;i00ReadingGuard();if(i00Reading===a)a.raf=requestAnimationFrame(raf);};a.raf=requestAnimationFrame(raf);
 try{
  const lease=await source.call(resume?"reopen":"grant",{owner,context,request,...(resume?{lease:resume.lease.lease}:{})},controller.signal);
  if(!i00ReadingCurrent(a)){void source.call("revoke",{lease:lease.lease}).catch(()=>{});return;}
  a.lease=lease;guard();
  const dto=await source.call("phase",body(),controller.signal);guard();
  i00ValidateReadingDTO(a,dto);
  if(!await source.call("verify",body(),controller.signal))throw Error("DR01_VERIFY");guard();
  a.dto=dto;studio={curriculum:"dr01."+row.case,stage:"example",done:true,i00:true,dr01:true,step:phase,origin:returnState.origin,returnState,dr01Phase:dto,dr01Case:row.case};
  i00ReadingPosition(dto);
  i00ShowText(dto);guard();draw();guard();
  $("#appMain").scrollTop=resume?resume.readScroll:0;$("#fenWorkspaceHeading h2")?.focus({preventScroll:true});
  let checking=false;a.timer=setInterval(async()=>{if(checking||a.navigating)return;checking=true;const at=a.request;try{guard();if(!await source.call("verify",body(),controller.signal))throw Error("DR01_VERIFY");guard();}catch{if(i00Reading===a&&!a.navigating&&a.request===at&&!i00ExpireReading(a)){i00ReadingClear();i00ReturnState=returnState;draw();i00RestoreReturnFocus();}}finally{checking=false;}},500);
 }catch{if(i00Reading===a){i00ReadingClear();if(studio?.dr01){studio=null;draw();}if(tab==="aprender"&&learnSection==="curriculum"&&i00ReadingNavigationAllowed()){draw();const title=$("#dr01CatalogTitle");if(title){const status=document.createElement("p");status.setAttribute("role","status");status.textContent=i00Text("readingDenied");title.after(status);}if(returnOverride)title?.focus({preventScroll:true});else{i00ReturnState=returnState;i00RestoreReturnFocus();}}}}
}

function i00ContextAllowed(){
 return tab==="aprender"&&!matchOpen&&!onlineRoom.room&&!onlineRoom.simultaneous&&!onlineRoom.queued&&!arena.session&&!sharedStudy.active&&!onlineRoom.session;
}
function i00Allowed(){return i00ContextAllowed()&&!document.hidden;}
function i00Cancel(){
 i00ReadingBrowseCurrent();
 if(i00ReadingChoice)i00LastReadingChoice();
 i00ExpiryClear();i00ReadingClear();
 const pending=i00Request;i00Request=null;
 pending?.controller.abort();pending?.redact?.();
}
function i00AttachConsultation(source){
 if(source?.kind!=="synthetic-fixture"||typeof source.consult!=="function"||typeof source.verify!=="function")throw Error("I00_SOURCE");
 i00Cancel();i00Source=source;
 if(tab==="aprender"&&!studio)renderLearnMenu();
}
function i00Matches(plan,lang,seconds){
 const a=I00_INSTRUCTION.admission,c=plan?.chosen;
 const sameRef=(x,y)=>x?.id===y.id&&x.version===y.version;
 return plan?.status==="recommended"&&plan.mastery===null&&plan.execution===false&&
  plan.coverage?.operationalAuthority===false&&plan.request?.context?.language===lang&&
  plan.request.context.seconds===seconds&&plan.request.context.mode==="guided"&&!plan.request.context.playing&&!plan.request.context.competitive&&
  plan.request.context.consent===true&&Boolean(plan.sessionAuthority?.contextAuthority)&&
  c?.kind==="teach"&&c.assessmentClaim==="not-established"&&c.novel===false&&
  sameRef(c.edition,a.edition)&&sameRef(c.package,a.package)&&sameRef(c.objective,a.objective)&&
  c.protocol===a.protocol&&c.payloadHash===a.payloadHash&&c.expansionAdmission?.rowHash===a.rowHash&&c.expansionAdmission.archiveIndex===a.archiveIndex;
}
function i00StartStudy(origin){
 if(!i00Allowed()||!["home","training","curriculum"].includes(origin)||learnSection!==origin||studio)return false;
 const phase=I00_INSTRUCTION.phases[uiLanguage]?.[0];
 if(!phase)return false;
 const selector=origin==="curriculum"?"[data-i00-start]":"[data-i00-plan] [data-learn-action=journey-next]";
 const returnState={origin,selector,scrollTop:$("#appMain").scrollTop};
 openLearn("curriculum");
 studio={curriculum:"i00.r03.e01",stage:"example",done:true,i00:true,step:0,origin,returnState};
 i00ShowPhase(0);
 return true;
}
function i00ShowPhase(index){
 if(!i00Allowed()||!studio?.i00||studio.dr01||learnSection!=="curriculum")return;
 const phases=I00_INSTRUCTION.phases[uiLanguage],phase=phases?.[index];
 if(!phase||phase.kind!=="instruction"||phase.products.length)return;
 TK++;studio.step=index;sel=null;pen=false;pf=null;arrows=[];hint=null;AN=null;
 g=fenPosition(phase.position.fen);flip=g.turn()==="b";
 i00ShowText(phase);
 draw();
 $("#appMain").scrollTop=0;
 $("#fenWorkspaceHeading h2")?.focus({preventScroll:true});
}
// Navigation within the currently displayed reading, without advancing a phase.
// Only the exact generated position line is moved to optional details.
// Narrative statements, limitations and attribution remain untouched.
function i00TechnicalPositionLine(text){
 const pattern=/^(?:Brancas|Pretas) jogam\. Peças: [^\n]+\. Notação SAN internacional\. Semilances sem peão\/captura: [0-9]+\.$|^(?:White|Black) to move\. Pieces: [^\n]+\. International SAN notation\. Half-moves without pawn move\/capture: [0-9]+\.$|^(?:Blancas|Negras) juegan\. Piezas: [^\n]+\. Notación SAN internacional\. Medias jugadas sin peón\/captura: [0-9]+\.$/;
 const lines=text.split("\n").filter(line=>pattern.test(line));return lines.length===1?lines[0]:null;
}
// Display-only separation of literal generated position inventories.
// Require a complete, unique inventory matching the current authorized FEN.
// Never interpret candidates, SAN, evaluation, historical context or narrative
// as replay instructions. Unsupported or ambiguous formats stay in the prose.
function i00StudyInventory(phase){
 if(!phase.position?.fen||phase.kind!=="instruction"||phase.cue!=="demonstrated"||phase.products.length)return null;
 const [placement,turn,,,half]=phase.position.fen.split(" ");
 const board=new Map();
 for(const [rank,row] of placement.split("/").entries()){
  let file=0;for(const c of row){if(/[1-8]/.test(c))file+=Number(c);else{board.set("abcdefgh"[file]+(8-rank),c);file++;}}
 }
 const formats=[
  {label:"Peças:",colors:{Brancas:"w",Pretas:"b"},pieces:{"rei":"k","dama":"q","torre":"r","bispo":"b","cavalo":"n","peão":"p"},suffix:/\. Notação SAN internacional\. *Semilances sem peão\/captura: *([0-9]+)\.$/,turn:/^(Brancas|Pretas) *jogam\.$/,history:"História UCI: "},
  {label:"Pieces:",colors:{White:"w",Black:"b"},pieces:{king:"k",queen:"q",rook:"r",bishop:"b",knight:"n",pawn:"p"},suffix:/\. International SAN notation\. *Half-moves without pawn move\/capture: *([0-9]+)\.$/,turn:/^(White|Black) *to move\.$/,history:"UCI history: "},
  {label:"Piezas:",colors:{Blancas:"w",Negras:"b"},pieces:{"rey":"k","dama":"q","torre":"r","alfil":"b","caballo":"n","peón":"p"},suffix:/\. Notación SAN internacional\. *Medias jugadas sin peón\/captura: *([0-9]+)\.$/,turn:/^(Blancas|Negras) *juegan\.$/,history:"Historia UCI: "}
 ];
 const matches=[];
 for(const line of phase.text.split("\n"))for(const f of formats){
  const at=line.indexOf(" "+f.label);if(at<0||line.indexOf(" "+f.label,at+1)>=0)continue;
  const prefix=line.slice(0,at),literal=line.slice(at+1);
  const tail=literal.match(f.suffix),end=tail?tail.index:literal.length-1;
  if(!literal.endsWith("."))continue;
  const entries=literal.slice(f.label.length,end).trim().split("; ");
  const seen=new Set();
  if(entries.length!==board.size||!entries.every(entry=>{
   const words=entry.split(" ");if(words.length!==3)return false;
   const [color,piece,square]=words,c=f.colors[color],v=f.pieces[piece];
   if(!c||!v||seen.has(square)||board.get(square)!==(c==="w"?v.toUpperCase():v))return false;
   seen.add(square);return true;
  }))continue;
  const t=prefix.match(f.turn);
  // The full generated sentence may include the turn and halfmove counter.
  // Otherwise keep the historical attribution and turn sentence visible.
  if(tail&&(!t||f.colors[t[1]]!==turn||Number(tail[1])!==Number(half)))continue;
  const details=[tail?line:literal];
  // An explicitly labelled, standalone history is still literal information,
  // not a new replay source. Retain its notation in the optional details.
  const histories=phase.text.split("\n").filter(x=>x.startsWith(f.history)&&/^(?:[a-h][1-8][a-h][1-8][qrbn]?)(?: [a-h][1-8][a-h][1-8][qrbn]?)*\.$/.test(x.slice(f.history.length)));
  if(histories.length===1)details.push(histories[0]);
  if(details.every(literal=>phase.text.indexOf(literal)===phase.text.lastIndexOf(literal)))matches.push({details,history:histories.length===1?histories[0]:null});
 }
 return matches.length===1?matches[0]:null;
}
function i00DidacticPresentation(a,phase){
 const history=i00HistoryLine(phase.text),position=phase.position?i00TechnicalPositionLine(phase.text):null;
 const technical=new Map();if(history)technical.set(history.line,"historyTechnical");if(position)technical.set(position,"historyPositionDetails");
 const branches=(a?.historyLines??[]).filter(h=>h.notation);
 const book=a?.request?.case==="BH05"&&branches.length===2&&technical.size===2;
 const proseKey=h=>book?(h.kind==="game"?"bookGameReference":"bookAlternativeReference"):(h.kind==="game"?"historyGameProse":"historyAlternativeProse");
 const prose=text=>{for(const h of branches)text=text.replace(h.notation,i00Text(proseKey(h)));return text;};
 const html=text=>{let value=escapeHTML(text);for(const h of branches)value=value.replace(escapeHTML(h.notation),'<span data-dr01-notation-ref="'+h.kind+'">'+escapeHTML(i00Text(proseKey(h)))+'</span>');return value;};
 const narration=prose(phase.text.split("\n").filter(line=>!technical.has(line)).join("\n").replace(/\n{3,}/g,"\n\n").trim());
 const paragraphs=phase.text.split("\n\n").map(part=>part.split("\n").filter(line=>!technical.has(line)).join("\n")).filter(Boolean);
 const paragraph=text=>'<p data-dr01-prose>'+html(text)+'</p>';
 const action=kind=>'<div class="action-grid dr01-book-action"><button type="button" class="quiet" data-dr01-line="'+kind+'">'+escapeHTML(i00Text(kind==="game"?"bookPlayGame":"bookPlayAlternative"))+'</button></div>';
 const section=(key,body)=>'<section class="dr01-book-section"><h3>'+escapeHTML(i00Text(key))+'</h3>'+body+'</section>';
 const notation=branches.length?'<div class="dr01-branch-notation"><h4>'+escapeHTML(i00Text("historyNotation"))+'</h4>'+branches.map(h=>'<h5>'+escapeHTML(i00Text(h.kind==="game"?"historyGame":"historyAlternative"))+'</h5><p data-dr01-notation="'+h.kind+'">'+escapeHTML(h.notation)+'</p>').join("")+'</div>':"";
 if(book){
  // The two branches are already verified by i00HistoryBranches. Split only
  // the exact authored paragraph at its explicit alternative and limit sentence.
  const game=branches.find(h=>h.kind==="game"),alt=branches.find(h=>h.kind==="alternative");
  const limits={"pt-BR":"A vitória histórica não prova","en":"Historical victory does not prove","es":"Victoria histórica no prueba"}[uiLanguage];
  const index=paragraphs.findIndex(p=>p.includes(game.notation)&&p.includes(alt.notation));
  const part=paragraphs[index]??"",altAt=part.indexOf(alt.notation),limitAt=part.indexOf(limits);
  const structured=paragraphs.length===4&&index===2&&paragraphs[1].startsWith("Capablanca–Tartakower,")&&altAt>0&&limitAt>altAt&&part.slice(0,altAt).endsWith(". ")&&part.slice(0,limitAt).endsWith(". ");
  const body=structured?
   section("bookIdea",paragraph(paragraphs[0]))+
   section("bookContext",paragraph(paragraphs[1]))+
   section("bookGame",paragraph(part.slice(0,altAt).trimEnd())+action("game"))+
   section("bookAlternative",paragraph(part.slice(altAt,limitAt).trimEnd())+action("alternative"))+
   section("bookLimits",paragraph(part.slice(limitAt))+paragraph(paragraphs[3])):
   paragraphs.map(part=>paragraph(part)+(part.includes(game.notation)?action("game"):"")+(part.includes(alt.notation)?action("alternative"):"")).join("");
  const details='<details class="dr01-history-technical dr01-book-complement"><summary>'+escapeHTML(i00Text("bookComplement"))+'</summary>'+[...technical].map(([line,key])=>'<h4>'+escapeHTML(i00Text(key))+'</h4><p data-dr01-technical>'+escapeHTML(line)+'</p>').join("")+notation+'</details>';
  return {html:'<div class="dr01-book-reading">'+body+details+'</div>',narration};
 }
 // Generic reader: keep authored paragraph and line boundaries, not fixed
 // editorial headings. Move only exact, redundant technical fragments to a
 // single optional disclosure, retaining attribution, conditions and results.
 const inventory=i00StudyInventory(phase);
 if(inventory)for(const literal of inventory.details)technical.set(literal,literal===inventory.history?"historyTechnical":"historyPositionDetails");
 const visible=phase.text.split("\n").map(line=>{
  if(technical.has(line))return "";
  for(const literal of inventory?.details??[])if(technical.has(literal)&&line.endsWith(" "+literal))return line.slice(0,-literal.length-1);
  return line;
 }).join("\n");
 const groups=visible.split("\n\n").map(part=>part.split("\n").map(line=>line.trim()).filter(Boolean)).filter(lines=>lines.length);
 const body=groups.map(lines=>'<div class="dr01-study-group">'+lines.map(text=>paragraph(text)+(branches.filter(h=>text.includes(h.notation)).map(h=>action(h.kind)).join(""))).join("")+'</div>').join("");
 const details=technical.size||notation?'<details class="dr01-history-technical dr01-book-complement"><summary>'+escapeHTML(i00Text("bookComplement"))+'</summary>'+[...technical].map(([line,key])=>'<h4>'+escapeHTML(i00Text(key))+'</h4><p data-dr01-technical>'+escapeHTML(line)+'</p>').join("")+notation+'</details>':"";
 return {html:'<div class="dr01-study-reading">'+body+details+'</div>',narration:prose(visible.replace(/\n{3,}/g,"\n\n").trim())};
}
function i00CurrentNarration(){
 if(!studio?.i00||!i00Allowed()||learnSection!=="curriculum")return null;
 const phase=studio.dr01?(i00ReadingCurrent(i00Reading)&&!i00Reading.navigating?i00Reading.dto:null):I00_INSTRUCTION.phases[uiLanguage]?.[studio.step];
 const a=i00HistoryCurrent();if(a&&a.history.index!==a.history.anchor)return {text:i00HistoryStatus(a.history),lang:uiLanguage};
 if(phase?.kind!=="instruction"||typeof phase.text!=="string")return null;
 return {text:studio.dr01?i00DidacticPresentation(i00Reading,phase).narration:phase.text,lang:uiLanguage};
}
function i00ReadingLong(phase){return typeof phase?.text==="string"&&phase.text.length>=1600;}
function i00ReadingJump(target){
 if(!i00CurrentNarration())return;
 const node=$(target);if(!node||node.disabled||!node.getClientRects().length)return;
 node.focus({preventScroll:true});node.scrollIntoView({block:"start",inline:"nearest"});
}
function i00ShowText(phase){
 if(studio?.dr01){
  if(!i00ReadingCurrent(i00Reading))return;
  const a=i00Reading;
  a.history=i00HistoryPreview(phase);
  a.historyLines=a.history?[a.history,...i00HistoryBranches(phase,a.request.case,uiLanguage)]:[];
  const presentation=i00DidacticPresentation(a,phase);
  const long=i00ReadingLong(phase);
  msg('<div lang="'+uiLanguage+'" data-dr01-text><h2 id="dr01ExplanationStart" class="i00-reading-title" tabindex="-1">'+escapeHTML(i00Text("editorial"))+'</h2>'+(a.history?'<p id="dr01EarlierNotice" role="status" hidden>'+escapeHTML(i00Text("historyEarlier"))+'</p>':"")+(long?'<button type="button" class="quiet dr01-reading-jump" id="dr01JumpActions">'+escapeHTML(i00Text("readingActions"))+'</button>':'')+'<section class="i00-reading-section">'+presentation.html+'</section></div>',false,{text:presentation.narration,lang:uiLanguage});
  i00HistoryControls();
  for(const button of document.querySelectorAll("[data-dr01-line]"))button.onclick=()=>i00HistoryChoose(a,button.dataset.dr01Line,true);
  if(long)$("#dr01JumpActions").onclick=()=>i00ReadingJump("#curriculumContinue");
  studio.messageLanguage=uiLanguage;return;
 }
 const parts=phase.text.split(/\n\n+/);
 if(parts.length!==5)throw Error("I00_EDITORIAL_STRUCTURE");
 const section=(key,paragraphs)=>'<section class="i00-reading-section"><h3>'+escapeHTML(i00Text(key))+'</h3>'+paragraphs.map(text=>'<p>'+escapeHTML(text)+'</p>').join("")+'</section>';
 msg('<div lang="'+uiLanguage+'"><h2 class="i00-reading-title">'+escapeHTML(i00Text("editorial"))+'</h2>'+section("rules",parts.slice(1,3))+section("application",[parts[3]])+section("conclusion",[parts[4]])+'</div>',false,{text:phase.text,lang:uiLanguage});
 if(studio?.i00)studio.messageLanguage=uiLanguage;
}
function i00RestoreReturnFocus(){
 const state=i00ReturnState;
 if(!state||tab!=="aprender"||learnSection!==state.origin||studio)return;
 const target=$(state.selector);
 if(!target||target.disabled||!target.getClientRects().length)return;
 i00ReturnState=null;
 target.focus({preventScroll:true});
 $("#appMain").scrollTop=state.scrollTop;
}
function i00Return(){
 const origin=studio?.origin??"curriculum",state=studio?.returnState;
 if(tab!=="aprender")return;
 if(studio?.dr01){
  const a=i00Reading;
  if(i00ReadingCurrent(a)&&a.dto&&!a.navigating)i00ReadingChoice={source:a.source,identity:a.identity,lang:a.lang,case:a.request.case};
  i00ReadingClear(false);
 }
 openLearn(origin);
 i00ReturnState=state??null;
 i00RestoreReturnFocus();
}
function i00CurriculumPanel(){
 if(!i00ContextAllowed()){i00Return();return;}
 const activity=studio;
 if(activity.dr01){
  if(!i00Reading||!i00ReadingCurrent(i00Reading)){i00ReadingGuard();return;}
  const a=i00Reading,multiple=a.extended&&a.phaseCount>1,last=a.request.phase===a.phaseCount-1,busy=a.navigating;
  const eyebrow=i00Text("study")+(multiple?" · "+i00Text("phase")+" "+(a.request.phase+1)+" / "+a.phaseCount:"");
  $("#learnActivity").innerHTML='<article class="curriculum-lesson unit-reader" data-i00-reading><header class="unit-intro"><div class="eyebrow">'+escapeHTML(eyebrow)+'</div><h2 tabindex="-1">'+escapeHTML(activity.dr01Case)+'</h2><p class="i00-study-notice">'+escapeHTML(i00Text("local"))+'</p></header><div class="sessioncta action-grid'+(multiple?' action-grid-adaptive':'')+'">'+(multiple?'<button id="curriculumPrevious" '+(busy||a.request.phase===0?'disabled':'')+'>'+escapeHTML(i00Text("phasePrevious"))+'</button>':'')+'<button id="curriculumContinue" class="primary" '+(busy?'disabled':'')+'>'+escapeHTML(i00Text(last?"finish":"phaseNext"))+'</button></div><p class="small i00-credit">LanceMate · CC BY-SA 4.0</p></article>';
  if(!busy&&i00ReadingLong(a.dto)){
   const top=document.createElement("button");top.type="button";top.className="quiet dr01-reading-jump";top.id="dr01JumpExplanation";top.textContent=i00Text("readingTop");
   top.onclick=()=>{if(activity===studio)i00ReadingJump("#dr01ExplanationStart");};
   $("#learnActivity .sessioncta").before(top);
  }
  if(multiple)$("#curriculumPrevious").onclick=()=>{if(activity===studio)void i00ChangeReadingPhase(a.request.phase-1);};
  $("#curriculumContinue").onclick=()=>{if(activity!==studio||a.navigating)return;if(last)i00Return();else void i00ChangeReadingPhase(a.request.phase+1);};
  $("#curriculumSessionStage").textContent=i00Text("study");$("#curriculumSessionTurn").textContent=activity.dr01Phase?.position?uiText(g.turn()==="w"?"Brancas jogam":"Pretas jogam"):"";$("#curriculumSession").hidden=!activity.dr01Phase?.position;return;
 }
 const phases=I00_INSTRUCTION.phases[uiLanguage],phase=phases[activity.step];
 if(!phase){i00Return();return;}
 if(activity.messageLanguage!==uiLanguage)i00ShowText(phase);
 const last=activity.step===phases.length-1;
 $("#learnActivity").innerHTML='<article class="curriculum-lesson unit-reader" data-i00-reading><header class="unit-intro"><div class="eyebrow">'+escapeHTML(i00Text("study"))+'</div><h2 tabindex="-1">'+escapeHTML(i00Text("title"))+'</h2><p class="i00-study-notice">'+escapeHTML(i00Text("local"))+'</p></header><div class="sessioncta action-grid action-grid-adaptive"><button id="curriculumPrevious" '+(activity.step===0?'disabled':'')+'>'+escapeHTML(i00Text("previous"))+'</button><button id="curriculumContinue" class="primary">'+escapeHTML(i00Text(last?"finish":"next"))+'</button></div><p class="small i00-credit">LanceMate · CC BY-SA 4.0</p></article>';
 $("#curriculumPrevious").onclick=()=>{if(activity===studio&&activity.step>0){i00ShowPhase(activity.step-1);}};
 $("#curriculumContinue").onclick=()=>{if(activity!==studio||!i00Allowed())return;if(last)i00Return();else{i00ShowPhase(activity.step+1);}};
 $("#curriculumSessionStage").textContent=i00Text("example")+" "+(activity.step+1)+" / "+phases.length;
 $("#curriculumSessionTurn").textContent=uiText(g.turn()==="w"?"Brancas jogam":"Pretas jogam");
 $("#curriculumSession").hidden=false;
}
function i00CurriculumEntry(menu){
 if(!i00Allowed())return;
 const card=document.createElement("section");card.className="settings-card curriculum-unit";card.dataset.i00Study="";
 card.innerHTML='<div class="eyebrow">'+escapeHTML(i00Text("study"))+'</div><h2>'+escapeHTML(i00Text("title"))+'</h2><p>'+escapeHTML(i00Text("local"))+'</p><div class="action-grid"><button type="button" class="primary" data-i00-start>'+uiText("Ver exemplo")+'</button></div>';
 card.querySelector("button").onclick=()=>i00StartStudy("curriculum");menu.append(card);
 i00RenderReadingCatalog(menu);
}
function i00RenderReadingCatalog(menu){
 const previous=menu.querySelector("#dr01Catalog");
 if(i00ReadingSource&&i00ReadingAllowed()&&i00ReadingNavigationAllowed()){
  i00RememberReadingBrowse();
  const extra=document.createElement("section");extra.className="settings-card curriculum-unit";
  extra.id="dr01Catalog";
  extra.innerHTML='<div class="eyebrow">'+escapeHTML(i00Text("preview"))+'</div><h2 id="dr01CatalogTitle" tabindex="-1">'+escapeHTML(i00Text("readingCatalog"))+'</h2><p>'+escapeHTML(String(i00ReadingSource.rows.length)+" "+i00Text("readingAvailable")+" "+i00Text("readingChoose"))+'</p><div class="action-grid action-grid-adaptive"></div>';
  const e=i00Expiry;
  if(i00ExpiryCurrent(e)&&e.confirmed){
   const notice=document.createElement("section");notice.className="settings-card";notice.innerHTML='<p role="status">'+escapeHTML(i00Text("expired"))+' · '+escapeHTML(e.request.case)+'</p><button type="button" class="primary" id="dr01Reopen">'+escapeHTML(i00Text("reopen"))+'</button>';
   notice.querySelector("button").onclick=()=>{const row=i00ReadingSource.rows.find(x=>x.case===e.request.case);if(row&&i00ExpiryCurrent(e))void i00StartReading(row,e);};extra.prepend(notice);
  }
  const all=i00ReadingSource.rows,pageSize=24;
  const areas=[...new Set(all.map(i00ReadingAreaOf))].sort();
  if(i00ReadingArea&&!areas.includes(i00ReadingArea))i00ReadingArea="";
  const selected=i00ReadingArea?all.filter(r=>i00ReadingAreaOf(r)===i00ReadingArea):all;
  const legacy=selected.filter(r=>!r.case.startsWith("P0-")),p0=selected.filter(r=>r.case.startsWith("P0-"));
  const areaLabel=document.createElement("label");areaLabel.textContent=i00Text("readingArea");
  const areaPicker=document.createElement("select");areaPicker.id="dr01Area";
  for(const [value,text] of [["",i00Text("readingAllAreas")+" ("+all.length+")"],...areas.map(key=>[key,i00ReadingAreaLabel(key)+" ("+all.filter(r=>i00ReadingAreaOf(r)===key).length+")"])]){
   const option=document.createElement("option");option.value=value;option.textContent=text;areaPicker.append(option);
  }
  areaPicker.value=i00ReadingArea;
  areaPicker.onchange=()=>{if(!i00ReadingAllowed()||!i00ReadingNavigationAllowed()||i00Reading||studio)return;
   i00ReadingArea=areaPicker.value;i00ReadingPage=0;i00RenderReadingCatalog(menu);$("#dr01Area")?.focus({preventScroll:true});};
  areaLabel.append(areaPicker);extra.querySelector(".action-grid").before(areaLabel);
  if(i00ReadingArea){const count=document.createElement("p");count.className="small";count.textContent=i00Text("readingAreaCount")+" "+selected.length;areaLabel.after(count);}
  const locate=document.createElement("form");locate.className="dr01-locate";
  const label=document.createElement("label");label.htmlFor="dr01Reference";label.textContent=i00Text("readingReferenceHelp");
  const input=document.createElement("input");input.id="dr01Reference";input.type="search";input.autocomplete="off";input.placeholder="P0-035";input.maxLength=100;
  const find=document.createElement("button");find.type="submit";find.textContent=i00Text("readingLocate");
  const status=document.createElement("p");status.setAttribute("role","status");status.className="small";
  locate.append(label,input,find,status);
  locate.onsubmit=event=>{event.preventDefault();if(!i00ReadingAllowed()||!i00ReadingNavigationAllowed()||studio||i00Reading)return;
   const reference=input.value.trim().toUpperCase(),row=all.find(r=>r.case===reference||r.activity.id.toUpperCase()===reference);
   if(!row){status.textContent=i00Text("readingNotFound");return;}
   if(i00ReadingArea&&i00ReadingAreaOf(row)!==i00ReadingArea)i00ReadingArea="";
   const targetRows=all.filter(r=>r.case.startsWith("P0-")&&(!i00ReadingArea||i00ReadingAreaOf(r)===i00ReadingArea));
   if(row.case.startsWith("P0-"))i00ReadingPage=Math.floor(targetRows.indexOf(row)/pageSize);
   i00RenderReadingCatalog(menu);const target=document.querySelector('[data-dr01-case="'+row.case+'"]');target?.focus();};
  extra.querySelector(".action-grid").before(locate);
  let displayed=selected;
  if(p0.length>pageSize){
   const count=Math.ceil(p0.length/pageSize);i00ReadingPage=Math.min(i00ReadingPage,count-1);
   const pages=document.createElement("label");pages.textContent=i00Text("readingPage");
   const picker=document.createElement("select");picker.id="dr01Page";for(let i=0;i<count;i++){const option=document.createElement("option");option.value=String(i);option.textContent=(i+1)+" / "+count;picker.append(option);}picker.value=String(i00ReadingPage);
   const goPage=n=>{if(!i00ReadingAllowed()||!i00ReadingNavigationAllowed()||i00Reading||studio)return;i00ReadingPage=Math.max(0,Math.min(n,count-1));i00RenderReadingCatalog(menu);$("#dr01Page")?.focus({preventScroll:true});};
   picker.onchange=()=>goPage(Number(picker.value));pages.append(picker);
   const paging=document.createElement("div");paging.className="action-grid action-grid-adaptive";
   for(const [delta,key] of [[-1,"readingPreviousPage"],[1,"readingNextPage"]]){const b=document.createElement("button");b.type="button";b.dataset.dr01PageStep=String(delta);b.textContent=i00Text(key);b.disabled=i00ReadingPage+delta<0||i00ReadingPage+delta>=count;b.onclick=()=>goPage(i00ReadingPage+delta);paging.append(b);}
   const grid=extra.querySelector(":scope > .action-grid");grid.before(pages,paging);
   displayed=[...legacy,...p0.slice(i00ReadingPage*pageSize,(i00ReadingPage+1)*pageSize)];
  }
  for(const row of displayed){const b=document.createElement("button");b.type="button";b.className="primary";b.dataset.dr01Case=row.case;b.textContent=row.case;
   b.title=row.activity.id;b.setAttribute("aria-label",row.case+" · "+row.activity.id);b.onclick=()=>void i00StartReading(row);extra.querySelector(":scope > .action-grid:last-child").append(b);}const heading=menu.querySelector(".curriculum-head");if(previous)previous.replaceWith(extra);else if(heading)heading.after(extra);else menu.append(extra);
 }else previous?.remove();
}
/* Existing journey/plan cards are adapted in place, never accompanied by a second plan.
   A production authority is intentionally not installed in I00. */
function i00RenderRecommendation(card,origin){
 i00Cancel();
 if(typeof i03Source!=="undefined"&&i03Source){i03RenderPlan(card,origin);i03RestoreFocus();return;}
 if(i00ReadingSource){i00RenderReadingNavigation(card,origin);return;}
 if(!i00Source||!card||learnSection!==origin||origin==="home"&&learnMode!=="path")return;
 const source=i00Source,lang=uiLanguage,seconds=i00Seconds(),token=TK,controller=new AbortController(),identity=playerIdentity.capture();
 const current=()=>i00Request?.controller===controller&&!controller.signal.aborted&&
  source===i00Source&&token===TK&&lang===uiLanguage&&seconds===i00Seconds()&&card.isConnected&&i00Allowed()&&playerIdentity.current(identity)&&
  learnSection===origin&&(origin!=="home"||learnMode==="path");
 const heading=card.querySelector("h2"),label=card.querySelector(".eyebrow");
 const time=card.querySelector("#trainingMinutes"),details=card.querySelector("#trainingDetails");
 let status=card.querySelector("[data-i00-status]");
 let activityTitle=card.querySelector("[data-i00-activity-title]");
 if(!status){
  if(origin==="training"){
   activityTitle=document.createElement("h3");activityTitle.dataset.i00ActivityTitle="";
   heading.after(activityTitle);
   status=document.createElement("p");status.dataset.i00Status="";activityTitle.after(status);
   const oldSummary=card.querySelector(":scope > p:not([data-i00-status])");
   if(oldSummary&&oldSummary!==status)oldSummary.hidden=true;
  }else status=card.querySelector(":scope > p");
  status.dataset.i00Status="";status.setAttribute("role","status");
 }
 // The legacy schedule is retained but not displayed as a competing plan
 // during the synthetic V2 consultation. Non-migrated study stays in Explorar.
 if(details)details.hidden=true;
 let actions=card.querySelector(".journey-actions");
 if(!actions){actions=document.createElement("div");actions.className="journey-actions action-grid";card.append(actions);}
 actions.classList.add("action-grid-adaptive");
 let secondary=origin==="home"?actions.querySelector(".quiet"):card.querySelector("#tutorViewEvidence");
 if(secondary){
  if(origin==="home"){
   secondary.removeAttribute("data-learn-mode");secondary.removeAttribute("data-learn-action");
   secondary.dataset.section="training";secondary.textContent=uiText("Ver plano de hoje");secondary.onclick=()=>openLearn("training");
  }
  if(secondary.parentElement!==actions)actions.append(secondary);
 }
 let button=actions.querySelector(".primary");
 if(!button){button=document.createElement("button");button.type="button";button.className="primary";actions.prepend(button);}
 button.removeAttribute("data-section");button.dataset.learnAction="journey-next";
 if(origin==="home")button.innerHTML=learnIcon("arrow")+uiText("Continuar");
 else button.textContent=uiText("Continuar");
 button.disabled=true;button.hidden=true;button.onclick=null;
 const blocked=()=>{
  card.dataset.journeyState="i00-unavailable";heading.textContent=uiText("Plano de hoje");if(activityTitle)activityTitle.hidden=true;status.textContent=i00Text("unavailable");button.disabled=true;button.hidden=true;
 };
 i00Request={controller,redact:()=>{if(card.isConnected)blocked();}};
 card.dataset.journeyState="i00-pending";card.dataset.i00Plan="";
 label.textContent=i00Text("preview");heading.textContent=uiText("Plano de hoje");if(activityTitle)activityTitle.hidden=true;status.textContent=i00Text("pending");
 if(time){time.onchange=async()=>{if(await confirmTrainingTime(time)&&card.isConnected)i00RenderRecommendation(card,origin);};}
 if(!i00Allowed()){i00Cancel();return;}
 void (async()=>{
  try{
   const plan=await source.consult({language:lang,seconds,signal:controller.signal});
   if(!current())return;
   if(!i00Matches(plan,lang,seconds)||!await source.verify(plan,{language:lang,seconds,signal:controller.signal})){if(current())blocked();return;}
   if(!current())return;
   card.dataset.journeyState="i00-recommendation";
   if(activityTitle){activityTitle.textContent=i00Text("title");activityTitle.hidden=false;}else heading.textContent=i00Text("title");status.textContent=i00Text("recommend");
   button.hidden=false;button.disabled=false;
   i00RestoreReturnFocus();
   button.onclick=async()=>{
    if(!current())return;button.disabled=true;
    try{
     const valid=await source.verify(plan,{language:lang,seconds,signal:controller.signal});
     if(current()&&valid&&i00Matches(plan,lang,seconds))i00StartStudy(origin);
     else if(current()){blocked();}
    }catch{if(current()){blocked();}}
   };
  }catch{if(current())blocked();}
 })();
}

/* Invalidation also covers backgrounding; no late offer may be rendered. */
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){i00ForgetReadingChoice();i00Cancel();if(studio?.i00)window.speechSynthesis?.cancel();}
 else if(tab==="aprender"&&!studio&&i00Source){
  const card=$("#learnMenu [data-i00-plan]");
  if(card&&["home","training"].includes(learnSection))i00RenderRecommendation(card,learnSection);
 }
});

window.addEventListener("pagehide",()=>{i00ForgetReadingChoice();i00ExpiryClear();i00ReadingClear(false);});
