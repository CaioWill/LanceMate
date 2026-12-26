/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* Support LanceMate: where the money goes, the goals of the month and the way to give, which opens outside the app.
   Giving unlocks nothing; who wants it gets a thank you in the profile (supportThanks, below). Only the totals come from the server, never who gave. Without an answer the screen is the same, without
   the bars. The owner can hide it all: the server says so, and the entries go away. */
const SUPPORT_URLS={pix:"https://livepix.gg/lancemate",card:"https://github.com/sponsors/CaioWill"};
// A shop may not allow giving outside it, nor a thank you for it: false closes the links and "Já apoiei" at once. A badge already given stays.
const SUPPORT_OUTSIDE=true;
/* "Já apoiei": Pix and GitHub do not say which account of the app gave, so the person asks and the owner confirms. Only for who has an account.
   Every call answers the same: {open, visible, until, request}. A server without it answers 404, and nothing appears. */
const supportThanks=(()=>{
  const PATH="/rest/v1/rpc/lance_sponsor",FRESH=300000,DAYS=60,DAY=/^\d{4}-\d{2}-\d{2}$/;
  const HAND='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9.500" r="6"/><path d="m8.300 14.500-1.300 6 5-2.600 5 2.600-1.300-6M9.500 9.600l1.800 1.800 3.300-3.500"/></svg>';
  let mine={user:null,state:null,at:0,missing:false},serial=0;
  const session=()=>onlineRoom.lan||!onlineRoom.config?null:onlineRoom.session?.userId?onlineRoom.session:null;
  const day=(back=0)=>{const date=new Date();date.setDate(date.getDate()-back);return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");};
  const shown=value=>new Date(DAY.test(value)?value+"T12:00:00":value).toLocaleDateString(uiLanguage,{day:"numeric",month:"long",year:"numeric"});
  // The server sends the last day while it counts, in the time of São Paulo, and null when it is over.
  function read(answer) {
    if (typeof answer?.open!=="boolean"||typeof answer.visible!=="boolean") return null;
    const {until=null,request=null}=answer;
    if (until!==null&&!Number.isFinite(Date.parse(until))) return null;
    if (request!==null&&!(["pix","card"].includes(request.way)&&["once","month"].includes(request.kind)&&DAY.test(request.day))) return null;
    return {open:answer.open,visible:answer.visible,until,request:request&&{way:request.way,kind:request.kind,day:request.day}};
  }
  async function call(name="",data={}) {
    const who=session();if (!who) return null;
    const turn=++serial,state=read(await roomAuthorized(PATH+name,data,AbortSignal.timeout(10000),who));
    if (!state) throw new Error("answer");
    // An older answer that arrives late does not undo a newer one.
    if (turn===serial) mine={user:who.userId,state,at:Date.now(),missing:false};
    return state;
  }
  async function ask() {
    const who=session();if (!who) return null;
    if (mine.user===who.userId&&(mine.missing||Date.now()-mine.at<FRESH&&Date.now()>=mine.at)) return mine.state;
    try {return await call();}
    catch (error) {if (error.status===404) mine={user:who.userId,state:null,at:0,missing:true};return null;}
  }
  const why=error=>uiText(error.code==="PT429"||error.status===429?"Já foram muitos pedidos. Tente de novo daqui a alguns dias.":error.code==="22023"?"Confira o dia. Vale até 60 dias atrás.":
    error.status===404?"Esta parte ainda não foi ligada no servidor.":error.status?"Não deu certo. Tente de novo.":"Sem internet. Tente de novo quando a conexão voltar.");
  // The badge beside the name and its switch, the same in the support screen and in the profile.
  function mark(host,state) {
    host.hidden=!state?.until;if (host.hidden) {host.replaceChildren();return;}
    host.innerHTML='<label class="support-mark"><span><strong>'+uiText("Mostrar o selo Patrocinador no meu nome")+'</strong><small>'+uiText("Vale até {day}.",{day:shown(state.until)})+'</small></span><input type="checkbox" role="switch"'+(state.visible?" checked":"")+'></label><p role="status"></p>';
    const box=host.querySelector("input"),said=host.querySelector("p");
    box.onchange=async()=>{
      const wanted=box.checked;box.disabled=true;said.textContent="";
      try {const next=await call("_show",{visible:wanted});if (next) box.checked=next.visible;said.textContent=uiText(box.checked?"O selo aparece no seu nome.":"O selo não aparece mais no seu nome.");host.dispatchEvent(new CustomEvent("support-mark",{detail:box.checked}));}
      catch (error) {box.checked=!wanted;said.textContent=why(error);}
      finally {box.disabled=false;if (box.isConnected) box.focus({preventScroll:true});}
    };
  }
  const pick=(name,title,list)=>'<fieldset><legend>'+uiText(title)+'</legend>'+list.map(([value,label])=>'<label><input type="radio" name="'+name+'" value="'+value+'" required><span>'+uiText(label)+'</span></label>').join("")+'</fieldset>';
  const WAY={pix:"Pix",card:"Cartão"},KIND={once:"Uma vez",month:"Todo mês"};
  function section(host) {
    const head='<h3 tabindex="-1">'+uiText("Já apoiou?")+'</h3>';
    const focus=()=>host.querySelector("h3")?.focus({preventScroll:false});
    function rest(state,said="") {
      host.hidden=!state||!state.open&&!state.until&&!state.request;if (host.hidden) {host.replaceChildren();return;}
      const waiting=state.request;
      host.innerHTML=head+'<div class="support-badge"></div>'+(waiting?'<div class="support-asked"><p><strong>'+uiText("Pedido enviado")+'</strong><span>'+[uiText(WAY[waiting.way]),uiText(KIND[waiting.kind]),shown(waiting.day)].join(" · ")+'</span></p><p>'+
        uiText("A equipe confere à mão. Se confirmar, o agradecimento aparece no seu perfil.")+'</p><div class="app-window-buttons"><button type="button" class="support-drop">'+uiText("Desistir do pedido")+'</button></div></div>':
        state.open?appRows([["supportGave",uiText("Já apoiei"),HAND,uiText("Pedir um agradecimento no perfil. É opcional.")]]):"")+'<p class="support-said" role="status"></p>';
      mark(host.querySelector(".support-badge"),state);host.querySelector(".support-said").textContent=said;
      const gave=host.querySelector("#supportGave"),drop=host.querySelector(".support-drop");
      if (gave) gave.onclick=()=>form(state);
      if (drop) drop.onclick=async()=>{
        drop.disabled=true;
        try {const next=await call("_cancel");if (host.isConnected) {rest(next,uiText("Pedido apagado."));focus();}}
        catch (error) {drop.disabled=false;host.querySelector(".support-said").textContent=why(error);}
      };
    }
    function form(state) {
      host.innerHTML=head+'<form class="support-form">'+pick("way","Como você apoiou?",Object.entries(WAY))+pick("kind","Quantas vezes?",Object.entries(KIND))+
        '<label class="support-day"><span>'+uiText("Em que dia? Se é todo mês, o mais recente.")+'</span><input type="date" name="day" required min="'+day(DAYS)+'" max="'+day()+'" value="'+day()+'"></label>'+
        '<p class="support-tell">'+uiText("Vão para a equipe só o nome da sua conta e o que você marcou aqui. Quando a equipe decide, o pedido é apagado. O valor da doação nunca aparece no app.")+'</p>'+
        '<p role="alert"></p><div class="app-window-buttons two"><button type="button" class="support-drop">'+uiText("Cancelar")+'</button><button type="submit" class="main">'+uiText("Enviar pedido")+'</button></div></form>';
      const box=host.querySelector("form"),send=box.querySelector("[type=submit]"),fail=box.querySelector("[role=alert]");focus();
      box.querySelector(".support-drop").onclick=()=>{rest(state);host.querySelector("#supportGave")?.focus();};
      box.onsubmit=async event=>{
        event.preventDefault();if (send.disabled) return;
        send.disabled=true;fail.textContent="";
        const {way,kind,day}=box.elements;
        try {const next=await call("_ask",{way:way.value,kind:kind.value,day:day.value});if (host.isConnected) {rest(next);focus();}}
        catch (error) {
          // Asked before on another device: that one is shown.
          if (error.code==="P0409") {const next=await call().catch(()=>null);if (host.isConnected&&next) {rest(next,uiText(next.request?"Você já tinha um pedido esperando.":"Os pedidos estão fechados agora."));focus();return;}}
          send.disabled=false;fail.textContent=why(error);
        }
      };
    }
    host.hidden=true;
    if (!session()) {
      host.hidden=false;host.innerHTML='<p class="support-note">'+uiText("Já apoiou? Com uma conta no app, dá para pedir um agradecimento no perfil. É opcional.")+'</p>';return;
    }
    void ask().then(state=>{if (host.isConnected) rest(state);});
  }
  const profile=host=>{const who=session();if (who) void ask().then(state=>{if (host.isConnected&&session()===who) mark(host,state);});};
  return Object.freeze({section,profile,read});
})();
const supportScreen=(()=>{
  const KEY="lcSupport",PATH="/rest/v1/rpc/lance_support",DAY=86400000,FRESH=300000;
  const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6.200-8.500 11.200-8.500 11.200z"/></svg>';
  const PIX='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500 20.500 12 12 20.500 3.500 12z"/><path d="m8.500 12 3.500-3.500 3.500 3.500-3.500 3.500z"/></svg>';
  const CARD='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M6.500 14.800h4"/></svg>';
  // The goals of the start have their names here, in the three languages; the ones the owner writes show as written.
  const KNOWN={
    server:["Servidor","Contas, partidas pela internet e a cópia do seu progresso."],
    play:["Entrar na Play Store","A taxa que o Google cobra uma vez de quem publica."],
    claude:["Assinatura do Claude","A inteligência artificial que ajuda a escrever o app."]
  };
  // Always "R$", also in English and Spanish: the goals are in Brazilian money.
  const money=cents=>"R$\u00a0"+new Intl.NumberFormat(uiLanguage,{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2}).format(cents/100);
  const cents=value=>Number.isSafeInteger(value)&&value>=0;
  /* What the server says, or null when it is not what is expected. */
  function read(answer) {
    if (typeof answer?.shown!=="boolean"||typeof answer.started!=="boolean"||!Array.isArray(answer.goals)||answer.goals.length>8) return null;
    const goals=answer.goals.map(goal=>{
      const known=Object.hasOwn(KNOWN,goal?.key),name=known?uiText(KNOWN[goal.key][0]):goal?.name;
      return typeof name==="string"&&name.trim()&&name.length<=60&&["month","once"].includes(goal.kind)&&cents(goal.target)&&goal.target>0&&cents(goal.raised)?
        {name:name.trim(),why:known?uiText(KNOWN[goal.key][1]):"",kind:goal.kind,target:goal.target,raised:goal.raised}:null;
    });
    return goals.includes(null)?null:{shown:answer.shown,started:answer.started,goals};
  }
  let away=false; // the page of the donation was opened from here
  let kept=null; // {answer, at}: the same answer serves for five minutes
  async function ask() {
    if (kept&&Date.now()-kept.at<FRESH&&Date.now()>=kept.at) return kept.answer;
    const config=onlineRoom.lan?null:onlineRoom.config??await roomLoadConfig();
    if (!config) return null;
    try {
      const body="{}",signal=AbortSignal.timeout(8000);
      const response=window.LanceOnline?await nativeOnlineExchange(PATH,body,signal,""):
        await fetch(config.url+PATH,{method:"POST",body,signal,headers:{"Content-Type":"application/json",apikey:config.key},credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
      const answer=response.ok?read(await response.json()):null;
      if (answer) {kept={answer,at:Date.now()};try {writeSaved(KEY,{shown:answer.shown,at:Date.now()});} catch (_) {} entries();}
      return answer;
    } catch (_) {return null;}
  }
  function entries() {
    const hidden=!SUPPORT_OUTSIDE||readSaved(KEY,null)?.shown===false;
    for (const id of ["#moreSupport","#navSupport"]) $(id).hidden=hidden;
  }
  // Once a day at most, as "Mais" opens: whoever has the entry hidden finds out when it is back.
  function look() {
    const last=readSaved(KEY,null)?.at;
    if (SUPPORT_OUTSIDE&&!document.hidden&&!(Date.now()-last<DAY&&Date.now()>=last)) void ask();
  }
  const bar=goal=>{
    // From the first real a small piece shows, even when it is still 0%. The number stays the true one.
    const part=Math.min(100,Math.floor(goal.raised/goal.target*100)),done=goal.raised>=goal.target;
    const said=uiText("{raised} de {target}",{raised:money(Math.min(goal.raised,goal.target)),target:money(goal.target)});
    const left=uiText(done?"Meta batida!":"Faltam {left}",{left:money(goal.target-goal.raised)});
    return '<li'+(done?' data-done':'')+'><p><strong>'+escapeHTML(goal.name)+' <small>'+uiText(goal.kind==="month"?"por mês":"uma vez só")+'</small></strong><b>'+part+'%</b></p>'+(goal.why?'<p class="support-reason">'+escapeHTML(goal.why)+'</p>':'')+
      '<div class="support-bar" role="progressbar" aria-label="'+escapeHTML(goal.name)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+part+'" aria-valuetext="'+escapeHTML(part+"%. "+said+". "+left)+'"><i style="width:'+(goal.raised>0?"max(8px,"+part+"%)":"0")+'"></i></div>'+
      '<p class="support-left"><span>'+said+'</span><span>'+left+'</span></p></li>';
  };
  function paint(root,answer) {
    const goals=answer?.goals??[],known=goals.length>0;
    root.innerHTML='<h3>'+uiText(known?"Metas":"Para onde vai")+'</h3>'+(known?'<ul class="support-goals">'+goals.map(bar).join("")+'</ul>'+
        '<p class="support-note">'+uiText(goals.every(goal=>goal.raised>=goal.target)?"Todas batidas. O que passar fica para o mês que vem.":"O dinheiro enche uma meta de cada vez, nesta ordem.")+'</p>':
      // Without an answer the amounts are not known: no bar with an invented zero, only what the money is for.
      '<ul class="support-why">'+Object.values(KNOWN).map(([name,line])=>'<li><strong>'+uiText(name)+'</strong><span>'+uiText(line)+'</span></li>').join("")+'</ul>');
  }
  // The address never comes from the page: each shell opens the one it has written inside.
  async function leave(status,way) {
    status.textContent="";away=true;
    try {
      if (window.LanceFiles) {if ((way==="card"?window.LanceFiles.openSponsors?.():window.LanceFiles.openSupport?.())!==true) throw new Error();}
      else if (window.LanceDesktopSupport) await (way==="card"?window.LanceDesktopSupport.card():window.LanceDesktopSupport.open());
      else window.open(SUPPORT_URLS[way],"_blank","noopener,noreferrer");
    } catch (_) {
      status.innerHTML=uiText("Não deu para abrir. Escreva este endereço no navegador:")+' <b>'+SUPPORT_URLS[way].replace("https://","")+'</b>';
    }
  }
  function open() {
    const view=appWindows.open({label:uiText("Apoiar o LanceMate"),className:"app-support"});
    view.body.innerHTML='<div class="support-head"><button type="button" id="supportBack"></button><h2 tabindex="-1">'+uiText("Apoiar o LanceMate")+'</h2></div>'+
      '<div class="support-top"><span class="app-window-ball">'+HEART+'</span><p>'+uiText("O app é grátis e sem anúncio. Se ele ajuda você, dá para ajudar de volta.")+'</p></div><section id="supportGoals"></section>'+
      '<section><h3>'+uiText("Como apoiar")+'</h3>'+appRows([["supportPix","Pix",PIX,uiText("No Brasil, pelo LivePix. Abre fora do app.")],["supportCard",uiText("Cartão"),CARD,uiText("De qualquer país, pelo GitHub. Precisa de conta lá.")]])+'<p id="supportStatus" role="status"></p></section>'+
      '<section id="supportThanks"></section><p class="support-note">'+uiText("Apoiar é opcional e não libera nenhuma função: o app é igual para todo mundo. Quem quiser recebe um agradecimento no perfil.")+'</p>';
    const back=view.body.querySelector("#supportBack"),goals=view.body.querySelector("#supportGoals");
    windowBack(back);back.onclick=()=>view.close();
    for (const [id,way] of [["#supportPix","pix"],["#supportCard","card"]]) view.body.querySelector(id).onclick=()=>void leave(view.body.querySelector("#supportStatus"),way);
    paint(goals,null);if (SUPPORT_OUTSIDE) supportThanks.section(view.body.querySelector("#supportThanks"));
    // Back from the page of the donation: the goals are asked again, once each time, so what was just given is not missing.
    const again=()=>{
      if (!view.open) {document.removeEventListener("visibilitychange",again);return;}
      if (document.hidden||!away) return;
      away=false;kept=null;void ask().then(answer=>{if (view.open&&answer?.shown) paint(goals,answer);});
    };
    document.addEventListener("visibilitychange",again);
    void (SUPPORT_OUTSIDE?ask():Promise.resolve({shown:false})).then(answer=>{
      if (!view.open||!answer) return;
      if (!answer.shown) {
        view.body.querySelectorAll("section:not(#supportGoals),.support-note").forEach(part=>part.remove());
        goals.innerHTML='<p class="support-note" role="status">'+uiText("O apoio está fechado agora. Obrigado por querer ajudar.")+'</p>';back.focus();return;
      }
      paint(goals,answer);
    });
    return view;
  }
  return Object.freeze({open,entries,look,read,HEART});
})();
const openSupport=()=>supportScreen.open();
Object.assign(UI_MESSAGES,{
  "Apoiar o LanceMate":["Support LanceMate","Apoyar LanceMate"],
  "Apoiar":["Support","Apoyar"],
  "Ajude a manter o app grátis":["Help keep the app free","Ayuda a mantener la app gratis"],
  "O app é grátis e sem anúncio. Se ele ajuda você, dá para ajudar de volta.":["The app is free and has no ads. If it helps you, you can help it back.","La app es gratis y no tiene anuncios. Si te ayuda, tú también puedes ayudarla."],
  "Metas":["Goals","Metas"],"Para onde vai":["Where it goes","Adónde va"],"Como apoiar":["How to support","Cómo apoyar"],
  "Servidor":["Server","Servidor"],"Contas, partidas pela internet e a cópia do seu progresso.":["Accounts, games over the internet and the copy of your progress.","Cuentas, partidas por internet y la copia de tu progreso."],
  "Entrar na Play Store":["Getting into the Play Store","Entrar en Play Store"],"A taxa que o Google cobra uma vez de quem publica.":["The fee Google charges once from whoever publishes.","La tarifa que Google cobra una vez a quien publica."],
  "Assinatura do Claude":["Claude subscription","Suscripción a Claude"],"A inteligência artificial que ajuda a escrever o app.":["The artificial intelligence that helps write the app.","La inteligencia artificial que ayuda a escribir la app."],
  "por mês":["per month","al mes"],"uma vez só":["only once","una sola vez"],
  "{raised} de {target}":["{raised} of {target}","{raised} de {target}"],"Faltam {left}":["{left} to go","Faltan {left}"],"Meta batida!":["Goal reached!","¡Meta cumplida!"],
  "O dinheiro enche uma meta de cada vez, nesta ordem.":["The money fills one goal at a time, in this order.","El dinero llena una meta a la vez, en este orden."],
  "Todas batidas. O que passar fica para o mês que vem.":["All reached. Anything extra goes to next month.","Todas cumplidas. Lo que sobre queda para el próximo mes."],
  "No Brasil, pelo LivePix. Abre fora do app.":["In Brazil, through LivePix. Opens outside the app.","En Brasil, por LivePix. Se abre fuera de la app."],
  "Cartão":["Card","Tarjeta"],"De qualquer país, pelo GitHub. Precisa de conta lá.":["From any country, through GitHub. You need an account there.","Desde cualquier país, por GitHub. Necesitas una cuenta allí."],
  "Apoiar é opcional e não libera nenhuma função: o app é igual para todo mundo. Quem quiser recebe um agradecimento no perfil.":["Supporting is optional and unlocks no feature: the app is the same for everyone. Anyone who wants it gets a thank you on their profile.","Apoyar es opcional y no desbloquea ninguna función: la app es igual para todos. Quien quiera recibe un agradecimiento en su perfil."],
  "Já apoiou?":["Already donated?","¿Ya apoyaste?"],"Já apoiei":["I have donated","Ya apoyé"],"Pedir um agradecimento no perfil. É opcional.":["Ask for a thank you on your profile. It is optional.","Pedir un agradecimiento en el perfil. Es opcional."],
  "Já apoiou? Com uma conta no app, dá para pedir um agradecimento no perfil. É opcional.":["Already donated? With an account in the app, you can ask for a thank you on your profile. It is optional.","¿Ya apoyaste? Con una cuenta en la app, puedes pedir un agradecimiento en el perfil. Es opcional."],
  "Como você apoiou?":["How did you donate?","¿Cómo apoyaste?"],"Quantas vezes?":["How often?","¿Cuántas veces?"],"Uma vez":["Once","Una vez"],"Todo mês":["Every month","Cada mes"],
  "Em que dia? Se é todo mês, o mais recente.":["On what day? If it is every month, the latest one.","¿Qué día? Si es cada mes, el más reciente."],
  "Vão para a equipe só o nome da sua conta e o que você marcou aqui. Quando a equipe decide, o pedido é apagado. O valor da doação nunca aparece no app.":["Only the name of your account and what you marked here go to the team. When the team decides, the request is deleted. The amount you gave never appears in the app.","Solo van al equipo el nombre de tu cuenta y lo que marcaste aquí. Cuando el equipo decide, el pedido se borra. El importe de la donación nunca aparece en la app."],
  "Enviar pedido":["Send request","Enviar pedido"],"Pedido enviado":["Request sent","Pedido enviado"],"Desistir do pedido":["Withdraw the request","Retirar el pedido"],"Pedido apagado.":["Request deleted.","Pedido borrado."],
  "A equipe confere à mão. Se confirmar, o agradecimento aparece no seu perfil.":["The team checks by hand. If it is confirmed, the thank you appears on your profile.","El equipo lo comprueba a mano. Si lo confirma, el agradecimiento aparece en tu perfil."],
  "Os pedidos estão fechados agora.":["Requests are closed right now.","Los pedidos están cerrados ahora."],
  "Você já tinha um pedido esperando.":["You already had a request waiting.","Ya tenías un pedido en espera."],
  "Recebida":["Received","Recibido"],"Opcional":["Optional","Opcional"],"Não conta no total de conquistas.":["It does not count in the total of achievements.","No cuenta en el total de logros."],
  "Recebida em {date}. Fica para sempre e não conta no total.":["Received on {date}. It stays forever and does not count in the total.","Recibido el {date}. Se queda para siempre y no cuenta en el total."],
  "Patrocinador":["Sponsor","Patrocinador"],"Não deu certo. Tente de novo.":["That did not work. Try again.","No funcionó. Inténtalo de nuevo."],"Sem internet. Tente de novo quando a conexão voltar.":["No internet. Try again when the connection is back.","Sin internet. Inténtalo de nuevo cuando vuelva la conexión."],
  "Esta parte ainda não foi ligada no servidor.":["This part is not turned on in the server yet.","Esta parte aún no está activada en el servidor."],
  "Mostrar o selo Patrocinador no meu nome":["Show the Sponsor badge on my name","Mostrar la insignia Patrocinador en mi nombre"],"Vale até {day}.":["Lasts until {day}.","Vale hasta el {day}."],
  "O selo aparece no seu nome.":["The badge appears on your name.","La insignia aparece en tu nombre."],"O selo não aparece mais no seu nome.":["The badge no longer appears on your name.","La insignia ya no aparece en tu nombre."],
  "Já foram muitos pedidos. Tente de novo daqui a alguns dias.":["There were too many requests. Try again in a few days.","Ya hubo muchos pedidos. Inténtalo de nuevo en unos días."],"Confira o dia. Vale até 60 dias atrás.":["Check the day. It can be up to 60 days ago.","Revisa el día. Puede ser de hasta 60 días atrás."],
  "Não deu para abrir. Escreva este endereço no navegador:":["It could not be opened. Type this address in the browser:","No se pudo abrir. Escribe esta dirección en el navegador:"],
  "O apoio está fechado agora. Obrigado por querer ajudar.":["Support is closed right now. Thank you for wanting to help.","El apoyo está cerrado ahora. Gracias por querer ayudar."]
});
