/* SPDX-License-Identifier: AGPL-3.0-only */
const EDITOR_FILES="abcdefgh";
const CASTLING_START={
  K:["w","e1","h1"],Q:["w","e1","a1"],k:["b","e8","h8"],q:["b","e8","a8"]
};

function editorRights(editor) {
  return Object.entries(CASTLING_START).filter(([, [color,king,rook]])=>
    editor.squares[king]?.type==="k"&&editor.squares[king].color===color&&
    editor.squares[rook]?.type==="r"&&editor.squares[rook].color===color).map(([right])=>right);
}

function editorState(board) {
  const [,side,rights,ep,halfmove,fullmove]=board.fen().split(" ");
  const squares={};
  board.board().forEach((rank,row)=>rank.forEach((piece,file)=>{
    if (piece) squares[EDITOR_FILES[file]+(8-row)]=piece;
  }));
  return {squares,side,rights:new Set(rights==="-"?[]:rights),ep,halfmove,fullmove,piece:null,past:[]};
}

function editorFen(editor) {
  const ranks=Array.from({length:8},(_,row)=>{
    let result="", empty=0;
    for (const file of EDITOR_FILES) {
      const piece=editor.squares[file+(8-row)];
      if (!piece) { empty++; continue; }
      if (empty) result+=empty;
      empty=0;
      result+=piece.color==="w"?piece.type.toUpperCase():piece.type;
    }
    return result+(empty||"");
  });
  const rights=editorRights(editor).filter(right=>editor.rights.has(right)).join("")||"-";
  return [ranks.join("/"),editor.side,rights,editor.ep,editor.halfmove,editor.fullmove].join(" ");
}

function beginEditor() {
  cancelLabAnalysis();
  studio.editor=editorState(g);
  studio.editor.origin=editorFen(studio.editor);
  sel=null;pen=false;pf=null;arrows=[];hint=null;AN=null;
  learningMessage("Arraste as peças para qualquer casa. Para tirar uma peça, arraste para fora do tabuleiro.");
  draw();$("#appMain").scrollTop=0;
  $("#editorHeading").focus({preventScroll:true});
  if (document.activeElement?.id!=="editorHeading") $("#editorHand").focus({preventScroll:true}); // lying down the name is only on the top line
}

/* Every change of the position being set up goes through here: it can be undone, and what stopped being possible
   (castling, en passant) leaves with the piece that allowed it. */
function editorChange(editor,change) {
  (editor.past??=[]).push({squares:{...editor.squares},side:editor.side,rights:new Set(editor.rights),ep:editor.ep,halfmove:editor.halfmove,fullmove:editor.fullmove});
  if (editor.past.length>200) editor.past.shift();
  change(editor.squares);
  const supported=editorRights(editor);
  editor.rights=new Set([...editor.rights].filter(right=>supported.includes(right)));
  if (editorEpError(editor)) editor.ep="-";
  sel=null;
  draw();
}
function editorPut(editor,square,color,type) {
  const now=editor.squares[square];
  if (now?.color===color&&now.type===type) return;
  editorChange(editor,squares=>{squares[square]={type,color};});
}
function editorTake(editor,square) {
  if (editor.squares[square]) editorChange(editor,squares=>{delete squares[square];});
}
function editorMove(editor,from,to) {
  if (from===to||!editor.squares[from]) {sel=null;draw();return;}
  editorChange(editor,squares=>{squares[to]=squares[from];delete squares[from];});
}

/* piece: null moves what is on the board (a touch on the piece, another on the square), "erase" takes it off,
   and a piece of the palette is put on every square that is touched. */
function editorTap(square) {
  const editor=studio.editor, piece=editor.piece;
  if (piece==="erase") return editorTake(editor,square);
  if (piece) return editorPut(editor,square,piece[0],piece[1]);
  if (sel) return editorMove(editor,sel,square);
  if (editor.squares[square]) {sel=square;draw();}
}

/* Any piece to any square, with a finger or the mouse: the rules of the game wait until the position is applied. */
function bindEditorDrag(board) {
  let drag=null, skip=false;
  const editing=()=>tab==="aprender"&&studio?.editor&&!document.querySelector("dialog[open]")?studio.editor:null;
  const under=event=>{
    const square=document.elementFromPoint(event.clientX,event.clientY)?.closest(".sq[data-square]");
    return square&&board.contains(square)?square:null;
  };
  function clear() {
    if (!drag) return;
    drag.ghost?.remove();
    drag.source.classList.remove("editor-lifted");
    drag.over?.classList.remove("editor-over");
    drag=null;
  }
  function cancel() {if (drag?.ghost) skip=true;clear();}
  document.addEventListener("pointerdown",event=>{
    skip=false;
    if (drag) return cancel();
    const editor=editing();
    if (!editor||!event.isPrimary||event.button!==0||!(event.target instanceof Element)) return;
    const source=event.target.closest("#board .sq[data-square],[data-editor-piece]"), icon=source?.querySelector(".pc");
    if (!icon) return;
    source.setPointerCapture(event.pointerId);
    drag={editor,source,icon,from:source.dataset.square,piece:source.dataset.editorPiece,id:event.pointerId,x:event.clientX,y:event.clientY,left:false};
  });
  document.addEventListener("pointermove",event=>{
    if (!drag||event.pointerId!==drag.id) return;
    if (!drag.icon.isConnected||editing()!==drag.editor) return cancel();
    if (!drag.ghost) {
      if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8) return;
      const size=board.getBoundingClientRect().width/8*(event.pointerType==="mouse"?1:1.25);
      drag.ghost=document.createElement("div");
      drag.ghost.className="editor-ghost";
      drag.ghost.setAttribute("aria-hidden","true");
      drag.ghost.style.setProperty("--size",size+"px");
      drag.ghost.append(drag.icon.cloneNode(true));
      document.body.append(drag.ghost);
      if (drag.from) drag.source.classList.add("editor-lifted");
    }
    drag.ghost.style.translate=event.clientX+"px "+event.clientY+"px";
    const over=under(event);
    if (over!==drag.source) drag.left=true;
    if (over===drag.over) return;
    drag.over?.classList.remove("editor-over");
    over?.classList.add("editor-over");
    drag.over=over;
  });
  document.addEventListener("touchmove",event=>{
    if (drag?.ghost&&event.touches.length===1&&event.cancelable) event.preventDefault();
  },{passive:false});
  document.addEventListener("pointerup",event=>{
    if (!drag||event.pointerId!==drag.id) return;
    const {editor,source,from,piece,ghost,left}=drag, end=under(event), edge=board.getBoundingClientRect();
    clear();
    if (!ghost) return;
    skip=true;
    if (editing()!==editor) return;
    if (piece) {if (end) editorPut(editor,end.dataset.square,piece[0],piece[1]);return;}
    if (end) {
      if (end!==source) editorMove(editor,from,end.dataset.square);
      else if (!left) source.click(); // the finger only trembled inside its square
      return;
    }
    if (event.clientX<edge.left||event.clientX>edge.right||event.clientY<edge.top||event.clientY>edge.bottom) editorTake(editor,from);
  });
  document.addEventListener("click",event=>{
    if (!skip||!event.detail) return;
    skip=false;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  for (const type of ["pointercancel","lostpointercapture"]) document.addEventListener(type,event=>{if (event.pointerId===drag?.id) cancel();});
  document.addEventListener("keydown",event=>{
    if (drag&&event.key==="Escape") {cancel();event.preventDefault();event.stopPropagation();return;}
    const square=["Delete","Backspace"].includes(event.key)&&event.target instanceof Element&&event.target.closest("#board .sq[data-square]"), editor=square&&editing();
    if (editor) {event.preventDefault();editorTake(editor,square.dataset.square);}
  },true);
  window.addEventListener("blur",cancel);
  window.addEventListener("resize",cancel);
  document.addEventListener("visibilitychange",cancel);
}

function editorEpError(editor) {
  if (editor.ep!=="-") {
    const white=editor.side==="w";
    if (!/^[a-h][36]$/.test(editor.ep)||editor.ep[1]!== (white?"6":"3")||editor.squares[editor.ep]) {
      return "Escolha uma casa en passant que corresponda à vez indicada.";
    }
    const pawn=editor.squares[editor.ep[0]+(white?"5":"4")];
    const original=editor.squares[editor.ep[0]+(white?"7":"2")];
    if (pawn?.type!=="p"||pawn.color===(white?"w":"b")||original) {
      return "A casa en passant exige um peão adversário que acabou de avançar duas casas.";
    }
  }
  return "";
}

function editorPosition(editor) {
  const counters=[editor.halfmove,editor.fullmove];
  if (!counters.every(value=>/^\d+$/.test(value)&&Number.isSafeInteger(Number(value)))||Number(editor.fullmove)<1) {
    throw new Error("Informe um contador de meios-lances a partir de zero e um número de lance a partir de um.");
  }
  const ep=editorEpError(editor);
  if (ep) throw new Error(ep);
  for (const color of ["w","b"]) {
    const pieces=Object.values(editor.squares).filter(piece=>piece.color===color);
    if (pieces.length>16||pieces.filter(piece=>piece.type==="p").length>8) {
      throw new Error("A posição excede a quantidade de peças ou peões de um lado.");
    }
  }
  const kings=color=>Object.values(editor.squares).filter(piece=>piece.color===color&&piece.type==="k").length;
  const [white,black]=[kings("w"),kings("b")];
  if (!white&&!black) throw new Error("Faltam os dois reis. Coloque um rei branco e um rei preto.");
  if (!white) throw new Error("Falta o rei branco. Coloque-o em uma casa.");
  if (!black) throw new Error("Falta o rei preto. Coloque-o em uma casa.");
  if (white>1||black>1) throw new Error("Há mais de um rei da mesma cor. Deixe só um de cada.");
  if (Object.entries(editor.squares).some(([square,piece])=>piece.type==="p"&&/[18]/.test(square[1]))) throw new Error("Há peão na primeira ou na última fileira. Tire-o ou troque por outra peça.");
  return fenPosition(editorFen(editor));
}

function renderEditor(panel) {
  const editor=studio.editor;
  const palette=Object.entries(PIECE_NAMES);
  const availability=editorRights(editor);
  const names={K:"Brancas · curto",Q:"Brancas · longo",k:"Pretas · curto",q:"Pretas · longo"};
  const tool=(id,value,text)=>'<button type="button" id="'+id+'" aria-pressed="'+(editor.piece===value)+'" class="'+(editor.piece===value?"on":"")+'">'+uiText(text)+'</button>';
  panel.innerHTML='<article class="fen-editor"><header class="unit-intro"><h2 id="editorHeading" tabindex="-1">'+uiText("Montar posição")+'</h2></header>'+
    '<section class="fen-card"><fieldset class="editor-pieces"><legend class="sr-only">'+uiText("Peças")+'</legend><div class="editor-palette">'+
    ["w","b"].map(color=>'<div class="palette-row" role="group" aria-label="'+uiText(color==="w"?"Brancas":"Pretas")+'">'+palette.map(([id,word])=>
      '<button type="button" data-editor-piece="'+color+id+'" aria-label="'+escapeHTML(uiText(color==="w"?"{piece} das brancas":"{piece} das pretas",{piece:uiText(word)}))+
      '" aria-pressed="'+(editor.piece===color+id)+'" class="'+(editor.piece===color+id?"on":"")+'"><span aria-hidden="true" class="pc '+color+'"></span></button>').join("")+'</div>').join("")+
    '</div><div class="editor-tools">'+tool("editorHand",null,"Mover")+tool("editorEraser","erase","Borracha")+'<button type="button" id="editorUndo"'+(editor.past?.length?"":" disabled")+'>'+uiText("Desfazer")+'</button></div></fieldset>'+
    '<div class="action-grid"><button id="editorEmpty">'+uiText("Tabuleiro vazio")+'</button><button id="editorStart">'+uiText("Posição inicial")+'</button><button id="editorFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button></div></section>'+
    '<section class="fen-card editor-final"><label for="editorSide">'+uiText("Vez de jogar")+'</label><select id="editorSide"><option value="w">'+uiText("Brancas")+'</option><option value="b">'+uiText("Pretas")+'</option></select>'+
    '<details><summary>'+uiText("Opções avançadas")+'</summary><div class="editor-metadata"><div class="editor-rights" role="group" aria-label="'+uiText("Roque")+'">'+Object.keys(names).map(right=>
      '<label><input type="checkbox" data-editor-right="'+right+'"'+(editor.rights.has(right)?" checked":"")+
      (availability.includes(right)?"":" disabled")+'> '+uiText(names[right])+'</label>').join("")+'</div>'+
    '<label for="editorEP">'+uiText("Casa en passant")+'</label><input id="editorEP" maxlength="2" placeholder="–" autocomplete="off">'+
    '<label for="editorHalfmove">'+uiText("Meios-lances desde a última captura ou avanço de peão")+'</label><input id="editorHalfmove" inputmode="numeric">'+
    '<label for="editorFullmove">'+uiText("Número do lance")+'</label><input id="editorFullmove" inputmode="numeric">'+
    '<label for="editorFen">FEN</label><textarea id="editorFen" readonly rows="2" spellcheck="false"></textarea>'+
    '<button id="editorImport" aria-expanded="'+Boolean(editor.importOpen)+'" aria-controls="editorImportArea">'+uiText("Importar FEN")+'</button>'+
    '<div id="editorImportArea"'+(editor.importOpen?'':' hidden')+'><label for="editorImportFen">'+uiText("Posição FEN")+'</label><textarea id="editorImportFen" rows="2" spellcheck="false" autocapitalize="none"></textarea><p id="editorImportStatus" role="status"></p><button id="editorImportApply">'+uiText("Carregar posição")+'</button></div></div></details>'+
    '<p id="editorStatus" role="status"></p><div class="action-grid"><button id="editorApply" class="primary">'+uiText("Analisar posição")+'</button><button id="editorNotebook">'+uiText("Salvar no caderno")+'</button></div></section>'+
    '<button class="learn-back quiet" id="editorBack">'+uiText("Cancelar")+'</button></article>';
  const select=piece=>{
    editor.piece=piece;
    if (sel) {sel=null;return draw();}
    panel.querySelectorAll("[data-editor-piece],#editorHand,#editorEraser").forEach(button=>{
      const selected=(button.id==="editorHand"?null:button.id==="editorEraser"?"erase":button.dataset.editorPiece)===piece;
      button.setAttribute("aria-pressed",String(selected));
      button.classList.toggle("on",selected);
    });
  };
  const refuse=error=>{$("#editorStatus").textContent=errorText(error);$("#editorStatus").scrollIntoView({block:"nearest"});};
  const refreshFen=()=>{$("#editorFen").value=editorFen(editor);$("#editorStatus").textContent="";};
  panel.querySelectorAll("[data-editor-piece]").forEach(button=>{
    const piece=button.dataset.editorPiece;
    renderPiece(button.querySelector(".pc"),piece[0],piece[1]);
    button.onclick=()=>select(editor.piece===piece?null:piece);
  });
  $("#editorHand").onclick=()=>select(null);
  $("#editorEraser").onclick=()=>select("erase");
  $("#editorUndo").onclick=()=>{Object.assign(editor,editor.past.pop());sel=null;draw();($("#editorUndo").disabled?$("#editorHand"):$("#editorUndo")).focus({preventScroll:true});};
  $("#editorBack").onclick=async()=>{
    if (editorFen(editor)!==editor.origin&&!await appWindows.ask({title:"Descartar a posição montada?",text:"O tabuleiro volta à posição de antes.",yes:"Descartar",no:"Continuar montando"})) return;
    if (studio?.editor!==editor) return;
    studio.editor=null;sel=null;st();draw();$("#studioEditor")?.focus({preventScroll:true});
  };
  // A whole position in the place of this one: also one step that can be undone.
  const replace=(next,id)=>{editorChange(editor,()=>{Object.assign(editor,next);});$(id).focus({preventScroll:true});};
  $("#editorEmpty").onclick=()=>replace({squares:{},rights:new Set(),ep:"-",halfmove:"0",fullmove:"1"},"#editorEmpty");
  $("#editorStart").onclick=()=>{const {squares,side,rights,ep,halfmove,fullmove}=editorState(new Chess());replace({squares,side,rights,ep,halfmove,fullmove},"#editorStart");};
  $("#editorFlip").onclick=()=>{flip=!flip;sel=null;draw();$("#editorFlip").focus();};
  const importField=$("#editorImportFen");
  importField.value=editor.importDraft??editorFen(editor);
  importField.oninput=()=>{editor.importDraft=importField.value;importField.removeAttribute("aria-invalid");$("#editorImportStatus").textContent="";};
  $("#editorImport").onclick=()=>{
    editor.importOpen=!editor.importOpen;
    $("#editorImportArea").hidden=!editor.importOpen;
    $("#editorImport").setAttribute("aria-expanded",String(editor.importOpen));
    if(editor.importOpen) importField.focus();
  };
  $("#editorImportApply").onclick=()=>{
    try {
      const {squares,side,rights,ep,halfmove,fullmove}=editorState(validateLabFen(importField.value));
      delete editor.importDraft;
      replace({squares,side,rights,ep,halfmove,fullmove},"#editorImport");
    } catch(error) {$("#editorImportStatus").textContent=errorText(error);importField.setAttribute("aria-invalid","true");importField.setAttribute("aria-describedby","editorImportStatus");importField.focus();}
  };
  $("#editorSide").value=editor.side;
  $("#editorSide").onchange=event=>{editor.side=event.target.value;if (editorEpError(editor)) {editor.ep="-";$("#editorEP").value="";}refreshFen();};
  const advanced=panel.querySelector("details");
  advanced.open=Boolean(editor.advanced);
  advanced.ontoggle=()=>editor.advanced=advanced.open;
  $("#editorEP").value=editor.ep==="-"?"":editor.ep;
  $("#editorEP").oninput=event=>{editor.ep=event.target.value.trim().toLowerCase()||"-";refreshFen();};
  for (const [id,key] of [["#editorHalfmove","halfmove"],["#editorFullmove","fullmove"]]) {
    const input=$(id);
    input.value=editor[key];
    input.oninput=()=>{editor[key]=input.value.trim();refreshFen();};
  }
  panel.querySelectorAll("[data-editor-right]").forEach(box=>box.onchange=()=>{
    if (box.checked) editor.rights.add(box.dataset.editorRight);
    else editor.rights.delete(box.dataset.editorRight);
    refreshFen();
  });
  $("#editorApply").onclick=()=>{
    try { openStudio(null,editorPosition(editor).fen());$("#fenWorkspaceHeading h2")?.focus({preventScroll:true}); }
    catch (error) { refuse(error); }
  };
  $("#editorNotebook").onclick=()=>{
    try {editNotebook(null,editorPosition(editor).fen());}
    catch(error) {refuse(error);}
  };
  refreshFen();
}
