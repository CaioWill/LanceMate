/* SPDX-License-Identifier: AGPL-3.0-only */
// The local match in progress, kept on this device at every move. Closing the app is never a defeat:
// the match waits, with the clock stopped, until the player continues it or chooses to abandon it.
// Online games are not kept here, because the server owns them.
"use strict";
Object.assign(UI_MESSAGES,{
  "Partida em andamento":["Game in progress","Partida en curso"],
  "Sala esperando o outro jogador":["Room waiting for the other player","Sala esperando al otro jugador"],"Se a pessoa entrar, o app avisa você.":["If they join, the app tells you.","Si la persona entra, la app te avisa."],"Voltar à sala":["Back to the room","Volver a la sala"],
  "Partida online aberta":["Online game open","Partida en línea abierta"],
  "O relógio dela não para enquanto você está fora.":["Its clock does not stop while you are away.","Su reloj no se detiene mientras no estás."],
  "Continuar partida":["Continue game","Continuar partida"],
  "Contra {name}":["Against {name}","Contra {name}"],
  "Lance {number}":["Move {number}","Jugada {number}"],
  "O relógio fica parado até você continuar.":["The clock is stopped until you continue.","El reloj queda parado hasta que continúes."],
  "Continuar depois":["Continue later","Continuar después"],
  "Sair da partida?":["Leave the game?","¿Salir de la partida?"],
  "Você pode continuar depois: ela fica guardada com o relógio parado.":["You can continue later: it is kept with the clock stopped.","Puedes continuar después: queda guardada con el reloj parado."],
  "Se você abandonar, a partida conta como derrota e seu rating cai {points} pontos.":["If you abandon it, the game counts as a loss and your rating drops {points} points.","Si abandonas, la partida cuenta como derrota y tu rating baja {points} puntos."],
  "Se você abandonar, a partida conta como derrota e seu rating cai 1 ponto.":["If you abandon it, the game counts as a loss and your rating drops 1 point.","Si abandonas, la partida cuenta como derrota y tu rating baja 1 punto."],
  "Se você abandonar, esta partida conta como derrota.":["If you abandon it, this game counts as a loss.","Si abandonas, esta partida cuenta como derrota."],
  "Se você abandonar, ela vai para o histórico como abandono.":["If you abandon it, it goes to the history as abandoned.","Si abandonas, va al historial como abandonada."],
  "Se você abandonar, ela não entra no histórico.":["If you abandon it, it does not go to the history.","Si abandonas, no entra en el historial."],
  "Você já tem uma partida em andamento":["You already have a game in progress","Ya tienes una partida en curso"],
  "Abandonar e começar outra":["Abandon and start another","Abandonar y empezar otra"],
  "A partida diagnóstica parou porque o app fechou. Ela não conta e você pode fazer outra quando quiser.":["The diagnostic game stopped because the app closed. It does not count and you can play another whenever you like.","La partida diagnóstica se detuvo porque la app se cerró. No cuenta y puedes hacer otra cuando quieras."],
  "Não deu para reabrir a última partida. Seu rating não mudou.":["The last game could not be reopened. Your rating has not changed.","No se pudo reabrir la última partida. Tu rating no ha cambiado."],
  "Entendi":["Got it","Entendido"]
});
const openMatch=(()=>{
  const KEY="lcOpenMatch",MODES=["bot","fixed","mirror","2p","historical","diagnostic"];
  // `waiting` is the match found at startup; `live` is the id of the one on the board.
  let waiting=null,live=null,signature="",stored=0,failed=false,notice="",release=null,owner=false;
  const pack=(_,value)=>value instanceof Map?{$map:[...value]}:value instanceof Set?{$set:[...value]}:value;
  const unpack=(_,value)=>value&&Array.isArray(value.$map)?new Map(value.$map):value&&Array.isArray(value.$set)?new Set(value.$set):value;
  const parse=text=>text===null||text===undefined?null:JSON.parse(text,unpack);
  const read=()=>parse(localStorage.getItem(KEY));
  // Two copies. localStorage is written at once but reaches the disk seconds later; the small database
  // reaches it right away and is what survives when the system kills the app. The newest one is used.
  let moment=0,database=null,queue=Promise.resolve();
  const base=()=>database??=new Promise((done,fail)=>{const open=indexedDB.open("lancemate-open-match",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("match");open.onsuccess=()=>done(open.result);open.onerror=()=>fail(open.error);});
  const stamp=()=>moment=Math.max(Date.now(),moment+1);
  const second=text=>{const at=moment;queue=queue.then(async()=>{const db=await base();await new Promise((done,fail)=>{const work=db.transaction("match","readwrite");
    work.objectStore("match").put({at,text},"open");work.oncomplete=done;work.onabort=()=>fail(work.error);});if(text!==null&&at===moment)failed=false;}).catch(()=>{});return queue;};
  const write=value=>{const text=JSON.stringify({...value,at:stamp(),person:accountPeople.here()},pack);try{localStorage.setItem(KEY,text);failed=false;}catch(_){failed=true;}void second(text);};
  const erase=()=>{stamp();try{localStorage.removeItem(KEY);}catch(_){}void second(null);};
  async function newest(){
    const quick=localStorage.getItem(KEY);
    let kept;try{const db=await base();kept=await new Promise((done,fail)=>{const ask=db.transaction("match").objectStore("match").get("open");ask.onsuccess=()=>done(ask.result);ask.onerror=()=>fail(ask.error);});}catch(_){}
    if(!kept)return parse(quick);
    // The second copy may be of another person of this device.
    let whose="";try{whose=JSON.parse(kept.text)?.person??"";}catch(_){}
    if(kept.text!==null&&whose!==accountPeople.here())return parse(quick);
    moment=Math.max(moment,Number(kept.at)||0);
    let at=-1;if(quick!==null)try{at=JSON.parse(quick).at;if(!Number.isFinite(at))at=Infinity;}catch(_){at=Infinity;}
    return parse(at>kept.at?quick:kept.text);
  }
  const identifier=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,"0")).join("");
  // Two windows of the same browser never share one match: only the holder of the lock keeps or shows it.
  // The others wait their turn, which also covers a page still closing during a reload.
  function hold(){
    if(owner||!navigator.locks)return Promise.resolve(owner=true);
    return new Promise(done=>navigator.locks.request("lancemate-open-match",()=>new Promise(end=>{
      release=end;done(owner=true);
    })).catch(()=>done(owner=true)));
  }
  function valid(record){
    const {bs}=record??{};
    if(record?.v!==1||!/^[0-9a-f]{32}$/.test(record.id)||!Array.isArray(record.moves)||record.moves.length>2000||!MODES.includes(record.mode)||
       !Array.isArray(record.time)||record.time.length!==2||!record.time.every(value=>Number.isFinite(value)&&value>=0&&value<=600))return false;
    const board=validatedRecordMoves(record.moves);
    if(board.fen()!==record.fen||board.game_over())return false;
    if(record.mode!=="2p"&&(!bs||!["w","b"].includes(bs.c)||!Number.isFinite(bs.br)))return false;
    if(record.mode==="fixed"&&!BOT_LEVELS.some(level=>level.id===record.level))return false;
    return !record.time[0]||Boolean(record.left)&&Object.values(record.left).every(value=>Number.isFinite(value)&&value>0)&&
      (record.mode==="2p"?["w","b"]:[bs.c]).every(side=>Number.isFinite(record.left[side]));
  }
  function save(force=false){
    if(!gameInProgress()||!owner)return;
    if(!live){live=identifier();signature="";}
    const moves=g.history(),next=[live,moves.length,premove?.from,premove?.to,lock,exam?.missed?1:0,exam?.saving?1:0,BS.engine].join();
    if(!force&&next===signature&&Date.now()-stored<5000)return;
    signature=next;stored=Date.now();
    const {tutorOrigin,...training}=exam??{};
    write({v:1,id:live,mode,level:mode==="fixed"?activeLevel.id:undefined,moves,fen:g.fen(),time:timeChoice.slice(0,2),
      left:clock?Object.fromEntries(Object.keys(clock.left).map(side=>[side,Math.round(currentTime(side))])):undefined,
      bs:botMode()?{br:BS.br,c:BS.c,engine:BS.engine,profile:BS.profile??undefined,assessment:BS.assessment}:undefined,
      coached:coach.on||undefined,premove:premove&&{from:premove.from,to:premove.to,promotion:premove.promotion,plies:premove.plies},
      exam:exam?training:undefined,recognition:recognitionKeep()});
  }
  // The finished game stays here until the history confirms it, so a kill in between neither loses nor repeats it.
  function finish(game){
    if(!live)return drop();
    game.match=live;
    write({v:1,id:live,done:game});
    live=null;signature="";
  }
  function drop(){if(signature==="void")erase();signature="";}
  function beat(){if(Date.now()-stored>=5000)save(true);}
  function clear(id=live){
    try{const record=read();if(record&&record.id!==id&&!record.diagnosticStopped)return;}catch(_){}
    erase();
    if(id===live)live=null;
  }
  function ended(){if(!gameInProgress()){live=null;drop();}}
  async function start(){
    try{
      if(!await hold())return;
      const record=await newest();
      if(!record)return;
      // This window got its turn while playing its own game: the other match stays where it is.
      if(gameInProgress()&&!live){owner=false;release?.();return;}
      if(record.diagnosticStopped){notice="A partida diagnóstica parou porque o app fechou. Ela não conta e você pode fazer outra quando quiser.";erase();return;}
      await historyReady;
      if(H.some(game=>game.match&&game.match===record.id)){erase();return;}
      if(record.done){
        validatedRecordMoves(record.done.mv,record.done.initialFen);
        await addHistoryGame(record.done);
        if(Number.isFinite(record.done.ratingAfter?.me)){RT=record.done.ratingAfter;localStorage.setItem("lcr",JSON.stringify(RT));}
        erase();return;
      }
      if(!valid(record))throw new Error("record");
      if(!gameInProgress())waiting=record;
    }catch(_){erase();waiting=null;notice="Não deu para reabrir a última partida. Seu rating não mudou.";}
    finally{place();}
  }
  function resume(){
    const record=waiting;
    if(!record)return false;
    waiting=null;
    if(tab!=="jogar")selectTab("jogar");
    closePlayConfigDialog();clearPremove();
    mode=record.mode;timeChoice=record.time.slice();
    if(mode==="fixed")activeLevel=BOT_LEVELS.find(level=>level.id===record.level);
    g=validatedRecordMoves(record.moves);
    exam=record.exam??null;
    TK++;sel=null;hint=null;arrows=[];lock=false;gameSaved=false;AN=null;pen=false;pf=null;matchOpen=true;$("#pen").classList.remove("on");$("#gameScore").open=gameScoreOpens();
    BS=record.bs?{...record.bs}:BS;
    live=record.id;signature="";coach.on=record.coached===true;coach.warned=coach.back=0;
    recognitionResume(record.recognition,record.moves.length);
    flip=botMode()&&BS.c==="b";keyboardSquare=flip?"e7":"e2";
    startClock();
    if(clock){clock.left={...record.left};clock.side=Number.isFinite(clock.left[g.turn()])?g.turn():null;clock.stamp=performance.now();}
    if(record.premove&&botMode()&&g.turn()!==BS.c&&premoveContext())premove={...premoveContext(),...record.premove};
    if(botMode()&&g.turn()!==BS.c)void respondBot();
    else{st();draw();}
    $("#appMain").scrollTop=0;
    $('#board [tabindex="0"]')?.focus({preventScroll:true});
    return true;
  }
  // Leaving on purpose keeps the match exactly like closing the app does.
  const canWait=()=>gameInProgress()&&Boolean(live)&&owner&&!failed&&!exam&&!studyReturn&&["bot","fixed","mirror","2p"].includes(mode)&&g.history().length>0;
  function wait(){
    if(!canWait())return false;
    save(true);
    let record;try{record=read();}catch(_){}
    if(!record||record.id!==live||!valid(record))return false;
    stopClock();clearPremove();TK++;lock=false;sel=null;hint=null;
    waiting=record;live=null;signature="";matchOpen=false;coach.on=false;
    return true;
  }
  function abandon(){
    if(!waiting)return;
    const quiet=waiting;
    // Same path as leaving a game on the board, without drawing the board in between.
    waiting=null;
    const previous=tab;tab="jogar";
    mode=quiet.mode;timeChoice=quiet.time.slice();if(mode==="fixed")activeLevel=BOT_LEVELS.find(level=>level.id===quiet.level);
    g=validatedRecordMoves(quiet.moves);exam=quiet.exam??null;BS=quiet.bs?{...quiet.bs}:BS;live=quiet.id;gameSaved=false;outcome=null;clock=null;matchOpen=true;recognitionResume(null);
    recordAbandonment();
    matchOpen=false;exam=null;outcome=null;tab=previous;g=new Chess();
    if(quiet.mode==="historical")erase();
    ended();
  }
  // Every way of starting a local game asks here first.
  function blocks(action){
    if(!waiting)return false;
    const record=waiting,dialog=document.createElement("dialog");dialog.id="openMatchDialog";dialog.setAttribute("aria-labelledby","openMatchDialogTitle");
    dialog.innerHTML='<h2 id="openMatchDialogTitle">'+uiText("Você já tem uma partida em andamento")+'</h2><p>'+escapeHTML(summary(record))+'</p><p>'+uiText(consequence(record))+'</p>'+
      '<div class="leave-actions"><button type="button" data-open-match="resume" autofocus>'+uiText("Continuar partida")+'</button><button type="button" data-open-match="replace">'+uiText("Abandonar e começar outra")+
      '</button><button type="button" data-open-match="back">'+uiText("Voltar")+'</button></div>';
    dialog.onclose=()=>dialog.remove();
    dialog.onclick=event=>{
      const choice=event.target.closest("[data-open-match]")?.dataset.openMatch;if(!choice)return;
      dialog.close();
      if(choice==="resume")resume();
      else if(choice==="replace"){abandon();action();}
    };
    document.body.append(dialog);dialog.showModal();return true;
  }
  const opponent=record=>record.mode==="2p"?uiText("Dois jogadores"):uiText("Contra {name}",{name:record.mode==="fixed"?BOT_LEVELS.find(level=>level.id===record.level).name:modeTitle(record.mode,true)});
  const summary=record=>[opponent(record),uiText("Lance {number}",{number:Math.floor(record.moves.length/2)+1}),
    record.bs?uiText(record.bs.c==="w"?"Você joga de brancas":"Você joga de pretas"):""].filter(Boolean).join(" · ");
  const consequence=record=>record.mode==="historical"?"Se você abandonar, ela não entra no histórico.":record.mode==="bot"&&!record.exam?"Se você abandonar, esta partida conta como derrota.":"Se você abandonar, ela vai para o histórico como abandono.";
  function clocks(record){
    if(!record.time[0])return "";
    const side=record.bs?.c;
    return side?formatTime(record.left[side]):uiText("Brancas")+" "+formatTime(record.left.w)+" · "+uiText("Pretas")+" "+formatTime(record.left.b);
  }
  // One card, moved to the top of the two places where the player begins.
  function place(){
    let card=$("#openMatch");
    const host=tab==="jogar"&&!matchOpen?$("#playSetup"):tab==="aprender"&&learnSection==="home"&&!puzzle&&!master&&!studio?$("#learnMenu"):null;
    if(!host||host.hidden||document.body.dataset.entry||!waiting&&!notice&&!roomWaits()){card?.remove();return;}
    const online=roomWaits(); // its clock runs at the server: it comes before a game that waits
    const guest=online&&onlineRoom.room?.status==="waiting"; // nobody came in yet: no clock runs
    const state=[online,guest,waiting?.id,waiting?.moves.length,notice,uiLanguage,host.id].join();
    if(card?.dataset.state===state&&card.nextElementSibling===host)return;
    if(!card){card=document.createElement("section");card.id="openMatch";card.setAttribute("aria-labelledby","openMatchTitle");}
    card.dataset.state=state;
    card.innerHTML=online?'<h2 id="openMatchTitle">'+uiText(guest?"Sala esperando o outro jogador":"Partida online aberta")+'</h2><p>'+uiText(guest?"Se a pessoa entrar, o app avisa você.":"O relógio dela não para enquanto você está fora.")+'</p>'+
      '<div class="open-match-actions"><button type="button" class="primary" data-open-match="online">'+uiText(guest?"Voltar à sala":"Voltar à partida")+'</button></div>':waiting?'<h2 id="openMatchTitle">'+uiText("Partida em andamento")+'</h2><p>'+escapeHTML(summary(waiting))+'</p>'+
      (clocks(waiting)?'<p class="open-match-clock"><strong>'+clocks(waiting)+'</strong><span>'+uiText("O relógio fica parado até você continuar.")+'</span></p>':"")+
      '<div class="open-match-actions"><button type="button" class="primary" data-open-match="resume">'+uiText("Continuar partida")+'</button><button type="button" data-open-match="abandon">'+uiText("Abandonar")+'</button></div>':
      '<p id="openMatchTitle" role="status">'+uiText(notice)+'</p><div class="open-match-actions"><button type="button" data-open-match="dismiss">'+uiText("Entendi")+'</button></div>';
    card.onclick=event=>{
      const choice=event.target.closest("[data-open-match]")?.dataset.openMatch;
      if(choice==="online")selectTab("online",{network:"online"});
      if(choice==="resume")resume();
      if(choice==="dismiss"){notice="";place();}
      if(choice==="abandon"){
        const dialog=$("#leaveDialog");if(dialog.open)return;
        const text=dialog.querySelector("p"),usual=text.textContent;text.textContent=uiText(consequence(waiting));
        $("#leaveTitle").textContent=uiText("Abandonar a partida?");$("#pauseLeave").hidden=true;
        $("#confirmLeave").onclick=()=>{dialog.close();abandon();draw();$("#playSetup .play-title, #learnMenu h1")?.focus?.({preventScroll:true});};
        $("#cancelLeave").onclick=()=>dialog.close();
        dialog.addEventListener("close",()=>{text.textContent=usual;},{once:true});
        dialog.showModal();$("#cancelLeave").focus();
      }
    };
    host.before(card);
  }
  // A closed or hidden app does not spend anybody's time.
  function pause(){
    if(!gameInProgress())return save(true);
    if(clock?.side){clock.left[clock.side]=currentTime(clock.side);clock.paused=true;clock.side=null;}
    save(true);
  }
  function unpause(){
    if(document.hidden||!clock?.paused)return;
    clock.paused=false;
    if(gameInProgress()&&Number.isFinite(clock.left[g.turn()])){clock.side=g.turn();clock.stamp=performance.now();}
    updateClockRows();
  }
  function kept(){return Boolean(live)&&owner&&!failed;}
  function refresh(){if(gameInProgress()){waiting=null;notice="";save();if(document.hidden&&clock?.side)pause();}else ended();place();}
  return {start,save,beat,finish,clear,blocks,refresh,pause,unpause,kept,resume,canWait,wait,get waiting(){return waiting;},stop(){release?.();release=null;owner=false;}};
})();
