/* SPDX-License-Identifier: AGPL-3.0-only */
// Openings: names and moves come from raw/content-index.js; the comments and the
// guided study of each opening are in raw/opening-guides.json, fetched on first use.
// Never reorder lines: saved progress uses "opening id:line number".
const OPENING_TRANSLATIONS={};
const OP=CONTENT_INDEX.openings.map(entry=>{
  const name=parts=>{OPENING_TRANSLATIONS[parts[0]]=parts.slice(1);return parts[0];};
  const lines=entry.lines.map(line=>({n:name(line.n),...(line.q?{q:line.q,f:line.f,d:name(line.d)}:{}),mv:line.m.split(" ").map(san=>[san,""])}));
  return {id:entry.id,difficulty:entry.level,nome:name(entry.title),lado:entry.side,d:name(entry.about),fit:entry.forwhom,b:lines[0],v:lines.slice(1)};
});
let openingCommentsReady=false;
async function loadOpeningComments() {
  if (openingCommentsReady) return;
  let items;
  try {items=await guideFile("opening-guides");} catch (_) {return;}
  if (openingCommentsReady) return;
  openingCommentsReady=true;
  // The same pairs are used by the lesson, the practice and the exam already on screen.
  for (const item of items) {
    const opening=OP.find(entry=>entry.id===item.id);
    [opening.b,...opening.v].forEach((line,index)=>line.mv.forEach((pair,move)=>{pair[1]=item.lines[index].moves[move][1];}));
  }
  if (openingLessonActive()&&!CO.personal&&ph==="ver"&&i>0) {
    openingComment(L[i-1][1],"<b>"+uiText(isOpp(i-1)?"Adversário":"Você")+": "+escapeHTML(openingMoveLabel(L[i-1][0],i-1))+"</b>. ");
  }
}

GUIDE_KINDS.opening={file:()=>"opening-guides",section:"openings",title:"Aberturas e defesas",back:"Voltar à abertura",training:"openings",
  steps:["A ideia","Peões e plano","Armadilha","Saiu da linha"],leave:openingGuideLeave,
  finish:{label:"Estudar a linha principal",run:guide=>{openingGuideLeave(guide);openLine(-1);$("#sub").focus();}}};

function openingIntro(opening) {
  if (!opening.fit) return "";
  const saved=guideProgress("opening",opening.id), due=reviewDue(saved.due);
  const label=due?"Rever esta abertura":saved.doneAt?"Rever as ideias":saved.at?"Continuar o estudo":"Entenda esta abertura";
  return '<p>'+escapeHTML(guideWords(opening.fit))+'</p>'+
    '<button type="button" id="openingGuide" class="primary">'+uiText(label)+'</button>'+
    '<p class="opening-guide-note">'+uiText(due?"Já faz alguns dias. Uma passada rápida ajuda a lembrar.":"Ideia dos dois lados, plano, armadilha comum e o que fazer quando saem da linha.")+'</p>';
}
function openingIntroActions(opening) {
  const button=$("#openingGuide");
  if (button) button.onclick=()=>openGuide("opening",opening.id);
}
function openingGuideLeave(guide) {
  TK++; studio=null; lock=false; sel=null; hint=null; arrows=[];
  learnSection="openings"; CO=OP.find(opening=>opening.id===guide.item.id); openingVariantMatches=null; view="op";
  lib(); draw(); $("main").scrollTop=0;
  $("#openingGuide")?.focus({preventScroll:true});
}

Object.assign(UI_MESSAGES,{
  "A ideia":["The idea","La idea"],"Peões e plano":["Pawns and plan","Peones y plan"],"Armadilha":["Trap","Trampa"],"Saiu da linha":["Off the line","Fuera de la línea"],
  "Voltar à abertura":["Back to the opening","Volver a la apertura"],
  "Entenda esta abertura":["Understand this opening","Entiende esta apertura"],"Continuar o estudo":["Continue the study","Continuar el estudio"],
  "Rever as ideias":["See the ideas again","Volver a ver las ideas"],"Rever esta abertura":["Review this opening","Repasar esta apertura"],
  "Ideia dos dois lados, plano, armadilha comum e o que fazer quando saem da linha.":["Both sides’ ideas, the plan, a common trap and what to do when they leave the line.","Ideas de ambos bandos, plan, una trampa común y qué hacer cuando salen de la línea."],
  "Já faz alguns dias. Uma passada rápida ajuda a lembrar.":["It has been a few days. A quick look helps you remember.","Ya pasaron unos días. Un vistazo rápido ayuda a recordar."],
  "Estudar a linha principal":["Study the main line","Estudiar la línea principal"]
});
