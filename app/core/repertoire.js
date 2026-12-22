/* SPDX-License-Identifier: AGPL-3.0-only */
const REPERTOIRE_KEY="lcRepertoire";
const REPERTOIRE_ID=/^rep-[a-f0-9]{24}$/;
const REPERTOIRE_LIMIT=30;
const REPERTOIRE_PLIES=48;
let repertoireGroup=null;
let repertoireEdit=null;

function repertoireId() {
  return "rep-"+Array.from(crypto.getRandomValues(new Uint8Array(12)),value=>value.toString(16).padStart(2,"0")).join("");
}

function validRepertoireTitle(text) {
  return typeof text==="string" && text.trim()===text && text.length>=1 && text.length<=72;
}

function validateRepertoires(groups) {
  if (!Array.isArray(groups)||groups.length>REPERTOIRE_LIMIT) throw Error("Dados de repertório inválidos.");
  const ids=new Set();
  const accept=id=>{
    if (typeof id!=="string"||!REPERTOIRE_ID.test(id)||ids.has(id)) throw Error("Identificador de repertório inválido.");
    ids.add(id);
  };
  for (const group of groups) {
    if (!record(group)||!validRepertoireTitle(group.title)||!["w","b"].includes(group.color)||
        !Array.isArray(group.lines)||group.lines.length>REPERTOIRE_LIMIT) throw Error("Repertório inválido.");
    accept(group.id);
    if(Object.hasOwn(group,"documentOrigin"))validateDocumentOrigin(group.documentOrigin,"repertoire");
    for (const line of group.lines) {
      if (!record(line)||!validRepertoireTitle(line.title)||!Array.isArray(line.moves)||line.moves.length<(group.color==="b"?2:1)||
          line.moves.length>REPERTOIRE_PLIES) throw Error("Linha de repertório inválida.");
      accept(line.id);
      validatedRecordMoves(line.moves);
    }
  }
  return groups;
}

function loadRepertoires() {
  try { return validateRepertoires(readSaved(REPERTOIRE_KEY,[])); }
  catch (_) { return []; }
}
let repertoires=loadRepertoires();

function repertoireItems(){
  return playerStudy.personalMode()==="device"?repertoires:playerStudy.personalValue("repertoire",[]);
}
async function storeRepertoires(groups,authority=playerStudy.capture()) {
  const checked=validateRepertoires(groups);
  if(!playerStudy.personalCurrent(authority))throw Error("STUDY_SCOPE_UNAVAILABLE");
  if(playerStudy.personalMode(authority)==="device"){writeSaved(REPERTOIRE_KEY,checked);repertoires=checked;return;}
  await playerStudy.mutatePersonal(authority,data=>{data.repertoire=checked;});
}

function repertoireMoves(pgn,color) {
  const chess=new Chess();
  if (!pgn||pgn.length>12000||!chess.load_pgn(pgn)||chess.header().FEN||chess.header().SetUp) {
    throw Error("Use uma sequência PGN legal a partir da posição inicial.");
  }
  const moves=chess.history();
  if (moves.length>REPERTOIRE_PLIES || moves.length<(color==="b"?2:1)) {
    throw Error("Inclua pelo menos um lance da sua cor e no máximo 24 lances numerados.");
  }
  return moves;
}

function repertoirePGN(group,line) {
  const chess=new Chess();
  chess.header("Event",pgnName(group.title+" · "+line.title,"Repertório"),"Result","*");
  for (const san of line.moves) chess.move(san);
  return chess.pgn()+"\n";
}

function repertoireOpening(group) {
  const [first,...rest]=group.lines;
  const lesson=line=>({n:line.title,personalId:line.id,mv:line.moves.map(san=>[san,"Lance do seu repertório."])});
  return {id:group.id,nome:group.title,lado:group.color,personal:true,
    b:lesson(first),v:rest.map(line=>({...lesson(line),f:0}))};
}

function launchRepertoire(group,line) {
  if(onlineRoom.session){
    const current=repertoireItems().find(x=>x.id===group.id);
    if(!current||!current.lines.some(x=>x.id===line.id&&x.moves.join(" ")===line.moves.join(" ")))return;
    group=current;
  }
  const index=group.lines.findIndex(item=>item.id===line.id);
  if (index<0) return;
  repertoireGroup=group.id;
  learnSection="repertoire";
  CO=repertoireOpening(group);
  openLine(index-1);
}

function renderRepertoire(menu) {
  const authority=playerStudy.capture(),groups=repertoireItems();
  const heading=document.createElement("header");heading.className="learnhead repertoire-head";
  heading.innerHTML='<div><div class="eyebrow">'+uiText("Formação individual")+'</div><h1>'+uiText("Meu repertório")+'</h1><p class="lede">'+uiText("Organize linhas pessoais e pratique suas variantes.")+(playerStudy.personalMode()==="device"?" "+uiText("Estudo local do aparelho; autoria não confirmada."):playerStudy.personalMode()==="unavailable"?" "+uiText("Entre com uma conta verificada para salvar registros próprios."):"")+'</p></div>';
  const back=menu.querySelector("#learnHome");back.setAttribute("aria-label",uiText("‹ Aprender"));back.innerHTML=learnIcon("back",true);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
  const group=groups.find(item=>item.id===repertoireGroup);
  if (!group) { renderRepertoireGroups(menu,authority,groups); return; }
  const next=group.lines.find(line=>{
    const progress=openingProgress(group.id+":"+line.id);
    return progress?.pv&&(!progress.due||progress.due<=Date.now());
  });
  const editing=group.lines.find(line=>line.id===repertoireEdit);
  menu.insertAdjacentHTML("beforeend",'<section class="settings-card"><button id="repList">'+uiText("‹ Repertórios")+'</button>'+
    '<h2>'+escapeHTML(group.title)+'</h2><p>'+uiText(group.color==="w"?"Brancas":"Pretas")+'</p>'+
    '<div class="action-grid"><button type="button" id="repPortable">'+uiText("Exportar estudo")+'</button></div>'+
    (next?'<button class="primary" id="repReview">'+uiText("Fazer revisão pendente")+'</button>':"")+
    '<div id="repLines" class="setup-options"></div>'+
    '<form id="repLine"><h3>'+uiText(editing?"Editar linha":"Adicionar linha")+'</h3>'+
    '<label>'+uiText("Nome da linha")+'<input name="title" maxlength="72" required></label>'+
    '<label>'+uiText("Lances em PGN")+'<textarea name="line" rows="3" maxlength="12000" placeholder="1. e4 e5 2. Nf3" required></textarea></label>'+
    '<div class="action-grid"><button class="primary">'+uiText("Salvar linha")+'</button>'+(editing?' <button type="button" id="repCancel">'+uiText("Cancelar edição")+'</button>':"")+'</div></form>'+
    '<p role="status" id="repStatus"></p><button id="repDelete">'+uiText("Excluir repertório")+'</button></section>');
  $("#repPortable").onclick=event=>{if(playerStudy.personalCurrent(authority))void openPortableStudy("repertoire",group,event.currentTarget);};
  $("#repList").onclick=()=>{repertoireGroup=repertoireEdit=null;renderLearnMenu();};
  if (next) $("#repReview").onclick=()=>{if(playerStudy.personalCurrent(authority)){launchRepertoire(group,next);start("prova");}};
  $("#repDelete").onclick=()=>repertoireChange(async()=>{
    if (!confirm(uiText("Excluir este repertório e suas linhas?"))) return false;
    await storeRepertoires(groups.filter(item=>item.id!==group.id),authority);
    repertoireGroup=repertoireEdit=null;
  });
  for (const line of group.lines) {
    const article=document.createElement("article");
    const progress=openingProgress(group.id+":"+line.id);
    article.innerHTML='<h3>'+escapeHTML(line.title)+'</h3><p>'+
      uiText(line.moves.length===1?"1 meio-lance":"{count} meios-lances",{count:line.moves.length})+" · "+
      uiText(progress.pv?"Prova aplicada":progress.pr?"Prática concluída":"A estudar")+'</p>'+
      '<div class="row action-grid"><button class="primary" data-repertoire-study>'+uiText("Estudar")+'</button><button data-repertoire-edit>'+uiText("Editar")+'</button>'+
      '<button data-repertoire-export>'+uiText("Exportar PGN")+'</button><button data-repertoire-remove>'+uiText("Excluir linha")+'</button></div>';
    article.querySelector("[data-repertoire-study]").onclick=()=>{if(playerStudy.personalCurrent(authority))launchRepertoire(group,line);};
    article.querySelector("[data-repertoire-edit]").onclick=()=>{
      repertoireEdit=line.id;
      renderLearnMenu();
      $("#repLine [name=title]").focus();
    };
    article.querySelector("[data-repertoire-export]").onclick=()=>{
      if(!playerStudy.personalCurrent(authority))return;
      try { exportText(repertoirePGN(group,line),"pgn"); }
      catch (error) { $("#repStatus").textContent=uiText(error.message); }
    };
    article.querySelector("[data-repertoire-remove]").onclick=()=>repertoireChange(async()=>{
      if (!confirm(uiText("Excluir esta linha do repertório?"))) return false;
      await replaceRepertoire(group,group.lines.filter(item=>item!==line),authority,groups);
      repertoireEdit=null;
    });
    $("#repLines").append(article);
  }
  const form=$("#repLine");
  if (editing) {
    form.elements.title.value=editing.title;
    form.elements.line.value=repertoirePGN(group,editing);
    $("#repCancel").onclick=()=>{repertoireEdit=null;renderLearnMenu();};
  }
  form.onsubmit=event=>{
    event.preventDefault();
    repertoireChange(async()=>{
      const title=form.elements.title.value.trim();
      const moves=repertoireMoves(form.elements.line.value.trim(),group.color);
      if (!editing&&group.lines.length>=REPERTOIRE_LIMIT) throw Error("Este repertório já tem 30 linhas.");
      const same=editing&&editing.moves.join(" ")===moves.join(" ");
      const line={id:same?editing.id:repertoireId(),title,moves};
      await replaceRepertoire(group,editing?group.lines.map(item=>item===editing?line:item):[...group.lines,line],authority,groups);
      repertoireEdit=null;
    });
  };
}

function replaceRepertoire(group,lines,authority,groups=repertoireItems()) {
  return storeRepertoires(groups.map(item=>item.id===group.id?{...group,...revisedDocumentOrigin(group,"repertoire"),lines}:item),authority);
}

async function repertoireChange(change) {
  const authority=playerIdentity.capture();
  try { if (await change()!==false&&playerIdentity.reportCurrent(authority)) renderLearnMenu(); }
  catch (error) { if($("#repStatus"))$("#repStatus").textContent=uiText(error.message==="STUDY_SCOPE_CONCURRENT"||error.message==="STUDY_SCOPE_UNAVAILABLE"?"Não foi possível salvar o progresso da aula. Tente novamente.":error.message); }
}

function renderRepertoireGroups(menu,authority=playerStudy.capture(),groups=repertoireItems()) {
  menu.insertAdjacentHTML("beforeend",'<div id="repGroups" class="setup-options"></div>'+
    '<form class="settings-card" id="repCreate"><h2>'+uiText("Novo repertório")+'</h2>'+
    '<label>'+uiText("Nome")+'<input name="title" maxlength="72" required></label>'+
    '<label>'+uiText("Minha cor")+'<select name="color"><option value="w">'+uiText("Brancas")+
    '</option><option value="b">'+uiText("Pretas")+'</option></select></label>'+
    '<button class="primary">'+uiText("Criar repertório")+'</button><p role="status" id="repStatus"></p></form>');
  for (const group of groups) {
    const button=document.createElement("button");
    button.textContent=group.title+" · "+uiText(group.color==="w"?"Brancas":"Pretas")+" · "+
      uiText(group.lines.length===1?"1 linha":"{count} linhas",{count:group.lines.length});
    button.dataset.repertoireGroup=group.id;
    button.onclick=()=>{if(!playerStudy.personalCurrent(authority))return;repertoireGroup=group.id;repertoireEdit=null;renderLearnMenu();};
    $("#repGroups").append(button);
  }
  $("#repCreate").onsubmit=event=>{
    event.preventDefault();
    const {title,color}=event.target.elements;
    repertoireChange(async()=>{
      if (groups.length>=REPERTOIRE_LIMIT) throw Error("Você já tem 30 repertórios.");
      const group={id:repertoireId(),title:title.value.trim(),color:color.value,lines:[]};
      await storeRepertoires([...groups,group],authority);
      repertoireGroup=group.id;
    });
  };
}
