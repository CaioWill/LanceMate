/* SPDX-License-Identifier: AGPL-3.0-only */
// Lessons written in content/lessons-*.txt, in the shape core/curriculum.js uses.
// Each one has five parts: example, contrast, practice, application and review.
const studyLesson=({title,goal,cards:[example,contrast,...asks]})=>{
  const exercise=({fen,text,ok,no={},other,hint})=>{
    const [best,reason]=Object.entries(ok)[0];
    return {fen,text,hint,solutions:Object.keys(ok),correct:reason,incorrect:other,feedback:{...no,...ok},
      answer:["A resposta era ","The answer was ","La respuesta era "].map((lead,index)=>lead+"{"+best+"}. "+reason[index])};
  };
  const [practice,transfer,recall]=asks.map(exercise);
  return {title,objective:goal,compareLabel:"Comparar com outra posição",example:{fen:example.fen,text:example.text,moves:example.moves},
    contrast:{fen:contrast.fen,text:contrast.text},practice,transfer,recall};
};
// The suggested order. Every lesson stays open: the path only answers "where do I start?".
const LESSON_PATH=[
  ["As bases",["answer-check","special-moves","loose-pieces"]],
  ["Tática e cálculo",["double-attack","pins-and-lines","remove-defender","forcing-moves","mate-two-calculation"]],
  ["Rei, peças e peões",["king-safety","worst-piece","pawn-weakness","pawn-break-plan"]],
  ["Finais",["pawn-square","king-pawn-opposition","philidor-third-rank","lucena-bridge"]],
  ["Nas suas partidas",["convert-advantage","defend-worse","clock-use","review-own-games"]]
];
const lessonGroup=id=>LESSON_PATH.find(([,ids])=>ids.includes(id))?.[0]??"Aulas";
const lessonOrder=()=>LESSON_PATH.flatMap(([,ids])=>ids);
// What a lesson asks for now: {stage, label}. A due review comes first, then the next part.
function lessonStep(id,now=Date.now()) {
  const progress=curriculumProgress(id);
  if (Number.isFinite(progress.due)) return reviewDue(progress.due,now)?{state:"due",stage:"recall",action:"Fazer revisão"}:
    {state:"waiting",stage:"example",action:"Ver exemplo"};
  if (progress.recalledAt||typeof progress.transfer==="boolean") return {state:"done",stage:"example",action:"Ver exemplo"};
  if (progress.practiceAt) return {state:"started",stage:"transfer",action:"Aplicar em outra posição"};
  return {state:"new",stage:"example",action:"Começar aula"};
}
const lessonStudied=id=>["due","waiting","done"].includes(lessonStep(id).state);
function nextLesson(now=Date.now()) {
  const order=lessonOrder(),steps=new Map(order.map(id=>[id,lessonStep(id,now)]));
  for (const state of ["due","started","new"]) {
    const id=order.find(id=>steps.get(id).state===state);
    if (id) return {id,...steps.get(id)};
  }
  return null;
}
function lessonStatus(id,now=Date.now()) {
  const step=lessonStep(id,now),progress=curriculumProgress(id);
  if (step.state==="due") return uiText("Revisão disponível.");
  if (step.state==="waiting") return uiText("Feita. Revisão em {date}.",{date:new Date(progress.due).toLocaleDateString(uiLanguage,{day:"2-digit",month:"2-digit"})});
  return uiText({done:"Feita e revisada.",started:"Falta aplicar em outra posição.",new:"Ainda não começou."}[step.state]);
}
const lessonsOpen=new Set();
function renderCurriculum(menu) {
  const heading=document.createElement("header"),order=lessonOrder(),done=order.filter(lessonStudied).length,next=nextLesson();
  heading.className="learnhead curriculum-head";
  heading.innerHTML='<div><h1>'+uiText("Aulas")+'</h1><p class="lede">'+uiText("Cada aula ensina uma ideia: veja um exemplo, pratique, use em outra posição e revise dias depois.")+'</p></div>';
  const back=menu.querySelector("#learnHome");back.setAttribute("aria-label",uiText("‹ Aprender"));back.innerHTML=learnIcon("back",true);heading.prepend(back);menu.append(heading);
  const path=document.createElement("section");path.className="lesson-path";
  path.innerHTML='<div class="lesson-progress"><progress max="'+order.length+'" value="'+done+'" aria-labelledby="lessonCount"></progress><span id="lessonCount">'+uiText("{done} de {total} aulas feitas",{done,total:order.length})+'</span></div>'+
    (next?'<div class="lesson-next"><span class="eyebrow">'+uiText(done||next.state!=="new"?"Próxima":"Comece por aqui")+'</span><strong>'+escapeHTML(lessonText(CURRICULUM_LESSONS[next.id].title))+'</strong>'+
      '<button type="button" class="primary" id="lessonNext">'+uiText(next.action)+'</button></div>':
      '<p class="lesson-next">'+uiText("Você fez todas as aulas. As revisões aparecem aqui quando chegar a hora.")+'</p>');
  menu.append(path);
  if (next) path.querySelector("#lessonNext").onclick=()=>openCurriculumStage(next.id,next.stage);
  let number=0;
  for (const [name,ids] of LESSON_PATH) {
    const section=document.createElement("section");section.className="lesson-group";
    section.innerHTML='<h2>'+uiText(name)+'</h2>';menu.append(section);
    for (const id of ids) renderCurriculumLesson(section,id,CURRICULUM_LESSONS[id],++number);
  }
  placeQuickPlayConventional(heading);
}
function renderCurriculumLesson(section,id,lesson,number) {
  const progress=curriculumProgress(id),step=lessonStep(id),studied=lessonStudied(id);
  const labels=curriculumOutcomeLabels(progress);
  if (progress.visualization?.solvedAt) labels.push(uiText("Visualização concluída."));
  const stages=[["example","Ver exemplo"]];
  if (lesson.visualize) stages.push(["visualize","Calcular sem mover peças"]);
  if (progress.practiceAt) stages.push(["transfer","Aplicar em outra posição"]);
  if (step.state==="due") stages.push(["recall","Fazer revisão"]);
  section.insertAdjacentHTML("beforeend",'<details class="curriculum-unit" data-curriculum="'+id+'" data-state="'+step.state+'"'+(lessonsOpen.has(id)?" open":"")+'><summary><span class="lesson-number" aria-hidden="true">'+(studied?"✓":number)+'</span>'+
    '<span class="lesson-name"><h3>'+escapeHTML(lessonText(lesson.title))+'</h3><span>'+escapeHTML(lessonStatus(id))+'</span></span>'+'</summary>'+
    '<p>'+escapeHTML(lessonText(lesson.objective))+'</p>'+
    (labels.length?'<div class="curriculum-records">'+labels.map(label=>"<p>"+escapeHTML(label)+"</p>").join("")+'</div>':"")+
    '<div class="row action-grid">'+stages.map(([stage,name])=>'<button type="button"'+(stage===step.stage?' class="primary"':"")+' data-lesson-stage="'+stage+'">'+uiText(name)+'</button>').join("")+'</div></details>');
  const unit=section.lastElementChild;
  unit.ontoggle=()=>unit.open?lessonsOpen.add(id):lessonsOpen.delete(id);
  unit.querySelectorAll("[data-lesson-stage]").forEach(button=>{button.onclick=()=>openCurriculumStage(id,button.dataset.lessonStage);});
}
Object.assign(UI_MESSAGES,{
  "Aulas":["Lessons","Clases"],
  "Aula":["Lesson","Clase"],
  "Lições curtas, uma ideia por vez: veja, pratique e revise depois.":["Short lessons, one idea at a time: watch, practise and review later.","Lecciones cortas, una idea a la vez: mira, practica y repasa después."],
  "Cada aula ensina uma ideia: veja um exemplo, pratique, use em outra posição e revise dias depois.":["Each lesson teaches one idea: see an example, practise it, use it in another position and review it days later.","Cada clase enseña una idea: mira un ejemplo, practica, úsala en otra posición y repasa días después."],
  "{done} de {total} aulas feitas":["{done} of {total} lessons done","{done} de {total} clases hechas"],
  "Próxima":["Next","Siguiente"],
  "Comece por aqui":["Start here","Empieza aquí"],
  "As bases":["The basics","Las bases"],
  "Tática e cálculo":["Tactics and calculation","Táctica y cálculo"],
  "Rei, peças e peões":["King, pieces and pawns","Rey, piezas y peones"],
  "Nas suas partidas":["In your own games","En tus partidas"],
  "Começar aula":["Start lesson","Empezar clase"],
  "Feita. Revisão em {date}.":["Done. Review on {date}.","Hecha. Repaso el {date}."],
  "Feita e revisada.":["Done and reviewed.","Hecha y repasada."],
  "Falta aplicar em outra posição.":["Next: use it in another position.","Falta usarla en otra posición."],
  "Ainda não começou.":["Not started yet.","Aún no empezaste."],
  "Você fez todas as aulas. As revisões aparecem aqui quando chegar a hora.":["You have done every lesson. Reviews appear here when they are due.","Hiciste todas las clases. Los repasos aparecen aquí cuando toque."],
  "Comparar com outra posição":["Compare with another position","Comparar con otra posición"],
  "Voltar às aulas":["Back to the lessons","Volver a las clases"],
  "Aulas praticadas: {count} de {total}.":["Lessons practised: {count} of {total}.","Clases practicadas: {count} de {total}."]
});
