/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* When the reviews of the English course are due, read from the saved progress: the reminder of the app counts both
   courses, also with the course closed. The same three lists as the course: mistakes (EnglishCoach.due), sentences
   that come back (owed) and flashcards (EnglishStore.dueCards). tests/one-app-browser.cjs compares both. */
function englishDueTimes() {
  let saved;
  try {saved=JSON.parse(localStorage.getItem("lcEnglish")||"null");} catch(_) {return [];}
  const each=(list,want)=>Object.values(list&&typeof list==="object"?list:{}).filter(item=>item&&Number.isFinite(item.due)&&item.due>0&&want(item)).map(item=>item.due);
  if (!saved||saved.v!==2) return [];
  return [...each(saved.M?.pts,point=>point.err||point.dk),...each(saved.M?.back,()=>true),...each(saved.cards,card=>card.lv>0)];
}
