/* SPDX-License-Identifier: AGPL-3.0-only */
// The screen stays on while somebody is thinking: a running clock, a game in progress or a book page.
// On Android the app asks the system directly; elsewhere the browser's own lock is used when it exists.
// Without a clock it gives up after ten minutes without a touch, so a forgotten phone still sleeps.
"use strict";
const screenAwake=(()=>{
  const IDLE=600000,reasons=new Map();
  let on=false,lock=null,asking=false,touched=Date.now();
  const wanted=()=>!document.hidden&&[...reasons.values()].some(idle=>!idle||Date.now()-touched<IDLE);
  async function apply(){
    const want=wanted();
    if(window.LanceFiles?.keepScreenOn){
      if(want!==on){on=want;try{LanceFiles.keepScreenOn(want);}catch(_){}}
      return;
    }
    if(!want){const old=lock;lock=null;on=false;await old?.release().catch(()=>{});return;}
    if(asking||lock||!navigator.wakeLock)return;
    asking=true;
    try{
      const mine=await navigator.wakeLock.request("screen");
      if(!wanted())await mine.release();
      else{lock=mine;on=true;mine.addEventListener("release",()=>{if(lock===mine){lock=null;on=false;}},{once:true});}
    }catch(_){/* The game goes on when the system declines. */}
    finally{asking=false;}
  }
  function set(name,value,{idle=false}={}){
    if(value)reasons.set(name,idle);else reasons.delete(name);
    void apply();
  }
  // Read from the state of the app, so leaving, pausing or finishing always gives the screen back.
  function update(){
    const boards=onlineRoom.simultaneous,online=tab==="online"&&(onlineRoom.room?.status==="playing"||Boolean(boards?.some(board=>board.room?.status==="playing")));
    const training=tab==="arena"&&Boolean(arena.session?.boards.some(board=>!board.end));
    set("match",gameInProgress(),{idle:!clock});
    set("online",online);
    set("arena",training,{idle:true});
    set("house",lanHouse.open,{idle:true}); // the others need this phone awake; ten minutes without a touch and it rests
    set("book",tab==="aprender"&&Boolean(master),{idle:true});
  }
  for(const name of ["pointerdown","keydown"])window.addEventListener(name,()=>{touched=Date.now();if(reasons.size&&!on)void apply();},{capture:true,passive:true});
  document.addEventListener("visibilitychange",()=>void apply());
  setInterval(()=>{if(reasons.size)void apply();},30000);
  return {set,update,get on(){return on;},get reasons(){return [...reasons.keys()].sort();}};
})();
