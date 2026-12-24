/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The one search for people, wherever the app asks for a player: who matches appears while the name is typed.
   Used by the friends window and by the team screen, also in the web panel, so it depends on nothing else.
   check(value) returns what is wrong with the text, or ""; search(value) the people; row(person) the element of one. */
function playerFind({input,list,note,words,check,search,row,wait=220}) {
  let timer=0, turn=0;
  const typed=()=>input.value.trim().replace(/^@/,"").toLowerCase();
  function say(text,quiet=false) {note.textContent=text;note.toggleAttribute("data-quiet",quiet);}
  // On a phone the keyboard covers the lower half: while someone types, the field goes up so that the answer shows under it.
  function lift() {
    const seen=globalThis.visualViewport?.height??innerHeight;
    if (document.activeElement===input&&list.getBoundingClientRect().top>seen*.45) (input.labels?.[0]??input).scrollIntoView({block:"start"});
  }
  async function run() {
    clearTimeout(timer);const value=typed(), mine=++turn, wrong=value&&check(value);
    if (!value||wrong) {list.replaceChildren();say(wrong||"");return;}
    try {
      const people=await search(value);if (mine!==turn||!input.isConnected) return;
      list.replaceChildren(...people.map(row));
      // With people on the screen, the count is only for the screen reader.
      if (people.length) say(people.length===1?words.one:words.many(people.length),true); else say(words.none);
      lift();
    } catch(error) {if (mine===turn&&input.isConnected) {const text=words.fail(error);if (text) {list.replaceChildren();say(text);}}}
  }
  input.addEventListener("input",()=>{clearTimeout(timer);turn++;timer=setTimeout(run,typed()?wait:0);});
  return run;
}
