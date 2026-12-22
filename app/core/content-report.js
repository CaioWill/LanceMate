/* SPDX-License-Identifier: AGPL-3.0-only */
/* B35.6 preparation contract, adapted to real public resources. No queue,
 * actor, receipt, persistence, automatic transmission or private snapshot. */
const contentReportCopy={
 action:["Reportar problema no conteúdo","Report a content issue","Informar de un problema en el contenido"],
 intro:["Revise a referência e descreva o problema. O relato é preparado neste aparelho; o envio à equipe ainda não está disponível.","Review the reference and describe the issue. The report is prepared on this device; submission to the team is not yet available.","Revise la referencia y describa el problema. El informe se prepara en este dispositivo; el envío al equipo aún no está disponible."],
 privacy:["Não inclua dados pessoais, partidas privadas ou respostas de exercícios.","Do not include personal data, private games or exercise answers.","No incluya datos personales, partidas privadas ni respuestas de ejercicios."],
 incomplete:["Referência incompleta. Identifique o trecho na descrição, sem incluir dados privados.","Incomplete reference. Identify the passage in the description without including private data.","Referencia incompleta. Identifique el fragmento en la descripción sin incluir datos privados."],
 context:["Referência do conteúdo","Content reference","Referencia del contenido"],
 category:["Categoria","Category","Categoría"],description:["Descrição do problema","Issue description","Descripción del problema"],
 suggestion:["Sugestão de correção (opcional)","Suggested correction (optional)","Sugerencia de corrección (opcional)"],
 prepare:["Preparar relato","Prepare report","Preparar informe"],copy:["Copiar relato","Copy report","Copiar informe"],
 prepared:["Relato preparado, não enviado. Confira o texto antes de copiar.","Report prepared, not submitted. Review the text before copying.","Informe preparado, no enviado. Revise el texto antes de copiar."],
 copied:["Relato copiado. Nenhum envio foi realizado.","Report copied. Nothing was submitted.","Informe copiado. No se realizó ningún envío."],
 manual:["Cópia automática indisponível. Selecione e copie o texto manualmente.","Automatic copy unavailable. Select and copy the text manually.","Copia automática no disponible. Seleccione y copie el texto manualmente."],
 invalid:["Informe uma categoria e uma descrição de 20 a 2000 caracteres. Sugestão: até 1000 caracteres.","Select a category and enter a description of 20 to 2000 characters. Suggestion: up to 1000 characters.","Seleccione una categoría y escriba una descripción de 20 a 2000 caracteres. Sugerencia: hasta 1000 caracteres."],
 writing:["Escrita","Writing","Redacción"],translation:["Tradução","Translation","Traducción"],meaning:["Semântica ou ambiguidade","Meaning or ambiguity","Semántica o ambigüedad"],concept:["Conceito enxadrístico","Chess concept","Concepto ajedrecístico"],position:["Posição ou diagrama","Position or diagram","Posición o diagrama"],move:["Lance","Move","Jugada"],variant:["Variante","Variation","Variante"],solution:["Solução","Solution","Solución"],explanation:["Explicação","Explanation","Explicación"],assessment:["Avaliação","Assessment","Evaluación"],incompleteCategory:["Conteúdo incompleto","Incomplete content","Contenido incompleto"],media:["Mídia","Media","Medios"],accessibility:["Acessibilidade","Accessibility","Accesibilidad"],credits:["Fonte, licença ou crédito","Source, license or credit","Fuente, licencia o crédito"],other:["Outro problema","Other issue","Otro problema"]
};
const crText=k=>lessonText(contentReportCopy[k]);
const CR_BUILD="c812f3d4325c317b91823e1d82f4cab82a03f3a6";
const CR_CATEGORIES=Object.freeze({writing:"writing",translation:"translation",meaning:"meaning",concept:"concept",position:"position",move:"position",variant:"position",solution:"solution",explanation:"meaning",assessment:"solution",incomplete:"incomplete",media:"media",accessibility:"accessibility",credits:"credits",other:"other"});
const crSafe=s=>typeof s==="string"&&/^[a-zA-Z0-9_.:@/-]{1,160}$/.test(s);
const crStr=(s,min,max)=>typeof s==="string"&&s.trim().length>=min&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s);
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
 const language=state.exercise?libraryPassage(libraryLesson(game).question,libraryTranslation(game)?.exercise?.question).lang:document.querySelector("#msg span[lang]")?.lang||variant?.lang||uiLanguage;
 return crContext("library",libraryKey(game),part,{version:spec?.sha256??CR_BUILD,origin:spec?"third-party":"official",source:spec?.id??null,language});
}
function crOpening(part){
 if(!CO||CO.personal||!OP.includes(CO))return crIncomplete("opening","personal-study","personal");
 return crContext("opening",CO.id,part,{language:part==="material"?openingPassage(CO.d).lang:document.querySelector("#msg span[lang]")?.lang||uiLanguage});
}
function contentReportContext(route=document.body.dataset.focusView){
 if(tab==="aprender"){
  if(route==="curriculum"&&studio?.dr01){
   if(!i00ReadingCurrent(i00Reading)||!studio.dr01Phase||i00Reading.navigating)return null;
   const q=i00Reading.request;return crContext("lesson",q.edition.id,"phase-"+q.phase,{kind:"work",version:q.edition.version,activity:q.activity.id,edition:q.edition.id,source:q.package.id+"@"+q.package.version,language:q.language});
  }
  if(route==="curriculum"&&studio?.i00){
   const a=I00_INSTRUCTION.admission;return crContext("lesson",a.edition.id,"example-"+studio.step,{kind:"work",version:a.edition.version,activity:a.activity.id,edition:a.edition.id,source:I00_INSTRUCTION.editorial});
  }
  if(route==="curriculum"&&studio?.curriculum){
   if(studio.personal)return crIncomplete("exercise","personal-study","personal");
   const lesson=CURRICULUM_LESSONS[studio.curriculum];if(!lesson||!lesson[studio.stage])return null;
   return crContext(studio.stage==="example"?"lesson":studio.stage==="contrast"?"contrast":"exercise",studio.curriculum,studio.stage+"-step-"+(studio.step??0));
  }
  if(route==="diagnostic"&&studio?.diagnostic)return crContext("assessment",DIAGNOSTIC_ID,studio.probe?"probe-"+studio.probe:"task-"+studio.index);
  if(route==="puzzle"&&puzzle){
   const match=e=>e[0]===puzzle.id&&e[1]===puzzle.fen&&JSON.stringify(e[4])===JSON.stringify(puzzle.tree);
   const built=[...PUZZLES,...EXTRA_PUZZLES].some(match);
   const spec=COLLECTION_CATALOG.find(s=>s.type==="puzzles"&&installedCollections.get(s.id)?.items.some(match));
   if(!built&&!spec)return crIncomplete("puzzle","material");
   return crContext("puzzle",puzzle.id,puzzle.solution||puzzle.done?"solution":"material",{version:built?CR_BUILD:spec.sha256,origin:"third-party",source:built?"lichess":spec.id});
  }
  if(route==="opening")return crOpening((KEY?.split(":").at(-1)==="base"?"base":"line-"+KEY?.split(":").at(-1))+"-"+ph);
  if(route==="endgame"&&STUDIES.includes(studio?.study))return crContext("ending",studio.study.id,"material");
  if(route==="book")return crBook(master);
  if(route==="notebook"&&studio?.notebookAnalysis?.text&&!studio.notebookAnalysis.controller&&studio.notebookAnalysis.fen===g.fen())return crIncomplete("tutor","notebook-explanation");
  if(route==="lab"&&studio&&!studio.editor&&(studio.labAnalysis?.result&&studio.labAnalysis.fen===g.fen()||studio.desktopReport?.result&&studio.desktopReport.fen===g.fen()))return crIncomplete("explanation","analysis");
 }
 if(route==="review"&&tab==="rev"&&R?.tutor&&!R.self&&!R.loading&&document.querySelector("#msg .reading-prose"))return crIncomplete("tutor","explanation");
 if(route==="game"&&tab==="jogar"&&exam&&!exam.personal&&OP.some(o=>o.id===exam.key?.split(":")[0]))return crContext("assessment",exam.key.split(":")[0],"opening-exam");
 if(route==="game"&&tab==="jogar"&&mode==="historical"&&studyReturn?.master)return crBook(studyReturn.master);
 return null;
}
function contentReportPrepare(context,category,description,suggestion){
 if(!context||!Object.hasOwn(CR_CATEGORIES,category)||!crStr(description,20,2000)||!crStr(suggestion,0,1000))return null;
 // Reconstruct the allowlisted shape; never serialize board/session/answer state.
 const {kind,module,id,version,language,part,origin,activity,edition,source}=context;
 const reference=crContext(module,id,part,{kind,version,language,origin,activity,edition,source});
 if(!reference)return null;
 return {schema:"lancemate-content-report-v1",state:"prepared-local",reference,category:CR_CATEGORIES[category],detail:category,description:description.trim(),suggestion:suggestion.trim()};
}
let activeContentReport=null,activeContentReportCheck=null;
function contentReportInvalidate(){if(activeContentReport?.open)activeContentReport.close();}
function contentReportOpen(context,opener,resolve=()=>context){
 if(!context||document.querySelector("dialog[open]"))return;
 const scope=playerIdentity.capture(),check=()=>playerIdentity.reportCurrent(scope)&&JSON.stringify(resolve())===JSON.stringify(context);
 // The ability to prepare a public report is independent of account verification.
 if(!check())return;
 const modal=openSocialDialog(crText("action"));activeContentReport=modal;activeContentReportCheck=check;
 modal.classList.add("social-b32","content-report-dialog");
 const body=modal.querySelector(".social-content"),status=modal.querySelector(".social-status"),heading=modal.querySelector("h2"),back=modal.querySelector("form");
 const header=document.createElement("header");header.className="content-report-header";
 heading.before(header);header.append(heading,back);back.querySelector("button").textContent=uiText("Voltar");
 const paragraph=text=>{const p=document.createElement("p");p.textContent=text;return p;};
 const reference=document.createElement("div");reference.className="settings-card content-report-reference";
 const label=document.createElement("strong");label.textContent=crText("context");
 reference.append(label,paragraph([context.module,context.id,context.version,context.part,context.language,context.source].filter(x=>x!==null).join(" · ")));
 if(context.kind==="incomplete")reference.append(paragraph(crText("incomplete")));
 const form=document.createElement("form");form.className="content-report-fields";
 function field(text,node){const l=document.createElement("label");l.append(paragraph(text),node);form.append(l);return node;}
 const category=field(crText("category"),document.createElement("select"));
 const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="—";category.append(placeholder);
 for(const id of Object.keys(CR_CATEGORIES)){const o=document.createElement("option");o.value=id;o.textContent=crText(id==="incomplete"?"incompleteCategory":id);category.append(o);}
 const description=field(crText("description"),document.createElement("textarea"));description.maxLength=2000;description.rows=4;
 const suggestion=field(crText("suggestion"),document.createElement("textarea"));suggestion.maxLength=1000;suggestion.rows=2;
 const prepare=document.createElement("button");prepare.type="submit";prepare.className="social-primary";prepare.textContent=crText("prepare");form.append(prepare);
 const result=document.createElement("div");result.hidden=true;
 const output=document.createElement("textarea");output.readOnly=true;output.rows=7;output.setAttribute("aria-label",crText("prepared"));
 const copy=document.createElement("button");copy.type="button";copy.textContent=crText("copy");
 result.append(paragraph(crText("prepared")),output,copy);
 body.append(paragraph(crText("intro")),reference,paragraph(crText("privacy")),form,result);
 form.addEventListener("input",()=>{result.hidden=true;output.value="";status.textContent="";});
 form.onsubmit=e=>{e.preventDefault();if(!check()){modal.close();return;}
  const value=contentReportPrepare(context,category.value,description.value,suggestion.value);
  if(!value){status.textContent=crText("invalid");return;}
  output.value=JSON.stringify(value,null,2);result.hidden=false;status.textContent="";output.focus();
 };
 copy.onclick=async()=>{if(!check()||result.hidden){modal.close();return;}
  try{await navigator.clipboard.writeText(output.value);if(modal.open&&check())status.textContent=crText("copied");}
  catch(_){if(modal.open&&check()){output.focus();output.select();status.textContent=crText("manual");}}
 };
 modal.addEventListener("close",()=>{if(activeContentReport===modal){activeContentReport=null;activeContentReportCheck=null;}if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});else if(check())document.querySelector("[data-cr-focused] > .content-report-action")?.focus({preventScroll:true});},{once:true});
 category.focus();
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
 anchor=anchor||host.querySelector(".learn-credit,.i00-credit")||host.querySelector("h1,h2,h3,.eyebrow");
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
  else if(route==="curriculum"&&studio?.i00){host=activity;anchor=activity.querySelector(".i00-credit");}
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
