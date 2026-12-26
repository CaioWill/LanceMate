// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Reading view for POSITION_STUDIES (app/raw/position-studies.js): the player sees the
// position and the question first; the explanation and the lines appear only on request.

const POSITION_STUDY_STORAGE="lance-certo-position-studies-v1";
let positionStudyState={area:"all",id:null,revealed:false,line:0,ply:0};
try {
  const saved=JSON.parse(localStorage.getItem(POSITION_STUDY_STORAGE));
  if (saved&&typeof saved.id==="string") positionStudyState={...positionStudyState,id:saved.id,area:POSITION_AREAS[saved.area]?saved.area:"all"};
} catch (_) {}

function positionStudyText(values) {
  return values[uiLanguage==="en"?1:uiLanguage==="es"?2:0];
}
// The source writes every move in English; the player reads them with the letters of the rest of the app.
const POSITION_STUDY_MOVE=/(?<![\p{L}\d])(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|(?:[a-h]x)?[a-h][18]=[QRBN])(?![\p{L}\d])/gu;
function positionStudyProse(values) {
  return positionStudyText(values).replace(POSITION_STUDY_MOVE,localizedNotation);
}
const positionStudyLine=moves=>moves.map(localizedNotation).join(" ");

function positionStudyList() {
  return positionStudyState.area==="all"?POSITION_STUDIES:POSITION_STUDIES.filter(item=>item.area===positionStudyState.area);
}

function positionStudySave() {
  try {localStorage.setItem(POSITION_STUDY_STORAGE,JSON.stringify({area:positionStudyState.area,id:positionStudyState.id}));} catch (_) {}
}

function positionStudyBoard(study) {
  const game=new Chess(study.fen), flip=study.fen.split(" ")[1]==="b";
  const line=positionStudyState.revealed?study.lines[positionStudyState.line]||[]:[];
  let last=null;
  for (const san of line.slice(0,positionStudyState.ply)) last=game.move(san);
  const board=document.createElement("div"), described={w:[],b:[]};
  board.className="study-board";
  board.setAttribute("role","img");
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
    const square="abcdefgh"[flip?7-c:c]+(flip?r+1:8-r), piece=game.get(square);
    const cell=document.createElement("span");
    cell.className="sq "+((r+c)%2?"d":"l")+(last&&(square===last.from||square===last.to)?" lm":"");
    cell.dataset.square=square;
    cell.dataset.squareColor=(r+c)%2?"dark":"light";
    if (piece) {
      const icon=document.createElement("span");
      icon.className="pc "+piece.color;
      renderPiece(icon,piece.color,piece.type);
      cell.append(icon);
      described[piece.color].push(uiText(PIECE_NAMES[piece.type])+" "+square);
    }
    for (const [show,axis,label] of [[c===0,"cr8",square[1]],[r===7,"cf",square[0]]]) if (show) {
      const coordinate=document.createElement("span");
      coordinate.className="co "+axis;
      coordinate.textContent=label;
      cell.append(coordinate);
    }
    board.append(cell);
  }
  board.setAttribute("aria-label",uiText("Brancas")+": "+described.w.join(", ")+". "+uiText("Pretas")+": "+described.b.join(", ")+".");
  return board;
}

function renderPositionStudies(menu) {
  const list=positionStudyList();
  let index=Math.max(0,list.findIndex(item=>item.id===positionStudyState.id));
  const study=list[index];
  positionStudyState.id=study.id;
  const heading=document.createElement("header");
  heading.className="learnhead study-reading-head";
  heading.innerHTML='<div><div class="eyebrow">'+uiText("Acervo de formação")+'</div><h1>'+uiText("Estudos de posição")+'</h1></div>';
  const back=menu.querySelector("#learnHome");
  back.setAttribute("aria-label",uiText("‹ Aprender"));
  back.innerHTML=learnIcon("back",true);
  heading.prepend(back);
  menu.append(heading);

  const turn=study.fen.split(" ")[1]==="w"?"Brancas jogam":"Pretas jogam";
  const article=document.createElement("article");
  article.className="study-reading";
  article.innerHTML='<label class="study-reading-area">'+uiText("Tema")+' <select id="studyArea"><option value="all">'+escapeHTML(uiText("Todos os temas"))+'</option>'+
    Object.entries(POSITION_AREAS).map(([key,names])=>'<option value="'+key+'">'+escapeHTML(positionStudyText(names))+'</option>').join("")+'</select></label>'+
    '<h2 id="studyTitle" tabindex="-1">'+escapeHTML(positionStudyProse(study.title))+'</h2>'+
    '<p class="study-reading-count">'+escapeHTML(uiText("Estudo {current} de {total}",{current:index+1,total:list.length}))+' · '+escapeHTML(uiText(turn))+'</p>'+
    '<div id="studyBoardSlot"></div>'+
    // Right under the board: whoever steps through a line has to see the pieces move.
    (positionStudyState.revealed&&study.lines.length?'<div class="study-reading-steps"><div class="study-reading-lines" role="group" aria-label="'+escapeHTML(uiText("Linhas para ver no tabuleiro"))+'">'+
        study.lines.map((line,i)=>'<button type="button" data-study-line="'+i+'" aria-pressed="'+(i===positionStudyState.line)+'">'+escapeHTML(positionStudyLine(line))+'</button>').join("")+'</div>'+
        '<div class="row"><button type="button" data-study-ply="-1">'+uiText("Lance anterior")+'</button><button type="button" data-study-ply="1">'+uiText("Próximo lance")+'</button></div>'+
        '<p class="sr-only" role="status" id="studyMoveStatus"></p></div>':"")+
    (study.given?'<p class="study-reading-given">'+escapeHTML(uiText("Sequência a considerar"))+': <strong>'+escapeHTML(positionStudyLine(study.given))+'</strong></p>':"")+
    '<p class="study-reading-text">'+escapeHTML(positionStudyProse(study.question))+'</p>'+
    (positionStudyState.revealed?
      '<section class="study-reading-answer" aria-labelledby="studyAnswerTitle"><h3 id="studyAnswerTitle" tabindex="-1">'+uiText("Explicação")+'</h3>'+
      '<p class="study-reading-text">'+escapeHTML(positionStudyProse(study.reason))+'</p></section>':
      '<button type="button" class="primary" id="studyReveal">'+uiText("Ver explicação")+'</button>')+
    '<div class="row"><button type="button" id="studyPrevious">'+uiText("Estudo anterior")+'</button><button type="button" id="studyNext">'+uiText("Próximo estudo")+'</button></div>'+
    '<p class="learn-credit">'+uiText("Material original do LanceMate")+' · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>';
  menu.append(article);
  article.querySelector("#studyBoardSlot").append(positionStudyBoard(study));
  placeQuickPlayConventional(heading);

  const moveState=()=>{
    const line=study.lines[positionStudyState.line]||[];
    article.querySelectorAll("[data-study-ply]").forEach(button=>button.disabled=
      button.dataset.studyPly==="-1"?positionStudyState.ply===0:positionStudyState.ply>=line.length);
  };
  const redrawBoard=()=>{
    article.querySelector("#studyBoardSlot").replaceChildren(positionStudyBoard(study));
    moveState();
    const line=study.lines[positionStudyState.line]||[];
    article.querySelector("#studyMoveStatus").textContent=positionStudyState.ply?positionStudyLine(line.slice(0,positionStudyState.ply)):uiText("Posição inicial");
  };
  if (positionStudyState.revealed&&study.lines.length) moveState();
  const open=(area,id,focus)=>{
    positionStudyState={area,id,revealed:false,line:0,ply:0};
    positionStudySave();
    renderLearnMenu();
    $(focus)?.focus({preventScroll:focus==="#studyArea"});
  };
  const select=article.querySelector("#studyArea");
  select.value=positionStudyState.area;
  select.onchange=()=>open(select.value,null,"#studyArea");
  article.querySelector("#studyPrevious").onclick=()=>open(positionStudyState.area,list[(index+list.length-1)%list.length].id,"#studyTitle");
  article.querySelector("#studyNext").onclick=()=>open(positionStudyState.area,list[(index+1)%list.length].id,"#studyTitle");
  const reveal=article.querySelector("#studyReveal");
  if (reveal) reveal.onclick=()=>{
    positionStudyState.revealed=true;
    positionStudySave();
    renderLearnMenu();
    $("#studyAnswerTitle")?.focus();
  };
  article.querySelectorAll("[data-study-line]").forEach(button=>button.onclick=()=>{
    positionStudyState.line=Number(button.dataset.studyLine);
    positionStudyState.ply=0;
    article.querySelectorAll("[data-study-line]").forEach(other=>other.setAttribute("aria-pressed",String(other===button)));
    redrawBoard();
  });
  article.querySelectorAll("[data-study-ply]").forEach(button=>button.onclick=()=>{
    positionStudyState.ply+=Number(button.dataset.studyPly);
    redrawBoard();
    article.querySelector(".study-board").scrollIntoView({block:"nearest"});
    if (button.disabled) article.querySelector("[data-study-ply]:not(:disabled)")?.focus();
  });
}
