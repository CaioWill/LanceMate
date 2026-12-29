/* SPDX-License-Identifier: AGPL-3.0-only */
/* Achievements of the English course. The app only reads the progress the course saved on this device (lcEnglish), as
 * english-due.js does: the course neither knows about them nor waits for them. They are the same in both courses. */
function englishFacts() {
  let saved;
  try {saved=JSON.parse(bigSaved.get("lcEnglish")||"null");} catch(_) {return null;}
  const box=value=>value&&typeof value==="object"&&!Array.isArray(value)?value:{},size=value=>Object.keys(box(value)).length;
  if (box(saved).v!==2) return null;
  const done=box(saved.M?.done),units={};
  for (const id of Object.keys(done)) {
    const part=/^(c?\d+)\.([A-Z])/.exec(id);
    if (part) {const unit=units[part[1]]??={};unit[part[2]]=(unit[part[2]]||0)+1;}
  }
  // The same parts the course asks for: the rule, the five series (or the short way), listening and reading.
  const whole=Object.entries(units).filter(([id,unit])=>{
    const count=(...names)=>names.reduce((sum,name)=>sum+(unit[name]||0),0),short=box(box(saved.short)[id]);
    return (box(saved.steps)[id]||0)>=6&&(["A","B","C","D","E"].every(name=>count(name)>=20)||short.on&&count("A","B","C","D","E")>=short.tot)&&count("L","H")>=10&&count("T","Q")>=4;
  }).length;
  const book=box(saved.book),ends={b1:8,b2:10,b3:12};
  return {
    "en-unidade":whole,"en-meio":whole,"en-completo":whole,
    "en-frases":Object.entries(done).filter(([id,item])=>/^(c?\d+\.[A-E]|m\d+\.S)/.test(id)&&(item?.ok===true||Array.isArray(item)&&item[0]===1)).length,
    "en-palavras":Object.values(box(saved.cards)).filter(card=>card?.lv>=3).length,
    "en-livro":Object.keys(ends).filter(id=>size(book[id]?.done)>=ends[id]).length,
    "en-serie":size(box(saved.serie).s1?.done),
    "en-fala":size(box(saved.fala).done),
    "en-ligacao":Array.isArray(saved.calls?.u)?saved.calls.u.length:0,
    "en-dias":Object.values(box(saved.M?.days)).filter(day=>day?.n>0).length
  };
}
// The days in a row are of the two courses: the longest row ever counts, so a day without a lesson takes no medal away.
const courseFacts=()=>{const {best}=studyDays.state();return {...englishFacts(),"dias-semana":best,"dias-mes":best,"dias-cem":best,"dias-ano":best};};
async function recognitionRise(scope,id,count,tell=true) {
  const up=await recognitionTransaction(scope,data=>{
    const award=data.awards.find(award=>award.id===id);
    if (!award||count<=(award.best??0)) return {changed:false,result:false};
    const rose=recognitionRose(id,award.date,award.best??0,count);
    award.best=count;if (tell&&rose) award.seen=!data.celebrate;
    return {changed:true,result:true};
  });
  if (!up) return;
  if (typeof syncTouch==="function") syncTouch("awards");
  if (tell&&recognitionCurrent(scope)) {recognitionPending=true;if (tab==="achievements") renderAchievements();else recognitionMaybeCelebrate();}
}
async function recognitionCourse() {
  try {
    const facts=courseFacts();
    for (const item of RECOGNITION_CATALOG) if (item.course&&facts[item.id]>=item.goal) {
      const scope=recognitionPlace()||recognitionOnDevice();if (!scope) return;
      const award=(await recognitionTransaction(scope)).awards.find(award=>award.id===item.id), count=facts[item.id];
      if (award) {
        // The medal went up: the count of now stays with it, so the level does not depend on the course staying on this device.
        if (recognitionStep(item.id,count)>recognitionStep(item.id,award.best??item.goal)) await recognitionRise(scope,item.id,count);
        continue;
      }
      const capture=recognitionBegin("course","course:"+item.id);recognitionTouch(capture);
      // Finished at once with more than the first goal: it is one notice, already in its level.
      if (await recognitionFinish(capture,[item.id],{count})&&recognitionStep(item.id,count)>1) await recognitionRise(recognitionPlace()||scope,item.id,count,false);
    }
  } catch(_) {/* An achievement never interrupts the course. */}
}
// The course saves after every answer; this window hears it from the frame. The days in a row tell in this window.
let recognitionCourseTimer=0;
window.addEventListener("study-days",()=>{clearTimeout(recognitionCourseTimer);recognitionCourseTimer=setTimeout(()=>void recognitionCourse(),1500);});
window.addEventListener("big-saved",event=>{
  if (event.detail!=="lcEnglish"||bigSaved.get("lcEnglish")===null) return;
  clearTimeout(recognitionCourseTimer);recognitionCourseTimer=setTimeout(()=>void recognitionCourse(),1500);
});
