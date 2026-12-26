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
  return {squares,side,rights:new Set(rights==="-"?[]:rights),ep,halfmove,fullmove,piece:null};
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
  sel=null;pen=false;pf=null;arrows=[];hint=null;AN=null;
  learningMessage("Escolha uma peça ou a borracha. Depois selecione uma casa do tabuleiro.");
  draw();$("#appMain").scrollTop=0;
  $("#editorHeading").focus({preventScroll:true});
}

function editorTap(square) {
  const editor=studio.editor, piece=editor.piece;
  if (piece) editor.squares[square]={type:piece[1],color:piece[0]};
  else delete editor.squares[square];
  const supported=editorRights(editor);
  editor.rights=new Set([...editor.rights].filter(right=>supported.includes(right)));
  draw();
}

function editorPosition(editor) {
  const counters=[editor.halfmove,editor.fullmove];
  if (!counters.every(value=>/^\d+$/.test(value)&&Number.isSafeInteger(Number(value)))||Number(editor.fullmove)<1) {
    throw new Error("Informe um contador de meios-lances a partir de zero e um número de lance a partir de um.");
  }
  if (editor.ep!=="-") {
    const white=editor.side==="w";
    if (!/^[a-h][36]$/.test(editor.ep)||editor.ep[1]!== (white?"6":"3")||editor.squares[editor.ep]) {
      throw new Error("Escolha uma casa en passant que corresponda à vez indicada.");
    }
    const pawn=editor.squares[editor.ep[0]+(white?"5":"4")];
    const original=editor.squares[editor.ep[0]+(white?"7":"2")];
    if (pawn?.type!=="p"||pawn.color===(white?"w":"b")||original) {
      throw new Error("A casa en passant exige um peão adversário que acabou de avançar duas casas.");
    }
  }
  for (const color of ["w","b"]) {
    const pieces=Object.values(editor.squares).filter(piece=>piece.color===color);
    if (pieces.length>16||pieces.filter(piece=>piece.type==="p").length>8) {
      throw new Error("A posição excede a quantidade de peças ou peões de um lado.");
    }
  }
  return fenPosition(editorFen(editor));
}

function renderEditor(panel) {
  const editor=studio.editor;
  const palette=Object.entries(PIECE_NAMES);
  const availability=editorRights(editor);
  const names={K:"Brancas · curto",Q:"Brancas · longo",k:"Pretas · curto",q:"Pretas · longo"};
  panel.innerHTML='<article class="fen-editor"><header class="unit-intro"><div class="eyebrow">'+uiText("Ferramentas de análise")+'</div><h2 id="editorHeading" tabindex="-1">'+uiText("Editor de tabuleiro")+'</h2><p class="lede">'+uiText("Monte uma posição, importe FEN ou limpe o tabuleiro.")+'</p></header>'+
    '<section class="fen-card"><fieldset class="editor-pieces"><legend>'+uiText("Peças")+'</legend><div class="editor-palette">'+
    ["w","b"].map(color=>'<div class="palette-row" role="group" aria-label="'+uiText(color==="w"?"Brancas":"Pretas")+'">'+palette.map(([id,word])=>
      '<button type="button" data-editor-piece="'+color+id+'" aria-label="'+escapeHTML(uiText(color==="w"?"{piece} das brancas":"{piece} das pretas",{piece:uiText(word)}))+
      '" aria-pressed="'+(editor.piece===color+id)+'" class="'+(editor.piece===color+id?"on":"")+'"><span aria-hidden="true" class="pc '+color+'"></span></button>').join("")+'</div>').join("")+
    '</div><button id="editorEraser" aria-pressed="'+(editor.piece===null)+'" class="'+(editor.piece===null?"on":"")+'">'+uiText("Borracha")+'</button></fieldset>'+
    '<div class="action-grid"><button id="editorEmpty">'+uiText("Posição vazia")+'</button><button id="editorStart">'+uiText("Posição inicial")+'</button><button id="editorFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button><button id="editorImport" aria-expanded="'+Boolean(editor.importOpen)+'" aria-controls="editorImportArea">'+uiText("Importar FEN")+'</button></div>'+
    '<div id="editorImportArea"'+(editor.importOpen?'':' hidden')+'><label for="editorImportFen">'+uiText("Posição FEN")+'</label><textarea id="editorImportFen" rows="2" spellcheck="false" autocapitalize="none"></textarea><p id="editorImportStatus" role="status"></p><button id="editorImportApply">'+uiText("Carregar posição")+'</button></div></section>'+
    '<section class="fen-card"><label for="editorSide">'+uiText("Vez de jogar")+'</label><select id="editorSide"><option value="w">'+uiText("Brancas")+'</option><option value="b">'+uiText("Pretas")+'</option></select>'+
    '<details><summary>'+uiText("Roque e outros dados da FEN")+'</summary><div class="editor-metadata"><div class="editor-rights">'+Object.keys(names).map(right=>
      '<label><input type="checkbox" data-editor-right="'+right+'"'+(editor.rights.has(right)?" checked":"")+
      (availability.includes(right)?"":" disabled")+'> '+uiText(names[right])+'</label>').join("")+'</div>'+
    '<label for="editorEP">'+uiText("Casa en passant")+'</label><input id="editorEP" maxlength="2" placeholder="–" autocomplete="off">'+
    '<label for="editorHalfmove">'+uiText("Meios-lances desde a última captura ou avanço de peão")+'</label><input id="editorHalfmove" inputmode="numeric">'+
    '<label for="editorFullmove">'+uiText("Número do lance")+'</label><input id="editorFullmove" inputmode="numeric"></div></details>'+
    '<label for="editorFen">FEN</label><textarea id="editorFen" readonly rows="2" spellcheck="false"></textarea><p id="editorStatus" role="status"></p><div class="action-grid"><button id="editorApply" class="primary">'+uiText("Explorar posição")+'</button><button id="editorNotebook">'+uiText("Salvar no caderno")+'</button></div></section>'+
    '<button class="learn-back quiet" id="editorBack">'+uiText("‹ Laboratório")+'</button></article>';
  const select=piece=>{
    editor.piece=piece;
    panel.querySelectorAll("[data-editor-piece], #editorEraser").forEach(button=>{
      const selected=(button.dataset.editorPiece||null)===piece;
      button.setAttribute("aria-pressed",String(selected));
      button.classList.toggle("on",selected);
    });
  };
  const refreshFen=()=>{$("#editorFen").value=editorFen(editor);$("#editorStatus").textContent="";};
  panel.querySelectorAll("[data-editor-piece]").forEach(button=>{
    const piece=button.dataset.editorPiece;
    renderPiece(button.querySelector(".pc"),piece[0],piece[1]);
    button.onclick=()=>select(piece);
  });
  $("#editorEraser").onclick=()=>select(null);
  $("#editorBack").onclick=()=>{studio.editor=null; st(); draw();$("#studioEditor")?.focus({preventScroll:true});};
  $("#editorEmpty").onclick=()=>{
    studio.editor={squares:{},side:editor.side,rights:new Set(),ep:"-",halfmove:"0",fullmove:"1",piece:editor.piece};
    draw();
    $("#editorEmpty").focus();
  };
  $("#editorStart").onclick=()=>{studio.editor=editorState(new Chess());draw();$("#editorStart").focus();};
  $("#editorFlip").onclick=()=>{flip=!flip;draw();$("#editorFlip").focus();};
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
      const imported=editorState(validateLabFen(importField.value));
      studio.editor={...imported,piece:editor.piece,advanced:editor.advanced};
      draw();$("#editorImport").focus({preventScroll:true});
    } catch(error) {$("#editorImportStatus").textContent=errorText(error);importField.setAttribute("aria-invalid","true");importField.setAttribute("aria-describedby","editorImportStatus");importField.focus();}
  };
  $("#editorSide").value=editor.side;
  $("#editorSide").onchange=event=>{editor.side=event.target.value;refreshFen();};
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
    catch (error) { $("#editorStatus").textContent=errorText(error); }
  };
  $("#editorNotebook").onclick=()=>{
    try {editNotebook(null,editorPosition(editor).fen());}
    catch(error) {$("#editorStatus").textContent=errorText(error);}
  };
  refreshFen();
}
