// SPDX-License-Identifier: AGPL-3.0-only
const NOTEBOOK_KEY="lcNotebook";
const NOTEBOOK_LIMITS={title:100,note:2000,question:500};
let notebookFilter="all";
function notebookFeedback(text,anchor=null){
  let status=$("#notebookStatus");
  if(!status){status=document.createElement("p");status.id="notebookStatus";status.className="notebook-feedback";status.setAttribute("role","status");}
  const parent=anchor?.isConnected?anchor.closest(".action-grid,.learnhead,.sectionhead")||anchor:null;
  if(parent?.parentElement)parent.after(status);else if(!status.isConnected)$("#appMain").prepend(status);
  status.textContent=text;
}
function clearNotebookFeedback(){
  const status=$("#notebookStatus");if(status){status.textContent="";$("#appMain").prepend(status);}
}

function validateNotebook(items) {
  const ids=new Set();
  if (!Array.isArray(items)) throw shownError("Caderno de estudos inválido.");
  for (const item of items) {
    if (!record(item)||typeof item.id!=="string"||!/^[a-f0-9]{32}$/.test(item.id)||ids.has(item.id)||
        typeof item.fen!=="string"||item.fen.length>120||
        !Number.isSafeInteger(item.updatedAt)||item.updatedAt<1||
        (item.resolvedAt!==undefined&&(!item.question||!Number.isSafeInteger(item.resolvedAt)||
          item.resolvedAt<1||item.resolvedAt>item.updatedAt))||
        Object.entries(NOTEBOOK_LIMITS).some(([key,limit])=>typeof item[key]!=="string"||item[key].length>limit)||
        !item.title.trim()) throw shownError("Caderno de estudos inválido.");
    fenPosition(item.fen);
    if(Object.hasOwn(item,"documentOrigin"))validateDocumentOrigin(item.documentOrigin,"notebook");
    ids.add(item.id);
  }
  return items;
}

function notebookItems() {
  const items=readSaved(NOTEBOOK_KEY,[]);
  return Array.isArray(items)?items:[];
}

function saveNotebookItems(entries,authority){
  if(!playerStudy.personalCurrent(authority))throw Error("STUDY_SCOPE_UNAVAILABLE");
  const before=notebookItems();
  writeSaved(NOTEBOOK_KEY,entries);
  accountSync.items(before,entries);
}
function editNotebook(item=null,fen=new Chess().fen(),initialNote="") {
  const authority=playerStudy.capture(),opener=document.activeElement;
  if(item&&!notebookItems().some(saved=>saved.id===item.id&&saved.updatedAt===item.updatedAt))return;
  clearNotebookFeedback();
  const dialog=document.createElement("dialog");
  dialog.className="notebook-dialog";
  dialog.setAttribute("aria-labelledby","notebookTitle");
  dialog.lang=uiLanguage;
  dialog.innerHTML='<form class="settings-card study-tools"><h2 id="notebookTitle">'+
    uiText(item?"Editar anotação":"Salvar no caderno")+'</h2>'+
    '<label for="notebookName">'+uiText("Título da posição")+'</label>'+
    '<input id="notebookName" name="title" maxlength="100" required autofocus>'+

    '<label for="notebookNote">'+uiText("Minhas notas")+'</label>'+
    '<textarea id="notebookNote" name="note" maxlength="2000" rows="3"></textarea>'+
    '<label for="notebookQuestion">'+uiText("Minha dúvida")+'</label>'+
    '<textarea id="notebookQuestion" name="question" maxlength="500" rows="2"></textarea>'+
    '<label for="notebookFen">'+uiText("Posição FEN")+'</label><textarea id="notebookFen" name="fen" maxlength="120" rows="2" required spellcheck="false" autocapitalize="none"></textarea>'+
    '<p id="notebookSaveStatus" role="status"></p>'+
    '<div class="action-grid"><button type="button" data-notebook-cancel>'+uiText("Cancelar")+'</button>'+
    '<button type="submit" class="primary">'+uiText("Salvar")+'</button></div></form>';
  const form=dialog.querySelector("form"), status=dialog.querySelector("[role=status]");
  form.elements.fen.value=item?.fen??fen;
  form.elements.fen.oninput=()=>{form.elements.fen.removeAttribute("aria-invalid");status.textContent="";};
  for (const key of Object.keys(NOTEBOOK_LIMITS)) form.elements[key].value=item?.[key]??"";
  if (!item) form.elements.note.value=initialNote;
  dialog.querySelector("[data-notebook-cancel]").onclick=appWindows.keepTyped(dialog,form,()=>Boolean(form.dataset.saving));
  dialog.onclose=()=>dialog.remove();
  form.onsubmit=async event=>{
    event.preventDefault();
    const fields=Object.fromEntries(Object.keys(NOTEBOOK_LIMITS).map(key=>[key,form.elements[key].value.trim()]));
    if (!fields.title) {
      status.textContent=uiText("Informe o título da posição.");
      return;
    }
    let position;
    try { position=fenPosition(form.elements.fen.value); }
    catch (_) {
      status.textContent=uiText("FEN inválida.");
      form.elements.fen.setAttribute("aria-invalid","true");
      form.elements.fen.setAttribute("aria-describedby","notebookSaveStatus");
      form.elements.fen.focus();
      return;
    }
    const entries=notebookItems();
    if (item&&!entries.some(entry=>entry.id===item.id&&entry.updatedAt===item.updatedAt)) {
      status.textContent=uiText("A anotação mudou em outra sessão. Abra o caderno novamente.");
      return;
    }
    const id=item?.id??Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte=>byte.toString(16).padStart(2,"0")).join("");
    const next={id,fen:position.fen(),...fields,...(item?revisedDocumentOrigin(item,"notebook"):{}),updatedAt:Math.max(Date.now(),(item?.updatedAt??0)+1)};
    if (item?.resolvedAt&&item.question===next.question&&item.fen===next.fen) next.resolvedAt=item.resolvedAt;
    if(form.dataset.saving)return;form.dataset.saving="true";form.querySelectorAll("button").forEach(b=>b.disabled=true);
    try {
      await saveNotebookItems([next,...entries.filter(entry=>entry.id!==id)],authority);
    } catch (_) {
      status.textContent=uiText("Não foi possível salvar no caderno. Veja se há espaço no aparelho e tente de novo.");delete form.dataset.saving;form.querySelectorAll("button").forEach(b=>b.disabled=false);
      return;
    }
    if(!playerIdentity.deviceCurrent(authority)||!dialog.isConnected)return;
    dialog.close();
    if (tab==="aprender"&&learnSection==="notebook"&&!studio) {
      if(!item) notebookFilter="all";
      renderLearnMenu();
      $("#notebookNew").focus();
    } else if(tab==="aprender"&&studio?.notebook?.id===id) {
      if(studio.notebook.fen!==next.fen) openStudio(null,next.fen,next);
      else {studio.notebook=next;draw();}
      $("#notebookEdit")?.focus({preventScroll:true});
    }
    notebookFeedback(uiText("Posição salva no caderno."),$("#notebookEdit")||$("#notebookNew")||$("#trainingOpenNotebook")||opener);
  };
  document.body.append(dialog);
  playerStudy.bindPersonalDialog(dialog,authority);
  dialog.showModal();
}

/* Original noteList3 / noteitem3 composition, with real stored entries. */
function notebookMiniature(item) {
  const preview=document.createElement("div");preview.className="miniboard3";preview.setAttribute("aria-hidden","true");
  try {const position=fenPosition(item.fen);for(const [r,rank] of position.board().entries())for(const [c,piece] of rank.entries()) {
    const cell=document.createElement("span");cell.className="note-square "+((r+c)%2?"d":"l");
    if(piece){const icon=document.createElement("span");icon.className="pc "+piece.color;renderPiece(icon,piece.color,piece.type);cell.append(icon);}preview.append(cell);
  }} catch(_) {preview.hidden=true;}
  return preview;
}
function notebookQuestionLabel(item) {return uiText(item.question?(item.resolvedAt?"Dúvida resolvida":"Dúvida aberta"):"Anotação");}
async function removeNotebookItem(item,authority=playerStudy.capture()) {
  if(!await appAsk({title:"Excluir esta anotação?",text:"Ela sai do seu caderno e não dá para desfazer.",yes:"Excluir"})) return;
  const current=notebookItems();
  if(!current.some(saved=>saved.id===item.id&&saved.updatedAt===item.updatedAt)) {notebookFeedback(uiText("A anotação mudou em outra sessão. Abra o caderno novamente."),document.activeElement);return;}
  try {await saveNotebookItems(current.filter(saved=>saved.id!==item.id),authority);}
  catch(_) {notebookFeedback(uiText("Não foi possível salvar no caderno. Veja se há espaço no aparelho e tente de novo."),document.activeElement);return;}
  if(!playerIdentity.deviceCurrent(authority))return;
  if(studio?.notebook?.id===item.id) openLearn(learnSection);else renderLearnMenu();
  $("#notebookNew, #trainingOpenNotebook")?.focus();
}
function renderNotebook(menu) {
  const authority=playerStudy.capture();
  const heading=document.createElement("header");heading.className="learnhead notebook-head";
  heading.innerHTML='<div><div class="eyebrow">'+uiText("Estudo pessoal")+'</div><h1>'+uiText("Caderno de estudos")+'</h1></div><button class="primary" id="notebookNew"><span aria-hidden="true">＋</span> '+uiText("Nova posição")+'</button>';
  const back=menu.querySelector("#learnHome");back.setAttribute("aria-label",uiText("‹ Aprender"));back.innerHTML=learnIcon("back",true);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
  menu.insertAdjacentHTML("beforeend",'<p class="lede">'+uiText("Guarde uma posição e uma pergunta. O tutor oferece caminhos para estudá-la, sem tentar interpretar automaticamente qualquer texto.")+" "+uiText(accountSync.on()?"Fica guardado na sua conta.":"Fica guardado neste aparelho.")+'</p><div class="tabs notebook-filters" role="group" aria-label="'+uiText("Filtrar anotações")+'">'+[["all","Todas"],["open","Dúvidas abertas"],["resolved","Resolvidas"]].map(([id,label])=>'<button type="button" data-note-filter="'+id+'" aria-pressed="'+(notebookFilter===id)+'" class="'+(notebookFilter===id?"on":"")+'">'+uiText(label)+'</button>').join("")+'</div><div class="notebook-list"></div>');
  $("#notebookNew").onclick=()=>editNotebook();
  menu.querySelectorAll("[data-note-filter]").forEach(button=>button.onclick=()=>{notebookFilter=button.dataset.noteFilter;renderLearnMenu();$('[data-note-filter="'+notebookFilter+'"]')?.focus({preventScroll:true});});
  const entries=notebookItems().filter(item=>notebookFilter==="all"||(notebookFilter==="open"?item.question&&!item.resolvedAt:Boolean(item.resolvedAt)));
  const list=menu.querySelector(".notebook-list");
  if(!entries.length) list.innerHTML='<p class="empty" role="status">'+uiText(notebookFilter==="all"?"Nada guardado ainda. Toque em Nova posição, ou em Salvar no caderno durante uma análise.":"Nenhuma posição neste filtro.")+'</p>';
  for(const item of entries) {
    const entry=document.createElement("section");entry.className="noteitem3";entry.dataset.noteId=item.id;
    entry.innerHTML='<div class="noteitem-body"><div class="eyebrow note-state"></div><h2></h2><p data-note></p><p class="note-question" data-question></p><div class="action-grid"><button class="primary" data-open>'+uiText("Estudar posição")+'</button><button data-edit>'+uiText("Editar anotação")+'</button><button data-portable-note>'+uiText("Exportar estudo")+'</button><button class="danger" data-remove>'+uiText("Excluir anotação")+'</button></div></div>';
    entry.prepend(notebookMiniature(item));entry.querySelector(".note-state").textContent=notebookQuestionLabel(item);entry.querySelector("h2").textContent=item.title;
    const note=entry.querySelector("[data-note]");note.textContent=item.note;note.hidden=!item.note;
    const question=entry.querySelector("[data-question]");question.textContent=item.question;question.hidden=!item.question;
    entry.querySelector("[data-open]").onclick=()=>{if(playerStudy.personalCurrent(authority))openStudio(null,item.fen,item);};
    entry.querySelector("[data-edit]").onclick=()=>{if(playerStudy.personalCurrent(authority))editNotebook(item);};
    entry.querySelector("[data-portable-note]").onclick=event=>{if(playerStudy.personalCurrent(authority))void openPortableStudy("notebook",item,event.currentTarget);};
    entry.querySelector("[data-remove]").onclick=()=>removeNotebookItem(item,authority);
    list.append(entry);
  }
  portableStudyDoor(menu,"notebook");
}
function cancelNotebookAnalysis() {
  if(studio?.notebookAnalysis?.controller) studio.notebookAnalysis.controller.abort();
  if(studio) studio.notebookAnalysis=null;
}
function notebookPanel() {
  const item=studio.notebook, report=studio.notebookAnalysis?.fen===g.fen()?studio.notebookAnalysis:null;
  const panel=$("#learnActivity");
  panel.innerHTML='<article class="noteview3"><header class="unit-intro"><div class="eyebrow">'+uiText("Meu caderno")+' · '+uiText(item.resolvedAt?"Dúvida resolvida":"Em estudo")+'</div><h2 tabindex="-1">'+escapeHTML(item.title)+'</h2></header>'+
    (item.note?'<p class="note-text">'+escapeHTML(item.note)+'</p>':"")+
    (item.question?'<section class="insight"><h3>'+uiText("Minha dúvida")+'</h3><p>'+escapeHTML(item.question)+'</p></section>':"")+
    '<div class="action-grid note-actions"><button class="primary" id="notebookAnalyze"'+(report?.controller?' disabled':'')+'>'+uiText("Analisar posição com o tutor")+'</button>'+
    '<button id="notebookCancelAnalysis"'+(report?.controller?'':' hidden')+'>'+uiText("Cancelar")+'</button>'+
    (item.question?'<button id="notebookQuestionToggle">'+uiText(item.resolvedAt?"Reabrir dúvida":"Marcar dúvida como resolvida")+'</button>':"")+
    '<button id="notebookEdit">'+uiText("Editar anotação")+'</button></div><p id="notebookQuestionStatus" role="status"></p><section class="bookcomment3" id="notebookReport"'+(report?'':' hidden')+'><h3>'+uiText("Estudo da posição")+'</h3><p id="notebookAnalysisStatus" role="status">'+escapeHTML(report?.controller?uiText("Analisando esta posição…"):report?.text||"")+'</p></section>'+
    '<details class="note-tools"><summary>'+uiText("Ferramentas")+'</summary><div class="action-grid"><button id="studioReset">'+uiText("Recomeçar")+'</button><button id="studioFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button><button id="studioNotebook">'+uiText("Salvar no caderno")+'</button><button id="studioEditor">'+uiText("Editar tabuleiro")+'</button></div><label for="studioFen">'+uiText("Posição FEN")+'</label><textarea id="studioFen" rows="2" spellcheck="false" autocapitalize="none"></textarea><button id="studioLoad">'+uiText("Carregar posição")+'</button></details>'+
    '<div class="action-grid note-footer"><button class="learn-back quiet" id="studioBack">'+uiText(learnSection==="training"?"Voltar ao percurso":"Voltar ao caderno")+'</button><button class="danger" id="notebookRemove">'+uiText("Excluir anotação")+'</button></div></article>';
  $("#notebookAnalyze").onclick=tutorNotebookPosition;
  $("#notebookCancelAnalysis").onclick=()=>report?.controller?.abort();
  $("#notebookEdit").onclick=()=>editNotebook(item);
  $("#notebookRemove").onclick=()=>removeNotebookItem(item);
  if($("#notebookQuestionToggle")) $("#notebookQuestionToggle").onclick=toggleNotebookQuestion;
  $("#studioBack").onclick=()=>{openLearn(learnSection);$('[data-note-id="'+item.id+'"] [data-open]')?.focus({preventScroll:true});};
  $("#studioReset").onclick=()=>{openStudio(null,item.fen,item);studio.noteTools=true;$("#learnActivity .note-tools").open=true;$("#studioReset").focus({preventScroll:true});};
  $("#studioFlip").onclick=()=>{flip=!flip;sel=null;draw();$("#learnActivity .note-tools").open=true;$("#studioFlip").focus({preventScroll:true});};
  $("#studioNotebook").onclick=()=>editNotebook(null,g.fen());
  $("#studioEditor").onclick=beginEditor;
  const tools=panel.querySelector(".note-tools");
  tools.open=Boolean(studio.noteTools);
  tools.ontoggle=()=>{if(tools.isConnected&&studio?.notebook?.id===item.id) studio.noteTools=tools.open;};
  $("#studioFen").value=g.fen();
  $("#studioLoad").onclick=()=>{try{openStudio(null,validateLabFen($("#studioFen").value).fen());}catch(error){learningMessage(errorKey(error),true);}};
}

function renderNotebookQuestions(menu) {
  const authority=playerStudy.capture();
  const pending=notebookItems().filter(item=>item.question&&!item.resolvedAt);
  if (!pending.length) return;
  const section=document.createElement("section");
  section.className="settings-card";
  section.id="trainingNotebookQuestions";
  section.innerHTML='<h2>'+uiText("Dúvidas para estudar")+'</h2><ul></ul>'+
    '<button type="button" id="trainingOpenNotebook">'+uiText("Abrir caderno")+'</button>';
  const list=section.querySelector("ul");
  for (const item of pending.slice(0,3)) {
    const row=document.createElement("li"), button=document.createElement("button");
    button.type="button";
    button.textContent=item.title;
    button.onclick=()=>{if(playerStudy.personalCurrent(authority))openStudio(null,item.fen,item);};
    row.append(button);
    list.append(row);
  }
  section.querySelector("#trainingOpenNotebook").onclick=()=>{
    openLearn("notebook");
    $("#notebookNew").focus();
  };
  menu.append(section);
}

async function toggleNotebookQuestion() {
  const activity=studio,item=activity.notebook,authority=playerStudy.capture();
  const entries=notebookItems();
  const report=message=>{$("#notebookQuestionStatus").textContent=uiText(message);};
  if (!entries.some(entry=>entry.id===item.id&&entry.updatedAt===item.updatedAt)) {
    report("A anotação mudou em outra sessão. Abra o caderno novamente.");
    return;
  }
  const next={...item,...revisedDocumentOrigin(item,"notebook"),updatedAt:Math.max(Date.now(),item.updatedAt+1)};
  if (item.resolvedAt) delete next.resolvedAt;
  else next.resolvedAt=next.updatedAt;
  try { await saveNotebookItems(entries.map(entry=>entry.id===item.id?next:entry),authority); }
  catch (_) { report("Não foi possível salvar no caderno. Veja se há espaço no aparelho e tente de novo."); return; }
  if(studio!==activity||!playerIdentity.deviceCurrent(authority))return;
  studio.notebook=next;
  draw();
  $("#notebookQuestionToggle").focus({preventScroll:true});
  report(next.resolvedAt?"Dúvida resolvida":"Dúvida reaberta");
}

async function tutorNotebookPosition() {
  const activity=studio,fen=g.fen(),controller=new AbortController();
  cancelNotebookAnalysis();
  if(g.game_over()) {activity.notebookAnalysis={fen,text:uiText("A posição já está encerrada.")};draw();$("#notebookAnalyze").focus({preventScroll:true});return;}
  const report={fen,controller};activity.notebookAnalysis=report;draw();$("#notebookCancelAnalysis").focus({preventScroll:true});
  const result=await evalFen(fen,"rapid",controller.signal);
  if(activity!==studio||activity.notebookAnalysis!==report||fen!==g.fen()||activity.editor||tab!=="aprender") return;
  report.controller=null;
  const position=fenPosition(fen),suggested=position.moves({verbose:true}).find(move=>moveCode(move)===result?.best);
  if(controller.signal.aborted) report.text=uiText("Operação cancelada.");
  else if(!suggested) report.text=uiText("Avaliação indisponível.");
  else {report.result=result;const after=fenPosition(fen);after.move(suggested);const plan=result.provisional?"":tutorPlan(position,after,suggested);
    report.text=[result.source,result.provisional?uiText("Avaliação provisória"):"",uiText("Compare com {move}.",{move:localizedNotation(suggested.san)}),plan,result.pv?.length?line(fen,result.pv,5,localizedNotation).s.join(" "):""].filter(Boolean).join(" · ");
    hint=[suggested.from,suggested.to,"#1F9D55"];
  }
  const restoreFocus=document.activeElement?.id==="notebookCancelAnalysis";draw();if(restoreFocus) {$("#notebookAnalyze").focus({preventScroll:true});if(report.result)revealBoardEvaluation("notebookAnalyze");}
}
