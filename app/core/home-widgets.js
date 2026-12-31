/* SPDX-License-Identifier: AGPL-3.0-only */
/* The widgets on the home screen of Android. They are drawn by the phone and never open a page: here the app only
 * leaves what they show, already in words, each time it changes. Outside Android nothing of this runs. */
const homeWidgets=(()=>{
  const KEY="lcNextStep",bridge=()=>window.LanceNotify;
  let told="",timer=0;
  function tell() {
    clearTimeout(timer);timer=0;
    if (!bridge()?.widgetDays) return;
    const {last,lastRun,best,lastWeek,since}=studyDays.state(),steps=readSaved(KEY,null);
    const text=JSON.stringify({last,run:lastRun,best,week:lastWeek,since,next:String((record(steps)&&steps[appShell.course()])||"")});
    if (text!==told&&bridge().widgetDays(text)) told=text;
  }
  const soon=()=>{timer||=setTimeout(tell,400);};
  /* course: "chess" or "english". The step stays for when the app is closed. */
  function next(course,text) {
    const steps=readSaved(KEY,null),value=String(text||"").replace(/\s+/g," ").trim().slice(0,90);
    if (record(steps)&&steps[course]===value) return soon();
    try {writeSaved(KEY,{...(record(steps)?steps:{}),[course]:value});} catch (_) {}
    soon();
  }
  /* The Administration: quantities only, and only the ones the panel gave to this person. An area that is not theirs does not travel. */
  function admin(user,found,confirmed) {
    const numbers=Object.fromEntries(["content","ideas","seals","money"].filter(name=>Number.isSafeInteger(found?.[name])&&found[name]>=0).map(name=>[name,found[name]]));
    // confirmed: when the code of the authenticator was accepted. The widget keeps the numbers for one day from then.
    if (user&&confirmed>0) bridge()?.widgetAdmin?.(JSON.stringify({user,confirmed,...numbers}));
  }
  const adminOffline=user=>{if (user) bridge()?.widgetAdmin?.(JSON.stringify({user,offline:true}));};
  /* Who belongs to the team,adminOffline, or "" for nobody: signed out, another account, or out of the team. The numbers go away with it. */
  const team=user=>bridge()?.widgetAdminFor?.(user||"");
  /* The puzzle of the day. Two weeks are prepared at a time, only while the widget is on the home screen: positions of the level of
     the person that they have not solved, and the pieces and the board they chose, as pictures. */
  const DAILY="lcDailyPuzzles",AHEAD=14,LETTERS="KQRBNPkqrbnp";
  const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5;};
  const look=()=>[prefs.pieces,prefs.board,ownLook.key(prefs.pieces,prefs.board)].filter(Boolean).join("/").slice(0,120);
  async function picture(letter) {
    const holder=document.createElement("div");renderPiece(holder,letter<"a"?"w":"b",letter.toLowerCase(),prefs.pieces==="lm-original"?"atelier":prefs.pieces);
    const image=holder.querySelector("img");if (!image) throw new Error("piece");
    await image.decode();
    const canvas=document.createElement("canvas");canvas.width=canvas.height=88;canvas.getContext("2d").drawImage(image,0,0,88,88);
    return canvas.toDataURL("image/png").split(",")[1];
  }
  /* The one the widget shows today, or nothing. */
  async function drawn() {
    const saved=readSaved(DAILY,null),[band,id]=record(saved)&&saved.list?.[today()-saved.from]||[];
    return id?(await loadPuzzleBand(band)).get(id):null;
  }
  let preparing=null;
  const puzzles=()=>preparing??=prepare().catch(()=>false).finally(()=>{preparing=null;});
  async function prepare() {
    const wanted=bridge()?.widgetPuzzleWanted?.();if (!wanted) return false;
    const [until,...rest]=wanted.split(" "),day=today(),style=look(),saved=readSaved(DAILY,null);
    if (Number(until)>=day+3&&rest.join(" ")===style&&record(saved)&&saved.from<=day) return true;
    const progress=puzzleProgress(),rating=Math.max(700,Math.min(2200,Number(progress.rating)||900)),band=puzzleRatingBand(rating),entries=await loadPuzzleBand(band);
    const open=[...entries.values()].filter(entry=>entry.length>3&&!puzzleResult(progress,entry[0])),list=open.length>=AHEAD?open:[...entries.values()];
    const step=Math.max(1,Math.floor(list.length/AHEAD)),fresh=Array.from({length:AHEAD},(_,i)=>list[(day*31+i*step)%list.length]);
    // The puzzle of today does not change in the middle of the day.
    const now=await drawn(),kept=now&&saved.list[day-saved.from][0],chosen=now?[now,...fresh.filter(entry=>entry[0]!==now[0])].slice(0,AHEAD):fresh;
    const colors=BOARD_PALETTES.find(item=>item.id===prefs.board),hex=value=>/^#[0-9a-f]{6}$/i.test(value||"")?value:null;
    const pieces={};for (const letter of LETTERS) pieces[letter]=await picture(letter);
    if (!bridge().widgetPuzzle(JSON.stringify({from:day,look:style,light:hex(colors?.light)||"#F1F0E2",dark:hex(colors?.dark)||"#6F9272",boards:chosen.map(entry=>entry[1].split(" ").slice(0,2).join(" ")),pieces}))) return false;
    writeSaved(DAILY,{from:day,list:chosen.map(entry=>[entry===now?kept:band,entry[0]])}); // each one with its own level
    return true;
  }
  async function openPuzzle() {
    // The one drawn on the widget comes first; a new list is only made after it was found, or when there is none for today.
    let entry=await drawn();
    if (entry) void puzzles();
    else if (await puzzles()) entry=await drawn();
    if (!entry) return openShellDestination("aprender");
    contextualDirectActivity(()=>{openLearn("puzzles");startPuzzleEntry(entry);});
  }
  /* The screen of that person, one tap away from the call: a touch by mistake must not open the microphone. */
  function call(person) {
    openShellDestination("english","explorar");
    appShell.whenReady(course=>course.call(person));
  }
  function go(what) {
    if (/^widgetcall[a-z]+$/.test(what)) confirmExit(()=>call(what.slice(10)));
    if (what==="widgetpuzzle") confirmExit(()=>void openPuzzle().catch(()=>openShellDestination("aprender")));
    // The same way in as always: the server says who may enter, and the panel asks for the code.
    if (what==="widgetadmin") void adminFindEntry().then(()=>{if (adminAccess.factors.length) openShellDestination("admin"); else openShellDestination("more");});
    if (what==="widgetgo") openShellDestination(appShell.course()==="english"?"english":"aprender"); // asks first when a game is open
  }
  window.addEventListener("study-days",soon);
  document.addEventListener("visibilitychange",()=>{if (document.hidden) {tell();void puzzles();} else soon();}); // the course may have changed
  soon();
  return {next,go,admin,adminOffline,team};
})();
