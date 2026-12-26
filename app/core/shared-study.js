/* SPDX-License-Identifier: AGPL-3.0-only */
const sharedStudy={active:false,room:null,position:null,list:[],task:null,timer:0,error:"",
  analysis:null,evaluation:null,arrow:false,color:"green",drafts:new Map(),form:{title:"",fen:"",code:""}};
const STUDY_COLORS={green:"#1D9A5C",red:"#D54247",blue:"#3A73DA"};
const studyDraftKey=room=>room.code+"/"+room.ply;
const studyCode=value=>typeof value==="string"&&/^[a-f0-9]{24}$/.test(value);

function startSharedStudies() {
  clearTimeout(onlineRoom.poll);
  roomRealtimeClose();
  sharedStudy.active=true;
  sharedStudy.error="";
  renderSharedStudy();
  studyRequest({type:"studyList"});
}

function resetSharedStudy() {
  clearTimeout(sharedStudy.timer);
  roomRealtimeClose();
  sharedStudy.task?.controller.abort();
  sharedStudy.analysis?.abort();
  Object.assign(sharedStudy,{active:false,room:null,position:null,list:[],task:null,error:"",
    analysis:null,evaluation:null,arrow:false,form:{title:"",fen:"",code:""}});
  sharedStudy.drafts.clear();
  sel=null;pf=null;arrows=[];hint=null;
}

function studyCanMove() {
  const {room,task}=sharedStudy;
  return Boolean(room&&!room.closed&&room.ply===room.moves.length&&room.moves.length<240&&(!task||task.poll));
}

function chooseStudyArrow(square) {
  const {room,task}=sharedStudy;
  if (!room||room.closed||task&&!task.poll) return;
  const from=pf;
  pf=from?null:square;
  if (from&&from!==square) studyWrite({kind:"arrow",from,to:square,color:sharedStudy.color});
  draw();
}

function readSharedStudy(room) {
  if (!studyCode(room?.code)||typeof room.title!=="string"||room.title.length>72||
      !Number.isSafeInteger(room.revision)||!Array.isArray(room.moves)||room.moves.length>240||
      !Number.isInteger(room.ply)||room.ply<0||room.ply>room.moves.length||
      typeof room.initialFen!=="string"||room.initialFen.length>120||
      !Array.isArray(room.arrows)||room.arrows.length>8||!Array.isArray(room.notes)||room.notes.length>12) {
    throw Error("Estado de estudo inválido.");
  }
  const position=fenPosition(room.initialFen), sans=[];
  for (const uci of room.moves) {
    if (typeof uci!=="string"||!/^([a-h][1-8]){2}[qrbn]?$/.test(uci)) throw Error("Estado de estudo inválido.");
    const move=position.move(U(uci));
    if (!move||moveCode(move)!==uci) throw Error("O estudo retornou um lance ilegal.");
    sans.push(move.san);
  }
  for (let index=room.moves.length;index>room.ply;index--) position.undo();
  return {room:{...room,sans},position};
}

function applySharedStudy(data) {
  const old=sharedStudy.room;
  if (old?.code===data?.code&&old.revision===data.revision) return false;
  if (old?.code===data?.code&&old.revision>data.revision) return false;
  const accepted=readSharedStudy(data);
  if (!old||old.code!==data.code) flip=false;
  if (sharedStudy.position?.fen()!==accepted.position.fen()) {
    sharedStudy.analysis?.abort();
    sharedStudy.analysis=sharedStudy.evaluation=null;
    sel=null;pf=null;
  }
  if (data.closed) {sharedStudy.arrow=false;pf=null;}
  Object.assign(sharedStudy,accepted);
  return true;
}

function studyWrite(change) {
  if (!sharedStudy.room) return;
  return studyRequest({type:"studyWrite",code:sharedStudy.room.code,revision:sharedStudy.room.revision,change});
}

function studySchedule() {
  const state=sharedStudy;
  clearTimeout(state.timer);
  roomRealtimeUpdate();
  if (state.room&&!state.room.closed) {
    const delay=roomRealtimeNews()?200:state.error?8000:roomRealtime?.ready?(document.hidden?60000:30000):5000;
    state.timer=setTimeout(()=>studyRequest({type:"studyState",code:state.room.code},true),delay);
  }
}

async function studyRequest(action,poll=false) {
  const state=sharedStudy, session=onlineRoom.session;
  if (!state.active||!session||state.task&&!state.task.poll) return;
  state.task?.controller.abort();
  clearTimeout(state.timer);
  if (roomRealtime) roomRealtime.dirty=false;
  const task={controller:new AbortController(),poll};
  const timeout=setTimeout(()=>task.controller.abort(),12000);
  state.task=task;
  const oldError=state.error;
  let redraw=!poll;
  if (!poll) {state.error="";renderSharedStudy();}
  try {
    const response=await roomAuthorized("/functions/v1/rooms",action,task.controller.signal,session,true);
    if (state.task!==task||!state.active||session!==onlineRoom.session) return;
    if (action.type==="studyList") {
      if (!Array.isArray(response.rooms)||response.rooms.length>76) throw Error("Lista de estudos inválida.");
      state.list=response.rooms.filter(item=>studyCode(item.code)&&typeof item.title==="string"&&item.title.length<=72);
    } else if (action.type==="studyDelete") {
      state.list=state.list.filter(item=>item.code!==action.code);
      for (const key of state.drafts.keys()) if (key.startsWith(action.code+"/")) state.drafts.delete(key);
    } else {
      redraw=applySharedStudy(response.room||response)||redraw;
      if (response.conflict) {
        state.error="Outra pessoa alterou o estudo. A posição foi atualizada. Revise e tente novamente.";
      } else if (action.change?.kind==="note") {
        state.drafts.delete(studyDraftKey(state.room));
      }
      if (action.type==="studyCreate"||action.type==="studyJoin") state.form={title:"",fen:"",code:""};
    }
    if (!response.conflict) state.error="";
  } catch (error) {
    if (state.task!==task||!state.active) return;
    state.error=error.name==="AbortError"?"A consulta demorou demais. Tente novamente.":errorKey(error);
    if (error.status===401) {
      onlineRoom.error=state.error;
      resetSharedStudy();onlineRoom.session=null;roomRender();return;
    }
  } finally {
    clearTimeout(timeout);
    if (state.task===task&&state.active) {
      state.task=null;
      if (redraw||state.error!==oldError) renderSharedStudy();
      studySchedule();
    }
  }
}

function renderSharedStudy() {
  if (tab!=="online"||!sharedStudy.active) return;
  const {room,position}=sharedStudy;
  if (room) {
    g=position;
    arrows=room.arrows.filter(mark=>Array.isArray(mark)&&mark.length===3&&
      mark.slice(0,2).every(square=>typeof square==="string"&&/^[a-h][1-8]$/.test(square))&&
      Object.hasOwnProperty.call(STUDY_COLORS,mark[2])).map(([from,to,color])=>[from,to,STUDY_COLORS[color]]);
    msg(uiText(room.closed?"Estudo encerrado":room.ply===room.moves.length?"Posição compartilhada":"Consultando um lance anterior"));
  }
  draw();
  const panel=$(room?"#roomControls":"#roomArea");
  panel.lang=uiLanguage;
  $(room?"#roomArea":"#roomControls").replaceChildren();
  const focused=panel.querySelector("textarea:focus");
  const key=room?studyDraftKey(room):"";
  const caret=focused&&panel.dataset.studyPosition===key?[focused.selectionStart,focused.selectionEnd]:null;
  panel.dataset.studyPosition=key;
  panel.innerHTML='<div class="row"><button id="studyOnlineBack">'+uiText(room?"Voltar aos estudos":"Voltar a Jogar")+'</button></div>'+
    '<p id="studyOnlineStatus" role="status">'+escapeHTML(uiText(sharedStudy.error))+'</p><div id="studyOnlineContent"></div>';
  $("#studyOnlineBack").onclick=()=>{
    if (room) {
      clearTimeout(sharedStudy.timer);
      roomRealtimeClose();
      sharedStudy.task?.controller.abort();
      sharedStudy.analysis?.abort();
      Object.assign(sharedStudy,{room:null,position:null,evaluation:null,analysis:null,task:null,error:"",arrow:false});
      sel=null;pf=null;arrows=[];
      studyRequest({type:"studyList"});
    } else {
      resetSharedStudy();
      roomRender();
    }
  };
  const content=panel.querySelector("#studyOnlineContent");
  if (room) renderStudyRoom(content,room);
  else renderStudyLobby(content);
  const note=caret&&panel.querySelector("textarea");
  if (note) {note.focus({preventScroll:true});note.setSelectionRange(...caret);}
}

function renderStudyLobby(target) {
  target.innerHTML='<h2>'+uiText("Salas de estudo")+'</h2><form id="studyOnlineCreate" class="settings-card">'+
    '<label>'+uiText("Nome do estudo")+'<input name="title" maxlength="72" required></label>'+
    '<label>'+uiText("FEN inicial opcional")+'<input name="fen" maxlength="120" placeholder="'+escapeHTML(uiText("Posição inicial padrão"))+'"></label>'+
    '<button>'+uiText("Criar estudo")+'</button></form><form id="studyOnlineJoin" class="settings-card">'+
    '<label>'+uiText("Código do estudo")+'<input name="code" maxlength="24" autocomplete="off" required></label>'+
    '<button>'+uiText("Entrar no estudo")+'</button></form><h3>'+uiText("Meus estudos")+'</h3><div id="studyOnlineList"></div>';
  const list=$("#studyOnlineList");
  for (const room of sharedStudy.list) {
    const row=document.createElement("div");
    row.className="row";
    const open=socialControl("",()=>studyRequest({type:"studyState",code:room.code}));
    open.textContent=room.title+(room.closed?" · "+uiText("encerrado"):"");
    row.append(open);
    if (room.closed&&room.owner) row.append(socialControl("Excluir estudo",async()=>{
      if (await appAsk({title:"Excluir este estudo?",text:"Ele e as anotações somem para todos os participantes.",yes:"Excluir"})) studyRequest({type:"studyDelete",code:room.code});
    }));
    list.append(row);
  }
  if (!sharedStudy.list.length) list.textContent=uiText(sharedStudy.task?"Carregando…":"Nenhum estudo disponível.");
  target.querySelectorAll("input[name]").forEach(input=>{
    input.value=sharedStudy.form[input.name];
    input.oninput=()=>{sharedStudy.form[input.name]=input.value;};
  });
  $("#studyOnlineCreate").onsubmit=event=>{
    event.preventDefault();
    const {title,fen}=event.target.elements;
    studyRequest({type:"studyCreate",title:title.value.trim(),fen:fen.value.trim()});
  };
  $("#studyOnlineJoin").onsubmit=event=>{
    event.preventDefault();
    studyRequest({type:"studyJoin",code:event.target.elements.code.value.trim().toLowerCase()});
  };
  if (sharedStudy.task) target.querySelectorAll("button").forEach(button=>button.disabled=true);
}

function renderStudyRoom(target,room) {
  const key=studyDraftKey(room);
  target.innerHTML='<h2>'+escapeHTML(room.title)+'</h2><label>'+uiText("Convite")+'<input id="studyOnlineCode" readonly value="'+room.code+'"></label>'+
    '<p>'+uiText("Meio-lance {ply} de {total}",{ply:room.ply,total:room.moves.length})+'</p>'+
    '<div class="row"><button id="studyPrev">'+uiText("Anterior")+'</button><button id="studyNext">'+uiText("Próximo")+'</button>'+
    '<button id="studyFlip">'+uiText("Inverter")+'</button><button id="studyRefresh">'+uiText("Atualizar")+'</button>'+
    '<button id="studyExport">'+uiText("Exportar lances em PGN")+'</button></div>'+
    (room.closed?"":'<div class="row"><button id="studyArrow" aria-pressed="'+sharedStudy.arrow+'">'+uiText("Setas")+'</button>'+
      '<label>'+uiText("Cor")+'<select id="studyArrowColor"><option value="green">'+uiText("Verde")+'</option><option value="red">'+uiText("Vermelha")+'</option>'+
      '<option value="blue">'+uiText("Azul")+'</option></select></label></div>')+
    '<h3>'+uiText("Anotações nesta posição")+'</h3><div id="studyNotes"></div>'+
    (room.closed?"":'<form id="studyNoteForm"><label>'+uiText("Anotação")+'<textarea name="note" maxlength="650" rows="2" required></textarea></label>'+
      '<button>'+uiText("Publicar anotação")+'</button></form>')+
    '<div class="row"><button id="studyEvaluate">'+uiText("Analisar posição")+'</button></div><div id="studyEvaluation" role="status"></div>'+
    (room.owner&&!room.closed?'<button id="studyClose">'+uiText("Encerrar edição")+'</button>':"");
  $("#studyOnlineCode").onclick=event=>event.target.select();
  $("#studyRefresh").onclick=()=>studyRequest({type:"studyState",code:room.code});
  $("#studyFlip").onclick=()=>{flip=!flip;sel=null;draw();};
  $("#studyExport").onclick=()=>{
    try {
      const game=new Chess(room.initialFen);
      game.header("Event",pgnName(room.title,"Estudo LanceMate"),"Result","*");
      for (const uci of room.moves) game.move(U(uci));
      exportText(game.pgn({max_width:76}),"pgn");
    } catch (error) {
      $("#studyOnlineStatus").textContent=errorText(error);
    }
  };
  $("#studyPrev").disabled=room.ply===0;
  $("#studyNext").disabled=room.ply===room.moves.length;
  $("#studyPrev").onclick=()=>studyWrite({kind:"cursor",ply:room.ply-1});
  $("#studyNext").onclick=()=>studyWrite({kind:"cursor",ply:room.ply+1});
  if ($("#studyArrow")) {
    $("#studyArrow").onclick=()=>{
      sharedStudy.arrow=!sharedStudy.arrow;pf=null;sel=null;
      $("#studyArrow").setAttribute("aria-pressed",String(sharedStudy.arrow));draw();
    };
    $("#studyArrowColor").value=sharedStudy.color;
    $("#studyArrowColor").onchange=event=>{sharedStudy.color=event.target.value;};
  }
  for (const note of room.notes) {
    if (typeof note?.text!=="string"||typeof note.author!=="string") continue;
    const article=document.createElement("article");
    article.className="settings-card";
    const author=document.createElement("strong"), text=document.createElement("p");
    author.textContent=note.author;text.textContent=note.text;
    article.append(author,text);
    if (note.mine&&!room.closed) article.append(socialControl("Remover anotação",async()=>{
      if (await appAsk({title:"Remover sua anotação?",text:"Ela sai desta posição para todos os participantes.",yes:"Remover"})&&sharedStudy.room?.code===room.code) studyWrite({kind:"removeNote",id:note.id});
    }));
    $("#studyNotes").append(article);
  }
  if (!room.notes.length) $("#studyNotes").textContent=uiText("Nenhuma anotação.");
  if ($("#studyNoteForm")) {
    const form=$("#studyNoteForm"), input=form.elements.note;
    input.value=sharedStudy.drafts.get(key)||"";
    input.oninput=()=>{
      if (input.value) {
        if (!sharedStudy.drafts.has(key)&&sharedStudy.drafts.size>=32) sharedStudy.drafts.delete(sharedStudy.drafts.keys().next().value);
        sharedStudy.drafts.set(key,input.value);
      } else sharedStudy.drafts.delete(key);
    };
    form.onsubmit=event=>{event.preventDefault();studyWrite({kind:"note",text:input.value.trim()});};
  }
  if ($("#studyClose")) $("#studyClose").onclick=async()=>{
    if (await appAsk({title:"Encerrar a edição?",text:"Ninguém poderá mais mudar este estudo.",yes:"Encerrar"})&&sharedStudy.room?.code===room.code) studyWrite({kind:"close"});
  };
  $("#studyEvaluate").onclick=async()=>{
    if (sharedStudy.analysis) {
      sharedStudy.analysis.abort();sharedStudy.analysis=null;renderStudyEvaluation(room);return;
    }
    const controller=new AbortController(), fen=sharedStudy.position?.fen();
    sharedStudy.analysis=controller;sharedStudy.evaluation=null;
    renderStudyEvaluation(room);
    const result=await evalFen(fen,"rapid",controller.signal);
    if (sharedStudy.analysis!==controller||!sharedStudy.room||sharedStudy.position?.fen()!==fen) return;
    sharedStudy.analysis=null;sharedStudy.evaluation=result||false;sharedStudy.evaluationFen=fen;
    renderStudyEvaluation(sharedStudy.room);if(result)revealBoardEvaluation("studyEvaluate");
  };
  renderStudyEvaluation(room);
  if (sharedStudy.task&&!sharedStudy.task.poll) target.querySelectorAll("button").forEach(button=>button.disabled=true);
}

function renderStudyEvaluation(room) {
  const output=$("#studyEvaluation"), button=$("#studyEvaluate");
  if (!output||!button) return;
  button.textContent=uiText(sharedStudy.analysis?"Cancelar análise":"Analisar posição");
  const result=sharedStudy.evaluation;
  renderBoardEvaluation();
  output.textContent=uiText(sharedStudy.analysis?"Consultando Stockfish…":result===false?"Análise indisponível.":"");
  if (!result) return;
  const variation=result.pv?.slice(0,8)||[];
  const scores=line(sharedStudy.position?.fen(),variation,8,localizedNotation).s.join(" ");
  const side=sharedStudy.position?.turn()==="w"?"Brancas":"Pretas";
  output.textContent=uiText(result.provisional?"Avaliação local provisória":"Avaliação local")+" · "+uiText(side)+" · "+
    uiText(result.source)+(scores?" · "+scores:"");
  if (!room.closed&&variation.length) output.append(socialControl("Compartilhar variante",()=>studyWrite({kind:"variation",moves:variation})));
}
