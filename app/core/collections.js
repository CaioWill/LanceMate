/* SPDX-License-Identifier: AGPL-3.0-only */
const installedCollections=new Map();
const COLLECTION_STORAGE="lcCollection:";
let activeCollectionDownload=null;
let collectionNotice=null;
const fullText=(text,max)=>typeof text==="string"&&text.trim().length>0&&text.length<=max;
const collectionBytes=n=>n<1e6?Math.max(1,Math.round(n/1000)).toLocaleString(uiLanguage)+" KB":(n/1e6).toLocaleString(uiLanguage,{maximumFractionDigits:1})+" MB";
const collectionProgressLabel=(received,total)=>uiText("{received} de {total}",{
  received:collectionBytes(received),total:collectionBytes(total)
});

function collectionPuzzle(item) {
  if (!record(item)||typeof item.id!=="string"||!/^[A-Za-z0-9]{5}$/.test(item.id)||
      !fullText(item.fen,110)||!Number.isInteger(item.rating)||item.rating<100||item.rating>4000||
      !Object.hasOwnProperty.call(PUZZLE_THEMES,item.theme)||!Array.isArray(item.moves)||
      ![1,3,5,7].includes(item.moves.length)) throw new Error("Puzzle inválido.");
  const board=fenPosition(item.fen);
  for (const uci of item.moves) {
    if (typeof uci!=="string"||!/^[a-h][1-8][a-h][1-8][nbrq]?$/.test(uci)||
        !board.moves({verbose:true}).some(move=>moveCode(move)===uci)||!board.move(U(uci))) {
      throw new Error("A solução contém um lance ilegal.");
    }
  }
  if (item.theme==="mate"&&!board.in_checkmate()) throw new Error("O puzzle de mate não termina em mate.");
  let tree=null;
  for (let index=item.moves.length-1;index>=0;index-=2) {
    tree={[item.moves[index]]:tree?[item.moves[index+1],tree]:null};
  }
  return [item.id,item.fen,item.rating,(item.moves.length+1)/2,tree,item.theme];
}

function collectionGame(item,prefix) {
  if (!record(item)||typeof item.id!=="string"||!/^[a-z0-9-]{3,65}$/.test(item.id)||
      !fullText(item.name,100)||!fullText(item.event,100)||!fullText(item.theme,100)||
      !["1–0","0–1","½–½","*"].includes(item.result)||!fullText(item.source,160)||
      !/^https:\/\/[^\s<>]+$/u.test(item.source)||!Array.isArray(item.moves)||!item.moves.length||item.moves.length>400||
      !Array.isArray(item.chapters)||!item.chapters.length||item.chapters.length>30) {
    throw new Error("Partida comentada inválida.");
  }
  const url=new URL(item.source);
  if (url.username||url.password||url.protocol!=="https:") throw new Error("Fonte da partida inválida.");
  const board=validatedRecordMoves(item.moves);
  if (board.in_checkmate()&&item.result!==(board.turn()==="b"?"1–0":"0–1")) throw new Error("Resultado incompatível com o mate.");
  const chapters=[];
  for (const chapter of item.chapters) {
    const previous=chapters.at(-1)?.ply??-1;
    if (!record(chapter)||!Number.isInteger(chapter.ply)||chapter.ply<=previous||chapter.ply>item.moves.length||
        !fullText(chapter.text,1200)) throw new Error("Capítulo inválido.");
    chapters.push({ply:chapter.ply,text:chapter.text});
  }
  if (chapters[0].ply!==0) throw new Error("Falta a introdução da partida.");
  const exercise=item.exercise;
  if (exercise!=null) {
    if (!record(exercise)||!Number.isInteger(exercise.ply)||exercise.ply<0||exercise.ply>=item.moves.length||
        !Array.isArray(exercise.moves)||exercise.moves.length<1||exercise.moves.length>12||
        !exercise.moves.every((move,index)=>move===item.moves[exercise.ply+index])||
        !["question","feedback","takeaway"].every(key=>fullText(exercise[key],700))||
        !Array.isArray(exercise.terms)||exercise.terms.length>8||
        !exercise.terms.every(term=>Object.hasOwnProperty.call(LIBRARY_TERMS,term))) {
      throw new Error("Exercício da partida inválido.");
    }
  }
  const notes=Object.fromEntries(chapters.map(chapter=>[chapter.ply,chapter.text]));
  return {id:prefix+"/"+item.id,name:item.name,event:item.event,theme:item.theme,result:item.result,source:url.href,
    moves:item.moves,notes,chapters,exercise};
}

async function verifyCollection(spec,bytes) {
  if (bytes.byteLength!==spec.bytes||bytes.byteLength>512*1024) throw new Error("O tamanho da coleção não confere.");
  if (!crypto.subtle) throw new Error("Use uma origem HTTPS ou localhost para verificar a coleção.");
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
  const actual=Array.from(digest,byte=>byte.toString(16).padStart(2,"0")).join("");
  if (actual!==spec.sha256) throw new Error("A verificação SHA-256 falhou.");
  const text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
  const parsed=JSON.parse(text);
  if (!record(parsed)||parsed.format!==1||
      !["id","license","type","title"].every(key=>parsed[key]===spec[key])||
      !Array.isArray(parsed.items)||!parsed.items.length||
      parsed.items.length>(spec.type==="puzzles"?300:25)||
      new Set(parsed.items.map(item=>item?.id)).size!==parsed.items.length) throw new Error("Formato da coleção inválido.");
  const items=spec.type==="puzzles"?parsed.items.map(collectionPuzzle):parsed.items.map(item=>collectionGame(item,spec.id));
  return {text,items,type:spec.type};
}

async function restoreCollections() {
  for (const spec of COLLECTION_CATALOG) {
    try {
      const text=localStorage.getItem(COLLECTION_STORAGE+spec.id);
      if (text&&text.length<=spec.bytes) {
        installedCollections.set(spec.id,await verifyCollection(spec,new TextEncoder().encode(text)));
      }
    } catch (_) {
      // Keep invalid local data untouched. The user can replace it with a verified file.
    }
  }
  refreshCollectionView();
}

function collectionItems(type) {
  return [...installedCollections.values()].filter(pack=>pack.type===type).flatMap(pack=>pack.items);
}

function storeCollection(spec,pack) {
  localStorage.setItem(COLLECTION_STORAGE+spec.id,pack.text);
  installedCollections.set(spec.id,pack);
}

function refreshCollectionView() {
  if (tab==="aprender"&&["collections","puzzles","masters"].includes(learnSection)&&!puzzle&&!master) renderLearnMenu();
}

function collectionProgress(task,count) {
  task.received=count;
  const bar=$("#collectionProgress");
  if (activeCollectionDownload===task&&bar) {
    bar.value=count;
    $("#collectionProgressText").textContent=collectionProgressLabel(count,task.spec.bytes);
  }
}

async function acquireCollection(spec,file=null) {
  if (activeCollectionDownload) return;
  const task={spec,controller:new AbortController(),received:0,file:Boolean(file)};
  activeCollectionDownload=task;
  collectionNotice=null;
  refreshCollectionView();
  const timer=file?null:setTimeout(()=>task.controller.abort("timeout"),35000);
  const downloadError=window.LanceFiles?
    "Coleção indisponível na origem configurada. Você também pode instalar o arquivo do catálogo.":
    "Não foi possível baixar a coleção. Confira sua conexão ou instale o arquivo do catálogo.";
  try {
    let bytes;
    if (file) {
      if (file.size!==spec.bytes) throw new Error("O tamanho do arquivo não corresponde a esta coleção.");
      bytes=await file.arrayBuffer();
      collectionProgress(task,file.size);
    } else {
      const response=await fetch("./collections/"+spec.id+".json",{
        signal:task.controller.signal,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"
      }).catch(()=>{throw new Error(downloadError);});
      if (!response.ok||!response.body) throw new Error(downloadError);
      const reader=response.body.getReader();
      const buffer=new Uint8Array(spec.bytes);
      try {
        for (;;) {
          const {value,done}=await reader.read();
          if (done) break;
          if (task.received+value.byteLength>spec.bytes) throw new Error("O download excedeu o tamanho do catálogo.");
          buffer.set(value,task.received);
          collectionProgress(task,task.received+value.byteLength);
        }
      } finally {
        if (task.received!==spec.bytes) await reader.cancel().catch(()=>{});
        reader.releaseLock();
      }
      bytes=buffer.subarray(0,task.received);
    }
    const pack=await verifyCollection(spec,bytes);
    if (task.controller.signal.aborted) throw new Error("Transferência interrompida.");
    storeCollection(spec,pack);
    collectionNotice={message:"{collection} instalada e verificada.",title:spec.title};
  } catch (error) {
    const aborted=task.controller.signal.aborted;
    const message=aborted?(task.controller.signal.reason==="timeout"?"O download demorou demais.":"Download cancelado."):
      error.name==="QuotaExceededError"?"Sem espaço disponível para instalar a coleção.":
      errorKey(error,"Coleção indisponível.");
    collectionNotice={message};
  } finally {
    clearTimeout(timer);
    activeCollectionDownload=null;
    refreshCollectionView();
  }
}

function renderCollections(menu) {
  const {message,title}=collectionNotice||{};
  const notice=message?uiText(message,title?{collection:uiText(title)}:{}):"";
  const heading=document.createElement("header");heading.className="learnhead study-catalog-head";
  heading.innerHTML='<div><h1>'+uiText("Coleções")+'</h1><p class="lede">'+uiText("Instale puzzles e partidas comentadas para usar offline.")+'</p></div>';
  const back=menu.querySelector("#learnHome");learnBackIcon(back);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
  menu.insertAdjacentHTML("beforeend",'<p role="status" id="collectionNotice">'+
    escapeHTML(notice)+'</p><div id="collectionList"></div>');
  const list=menu.querySelector("#collectionList");
  for (const spec of COLLECTION_CATALOG) {
    const entry=document.createElement("article");
    entry.className="settings-card";
    const installed=installedCollections.has(spec.id);
    const running=activeCollectionDownload?.spec===spec?activeCollectionDownload:null;
    entry.dataset.collection=spec.id;
    entry.innerHTML='<h3>'+escapeHTML(uiText(spec.title))+'</h3><p>'+collectionBytes(spec.bytes)+(installed?" · "+uiText("Instalada"):"")+'</p>'+
      (running?'<progress id="collectionProgress" aria-label="'+uiText("Progresso da coleção")+'" max="'+spec.bytes+'" value="'+running.received+'"></progress>'+
        '<p id="collectionProgressText">'+collectionProgressLabel(running.received,spec.bytes)+'</p>'+
        (running.file?'':'<button data-collection-action="cancel">'+uiText("Cancelar download")+'</button>'):
        '<div class="row">'+(installed?
          '<button data-collection-action="open">'+uiText("Abrir")+'</button><button data-collection-action="remove">'+uiText("Remover coleção")+'</button>':
          '<button data-collection-action="download">'+uiText("Baixar")+'</button><button data-collection-action="import">'+uiText("Instalar arquivo")+'</button>'+
          '<input type="file" accept=".json,application/json" hidden>')+'</div>')+
      '<details><summary>'+uiText("Detalhes do arquivo")+'</summary><p>'+uiText("Licença")+": "+escapeHTML(spec.license)+'</p><code class="collection-digest">'+spec.sha256+'</code></details>';
    const run=(key,action)=>{
      const button=entry.querySelector('[data-collection-action="'+key+'"]');
      if (button) button.onclick=action;
    };
    run("download",()=>acquireCollection(spec));
    run("cancel",()=>activeCollectionDownload?.controller.abort("cancel"));
    run("import",()=>entry.querySelector("input").click());
    if (entry.querySelector("input")) entry.querySelector("input").onchange=event=>{
      const file=event.target.files?.[0];
      if (file) acquireCollection(spec,file);
    };
    run("open",()=>{
      if (spec.type==="puzzles") puzzleCollection=spec.id;
      else libraryTopic="all";
      openLearn(spec.type==="puzzles"?"puzzles":"masters");
    });
    run("remove",()=>{
      localStorage.removeItem(COLLECTION_STORAGE+spec.id);
      installedCollections.delete(spec.id);
      if (puzzleCollection===spec.id) puzzleCollection="all";
      collectionNotice={message:"Coleção removida. Seu progresso foi preservado."};
      refreshCollectionView();
    });
    if (activeCollectionDownload&&!running) entry.querySelectorAll("button").forEach(button=>button.disabled=true);
    list.append(entry);
    contentReportAction(entry,()=>tab==="aprender"&&learnSection==="collections"&&entry.isConnected?crContext("complement",spec.id,"catalog",{version:spec.sha256,origin:"third-party"}):null);
  }
}
