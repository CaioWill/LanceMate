/* SPDX-License-Identifier: AGPL-3.0-only */
/* The days in a row on the screen: the card in the profile and the notice of the day. They only say what is there.
 * A day without a lesson is never called a loss: the record stays, and the person starts again when they want. */
const studyDaysText=(count,one,many)=>uiText(count===1?one:many,{count});
/* The last seven days, with the mark in the ones with a lesson: one drawing for the card and for the notice. */
function studyDaysWeek(state) {
  const names=new Intl.DateTimeFormat(uiLanguage,{weekday:"narrow",timeZone:"UTC"});
  return '<div class="study-days-week" role="img" aria-label="'+escapeHTML(uiText("Estudou em {count} dos últimos 7 dias",{count:state.week.filter(day=>day.done).length}))+'">'+
    state.week.map(({n,done},index)=>'<span'+(done?' data-done':'')+(index===6?' data-today':'')+'><i>'+(done?learnIcon("check",true):"")+'</i>'+(index===6?'<b>'+uiText("hoje")+'</b>':names.format(n*864e5))+'</span>').join("")+'</div>';
}
const studyDaysCard=(()=>{
  const days=studyDaysText;
  function words({run,best,today,total}) {
    if (!total) return [uiText("Dias seguidos"),uiText("Faça uma lição de xadrez ou de inglês para começar.")];
    const record=days(best,"Seu recorde: {count} dia.","Seu recorde: {count} dias.");
    if (!run) return [uiText("Comece de novo quando quiser"),record];
    return [days(run,"{count} dia seguido","{count} dias seguidos"),
      uiText(today?"Hoje já contou.":"Uma lição hoje continua a sequência.")+" "+(run===best?best>1?uiText("É o seu recorde."):"":record)];
  }
  function inside() {
    const state=studyDays.state(),[title,detail]=words(state);
    return '<div class="study-days-text"><strong>'+title+'</strong><span>'+detail+'</span></div>'+studyDaysWeek(state);
  }
  function paint() {for (const card of document.querySelectorAll("[data-study-days]")) {const next=inside();if (card.innerHTML!==next) card.innerHTML=next;}}
  window.addEventListener("study-days",paint);
  window.addEventListener("storage",event=>{if (event.key===studyDays.KEY) paint();}); // another tab
  document.addEventListener("visibilitychange",()=>{if (!document.hidden) paint();});  // it may be another day
  return ()=>'<section class="study-days" data-study-days aria-label="'+escapeHTML(uiText("Dias seguidos"))+'">'+inside()+'</section>';
})();
/* The first lesson of the day is told once, in the place where it ended: under the summary of the study, at the end of a session of the
 * English course or, after a puzzle, at the top of Aprender. It is part of the page, so it covers nothing, and it leaves with the page.
 * With a medal of the days in a row on the same day, the medal tells it. Who turned off "Celebrar novas conquistas" does not see it. */
const studyDayStrip=(()=>{
  let ready=false, shown=false;
  const read=()=>{const place=recognitionPlace();return place?recognitionTransaction(place).catch(()=>null):null;};
  const medals=data=>(data?.awards||[]).filter(award=>award.id.startsWith("dias-")).length;
  async function ended() {
    const before=await read();
    await recognitionCourse();
    const after=await read();
    if (!studyDays.state().today||after&&!after.celebrate) return;
    if (medals(after)>medals(before)) {void recognitionMaybeCelebrate();return;}
    ready=true;shown=false;
    if (tab==="english") appShell.dayDone();
    else put([...document.querySelectorAll("[data-day-strip]")].find(place=>place.getClientRects().length));
  }
  // Aprender is also drawn while it is hidden behind an exercise: seen is only what stood on the screen for a frame.
  const seen=()=>requestAnimationFrame(()=>{if (ready&&document.getElementById("studyDayStrip")?.getClientRects().length) shown=true;});
  function html(there=false) {
    if (!ready) return "";
    const state=studyDays.state(), {run,best,total}=state;
    if (!state.today) {ready=false;return "";}  // midnight went by with the lesson still open
    if (there) shown=true;else seen();
    return '<section class="study-day-strip" id="studyDayStrip" role="status"><div class="study-days-text"><strong>'+uiText("Dia concluído")+'</strong><span>'+
      (total===1?uiText("Primeiro dia. Amanhã continua."):studyDaysText(run,"{count} dia seguido","{count} dias seguidos")+"."+(run===best&&run>1?" "+uiText("É o seu recorde."):""))+'</span></div>'+studyDaysWeek(state)+'</section>';
  }
  function put(place) {if (place) place.innerHTML=html();}
  // Another screen: what was already seen does not follow the person.
  function moved() {if (shown) {ready=shown=false;document.getElementById("studyDayStrip")?.remove();}}
  window.addEventListener("study-day",()=>void ended().catch(()=>{}));
  return Object.freeze({html,put,moved});
})();
void bigSaved.ready.then(()=>studyDays.adopt());
