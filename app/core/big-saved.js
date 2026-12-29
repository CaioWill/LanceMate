/* SPDX-License-Identifier: AGPL-3.0-only */
/* The records that outgrow localStorage (5 MB for the whole app): the English course, with years of history, and the copy of before a restart.
 * They live in the database of the games, and a copy of their text stays in memory, so that who reads and who writes goes on as with
 * localStorage. The screen only opens after the history was read (history.js), and by then they are here.
 *   get(key)      the text, or null, wherever it lives
 *   set(values)   {key:text or null}, all or nothing. It starts to write at once; false when this device is not managing to save
 *   big-saved-room, an event: detail false when something did not reach the device, and true when everything did again. It is known a moment
 *                 after set(), and the course tells the person
 *   settled()     true when everything written until now is safe in the device
 *   ready         resolves when it is known where they live. Before that, nobody may read a record, change it and write it back: it would read
 *                 nothing, and write nothing over years of work. The page of the course waits for it (app-shell.js)
 * The first time, what was in localStorage comes in, is read again and only then leaves there. When the database does not open, everything goes
 * on in localStorage, and is joined the next time it does. */
const bigSaved=(()=>{
  const KEYS=["lcEnglish","lcEnglishBefore"], AT="saved:", ASIDE="aside:", texts=new Map();
  const turns=new Map(), unsure=new Set(); // how many times each one changed, and which are not known to be in the device yet
  let database=null, failed=false, writing=Promise.resolve(), answer;
  const ready=new Promise(done=>{answer=done;});
  const channel=typeof BroadcastChannel==="function"?new BroadcastChannel("lance-big-saved"):null;
  const home=key=>Boolean(database)&&KEYS.includes(key);
  const tell=keys=>{for (const key of keys) window.dispatchEvent(new CustomEvent("big-saved",{detail:key}));};
  const readAll=async()=>new Map((await historyTransaction(database,"readonly",(_,state)=>Promise.all(KEYS.map(key=>historyRequest(state.get(AT+key))))))
    .flatMap((text,at)=>typeof text==="string"?[[KEYS[at],text]]:[]));
  const put=(state,values)=>{for (const [key,text] of values) if (text===null) state.delete(AT+key);else state.put(text,AT+key);};
  /* Without waiting for anything: closed in the next moment, what was asked is already with the database. */
  function write(values) {
    const keys=values.map(([key])=>key), seen=new Map(turns);
    writing=new Promise((resolve,reject)=>{
      const work=database.transaction("state","readwrite");
      work.oncomplete=resolve;work.onabort=()=>reject(work.error);
      put(work.objectStore("state"),values);work.commit?.();
    });
    writing=writing.then(()=>{state(false);for (const key of keys) if (turns.get(key)===seen.get(key)) unsure.delete(key);channel?.postMessage(keys);},()=>state(true));
    return writing;
  }
  function state(bad) {if (failed!==bad) {failed=bad;window.dispatchEvent(new CustomEvent("big-saved-room",{detail:!bad}));}}
  const get=key=>home(key)?texts.get(key)??null:localStorage.getItem(key);
  function set(values) {
    const list=Object.entries(values);
    if (!database) {
      try {for (const [key,text] of list) if (text===null) localStorage.removeItem(key);else localStorage.setItem(key,text);return true;}
      catch (_) {return false;}
    }
    for (const [key,text] of list) {turns.set(key,(turns.get(key)??0)+1);if (text===null) texts.delete(key);else texts.set(key,text);}
    const keys=list.map(([key])=>key);
    for (const key of keys) unsure.add(key);
    void send();tell(keys);
    return !failed;
  }
  /* What is not known to have arrived goes again together with what changed now: a course that starts over never arrives without the way back. */
  function send() {
    try {return write([...unsure].map(key=>[key,texts.get(key)??null]));} catch (_) {state(true);}
  }
  /* What failed before is tried once more: there may be room now, and nothing new to write. */
  async function settled() {
    await writing;
    if (failed&&database) await send();
    return !failed;
  }

  /* Two different records of the same thing: a move that stopped in the middle, or a time when the database did not open. */
  function join(key,here,old) {
    try {
      const [a,b]=[here,old].map(text=>JSON.parse(text));
      if (key==="lcEnglish") return a?.v===2&&b?.v===2?JSON.stringify(EnglishMerge.merge(a,b)):a?.v===2?here:old;
      return b?.at>a?.at?old:here;
    } catch (_) {return here;}
  }
  const readable=text=>{try {JSON.parse(text);return true;} catch (_) {return false;}};
  async function open(store) {
    database=store.database;
    try {
      const found=await readAll(), aside=[...found].filter(([,text])=>!readable(text));
      for (const [key,text] of aside) {
        await historyTransaction(database,"readwrite",(_,state)=>{state.put(text,ASIDE+key);state.delete(AT+key);});found.delete(key);damagedSaved.push(key);
      }
      const old=KEYS.map(key=>[key,localStorage.getItem(key)]).filter(([,text])=>text!==null);
      const values=old.map(([key,text])=>[key,found.has(key)&&found.get(key)!==text?join(key,found.get(key),text):text]);
      if (values.length) {
        await write(values);
        const now=failed?new Map():await readAll();
        if (values.some(([key,text])=>now.get(key)!==text)) throw new Error("move");
        for (const [key,text] of values) found.set(key,text);
        for (const [key,text] of old) if (localStorage.getItem(key)===text) localStorage.removeItem(key);
      }
      for (const [key,text] of found) texts.set(key,text);
    } catch (_) {database=null;failed=false;texts.clear();}
    start();
  }
  /* The history did not open either: they stay in localStorage. */
  function start() {answer();tell(KEYS.filter(key=>get(key)!==null));}

  /* The return of a backup and the change of person write everything in one go: these go in the same transaction of the games, and out of the
     record that puts localStorage right after a fall. With them there, it would try to put megabytes where they do not fit. */
  const split=values=>{const at=big=>Object.fromEntries(Object.entries(values).filter(([key])=>home(key)===big));return [at(false),at(true)];};
  const apply=(state,values)=>put(state,Object.entries(values).filter(([key])=>home(key)));
  async function again(keys=KEYS) {
    if (!database) return;
    const seen=new Map(turns), found=await readAll();
    keys=keys.filter(key=>turns.get(key)===seen.get(key)); // written here meanwhile: what was read is already of the past
    for (const key of keys) if (found.has(key)) texts.set(key,found.get(key));else texts.delete(key);
    tell(keys);
  }
  if (channel) channel.onmessage=event=>{if (Array.isArray(event.data)) void settled().then(()=>again(event.data.filter(key=>KEYS.includes(key)))).catch(()=>{});}; // another tab
  return Object.freeze({get,set,home,ready,settled,safe:()=>!failed,open,start,split,apply,again});
})();
window.bigSaved=bigSaved; // the course opens in a frame, and uses the one of the app
