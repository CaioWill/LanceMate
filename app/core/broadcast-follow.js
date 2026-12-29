/* SPDX-License-Identifier: AGPL-3.0-only */
/* Players of the tournaments that the person follows. They are not friends of LanceMate: nothing is sent to anybody,
 * and the list stays on this device. A player is known by the FIDE number; without one, by the exact name.
 * The search is the public one of Lichess over the FIDE list (GET /api/fide/player?q=, without a key). It only knows whole
 * words, in Latin letters, and answers up to 30 people. */
Object.assign(UI_MESSAGES,{
  "Jogadores seguidos":["Followed players","Jugadores seguidos"],
  "Buscar jogador":["Find a player","Buscar jugador"],
  "Seguidos":["Followed","Seguidos"],
  "Seguir":["Follow","Seguir"],
  "Seguindo":["Following","Siguiendo"],
  "Seguir {name}":["Follow {name}","Seguir a {name}"],
  "Seguindo {name}":["Following {name}","Siguiendo a {name}"],
  "Você segue {name}.":["You are following {name}.","Sigues a {name}."],
  "Você não segue mais {name}.":["You no longer follow {name}.","Ya no sigues a {name}."],
  "Nenhum deles joga agora.":["None of them is playing now.","Ninguno juega ahora."],
  "Siga um jogador de torneio, como um grande mestre, e veja as partidas dele aqui.":["Follow a tournament player, such as a grandmaster, and see their games here.","Sigue a un jugador de torneo, como un gran maestro, y ve sus partidas aquí."],
  "FIDE {id}":["FIDE {id}","FIDE {id}"],
  "Sem número da FIDE: seguido pelo nome exato":["No FIDE number: followed by the exact name","Sin número de la FIDE: seguido por el nombre exacto"],
  "Limite de {count} jogadores seguidos. Deixe de seguir alguém antes.":["Limit of {count} followed players. Unfollow someone first.","Límite de {count} jugadores seguidos. Deja de seguir a alguien antes."],
  "Não foi possível guardar neste aparelho.":["It could not be saved on this device.","No se pudo guardar en este dispositivo."],
  "Nome do jogador":["Player name","Nombre del jugador"],
  "Ex.: Carlsen":["E.g. Carlsen","Ej.: Carlsen"],
  "Jogadores com registro na FIDE. Seus amigos do LanceMate ficam em Jogar online.":["Players registered with FIDE. Your LanceMate friends are in Play online.","Jugadores registrados en la FIDE. Tus amigos de LanceMate están en Jugar en línea."],
  "Escreva pelo menos duas letras.":["Type at least two letters.","Escribe al menos dos letras."],
  "Use letras latinas, como na FIDE. Exemplo: Carlsen.":["Use Latin letters, as FIDE does. Example: Carlsen.","Usa letras latinas, como la FIDE. Ejemplo: Carlsen."],
  "Buscando…":["Searching…","Buscando…"],
  "Ninguém com esse nome. Escreva o nome ou o sobrenome completo: a busca não entende pedaços de palavra.":["Nobody with that name. Type the full first or last name: the search does not understand parts of words.","Nadie con ese nombre. Escribe el nombre o el apellido completo: la búsqueda no entiende partes de palabras."],
  "Ninguém com todas essas palavras. Os mais parecidos:":["Nobody with all those words. The closest ones:","Nadie con todas esas palabras. Los más parecidos:"],
  "1 jogador encontrado.":["1 player found.","1 jugador encontrado."],
  "{count} jogadores encontrados.":["{count} players found.","{count} jugadores encontrados."],
  "Só os primeiros 30 aparecem. Escreva também o sobrenome.":["Only the first 30 are shown. Type the last name too.","Solo aparecen los primeros 30. Escribe también el apellido."],
  "Você está sem internet. Quem você já segue continua na lista.":["You are offline. The players you already follow stay in the list.","Estás sin internet. Quienes ya sigues siguen en la lista."],
  "A busca não respondeu. Tente de novo.":["The search did not answer. Try again.","La búsqueda no respondió. Inténtalo de nuevo."],
  "Mostrar mais":["Show more","Mostrar más"],
  "Você segue":["You follow","Sigues"],
  "Ninguém ainda. Busque acima ou toque na estrela ao lado do nome, em uma partida.":["Nobody yet. Search above, or tap the star beside the name in a game.","Nadie todavía. Busca arriba o toca la estrella junto al nombre, en una partida."],
  "Avisos":["Notices","Avisos"],
  "Avisar quando começar uma partida":["Tell me when a game starts","Avisar cuando empiece una partida"],
  "Desligado. As partidas continuam aparecendo em Ao vivo.":["Off. The games still appear in Live.","Desactivado. Las partidas siguen apareciendo en En directo."],
  "Ligado, dentro e fora do aplicativo.":["On, inside and outside the app.","Activado, dentro y fuera de la aplicación."],
  "Ligado só dentro do aplicativo.":["On, only inside the app.","Activado solo dentro de la aplicación."],
  "Bloqueado pelo Android. Só avisa dentro do aplicativo.":["Blocked by Android. It only tells you inside the app.","Bloqueado por Android. Solo avisa dentro de la aplicación."],
  "Bloqueado pelo navegador. Só avisa dentro do aplicativo. Libere nas configurações do navegador.":["Blocked by the browser. It only tells you inside the app. Allow it in the browser settings.","Bloqueado por el navegador. Solo avisa dentro de la aplicación. Permítelo en los ajustes del navegador."],
  "Avisar também fora do aplicativo":["Tell me outside the app too","Avisar también fuera de la aplicación"],
  "Funciona com o LanceMate aberto. Fechado, ele não avisa.":["Works with LanceMate open. Closed, it does not tell you.","Funciona con LanceMate abierto. Cerrado, no avisa."],
  "Funciona com o LanceMate aberto. Minimizado, o Android pode pausar; fechado, ele não avisa.":["Works with LanceMate open. Minimized, Android may pause it; closed, it does not tell you.","Funciona con LanceMate abierto. Minimizado, Android puede pausarlo; cerrado, no avisa."],
  "No silêncio, das {from} às {to}, a partida só entra na lista de avisos.":["In the quiet hours, from {from} to {to}, the game only enters the list of notices.","En el silencio, de {from} a {to}, la partida solo entra en la lista de avisos."],
  "Partida de quem você segue":["A player you follow is playing","Juega alguien a quien sigues"],
  "Um jogador que você segue está jogando agora.":["A player you follow is playing now.","Un jugador al que sigues está jugando ahora."],
  "Jogando agora: {name}":["Playing now: {name}","En juego ahora: {name}"],
  "{name} e mais {count}":["{name} and {count} more","{name} y {count} más"],
  "Quando começa uma partida de quem você segue nas transmissões":["When a player you follow in the broadcasts starts a game","Cuando empieza una partida de quien sigues en las transmisiones"]
});
const broadcastFollow=(()=>{
  const KEY="lcFollow",MAX=50,EVERY=300000,ROUNDS=12,AGAIN=900000,FOUND=8,ANSWER=30,APART=3;
  const current=new Map(), empty=new Map(); // games of followed players now; rounds without any of them, and when that was seen
  let busy=false,timer=0,last=0;
  const plain=name=>String(name??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const keyOf=({fide,name})=>fide?"f"+fide:plain(name)?"n"+plain(name):"";
  function read() {
    const saved=readSaved(KEY,null), value=record(saved)?saved:{};
    return {players:(Array.isArray(value.players)?value.players:[]).filter(one=>record(one)&&typeof one.name==="string"&&/^(f\d+|n.+)$/.test(one.key)).slice(0,MAX),
      told:(Array.isArray(value.told)?value.told:[]).filter(id8).slice(-200),...value.notify===false?{notify:false}:{}};
  }
  function write(value) {try {writeSaved(KEY,value);return true;} catch (_) {return false;}}
  const telling=()=>notifications.settings().categories.follow;
  const has=player=>{const key=keyOf(player);return Boolean(key)&&read().players.some(one=>one.key===key);};
  const headerPlayer=(headers,side)=>{const fide=Number(headers[side+"FideId"]);return {name:headers[side]||"",fide:Number.isSafeInteger(fide)&&fide>0?fide:0};};
  function toggle(player,seen="") {
    const value=read(), key=keyOf(player), at=value.players.findIndex(one=>one.key===key);
    if (!key) return false;
    if (at>=0) value.players.splice(at,1);
    else {
      if (value.players.length>=MAX) {appNotice.show({id:"liveFollowNote",item:{type:"followed"},title:uiText("Jogadores seguidos"),body:uiText("Limite de {count} jogadores seguidos. Deixe de seguir alguém antes.",{count:MAX}),icon:"alert"});return false;}
      value.players.push({key,name:personName(player.name)});
      // The game on the screen is already known: no notice about it.
      if (id8(seen)) value.told.push(seen);
    }
    if (!write(value)) {appNotice.show({id:"liveFollowNote",item:{type:"followed"},title:uiText("Jogadores seguidos"),body:uiText("Não foi possível guardar neste aparelho."),icon:"alert"});return false;}
    empty.clear();settle();known();arm();
    return true;
  }
  /* Drops what is no longer of a followed player. */
  function settle() {
    const keys=new Set(read().players.map(one=>one.key));
    for (const [id,item] of current) {
      item.players=[item.game.white,item.game.black].filter(player=>keys.has(keyOf(player)));
      if (!item.players.length) leave(id);
    }
  }
  /* Who was just followed may be in a round that was already read: the list shows it at once, and nothing is told about it. */
  function known() {
    const value=read(), keys=new Set(value.players.map(one=>one.key));
    let changed=false;
    for (const row of broadcast.live) for (const game of broadcastRounds.get(row.round.id)?.games??[]) {
      const players=[game.white,game.black].filter(player=>keys.has(keyOf(player)));
      if (!players.length||game.state!=="playing") continue;
      current.set(game.id,{tour:row.tour,round:row.round,game,players});
      if (!value.told.includes(game.id)) {value.told.push(game.id);changed=true;}
    }
    if (changed) write(value);
  }
  function leave(id) {
    current.delete(id);
    notifications.gone("followed",params=>params?.game===id);
  }
  /* One round: who plays now enters once, even when both are followed; who finished leaves. */
  function take(row,round) {
    const value=read(), keys=new Set(value.players.map(one=>one.key)), fresh=[];
    let any=false;
    for (const game of round.games) {
      const players=[game.white,game.black].filter(player=>keys.has(keyOf(player)));
      if (players.length&&game.state!=="over") any=true;
      if (!players.length||game.state!=="playing") {if (current.has(game.id)) leave(game.id);continue;}
      current.set(game.id,{tour:row.tour,round:row.round,game,players});
      if (!value.told.includes(game.id)) {value.told.push(game.id);fresh.push({game,players});}
    }
    for (const [id,item] of current) if (item.round.id===row.round.id&&!round.games.some(game=>game.id===id)) leave(id);
    if (any) empty.delete(row.round.id);else empty.set(row.round.id,Date.now());
    if (!fresh.length||!write(value)||!telling()) return;
    // On the list of live games the player has just appeared at the top: it only enters the list of notices.
    const options={passing:true,recordOnly:tab==="broadcast"&&!document.hidden&&!broadcast.game&&!broadcast.tour&&broadcast.section==="live"};
    const names=players=>players.map(player=>personName(player.name)).join(" × "), event=row.tour.name||"";
    // A round starts all its boards together: many games make one notice, which opens the list.
    if (fresh.length>APART) notifications.notify("followed",{...options,key:"followed:"+row.round.id,
      params:{name:uiText("{name} e mais {count}",{name:names(fresh[0].players),count:fresh.length-1}),game:"",games:fresh.map(item=>item.game.id),about:event}});
    else for (const {game,players} of fresh) notifications.notify("followed",{...options,key:"followed:"+game.id,
      params:{name:names(players),tour:row.tour.id,round:row.round.id,game:game.id,about:[names([game.white,game.black]),event].filter(Boolean).join(" · ")}});
  }
  /* Looks at the rounds being played, one by one. A round without anybody followed is looked at again after a quarter of an hour. */
  async function check(alone=true) {
    if (busy||!read().players.length||navigator.onLine===false||alone&&navigator.connection?.saveData) return;
    busy=true;last=Date.now();
    try {
      const rows=broadcastLiveRows(await readBroadcastTop(CATALOG_FRESH)), open=new Set(rows.map(row=>row.round.id));
      for (const [id,item] of current) if (!open.has(item.round.id)) leave(id);
      for (const row of rows.slice(0,ROUNDS)) {
        if (Date.now()-(empty.get(row.round.id)??0)<AGAIN) continue;
        try {take(row,await readBroadcastRound(row.round.id));}
        catch (error) {if (error.status===429) break;} // the source asked for a pause
      }
    } catch (_) {
      // The next round of checks tries again; a failure is not an event.
    } finally {busy=false;}
    if (tab==="broadcast"&&!broadcast.game&&!broadcast.tour&&broadcast.section==="live") broadcastUpdate();
  }
  const wanted=()=>read().players.length>0&&telling();
  function arm() {
    clearInterval(timer);timer=0;
    if (!wanted()) return;
    timer=setInterval(()=>{
      // Out of sight and with nowhere to tell, nothing is asked.
      if (document.hidden&&!notifications.reaches("follow")) return;
      if (Date.now()-last>=EVERY-1000) void check();
    },60000);
  }
  function start() {
    // Once there were two switches for the same notice; the one of Settings is the only one now.
    const {notify,...value}=read();
    if (notify===false&&notifications.configure({categories:{...notifications.settings().categories,follow:false}})) write(value);
    arm();
    if (wanted()) setTimeout(()=>void check(),15000);
    addEventListener("online",()=>{if (wanted()) void check();});
    // The switch of Settings changes what is asked here.
    document.addEventListener("lance-notices",arm);
  }
  /* A notice, also one opened after the end: the board opens with what the source has. */
  function openNotice(params) {
    if (tab!=="broadcast") selectTab("broadcast");
    else if (broadcast.game||broadcast.tour) {stopBroadcast();Object.assign(broadcast,{game:null,round:null,tour:null,tourId:null,games:[],fromLive:false,direct:false});}
    broadcast.section="live";
    if (id8(params?.round)) return openLiveGame(params.tour,params.round,params.game);
    broadcastUpdate();
  }

  // ---- The search
  const LETTERS={"ł":"l","ø":"o","đ":"d","ð":"d","ß":"ss","æ":"ae","œ":"oe","ı":"i","þ":"th"};
  /* What the source understands: plain Latin letters, one space between the words. */
  const folded=text=>plain(String(text??"").toLowerCase().replace(/[łøđðßæœıþ]/g,letter=>LETTERS[letter]));
  function searchWords(typed) {
    const words=folded(typed).split(" ").filter(Boolean), latin=words.filter(word=>/^[a-z0-9]+$/.test(word));
    if (words.length&&!latin.length) return {error:"Use letras latinas, como na FIDE. Exemplo: Carlsen."};
    // Alone, a single letter makes the source answer with everybody.
    return latin.some(word=>word.length>1)?{words:latin.slice(0,6)}:{error:"Escreva pelo menos duas letras."};
  }
  const fits=(name,words)=>{const own=folded(name).split(" ");return words.every(word=>own.some(part=>part.startsWith(word)));};
  function person(one) {
    const fide=Number(one?.id), text=value=>typeof value==="string"?value:"", number=value=>Number.isSafeInteger(value)&&value>0?value:0;
    return Number.isSafeInteger(fide)&&fide>0&&text(one.name)?{fide,name:one.name,title:text(one.title).slice(0,4),federation:text(one.federation).slice(0,3),
      year:number(one.year),rating:number(one.standard)||number(one.rapid)||number(one.blitz)}:null;
  }
  /* {people, partial, full}: who has all the words; only without anybody like that, who has some of them. */
  function sortFound(answer,words) {
    const all=(Array.isArray(answer)?answer:[]).map(person).filter(Boolean), seen=new Set(all.map(one=>one.fide));
    // The open rounds were already read: there also a piece of the name works.
    for (const read of broadcastRounds.values()) for (const game of read.games) for (const player of [game.white,game.black])
      if (player.fide&&!seen.has(player.fide)&&fits(player.name,words)) {seen.add(player.fide);all.push({...player,federation:"",year:0});}
    const whole=all.filter(one=>fits(one.name,words));
    return {people:whole.length?whole:all,partial:!whole.length&&all.length>0,full:whole.length>=ANSWER};
  }
  async function search(typed) {
    const {words,error}=searchWords(typed);
    if (error) return {error};
    if (navigator.onLine===false) return {error:"Você está sem internet. Quem você já segue continua na lista."};
    try {return sortFound(await lichessFetch("/api/fide/player?q="+encodeURIComponent(words.join(" "))),words);}
    catch (failure) {return {error:failure.status===429?failure.message:"A busca não respondeu. Tente de novo.",retry:true};}
  }

  // ---- What is on the screen
  /* The name of the button stays the same; the pressed state tells the rest (WAI-ARIA, toggle button). */
  function button(player,extra="") {
    if (!keyOf(player)) return "";
    return '<button type="button" class="live-follow" aria-pressed="'+has(player)+'" aria-label="'+escapeHTML(uiText("Seguir {name}",{name:personName(player.name)}))+'"'+extra+">"+learnIcon("star")+"</button>";
  }
  function markup(items) {
    const count=read().players.length;
    return '<section class="panel live-catalog-section live-followed" aria-labelledby="liveFollowTitle"><div class="live-category-heading"><h2 id="liveFollowTitle">'+uiText("Jogadores seguidos")+'</h2></div>'+
      (items.length?'<div class="live-catalog-rows">'+items.map(item=>liveSummaryRow(item.game,item.round,item.tour.id)).join("")+'</div>':
        '<p class="live-catalog-empty">'+uiText(count?"Nenhum deles joga agora.":"Siga um jogador de torneio, como um grande mestre, e veja as partidas dele aqui.")+'</p>')+
      '<div class="live-follow-actions"><button type="button" class="secondary" id="liveFind">'+learnIcon("search")+uiText("Buscar jogador")+'</button>'+
      (count?'<button type="button" class="secondary" id="liveFollowed">'+uiText("Seguidos")+" · "+count+'</button>':"")+'</div></section>';
  }
  /* What the notice does now, in one line, and the button that solves what is missing. */
  function noticeState() {
    const reach=notifications.reach("follow");
    return !telling()?{icon:"belloff",state:"off",text:"Desligado. As partidas continuam aparecendo em Ao vivo."}:
      reach==="on"?{icon:"bell",state:"on",text:"Ligado, dentro e fora do aplicativo."}:
      reach==="blocked"?window.LanceNotify?{icon:"alert",state:"blocked",text:"Bloqueado pelo Android. Só avisa dentro do aplicativo.",action:"Abrir configuração do Android"}:
        {icon:"alert",state:"blocked",text:"Bloqueado pelo navegador. Só avisa dentro do aplicativo. Libere nas configurações do navegador."}:
      {icon:"bell",state:"inside",text:"Ligado só dentro do aplicativo.",action:reach==="off"?"Avisar também fora do aplicativo":""};
  }
  let typed="",found=null;
  function manage(focusSearch=true) {
    const modal=openSocialDialog("Jogadores seguidos"), box=modal.querySelector(".social-content"), status=modal.querySelector(".social-status");
    modal.classList.add("social-b32","live-follow-window");status.classList.add("sr-only"); // the star and the button already show it
    box.innerHTML='<section class="social-section"><form class="live-find" role="search"><label for="liveFindName">'+uiText("Nome do jogador")+'</label><div><input id="liveFindName" type="search" maxlength="80" enterkeyhint="search" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="'+escapeHTML(uiText("Ex.: Carlsen"))+'" aria-describedby="liveFindHint">'+
      '<button type="submit" class="social-primary">'+uiText("Buscar")+'</button></div><small id="liveFindHint">'+uiText("Jogadores com registro na FIDE. Seus amigos do LanceMate ficam em Jogar online.")+'</small></form><p class="live-find-status" role="status"></p><ul class="live-follow-list" id="liveFound"></ul><button type="button" id="liveFoundMore" hidden>'+uiText("Mostrar mais")+'</button></section>'+
      '<section class="social-section"><h3>'+uiText("Você segue")+'</h3><ul class="live-follow-list" id="liveFollowList"></ul></section>'+
      '<section class="social-section live-follow-notice"><h3>'+uiText("Avisos")+'</h3><div></div></section>';
    const form=box.querySelector("form"), input=box.querySelector("input"), results=box.querySelector("#liveFound"), more=box.querySelector("#liveFoundMore"), said=box.querySelector(".live-find-status"), mine=box.querySelector("#liveFollowList"), notice=box.querySelector(".live-follow-notice > div");
    // Who leaves the list stays on the screen until the window closes: a wrong touch is undone in the same place.
    const kept=read().players;
    let run=0;
    const playing=key=>[...current.values()].find(item=>item.players.some(player=>keyOf(player)===key));
    const act=(player,node)=>{
      if (!toggle(player)) return;
      const on=has(player);
      if (on&&!kept.some(one=>one.key===keyOf(player))) kept.push(read().players.find(one=>one.key===keyOf(player)));
      status.textContent=uiText(on?"Você segue {name}.":"Você não segue mais {name}.",{name:personName(player.name)});
      const where=node.closest("ul").id, key=node.dataset.key;
      drawMine();drawFound();
      box.querySelector("#"+where+' [data-key="'+CSS.escape(key)+'"]')?.focus({preventScroll:true});
    };
    function drawMine() {
      mine.innerHTML=kept.map((one,index)=>{
        const player={name:one.name,fide:one.key[0]==="f"?Number(one.key.slice(1)):0}, now=playing(one.key);
        return '<li><span><strong>'+escapeHTML(personName(one.name))+'</strong><small>'+escapeHTML(now?uiText("Jogando agora"):player.fide?uiText("FIDE {id}",{id:player.fide}):uiText("Sem número da FIDE: seguido pelo nome exato"))+'</small></span>'+
          button(player,' data-at="'+index+'" data-key="'+escapeHTML(one.key)+'"')+'</li>';
      }).join("")||'<li class="live-follow-none">'+uiText("Ninguém ainda. Busque acima ou toque na estrela ao lado do nome, em uma partida.")+'</li>';
      mine.querySelectorAll("[data-at]").forEach(node=>node.onclick=()=>{const one=kept[Number(node.dataset.at)];act({name:one.name,fide:one.key[0]==="f"?Number(one.key.slice(1)):0},node);});
    }
    function drawFound() {
      const people=found?.people??[], shown=people.slice(0,found?.shown??FOUND);
      results.innerHTML=shown.map((one,index)=>{
        const on=has(one), name=personName(one.name), words=uiText(on?"Seguindo":"Seguir");
        return '<li><span><strong>'+(one.title?'<b class="live-title">'+escapeHTML(one.title)+'</b> ':"")+escapeHTML(name)+'</strong>'+
          [[one.federation,one.year||"",one.rating?"Elo "+one.rating:""],[uiText("FIDE {id}",{id:one.fide})],[playing(keyOf(one))?uiText("Jogando agora"):""]].map(line=>line.filter(Boolean).join(" · ")).filter(Boolean)
            .map(line=>'<small>'+escapeHTML(line)+'</small>').join("")+'</span>'+
          '<button type="button" class="live-follow-word'+(on?"":" social-primary")+'" data-found="'+index+'" data-key="'+keyOf(one)+'" aria-label="'+escapeHTML(uiText(on?"Seguindo {name}":"Seguir {name}",{name}))+'">'+(on?'<svg class="icon sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>':"")+words+'</button></li>';
      }).join("");
      results.hidden=!shown.length;more.hidden=shown.length>=people.length;
      results.querySelectorAll("[data-found]").forEach(node=>node.onclick=()=>act(people[Number(node.dataset.found)],node));
    }
    const sayFound=()=>{
      said.textContent=!found?"":found.error?uiText(found.error):!found.people.length?uiText("Ninguém com esse nome. Escreva o nome ou o sobrenome completo: a busca não entende pedaços de palavra."):
        found.partial?uiText("Ninguém com todas essas palavras. Os mais parecidos:"):found.full?uiText("Só os primeiros 30 aparecem. Escreva também o sobrenome."):
        uiText(found.people.length===1?"1 jogador encontrado.":"{count} jogadores encontrados.",{count:found.people.length});
      said.classList.toggle("err",Boolean(found?.error));
    };
    function drawNotice() {
      const {icon,state,text,action}=noticeState(), quiet=notifications.settings(), held=notice.contains(document.activeElement)?document.activeElement.id:"";
      notice.innerHTML='<label class="notify-category"><input type="checkbox" id="liveFollowNotify"'+(telling()?" checked":"")+' aria-describedby="liveFollowState"><span>'+uiText("Avisar quando começar uma partida")+'</span></label>'+
        '<p class="live-follow-state" id="liveFollowState" role="status" data-state="'+state+'">'+(LEARN_ICONS[icon]?learnIcon(icon):'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v5M12 16.500v.01"/></svg>')+'<span>'+uiText(text)+'</span></p>'+
        (action?'<button type="button" id="liveFollowFix">'+uiText(action)+'</button>':"")+
        (state==="off"?"":'<small>'+uiText(window.LanceNotify?"Funciona com o LanceMate aberto. Minimizado, o Android pode pausar; fechado, ele não avisa.":"Funciona com o LanceMate aberto. Fechado, ele não avisa.")+
          (quiet.quiet?" "+uiText("No silêncio, das {from} às {to}, a partida só entra na lista de avisos.",{from:quiet.quietFrom,to:quiet.quietTo}):"")+'</small>');
      notice.querySelector("input").onchange=event=>{notifications.configure({categories:{...notifications.settings().categories,follow:event.target.checked}});drawNotice();};
      const fix=notice.querySelector("#liveFollowFix");
      if (fix) fix.onclick=async()=>{await notifications.allow("follow");if (modal.open) drawNotice();};
      if (held) (document.getElementById(held)??notice.querySelector("input")).focus({preventScroll:true});
    }
    form.onsubmit=async event=>{
      event.preventDefault();
      const mark=++run;
      typed=input.value;found=null;drawFound();sayFound();said.textContent=uiText("Buscando…");
      const answer=await search(typed);
      if (mark!==run||!modal.open) return;
      found={people:[],...answer,shown:FOUND};drawFound();sayFound();
      // With the keyboard open the answers are behind it; it closes only when there is something to see.
      if (found.people.length) {input.blur();results.querySelector("button")?.focus({preventScroll:true});said.scrollIntoView({block:"nearest"});}
    };
    input.oninput=()=>{typed=input.value;if (!typed) {run++;found=null;drawFound();sayFound();}};
    more.onclick=()=>{const from=found.shown;found.shown+=FOUND;drawFound();results.querySelector('[data-found="'+from+'"]')?.focus();};
    input.value=typed;drawFound();sayFound();drawMine();drawNotice();
    // Back from the settings of the phone, the answer may be another one.
    const returned=()=>{if (!document.hidden) drawNotice();};
    document.addEventListener("visibilitychange",returned);
    if (focusSearch) input.focus({preventScroll:true});else mine.querySelector("button")?.focus({preventScroll:true});
    modal.addEventListener("close",()=>{
      run++;document.removeEventListener("visibilitychange",returned);
      if (tab==="broadcast"&&!broadcast.game) {broadcastUpdate();(document.getElementById(focusSearch?"liveFind":"liveFollowed")??document.getElementById("liveFind"))?.focus({preventScroll:true});}
      if (read().players.length) void check(false);
    },{once:true});
  }
  return Object.freeze({has,toggle,check,start,openNotice,button,markup,manage,headerPlayer,keyOf,take,searchWords,sortFound,noticeState,
    playing:()=>[...current.values()],rows:()=>[...current.values()].map(({tour,round})=>({tour,round}))});
})();
