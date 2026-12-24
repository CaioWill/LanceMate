/* SPDX-License-Identifier: AGPL-3.0-only */
/* Relatos de conteúdo dos dois cursos: um toque no que está errado, texto se a pessoa quiser.
 * Ficam em lcContentReports, neste aparelho. O envio (report-send.js) só existe quando raw/online.json diz "reports": true.
 * Nunca entram partida, tabuleiro da pessoa ou conta: só a referência do material público. A resposta do exercício
 * só vai quando a pessoa escolhe "Minha resposta estava certa", e a janela avisa. O curso de inglês pede a mesma
 * janela por LanceShell.report (english-report.js diz o que está na tela dele). */
const CR_VERSION="1.2.1",CR_KEY="lcContentReports",CR_NOTE=500,CR_KEEP=600;
const CR_KINDS=Object.freeze({
 texto:["Texto mal escrito","Badly written text","Texto mal escrito"],traducao:["Tradução errada","Wrong translation","Traducción incorrecta"],
 conceito:["Explicação errada","Wrong explanation","Explicación incorrecta"],posicao:["Posição ou lance errado","Wrong position or move","Posición o jugada incorrecta"],
 solucao:["Solução errada","Wrong solution","Solución incorrecta"],incompleto:["Falta alguma coisa","Something is missing","Falta algo"],
 resposta:["Minha resposta estava certa","My answer was right","Mi respuesta era correcta"],portugues:["O português está errado","The Portuguese is wrong","El portugués está mal"],
 ingles:["O inglês está errado","The English is wrong","El inglés está mal"],desenho:["O desenho não combina","The picture does not match","El dibujo no corresponde"],som:["O som está errado","The sound is wrong","El sonido está mal"],
 acessibilidade:["Difícil de ler ou usar","Hard to read or use","Difícil de leer o usar"],outro:["Outra coisa","Something else","Otra cosa"]});
/* As opções de cada curso. A janela só mostra o que existe na tela: sem som, não pergunta do som. */
const CR_CHESS=["texto","traducao","conceito","posicao","solucao","incompleto","acessibilidade","outro"];
const CR_SPOKEN=["Falei certo e não contou","I said it right and it did not count","Lo dije bien y no contó"];
const crKind=row=>row.categoria==="resposta"&&row.parte==="fala"?lessonText(CR_SPOKEN):lessonText(CR_KINDS[row.categoria]);
const contentReportCopy={
 action:["Reportar problema no conteúdo","Report a content issue","Informar de un problema en el contenido"],
 title:["O que está errado?","What is wrong?","¿Qué está mal?"],
 more:["Quer contar mais? (opcional)","Want to say more? (optional)","¿Quieres contar más? (opcional)"],
 goes:["O que vai no relato","What the report includes","Qué incluye el informe"],
 item:["Onde","Where","Dónde"],phrase:["Frase","Sentence","Frase"],want:["O curso esperava","The course expected","El curso esperaba"],answer:["Sua resposta","Your answer","Tu respuesta"],
 later:["A resposta do curso (aparece depois que você responder)","The answer of the course (it shows after you answer)","La respuesta del curso (aparece después de que respondas)"],
 takes:["Sua resposta vai junto.","Your answer is included.","Tu respuesta se incluye."],nobody:["Seu nome e sua conta não vão.","Your name and account are not included.","Tu nombre y tu cuenta no se incluyen."],
 team:["Vai para a equipe do LanceMate. Sem internet, espera e vai depois.","It goes to the LanceMate team. Without internet, it waits and goes later.","Va al equipo de LanceMate. Sin internet, espera y se envía después."],
 both:["Os dois cursos na mesma lista.","Both courses in the same list.","Los dos cursos en la misma lista."],xadrez:["Xadrez","Chess","Ajedrez"],ingles:["Inglês","English","Inglés"],
 share:["Compartilhar","Share","Compartir"],noShare:["O envio não abriu. Use Copiar todos.","Sharing did not open. Use Copy all.","No se abrió. Usa Copiar todos."],text:["Texto","Text","Texto"],version:["Versão","Version","Versión"],
 never:["Suas partidas, respostas e conta não vão junto.","Your games, answers and account are not included.","Tus partidas, respuestas y cuenta no se incluyen."],
 stays:["O relato fica neste aparelho.","The report stays on this device.","El informe se queda en este dispositivo."],
 notice:["Mande só problemas de verdade. Quem usar para brincadeira ou ofensa pode ser bloqueado.","Please send real problems only. Anyone using this for jokes or insults may be blocked.","Envía solo problemas reales. Quien lo use para bromas u ofensas puede ser bloqueado."],
 send:["Enviar relato","Send report","Enviar informe"],keep:["Guardar relato","Save report","Guardar informe"],sending:["Enviando…","Sending…","Enviando…"],
 kept:["Relato guardado","Report saved","Informe guardado"],sent:["Relato enviado","Report sent","Informe enviado"],thanks:["Obrigado! A equipe vai olhar.","Thank you! The team will look at it.","¡Gracias! El equipo lo revisará."],
 where:["Ele está em Meus relatos.","It is in My reports.","Está en Mis informes."],
 full:["Não deu para guardar: o aparelho está sem espaço.","Could not save: the device is out of space.","No se pudo guardar: el dispositivo no tiene espacio."],
 mine:["Meus relatos","My reports","Mis informes"],empty:["Nenhum relato ainda.","No reports yet.","Aún no hay informes."],
 copyAll:["Copiar todos","Copy all","Copiar todos"],copied:["Copiado. Agora é só colar em uma mensagem.","Copied. Now paste it into a message.","Copiado. Ahora pégalo en un mensaje."],
 noCopy:["Este aparelho não deixou copiar.","This device did not allow copying.","Este dispositivo no permitió copiar."],
 remove:["Apagar","Delete","Borrar"],wipe:["Apagar todos","Delete all","Borrar todos"],sure:["Toque de novo para apagar","Tap again to delete","Toca de nuevo para borrar"],retry:["Enviar agora","Send now","Enviar ahora"],
 guardado:["Guardado neste aparelho","Saved on this device","Guardado en este dispositivo"],fila:["Esperando para enviar","Waiting to be sent","Esperando para enviarse"],enviado:["Enviado","Sent","Enviado"],recusado:["Não foi aceito","Not accepted","No se aceptó"]
};
const crText=k=>lessonText(contentReportCopy[k]);
const CR_BUILD="c812f3d4325c317b91823e1d82f4cab82a03f3a6";
const crSafe=s=>typeof s==="string"&&/^[a-zA-Z0-9_.:@/-]{1,160}$/.test(s);
function crContext(module,id,part,{kind="legacy",version=CR_BUILD,origin="official",language=uiLanguage,activity=null,edition=null,source=null}={}){
 if(!["work","legacy","incomplete"].includes(kind)||!["lesson","exercise","puzzle","assessment","opening","ending","study","library","diagram","tutor","explanation","contrast","complement"].includes(module)||!crSafe(part)||!["pt-BR","en","es"].includes(language)||!["official","third-party","dynamic","personal","community"].includes(origin))return null;
 if(kind!=="incomplete"&&(!crSafe(id)||!(crSafe(version)||Number.isSafeInteger(version)&&version>0)))return null;
 if(kind==="work"&&(!Number.isSafeInteger(version)||version<1||!crSafe(activity)||!crSafe(edition)))return null;
 return Object.freeze({kind,module,id:kind==="incomplete"?null:id,version:kind==="incomplete"?null:version,language,part,origin,
 activity:activity&&crSafe(activity)?activity:null,edition:edition&&crSafe(edition)?edition:null,source:source&&crSafe(source)?source:null});
}
const crIncomplete=(module,part,origin="dynamic")=>crContext(module,null,part,{kind:"incomplete",origin});
function crCollection(item,type){
 for(const spec of COLLECTION_CATALOG){const pack=installedCollections.get(spec.id);
  if(spec.type===type&&pack?.items.includes(item))return spec;}
 return null;
}
function crBook(state){
 const game=state?.game;if(!game)return null;
 const built=MASTER_GAMES.includes(game),spec=crCollection(game,"games");
 if(!built&&!spec)return crIncomplete("library","material");
 if(state.branch)return crIncomplete("explanation","analysis");
 const lines=libraryVariations(game),variant=state.variant?.line??state.variant;
 const exerciseSolution=Boolean(state.variant&&variant.exerciseSource&&variant.exerciseSource===libraryLesson(game));
 if(state.variant&&!lines.includes(variant)&&!exerciseSolution)return crIncomplete("library","variant");
 const part=state.exercise?"exercise":exerciseSolution?"exercise-solution-step-"+state.variant.cursor:state.variant?"variant-"+lines.indexOf(variant)+"-step-"+state.variant.cursor:"read-"+state.index;
 const language=state.exercise?libraryPassage(libraryLesson(game).question).lang:document.querySelector("#msg span[lang]")?.lang||variant?.lang||uiLanguage;
 return crContext("library",libraryKey(game),part,{version:spec?.sha256??CR_BUILD,origin:spec?"third-party":"official",source:spec?.id??null,language});
}
function crOpening(part){
 if(!CO||CO.personal||!OP.includes(CO))return crIncomplete("opening","personal-study","personal");
 return crContext("opening",CO.id,part,{language:part==="material"?openingPassage(CO.d).lang:document.querySelector("#msg span[lang]")?.lang||uiLanguage});
}
function contentReportContext(route=document.body.dataset.focusView){
 if(tab==="aprender"){
  if(route==="curriculum"&&studio?.curriculum){
   if(studio.personal)return crIncomplete("exercise","personal-study","personal");
   const lesson=CURRICULUM_LESSONS[studio.curriculum];if(!lesson||!lesson[studio.stage])return null;
   return crContext(studio.stage==="example"?"lesson":studio.stage==="contrast"?"contrast":"exercise",studio.curriculum,studio.stage+"-step-"+(studio.step??0));
  }
  if(route==="diagnostic"&&studio?.diagnostic)return crContext("assessment",DIAGNOSTIC_ID,studio.probe?"probe-"+studio.probe:"task-"+studio.index);
  if(route==="puzzle"&&puzzle){
   const match=e=>e[0]===puzzle.id&&e[1]===puzzle.fen&&JSON.stringify(e[4])===JSON.stringify(puzzle.tree);
   const built=[...PUZZLES,...EXTRA_PUZZLES].some(match)||[...puzzleBands.values()].some(band=>band.has(puzzle.id)&&match(band.get(puzzle.id)));
   const spec=COLLECTION_CATALOG.find(s=>s.type==="puzzles"&&installedCollections.get(s.id)?.items.some(match));
   if(!built&&!spec)return crIncomplete("puzzle","material");
   return crContext("puzzle",puzzle.id,puzzle.solution||puzzle.done?"solution":"material",{version:built?CR_BUILD:spec.sha256,origin:"third-party",source:built?"lichess":spec.id});
  }
  if(route==="endgame"&&studio?.guide)return crContext({book:"library",opening:"opening",ending:"ending"}[studio.guide.kind]??"study",studio.guide.kind+":"+studio.guide.id,"card-"+studio.guide.index);
  if(route==="opening")return crOpening((KEY?.split(":").at(-1)==="base"?"base":"line-"+KEY?.split(":").at(-1))+"-"+ph);
  if(route==="endgame"&&STUDIES.includes(studio?.study))return crContext("ending",studio.study.id,"material");
  if(route==="book")return crBook(master);
  if(route==="notebook"&&studio?.notebookAnalysis?.text&&!studio.notebookAnalysis.controller&&studio.notebookAnalysis.fen===g.fen())return crIncomplete("tutor","notebook-explanation");
  if(route==="lab"&&studio&&!studio.editor&&(studio.labAnalysis?.result&&studio.labAnalysis.fen===g.fen()||studio.desktopReport?.result&&studio.desktopReport.fen===g.fen()))return crIncomplete("explanation","analysis");
 }
 if(route==="review"&&tab==="rev"&&R?.tutor&&!R.self&&!R.loading&&document.querySelector("#msg .reading-prose"))return crIncomplete("tutor","explanation");
 if(route==="game"&&tab==="jogar"&&exam&&!exam.personal&&OP.some(o=>o.id===exam.key?.split(":")[0]))return crContext("assessment",exam.key.split(":")[0],"opening-exam");
 if(route==="game"&&tab==="jogar"&&!exam&&!studyReturn)return crIncomplete("diagram","game","personal");
 if(route==="game"&&tab==="jogar"&&mode==="historical"&&studyReturn?.master)return crBook(studyReturn.master);
 return null;
}
const crClean=(text,max)=>String(text??"").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g," ").trim().slice(0,max).replace(/[\uD800-\uDBFF]$/,"");
/* The field may stop in the middle of an emoji; half of one is not text, and the server refuses it. */
const crNote=text=>String(text??"").slice(0,CR_NOTE).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,"").trim();
/* What was typed and not sent waits here, one text per item, until the app closes. */
const crDrafts=new Map();
/* Onde a pessoa estava, em palavras. O código do item vai no relato, mas não precisa ser lido por ninguém. */
function crPlace(context){
 if(context.course==="ingles")return context.place;
 const step=/(?:step|task|card|read)-(\d+)/.exec(context.part||""),at=step?", "+lessonText(["passo {n}","step {n}","paso {n}"]).replace("{n}",Number(step[1])+1):"";
 const id=String(context.id??""),name={
  puzzle:()=>lessonText(["Problema {n}","Puzzle {n}","Problema {n}"]).replace("{n}",id),
  opening:()=>{const one=OP.find(item=>item.id===id);return one?openingPassage(one.nome).text:"";},
  ending:()=>{const one=STUDIES.find(item=>item.id===id);return one?uiText(one.name||one.title||one.nome||""):"";},
  library:()=>{const one=MASTER_GAMES.find(item=>libraryKey(item)===id);return one?[one.white,one.black].filter(Boolean).join(" x "):"";},
  assessment:()=>uiText("Diagnóstico")
 }[context.module];
 let words="";try{words=name?.()||(CURRICULUM_LESSONS[id]?($("#learnActivity .unit-intro h2, #studyPositionHeading h2")?.textContent||""):"");}catch(_){}
 return crClean((words||$("#ttl")?.textContent||"LanceMate")+at,120);
}
/* O item em uma linha: "puzzle:00a1". O texto da tela só acompanha material público. */
function contentReportMake(context,kind,note,excerpt="",now=Date.now()){
 if(!context||!Object.hasOwn(CR_KINDS,kind))return null;
 if(context.course==="ingles"){
  const row={v:1,id:crId(),curso:"ingles",unidade:crClean(context.unit,8),item:crClean(context.item,80),parte:crClean(context.part,40),categoria:kind,trecho:crClean(context.text,300),esperado:crClean(context.want,300),
   texto:crNote(note),versao:CR_VERSION,idioma:"pt-BR",data:new Date(now).toISOString(),estado:"guardado",lugar:crClean(context.place,120)};
  if(kind==="resposta"&&context.mine)row.resposta=crClean(context.mine,300);
  return row;
 }
 const known=context.kind!=="incomplete";
 return {v:1,id:crId(),curso:"xadrez",unidade:"",
  item:crClean(known?context.module+":"+context.id:context.module,160),parte:crClean(context.part,160),categoria:kind,
  trecho:known?crClean(excerpt,300):"",esperado:"",texto:crNote(note),versao:CR_VERSION,idioma:context.language,data:new Date(now).toISOString(),estado:"guardado",lugar:crPlace(context)};
}
const crId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),byte=>byte.toString(16).padStart(2,"0")).join("");
const crValid=row=>Boolean(row)&&typeof row==="object"&&/^[\w-]{1,40}$/.test(row.id)&&Object.hasOwn(CR_KINDS,row.categoria)&&["item","parte","trecho","texto","data","estado"].every(key=>typeof row[key]==="string");
function crList(){const rows=readSaved(CR_KEY,[]);return Array.isArray(rows)?rows.filter(crValid):[];}
function crSave(rows){try{if(rows.length)localStorage.setItem(CR_KEY,JSON.stringify(rows));else localStorage.removeItem(CR_KEY);crMore();return true;}catch(_){return false;}}
/* Até a 1.2.0 os relatos do inglês ficavam dentro do progresso do curso. Eles passam para esta lista, sem repetir e sem perder nenhum:
   só responde sim depois de guardados, e aí o curso esvazia a lista dele. */
function contentReportAdopt(rows){
 const list=(Array.isArray(rows)?rows:[]).filter(crValid);if(!list.length)return true;
 const have=crList(),known=new Set(have.map(row=>row.id)),more=list.filter(row=>!known.has(row.id));
 return !more.length||crSave([...have,...more.map(row=>({...row,curso:"ingles"}))].sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:0));
}
function crAdoptSaved(){
 const course=readSaved("lcEnglish",null);
 if(!Array.isArray(course?.reports)||!course.reports.length||!contentReportAdopt(course.reports))return;
 try{localStorage.setItem("lcEnglish",JSON.stringify({...course,reports:[]}));}catch(_){}
}
/* Muda só os estados, sobre a lista atual: um relato novo ou apagado durante o envio não se perde nem volta. */
const crStates=rows=>{const states=new Map(rows.map(row=>[row.id,row.estado]));crSave(crList().map(row=>states.has(row.id)?{...row,estado:states.get(row.id)}:row));};
function crMore(){const entry=document.querySelector("#moreReports");if(entry)entry.hidden=!crList().length;}
let crConfig=null,crSending=null;
const crReady=()=>crConfig??=LanceReports.config().then(config=>{if(!config)crConfig=null;return config;});
/* Só quem já abriu a Administração aqui manda com a conta: a equipe não tem limite por dia. Os outros nunca mandam a conta. */
const crToken=()=>{const session=onlineRoom.lan?null:onlineRoom.session;return session?.userId&&readSaved("lcAdminEntry","")===session.userId?session.token:"";};
/* Um envio por vez, com os relatos dos dois cursos. */
function contentReportFlush(force=false){
 return crSending??=(async()=>{
  const config=await crReady();if(!config)return null;
  const post=LanceReports.transport(config),token=crToken(),rows=crList();
  return LanceReports.flush(rows,{post,store:localStorage,token,force,save:()=>crStates(rows)});
 })().catch(()=>null).finally(()=>{crSending=null;});
}
const crWaiting=()=>crList().some(row=>row.estado==="fila");
addEventListener("online",()=>{if(crWaiting())void contentReportFlush();});
if(!appShell.lesson())crAdoptSaved();
addEventListener("load",()=>{crMore();setTimeout(()=>{if(crWaiting()&&navigator.onLine)void contentReportFlush();},4000);},{once:true});

let activeContentReport=null,activeContentReportCheck=null;
function contentReportInvalidate(){if(activeContentReport?.open)activeContentReport.close();}
const crNode=(tag,text,className)=>{const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(className)item.className=className;return item;};
const crButtonText=(text,action,className)=>{const item=crNode("button",text,className);item.type="button";item.onclick=action;return item;};
function crDialog(title){
 const modal=openSocialDialog(title),body=modal.querySelector(".social-content"),heading=modal.querySelector("h2"),back=modal.querySelector("form"),header=crNode("header",undefined,"content-report-header");
 modal.classList.add("social-b32","content-report-dialog");heading.before(header);header.append(heading,back);back.querySelector("button").textContent=uiText("Voltar");heading.tabIndex=-1;
 return {modal,body,heading,status:modal.querySelector(".social-status")};
}
function contentReportOpen(context,opener,resolve=()=>context){
 if(!context||document.querySelector("dialog[open]"))return;
 const scope=playerIdentity.capture(),check=()=>playerIdentity.reportCurrent(scope)&&JSON.stringify(resolve())===JSON.stringify(context);
 if(!check())return;
 const row=opener?.closest?.(".content-report-row"),excerpt=[...row?.childNodes??[]].filter(node=>node!==opener).map(node=>node.textContent).join(" ").replace(/\s+/g," ");
 const {modal,body,heading,status}=crDialog(crText("title"));activeContentReport=modal;activeContentReportCheck=check;
 let kind="",enabled=false;
 const english=context.course==="ingles",place=english?context.item+" "+context.part:JSON.stringify(context),draft=crDrafts.get(place),keepDraft=()=>{if(kind||note.value.trim())crDrafts.set(place,{kind,text:note.value});else crDrafts.delete(place);};
 const kinds=crNode("div",undefined,"content-report-kinds"),note=crNode("textarea"),goes=crNode("details",undefined,"content-report-goes"),facts=crNode("dl"),fine=crNode("p",undefined,"content-report-fine"),send=crButtonText(crText("keep"),()=>void submit(),"social-primary");
 kinds.setAttribute("role","group");kinds.setAttribute("aria-label",crText("title"));
 for(const id of english?context.kinds:CR_CHESS){const item=crButtonText(crKind({categoria:id,parte:context.part}),()=>{kind=id;for(const other of kinds.children)other.setAttribute("aria-pressed",String(other===item));send.disabled=false;tell();words();keepDraft();});item.dataset.kind=id;item.setAttribute("aria-pressed","false");kinds.append(item);}
 note.oninput=keepDraft;
 note.rows=2;note.maxLength=CR_NOTE;note.placeholder=crText("more");note.setAttribute("aria-label",crText("more"));
 const tell=()=>{
  const row=contentReportMake(context,kind||"outro","",excerpt);facts.replaceChildren();
  for(const [label,value,english] of [["item",row.lugar],[context.course==="ingles"?"phrase":"text",row.trecho],["want",row.esperado&&context.ask?crText("later"):row.esperado,!context.ask],["answer",row.resposta,true],["version",row.versao]]){
   if(!value)continue;const data=crNode("dd",value);if(english)data.lang="en";facts.append(crNode("dt",crText(label)),data);
  }
 };tell();
 goes.append(crNode("summary",crText("goes")),facts,crNode("p",crText(english?"nobody":"never")));send.disabled=true;
 const words=()=>{fine.textContent=(kind==="resposta"&&context.mine?crText("takes")+" ":"")+(enabled?crText("team")+" "+crText("notice"):crText("stays"));send.textContent=crText(enabled?"send":"keep");};words();
 void crReady().then(config=>{if(modal.open&&config&&!send.dataset.busy){enabled=true;words();}});
 /* No computador não existe a tela Mais: a lista também abre daqui. */
 const mine=()=>{const button=crButtonText(crText("mine")+" ("+crList().length+")",()=>{modal.addEventListener("close",()=>setTimeout(contentReportMine,0),{once:true});modal.close();},"content-report-mine");button.hidden=!crList().length;return button;};
 body.append(kinds,note,goes,fine,send,mine());
 if(draft){note.value=draft.text;kinds.querySelector('[data-kind="'+draft.kind+'"]')?.click();}
 async function submit(){
  if(!kind||send.dataset.busy)return;
  if(!check()){modal.close();return;}
  send.dataset.busy="1";const report=contentReportMake(context,kind,note.value,excerpt);if(enabled)report.estado="fila";
  if(!crSave([...crList(),report].slice(-CR_KEEP))){delete send.dataset.busy;status.textContent=crText("full");return;}
  crDrafts.delete(place);
  let title=crText("kept"),text=crText("where");
  if(enabled){
   send.disabled=true;send.textContent=crText("sending");
   if(crSending)await crSending;const result=await contentReportFlush(true),own=crList().find(item=>item.id===report.id);
   if(own?.estado==="enviado"){title=crText("sent");text=crText("thanks");}
   else text=(result?.why?LanceReports.message({...result,left:1},uiLanguage)+" ":"")+crText("where");
  }
  if(!modal.open)return;
  heading.textContent=title;modal.setAttribute("aria-label",title);body.replaceChildren(crNode("p",text),mine());heading.focus();
 }
 modal.addEventListener("close",()=>{if(activeContentReport===modal){activeContentReport=null;activeContentReportCheck=null;}if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});else if(context.back)context.back();else if(check())document.querySelector("[data-cr-focused] > .content-report-action")?.focus({preventScroll:true});},{once:true});
 heading.focus();
}
const crPlain=rows=>"LanceMate: "+crText("mine")+" ("+rows.length+")\n\n"+rows.map((row,index)=>[(index+1)+". "+crText(row.curso==="ingles"?"ingles":"xadrez")+", "+crKind(row),row.lugar&&crText("item")+": "+row.lugar,"("+row.item+", "+row.parte+")",row.trecho&&crText("text")+": "+row.trecho,row.esperado&&crText("want")+": "+row.esperado,row.resposta&&crText("answer")+": "+row.resposta,row.texto,crText("version")+" "+row.versao+", "+row.data.slice(0,10)].filter(Boolean).join("\n")).join("\n\n");
/* A folha de compartilhar do aparelho, quando existe */
const crShare=()=>typeof window.LanceFiles?.shareReports==="function"?async text=>{if(!window.LanceFiles.shareReports(text))throw Error("share");}:!window.LanceFiles&&typeof navigator.share==="function"?text=>navigator.share({title:"LanceMate",text}):null;
/* Mais, Meus relatos */
function contentReportMine(){
 if(document.querySelector("dialog[open]"))return;
 const {modal,body,heading,status}=crDialog(crText("mine"));let sure=null;
 const draw=()=>{
  const rows=crList().reverse(),share=crShare(),list=crNode("div",undefined,"content-report-list"),tools=crNode("div",undefined,"content-report-tools");
  body.replaceChildren(...(rows.length?[crNode("p",crText("both"),"content-report-fine")]:[]),list,tools);if(!rows.length){list.append(crNode("p",crText("empty")));heading.focus();return;}
  for(const row of rows){
   const item=crNode("article"),erase=crButtonText(crText("remove"),()=>{crSave(crList().filter(other=>other.id!==row.id));sure=null;draw();heading.focus();});
   erase.setAttribute("aria-label",crText("remove")+": "+crKind(row));
   const state=Object.hasOwn(contentReportCopy,row.estado)?row.estado:"guardado",told=crNode("small",crText(state),"content-report-state");told.dataset.state=state;
   item.append(crNode("small",crText(row.curso==="ingles"?"ingles":"xadrez")+", "+new Date(row.data).toLocaleDateString(uiLanguage,{day:"2-digit",month:"2-digit"})),crNode("strong",crKind(row)),
    ...[row.trecho||row.lugar,row.resposta&&crText("answer")+": "+row.resposta,row.texto].filter(Boolean).map(text=>crNode("p",text)),told,erase);list.append(item);
  }
  if(rows.some(row=>row.estado==="fila"))tools.append(crButtonText(crText("retry"),async event=>{event.currentTarget.disabled=true;const result=await contentReportFlush(true);if(!modal.open)return;draw();status.textContent=result?LanceReports.message(result,uiLanguage):crText("fila");}));
  if(share)tools.append(crButtonText(crText("share"),()=>Promise.resolve(share(crPlain(rows))).catch(error=>{if(error?.name!=="AbortError")status.textContent=crText("noShare");})));
  tools.append(crButtonText(crText("copyAll"),async()=>{try{await navigator.clipboard.writeText(crPlain(rows));status.textContent=crText("copied");}catch(_){status.textContent=crText("noCopy");}}),
   crButtonText(crText(sure==="all"?"sure":"wipe"),()=>{if(sure!=="all"){sure="all";draw();body.querySelector(".content-report-tools button:last-child").focus();return;}sure=null;crSave([]);draw();}));
 };
 draw();heading.focus();
}
/* One B35.6 icon per displayed material; existing anchors keep their listeners. */
function crButton(resolve){
 const b=document.createElement("button");b.type="button";b.className="content-report-action";
 b.setAttribute("aria-label",crText("action"));b.title=crText("action");b.setAttribute("aria-haspopup","dialog");
 const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");icon.setAttribute("viewBox","0 0 24 24");icon.setAttribute("aria-hidden","true");icon.setAttribute("focusable","false");
 icon.innerHTML='<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5"/><circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none"/>';
 b.append(icon);
 b.onclick=()=>{const c=resolve();if(c)contentReportOpen(c,b,resolve);};
 return b;
}
function crRemove(row){
 if(!row)return;
 row.querySelector(":scope > .content-report-action")?.remove();
 row.replaceWith(...row.childNodes);
}
function contentReportAction(host,resolve,anchor=null,focused=false){
 if(!host||!resolve())return null;
 anchor=anchor||host.querySelector(".learn-credit")||host.querySelector("h1,h2,h3,.eyebrow");
 if(anchor?.closest(".content-report-row"))return null;
 if(!anchor&&host.querySelector(":scope > .content-report-row"))return null;
 const row=document.createElement("div");row.className="content-report-row";
 if(focused)row.dataset.crFocused="";
 const b=crButton(resolve);
 if(anchor){anchor.before(row);row.append(anchor,b);}
 else {row.classList.add("content-report-row-alone");row.append(b);host.append(row);}
 return row;
}
function contentReportRefresh(route){
 if(activeContentReport?.open&&!activeContentReportCheck?.())contentReportInvalidate();
 const context=contentReportContext(route);
 let host=null,anchor=null;
 if(context){
  const activity=$("#learnActivity"),heading=$("#studyPositionHeading"),fenHeading=$("#fenWorkspaceHeading");
  if(route==="puzzle"){host=activity.querySelector(".puzzlework");anchor=host?.querySelector(".learn-credit");}
  else if(route==="book"){host=activity;anchor=activity.querySelector(".learn-credit");}
  else if(route==="opening"){host=$("#lesson");anchor=$("#openingLessonTitle");}
  else if(["curriculum","diagnostic","endgame"].includes(route)){host=heading?.querySelector(".unit-intro")||activity.querySelector(".unit-intro");anchor=host?.querySelector("h2");}
  else if(route==="notebook"){host=$("#notebookReport");anchor=host?.querySelector("h3");}
  else if(route==="lab"){host=$("#labAnalysisStatus")?.closest(".fen-card")||$("#desktopAnalysis");anchor=host?.querySelector("h3");}
  else if(route==="review"){host=$("#msg .bb");anchor=host?.querySelector("h3,h4,.eyebrow");}
  else if(route==="game"){host=exam?$("#studyPositionHeading"):$("#match");anchor=host?.querySelector(exam?"strong":"p");}
 }
 for(const row of document.querySelectorAll("[data-cr-focused]")){
  if(!context||!host||!host.contains(row)||row.dataset.crContext!==JSON.stringify(context))crRemove(row);
  else {const button=row.querySelector("button");button.setAttribute("aria-label",crText("action"));button.title=crText("action");return;}
 }
 if(!context||!host)return;
 const row=contentReportAction(host,()=>contentReportContext(),anchor,true);
 if(row)row.dataset.crContext=JSON.stringify(context);
}
Object.assign(UI_MESSAGES,{"Meus relatos":["My reports","Mis informes"],"Problemas que você contou":["Problems you told us about","Problemas que contaste"]});
