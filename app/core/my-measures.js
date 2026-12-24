/* SPDX-License-Identifier: AGPL-3.0-only */
/* What the team decided about this account in online games: the player reads why, answers once and sees until when.
   The server is the one that enforces it. While the server does not have proposal 029, nothing appears. */
Object.assign(UI_MESSAGES,{
  "Aviso da equipe do LanceMate":["Warning from the LanceMate team","Aviso del equipo de LanceMate"],
  "Suas partidas online estão suspensas até {day}":["Your online games are suspended until {day}","Tus partidas online están suspendidas hasta {day}"],
  "Sua suspensão foi retirada":["Your suspension was removed","Tu suspensión fue retirada"],"Um aviso para você foi retirado":["A warning to you was removed","Un aviso para ti fue retirado"],
  "Você continua estudando e jogando no aparelho. Sua conta e seu histórico não mudam.":["You can keep studying and playing on this device. Your account and history do not change.","Puedes seguir estudiando y jugando en el dispositivo. Tu cuenta y tu historial no cambian."],
  "Você pode continuar jogando.":["You can keep playing.","Puedes seguir jugando."],
  "Entendi":["Got it","Entendido"],"Responder à equipe":["Answer the team","Responder al equipo"],"Sua resposta (só dá para mandar uma)":["Your answer (you can only send one)","Tu respuesta (solo puedes enviar una)"],
  "Mandar resposta":["Send answer","Enviar respuesta"],"Escreva a resposta.":["Write your answer.","Escribe la respuesta."],"Resposta enviada. A equipe vai ler.":["Answer sent. The team will read it.","Respuesta enviada. El equipo la leerá."],
  "Você respondeu: {text}":["You answered: {text}","Respondiste: {text}"],"Não deu para mandar agora. O que você escreveu continua aqui.":["Could not send now. What you wrote is still here.","No se pudo enviar ahora. Lo que escribiste sigue aquí."]
});
const playerMeasures={user:null,rows:[],at:0,busy:false,missing:false,box:null,drafts:new Map()};
const measureDay=value=>new Date(value).toLocaleString(uiLanguage,{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
const measuresSeen=()=>{const seen=readSaved("lcMeasuresSeen",[]);return Array.isArray(seen)?seen:[];};
function measuresShown() {
  const seen=measuresSeen();
  return playerMeasures.rows.filter(row=>row.active||(row.lifted_at?seen.includes(row.id)&&!seen.includes(row.id+":fim"):row.kind==="warning"&&!seen.includes(row.id)));
}
const measureSuspended=()=>playerMeasures.rows.some(row=>row.active);
// True when something changed: drawing again for nothing would take the cursor from who is writing.
async function measuresRead(session) {
  const own=playerMeasures,before=JSON.stringify(own.rows);
  if(own.user!==session.userId){Object.assign(own,{user:session.userId,rows:[],at:0});own.drafts.clear();}
  if(own.busy||own.missing||Date.now()-own.at<(onlineRoom.error?15000:300000))return;
  own.busy=true;
  try{
    const rows=await roomAuthorized("/rest/v1/rpc/lance_my_measures",{},AbortSignal.timeout(10000),session);
    if(!Array.isArray(rows)||own.user!==session.userId)return;
    own.rows=rows.filter(row=>typeof row?.id==="string"&&typeof row.reason==="string");own.at=Date.now();
    // A suspension is always read before it can be removed.
    const active=own.rows.filter(row=>row.active).map(row=>row.id),seen=measuresSeen();
    if(active.some(id=>!seen.includes(id)))measuresKeep(active);
  }catch(error){if(error.status===404)own.missing=true;else own.at=Date.now()-240000;}
  finally{own.busy=false;}
  return before!==JSON.stringify(own.rows);
}
function measuresKeep(ids) {try{writeSaved("lcMeasuresSeen",[...new Set([...measuresSeen(),...ids])].slice(-100));}catch(_){}}
function measureCard(row) {
  const card=document.createElement("section"),title=document.createElement("h3"),why=document.createElement("p"),note=document.createElement("p"),actions=document.createElement("div");
  card.className="auth-surface measure-notice";card.dataset.measure=row.id;title.tabIndex=-1;why.className="measure-reason";note.className="lobby-hint";actions.className="action-grid";
  title.textContent=row.lifted_at?uiText(row.kind==="suspension"?"Sua suspensão foi retirada":"Um aviso para você foi retirado"):
    row.active?uiText("Suas partidas online estão suspensas até {day}",{day:measureDay(row.ends_at)}):uiText("Aviso da equipe do LanceMate");
  why.textContent=row.lifted_at?row.lift_reason:row.reason;
  note.textContent=uiText(row.active?"Você continua estudando e jogando no aparelho. Sua conta e seu histórico não mudam.":"Você pode continuar jogando.");
  card.append(title,why,note);
  if(row.reply){const said=document.createElement("p");said.className="measure-reply";said.textContent=uiText("Você respondeu: {text}",{text:row.reply});card.append(said);}
  if(!row.active)actions.append(measureButton("Entendi",()=>{measuresKeep([row.lifted_at?row.id+":fim":row.id]);measuresPaint();$("#onlineLobbyHeading,#accountActionsHeading")?.focus();}));
  if(!row.lifted_at&&!row.reply)measureAnswer(row,card,actions);
  card.append(actions);
  return card;
}
function measureButton(label,action,className="") {
  const item=document.createElement("button");item.type="button";item.className=className;item.textContent=uiText(label);item.onclick=action;return item;
}
function measureAnswer(row,card,actions) {
  const form=document.createElement("form"),label=document.createElement("label"),text=document.createElement("textarea"),fail=document.createElement("p"),send=measureButton("Mandar resposta",null,"auth-primary");
  const open=measureButton("Responder à equipe",()=>{form.hidden=false;open.hidden=true;playerMeasures.drafts.set(row.id,text.value);text.focus();});
  text.id="measureReply-"+row.id;text.maxLength=1000;text.rows=3;text.value=playerMeasures.drafts.get(row.id)??"";text.oninput=()=>playerMeasures.drafts.set(row.id,text.value);
  form.hidden=!playerMeasures.drafts.has(row.id);open.hidden=!form.hidden;fail.setAttribute("role","alert");send.type="submit";
  label.append(uiText("Sua resposta (só dá para mandar uma)"),text);form.append(label,fail,send);
  form.onsubmit=async event=>{
    event.preventDefault();const message=text.value.trim(),session=onlineRoom.session;
    if(!message){fail.textContent=uiText("Escreva a resposta.");text.focus();return;}
    if(send.disabled||!session)return;
    send.disabled=true;fail.textContent="";
    try{
      await roomAuthorized("/rest/v1/rpc/lance_reply_measure",{measure:row.id,message},AbortSignal.timeout(10000),session);
      row.reply=message;playerMeasures.drafts.delete(row.id);measuresPaint();
      const card=document.querySelector('[data-measure="'+row.id+'"]'),note=document.createElement("p");note.setAttribute("role","status");note.textContent=uiText("Resposta enviada. A equipe vai ler.");card?.append(note);card?.querySelector("h3").focus();
    }catch(error){
      // Already answered on another device: what was sent there appears here.
      if(error.code==="P0409"){playerMeasures.at=0;playerMeasures.drafts.delete(row.id);await measuresRead(session);measuresPaint();return;}
      fail.textContent=uiText("Não deu para mandar agora. O que você escreveu continua aqui.");send.disabled=false;}
  };
  card.append(form);actions.append(open);
}
function measuresPaint() {
  const box=playerMeasures.box;if(!box?.isConnected)return;
  box.replaceChildren(...measuresShown().map(measureCard));box.hidden=!box.childElementCount;box.lang=uiLanguage;
  if(onlineRoom.pending)return;
  for(const control of document.querySelectorAll("#matchFind,#roomCreate,#roomSimul,#roomJoin button"))control.disabled=measureSuspended();
}
// Called by the lobby and by the account screen each time they are drawn.
function measuresNotice(before) {
  const session=onlineRoom.session;if(!before||!session||onlineRoom.lan)return;
  const box=document.createElement("div");box.className="measure-notices";box.hidden=true;before.before(box);playerMeasures.box=box;
  if(playerMeasures.user===session.userId)measuresPaint();
  void measuresRead(session).then(changed=>{if(changed)measuresPaint();});
}
