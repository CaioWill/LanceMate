/* SPDX-License-Identifier: AGPL-3.0-only */
// "Importar do Lichess ou Chess.com": the public games of one player on Lichess or Chess.com, by username.
// Only on tap, no password, one request at a time. What arrives is PGN text and follows the same
// checked path as a PGN file, so a repeated game is recognised there.
"use strict";
Object.assign(UI_MESSAGES,{
  "Importar do Lichess ou Chess.com":["Import from Lichess or Chess.com","Importar de Lichess o Chess.com"],"Importar partidas":["Import games","Importar partidas"],"Lichess, Chess.com ou arquivo PGN":["Lichess, Chess.com or a PGN file","Lichess, Chess.com o archivo PGN"],"Minha evolução":["My progress","Mi evolución"],"Resultados e temas dos meus erros":["Results and themes of my mistakes","Resultados y temas de mis errores"],"Pesquisar no histórico":["Search the history","Buscar en el historial"],
  "Traga suas partidas do Lichess ou do Chess.com. Basta o nome de usuário, sem senha.":["Bring your games from Lichess or Chess.com. Only the username is needed, no password.","Trae tus partidas de Lichess o Chess.com. Solo hace falta el nombre de usuario, sin contraseña."],
  "Onde você joga":["Where you play","Dónde juegas"],
  "Nome de usuário no site":["Username on the site","Nombre de usuario en el sitio"],
  "Quantas partidas":["How many games","Cuántas partidas"],
  "De quando":["From when","De cuándo"],
  "Último mês":["Last month","Último mes"],
  "Últimos 3 meses":["Last 3 months","Últimos 3 meses"],
  "Último ano":["Last year","Último año"],
  "Qualquer data":["Any date","Cualquier fecha"],
  "Usar no meu treino":["Use in my training","Usar en mi entrenamiento"],
  "O tutor e Meus erros passam a contar estas partidas depois da análise.":["The tutor and My mistakes count these games after the analysis.","El tutor y Mis errores cuentan estas partidas después del análisis."],
  "Buscar partidas":["Find games","Buscar partidas"],
  "Escreva o nome de usuário como aparece no site.":["Type the username as it appears on the site.","Escribe el nombre de usuario como aparece en el sitio."],
  "Procurando em {site}…":["Looking on {site}…","Buscando en {site}…"],
  "Procurando em {site}… {count} encontradas":["Looking on {site}… {count} found","Buscando en {site}… {count} encontradas"],
  "Ninguém com esse nome em {site}. Confira se escreveu certo.":["Nobody with that name on {site}. Check the spelling.","Nadie con ese nombre en {site}. Comprueba si está bien escrito."],
  "{site} pediu uma pausa. Tente de novo daqui a um minuto.":["{site} asked for a pause. Try again in a minute.","{site} pidió una pausa. Inténtalo de nuevo en un minuto."],
  "Não deu para falar com {site}. Confira a internet e tente de novo.":["Could not reach {site}. Check the internet and try again.","No se pudo contactar con {site}. Revisa internet e inténtalo de nuevo."],
  "Nenhuma partida nesse período.":["No games in that period.","Ninguna partida en ese período."],
  "Busca cancelada. Nada foi adicionado.":["Search cancelled. Nothing was added.","Búsqueda cancelada. No se añadió nada."],
  "Não foi possível guardar as partidas.":["The games could not be saved.","No se pudieron guardar las partidas."],
  "Analisar estas partidas":["Analyse these games","Analizar estas partidas"],
  "Partidas novas: {count}.":["New games: {count}.","Partidas nuevas: {count}."],
  "Já estavam salvas: {count}.":["Already saved: {count}.","Ya estaban guardadas: {count}."],
  "Não deu para ler: {count}.":["Could not be read: {count}.","No se pudieron leer: {count}."]
});
const ONLINE_GAMES={
  lichess:{label:"Lichess",name:/^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/},
  chesscom:{label:"Chess.com",name:/^[A-Za-z0-9][A-Za-z0-9_-]{2,24}$/}
};
const ONLINE_GAMES_COUNTS=[10,30,50,100],ONLINE_GAMES_DAYS=[[30,"Último mês"],[90,"Últimos 3 meses"],[365,"Último ano"],[0,"Qualquer data"]];
const ONLINE_GAMES_LIMIT=16*1024*1024,onlineGamesPause={lichess:0,chesscom:0};

// The Android app reaches the two sites through its own closed list of addresses.
function onlineGamesAddress(site,name,rest){
  if(window.LanceFiles)return "./partidas/"+site+"/"+name+"/"+rest.join("/");
  if(site==="chesscom")return "https://api.chess.com/pub/player/"+name.toLowerCase()+"/games/"+rest.join("/");
  return "https://lichess.org/api/games/user/"+name+"?max="+rest[0]+(rest[1]>0?"&since="+rest[1]:"")+
    "&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&clocks=false&evals=false&opening=false";
}
async function onlineGamesRead(site,name,rest,signal,found){
  if(Date.now()<onlineGamesPause[site])throw new Error("busy");
  let response;
  try{
    response=await fetch(onlineGamesAddress(site,name,rest),{signal,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",
      ...(site==="lichess"?{headers:{Accept:"application/x-chess-pgn"}}:{})});
  }catch(error){if(signal.aborted)throw error;throw new Error("offline");}
  if(response.status===429){onlineGamesPause[site]=Date.now()+60000;throw new Error("busy");}
  if(response.status===404)throw new Error("missing");
  if(!response.ok||!response.body)throw new Error("offline");
  const reader=response.body.getReader(),decoder=new TextDecoder();let text="",size=0;
  try{
    for(;;){
      const {done,value}=await reader.read();if(done)break;
      size+=value.byteLength;if(size>ONLINE_GAMES_LIMIT){await reader.cancel();throw new Error("offline");}
      text+=decoder.decode(value,{stream:true});found?.(text);
    }
  }catch(error){if(signal.aborted)throw error;throw new Error("offline");}
  return text+decoder.decode();
}
const onlineGamesSplit=text=>text.split(/(?=^\[Event\s)/m).map(part=>part.trim()).filter(part=>part.startsWith("[Event"));
// Newest first, at most `max`, only ordinary chess.
async function onlineGamesFetch({site,name,max,days,signal,progress},now=Date.now()){
  const since=days?now-days*DAY:0;
  if(site==="lichess"){
    const text=await onlineGamesRead(site,name,[max,since],signal,part=>progress(part.split("[Event ").length-1));
    return onlineGamesSplit(text).slice(0,max);
  }
  let months;
  try{months=JSON.parse(await onlineGamesRead(site,name,["archives"],signal)).archives;}
  catch(error){throw error instanceof SyntaxError?new Error("offline"):error;}
  if(!Array.isArray(months))throw new Error("offline");
  const games=[];
  // The addresses in the answer are only read for their year and month; the request is always ours.
  for(const address of months.reverse()){
    const [,year,month]=/\/(\d{4})\/(\d{2})$/.exec(address)??[];
    if(!year||games.length>=max||since&&Date.UTC(Number(year),Number(month),1)<=since)break;
    let rows;
    try{rows=JSON.parse(await onlineGamesRead(site,name,[year,month],signal)).games;}
    catch(error){throw error instanceof SyntaxError?new Error("offline"):error;}
    if(!Array.isArray(rows))throw new Error("offline");
    rows.sort((left,right)=>(right?.end_time||0)-(left?.end_time||0));
    for(const row of rows){
      if(games.length>=max)break;
      if(row?.rules==="chess"&&typeof row.pgn==="string"&&!(since&&row.end_time*1000<since))games.push(row.pgn.trim());
    }
    progress(games.length);
  }
  return games;
}
function onlineGamesColor(entry,name){
  const same=value=>String(value).toLowerCase()===name.toLowerCase();
  return same(entry.players[0])?"w":same(entry.players[1])?"b":undefined;
}
function openOnlineGames(opener){
  if($("#onlineGames"))return;
  let saved={};try{saved=JSON.parse(localStorage.getItem("lcOnlineGames"))||{};}catch(_){}
  const site=Object.hasOwn(ONLINE_GAMES,saved.site)?saved.site:"lichess",dialog=document.createElement("dialog");
  dialog.id="onlineGames";dialog.className="notebook-dialog online-games";dialog.setAttribute("aria-labelledby","onlineGamesTitle");
  dialog.innerHTML='<form novalidate><h2 id="onlineGamesTitle">'+uiText("Importar do Lichess ou Chess.com")+'</h2><p>'+uiText("Traga suas partidas do Lichess ou do Chess.com. Basta o nome de usuário, sem senha.")+'</p>'+
    '<fieldset><legend>'+uiText("Onde você joga")+'</legend><div class="online-games-sites">'+Object.entries(ONLINE_GAMES).map(([id,item])=>
      '<label><input type="radio" name="site" value="'+id+'"'+(id===site?" checked":"")+'><span>'+item.label+'</span></label>').join("")+'</div></fieldset>'+
    '<label>'+uiText("Nome de usuário no site")+'<input name="name" type="text" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label>'+
    '<div class="online-games-pair"><label>'+uiText("Quantas partidas")+'<select name="max">'+ONLINE_GAMES_COUNTS.map(count=>'<option'+(count===30?" selected":"")+'>'+count+'</option>').join("")+'</select></label>'+
    '<label>'+uiText("De quando")+'<select name="days">'+ONLINE_GAMES_DAYS.map(([days,label])=>'<option value="'+days+'"'+(days===90?" selected":"")+'>'+uiText(label)+'</option>').join("")+'</select></label></div>'+
    '<label class="online-games-use"><input name="use" type="checkbox" checked><span><b>'+uiText("Usar no meu treino")+'</b><small>'+uiText("O tutor e Meus erros passam a contar estas partidas depois da análise.")+'</small></span></label>'+
    '<p id="onlineGamesStatus" role="status"></p><div class="action-grid"><button type="submit" class="primary">'+uiText("Buscar partidas")+'</button><button type="button" id="onlineGamesClose">'+uiText("Fechar")+'</button></div></form>';
  const form=dialog.querySelector("form"),fields=form.elements,status=dialog.querySelector("#onlineGamesStatus"),submit=form.querySelector("[type=submit]"),close=dialog.querySelector("#onlineGamesClose");
  if(typeof saved.name==="string")fields.name.value=saved.name;
  let search=null,pending=false;
  const busy=value=>{[...fields].forEach(field=>{if(field!==close)field.disabled=value;});close.textContent=uiText(value?"Cancelar":"Fechar");};
  const leave=()=>{if(search)search.abort();else dialog.close();};
  close.onclick=leave;dialog.oncancel=event=>{event.preventDefault();leave();};
  dialog.onclose=()=>{search?.abort();dialog.remove();($("#historyOnline")||opener)?.focus?.();};
  fields.name.oninput=()=>fields.name.removeAttribute("aria-invalid");
  form.onsubmit=event=>{event.preventDefault();if(!search)withUpdateFileOperation(run);};
  async function run(){
    if(pending){dialog.close();await loadHistoryAnalyses();if(tab==="hist"){await hist();if(tab==="hist")scanHistory();}return;}
    const site=fields.site.value,name=fields.name.value.trim(),label=ONLINE_GAMES[site].label;
    if(!ONLINE_GAMES[site].name.test(name)){status.textContent=uiText("Escreva o nome de usuário como aparece no site.");fields.name.setAttribute("aria-invalid","true");fields.name.focus();return;}
    const mine=search=new AbortController(),use=fields.use.checked,max=Number(fields.max.value),days=Number(fields.days.value);
    const show=text=>{if(dialog.isConnected)status.textContent=text;};
    busy(true);show(uiText("Procurando em {site}…",{site:label}));
    let adding=false;
    try{
      const games=await onlineGamesFetch({site,name,max,days,signal:mine.signal,progress:count=>{if(count)show(uiText("Procurando em {site}… {count} encontradas",{site:label,count}));}});
      try{localStorage.setItem("lcOnlineGames",JSON.stringify({site,name}));}catch(_){}
      if(!games.length){show(uiText("Nenhuma partida nesse período."));return;}
      adding=true;
      const summary=await importPGNGames(games,show,{signal:mine.signal,color:entry=>use?onlineGamesColor(entry,name):undefined});
      show([uiText("Partidas novas: {count}.",{count:summary.added}),summary.duplicate?uiText("Já estavam salvas: {count}.",{count:summary.duplicate}):"",
        summary.invalid?uiText("Não deu para ler: {count}.",{count:summary.invalid})+" "+summary.first:""].filter(Boolean).join(" "));
      if(use&&summary.added)pending=true;
      if(tab==="hist"){historyPage=0;historySearch="";historyFilter="all";historyFolds.bring=true;await hist();}
    }catch(error){
      show(mine.signal.aborted?uiText("Busca cancelada. Nada foi adicionado."):adding?uiText("Não foi possível guardar as partidas."):
        uiText(error.message==="missing"?"Ninguém com esse nome em {site}. Confira se escreveu certo.":error.message==="busy"?"{site} pediu uma pausa. Tente de novo daqui a um minuto.":
          "Não deu para falar com {site}. Confira a internet e tente de novo.",{site:label}));
    }finally{
      search=null;busy(false);
      if(dialog.isConnected){if(pending){submit.textContent=uiText("Analisar estas partidas");[...fields].forEach(field=>{if(field!==close&&field!==submit)field.disabled=true;});}submit.focus({preventScroll:true});status.scrollIntoView({block:"nearest"});}
    }
  }
  document.body.append(dialog);dialog.showModal();
}
