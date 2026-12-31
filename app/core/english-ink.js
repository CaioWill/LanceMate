// SPDX-License-Identifier: AGPL-3.0-only
// A tinta nunca faz parte de lcEnglish, dos relatórios do curso ou da sincronização.
window.EnglishInk=(shell,layout,ripe)=>{
"use strict";
const packs=shell?.packs,id="escrita-en-1",src="../core/english-ink-worker.js";
// Um catálogo anterior à escrita ainda permite estudar pelo teclado.
if(!packs?.offered(id)||!window.Worker)return null;
const profile=()=>shell.inkOwner();
let owner=profile(),db,training,step=0,notice="",panel,epoch=0;
const record=(name,value)=>{
 const k=[owner,name];
 return new Promise((ok,no)=>{
  const req=indexedDB.open("lancemate-tinta-local",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("data");
  req.onerror=()=>no(req.error);
  req.onsuccess=()=>{
   const con=req.result,tx=con.transaction("data",value===undefined?"readonly":"readwrite"),store=tx.objectStore("data");
   const op=value===undefined?store.get(k):value===null?store.delete(k):store.put(value,k);
   tx.oncomplete=()=>{con.close();ok(op.result);};tx.onabort=()=>{con.close();no(tx.error);};
  };
 });
};
const bytes=async()=>new Uint8Array(await packs.read(id,"caneta.bin"),0,5689784).slice();
const cancel=()=>{training?.terminate();training=null;step=0;};
const warn=()=>{notice="Não consegui guardar os dados neste aparelho.";$("warning").textContent=notice;refresh();};
function changeProfile(){
 if(profile()===owner)return;
 cancel();epoch++;owner=profile();db=null;notice="";panel=null;reset();sessionKey="";keyboard=false;
}
async function history(){
 if(!db)db=Promise.all([record("examples"),record("personal"),record("score")]).catch(()=>{warn();return [];})
 .then(([examples=[],personal,score])=>({examples,personal,score}));
 return db;
}
async function train(){
 const run=epoch,mem=await history();
 if(training||mem.examples.length<5||run!==epoch||owner!==profile())return;
 const task=training=new Worker(src);
 notice="";refresh();
 const fail=()=>{if(training===task){cancel();notice="Não foi possível ajustar a leitura. Mantive o leitor anterior.";refresh();}};
 task.onerror=fail;
 task.onmessage=async({data})=>{
  if(task!==training||owner!==profile())return;
  if(data.step){step=data.step;refresh();return;}
  if(!data.score)return fail();
  try{
   const score={...data.score,count:total};
   if(data.net&&score.better){
    await record("personal",data.net);
    if(task!==training)return;
    mem.personal=data.net;
    // Uma resposta em andamento continua com o leitor que a pessoa viu.
    reloadReader=true;
   }
   await record("score",score);
   if(task!==training)return;
   mem.score=score;cancel();refresh();
  }catch{fail();}
 };
 const total=mem.examples.length;
 try{const model=await bytes();if(task===training)task.postMessage({bytes:model,examples:mem.examples.slice(0,total),personal:mem.personal},[model.buffer]);}
 catch{fail();}
}
async function rememberLines(text){
 const at=epoch,ink=state.ink.slice(),key=sessionKey;
 if(owner!==profile())return;
 const chosen=lines.map((_,i)=>ink.filter(s=>s.line===i).map(({pts,t0})=>({pts,t0}))).filter(a=>a.length);
 if(text.length!==chosen.length||text.some(t=>!t.trim()))return;
 const mem=await history();
 if(at!==epoch||owner!==profile())return;
 const all=mem.examples.slice();
 for(const [i,strokes] of chosen.entries()){
  const item={text:text[i],strokes};
  const old=all.findIndex(e=>e.strokes[0].t0===strokes[0].t0);
  if(old>=0)all[old]=item;else all.push(item);
 }
 try{
  mem.examples=all;await record("examples",all);
  if(at!==epoch)return;
  if(key===sessionKey&&state.ink.length===ink.length&&ink.every((s,i)=>s===state.ink[i])){
   $("learn").checked=true;buttons();
  }
  refresh();
  if(all.length-(mem.score?.count||0)>=10&&!training){
   // Sem informação de bateria o treino fica disponível manualmente.
   const battery=await navigator.getBattery?.().catch(()=>null);
   if(at===epoch&&battery?.charging)void train();
  }
 }catch{warn();}
}
const pct=r=>(100*r.errors/Math.max(1,r.chars)).toFixed(1).replace(".",",")+"%";
let eraseChoice=null;
async function refresh(){
 if(!panel?.isConnected)return;
 const dest=panel,s=packs.state(id),mem=s.ready?await history():null;
 if(dest!==panel||!dest.isConnected||s!==packs.state(id))return;
 const score=mem?.score;
 const status=s.ready?"Instalado · "+mem.examples.length+" linhas confirmadas":s.error?"Download interrompido. Tente novamente.":s.got||s.running?Math.floor(s.got*100/s.total)+"% de "+packs.size(id):packs.size(id)+" · opcional";
 dest.querySelector("p[role]").textContent=[status,training?"Ajustando a leitura · "+step+" de 70":score?"Erro em "+score.heldOut+" linhas reservadas antes e depois do ajuste — "+pct(score.rival||score.before)+" e "+pct(score.after)+(score.better?". Modelo atualizado.":". Mantive o leitor anterior."):"",notice].filter(Boolean).join(" · ");
 const grid=dest.lastElementChild;
 function action(key,label,fn,enabled=true){
  let b=grid.querySelector("#ink"+key);
  if(!b){b=dest.ownerDocument.createElement("button");b.type="button";b.id="ink"+key;b.className="settings-action";grid.append(b);}
  b.hidden=!label;b.disabled=!enabled;b.textContent=label;b.onclick=()=>{if(owner===profile())Promise.resolve(fn()).catch(warn);};
 }
 action("Download",s.ready?"":s.running?"Pausar":s.got?"Continuar download":"Baixar escrita",()=>s.running?packs.pause(id):packs.start(id),s.known);
 action("Train",s.ready?(training?"Cancelar ajuste":"Ajustar à minha letra"):"",()=>{if(training){cancel();refresh();}else void train();},!!training||mem?.examples.length>=5);
 action("Original",mem?.personal?"Voltar ao leitor original":"",async()=>{
  cancel();mem.personal=mem.score=null;reloadReader=true;await Promise.all([record("personal",null),record("score",null)]);refresh();
 });
 action("Forget",s.ready?(eraseChoice===false?"Confirmar exclusão dos dados deste perfil":"Apagar dados da minha letra"):"",()=>remove(false));
 action("Remove",s.ready||s.got?(eraseChoice===true?"Confirmar exclusão do pacote e dos dados deste perfil":"Apagar pacote de escrita"):"",()=>remove(true),!s.running);
 action("CancelErase",eraseChoice===null?"":"Manter meus dados",()=>{eraseChoice=null;refresh();});
 grid.classList.toggle("settings-action-grid",grid.querySelectorAll("button:not([hidden])").length>1);
 grid.style.display=grid.classList.contains("settings-action-grid")?"":"grid";
}
async function remove(pack){
 if(eraseChoice!==pack){eraseChoice=pack;refresh();return;}
 eraseChoice=null;
 epoch++;cancel();reset();sessionKey="";db=null;notice="";
 await Promise.all(["personal","examples","score","draft"].map(name=>record(name,null)));
 if(pack)await packs.erase(id);
 refresh();
}
function settings(box){
 eraseChoice=null;changeProfile();
 panel=box.ownerDocument.createElement("div");panel.className="settings-card";
 panel.innerHTML='<h3>Escrita com caneta</h3><p>Escreva em inglês, mesmo sem internet. Só as linhas que você confirmar ensinam sua letra. A partir de cinco linhas você pode ajustar a leitura. Ao carregar, o ajuste pode começar a cada dez linhas novas. Os traços ficam neste aparelho.</p><p role="status"></p><div class="settings-action-grid"></div>';
 box.lastElementChild.before(panel);refresh();
}
const host=document.createElement("div"),root=host.attachShadow({mode:"open"});
host.className="en-ink";
root.innerHTML=`<style>
*{box-sizing:border-box;min-width:0}
h1,h2,p{margin:0}h1{font-size:1.16rem}h2{font-size:clamp(20px,2.3vw,30px);line-height:1.3}
header,nav,.row,.tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header,nav,.row{justify-content:space-between}
header{border-bottom:1px solid var(--line);padding-bottom:10px}
small,.sub{font-size:.91rem;color:var(--muted)}
label{display:block}
button,textarea,summary{font:inherit;color:inherit}
button,summary{min-height:48px;cursor:pointer;font-weight:650}
button{border:1px solid var(--line);padding:8px 16px;border-radius:14px;background:var(--soft)}
.primary,button[aria-pressed=true]{color:var(--bg);background:var(--accent);border-color:var(--accent)}
button:disabled{opacity:.5;cursor:default}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
#work{display:grid;gap:12px;padding-top:14px}
#progress{color:var(--accent);font-weight:bold}
#sheet{background:var(--soft);border:1px solid var(--line);border-radius:16px;overflow:hidden}
canvas{display:block;width:100%;aspect-ratio:1000/320;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:crosshair}
#read{flex:1;min-width:min(100%,270px);font-size:1.12rem;overflow-wrap:anywhere;white-space:pre-wrap}
b,#lead{color:var(--accent)}
#lead{font-size:.86rem;letter-spacing:.07em;font-weight:700;margin-bottom:3px}
#save{min-width:min(100%,300px)}
textarea{width:100%;padding:12px;background:var(--soft);border:1px solid var(--line);border-radius:10px;margin:8px 0}
details{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}
details p{margin:8px 0}summary{display:list-item;padding:12px 0}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.88rem}
dialog{background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:20px;max-width:min(94vw,590px);padding:20px}
dialog::backdrop{background:#0009}dialog p,dialog .tools{margin-top:16px}
#stats{font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
@media(max-width:670px){button{padding:7px 10px;font-size:.94rem}#save{width:100%}canvas{aspect-ratio:600/320}}
@media(max-height:680px) and (min-width:680px){#work{gap:7px;padding-top:8px}canvas{max-height:39vh}header{padding-bottom:4px}main{padding-top:4px}}
#sheet{position:relative}
#ring{position:absolute;left:0;top:0;width:22px;height:22px;border-radius:50%;border:2px solid var(--accent);box-shadow:0 0 0 1px var(--soft),inset 0 0 0 1px var(--soft);background:color-mix(in srgb,var(--accent) 20%,transparent);pointer-events:none}
#inkTools button{width:50px;height:50px;padding:11px;display:grid;place-items:center;touch-action:manipulation}
#inkTools svg{width:25px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
#pen{position:relative}
#pen:after{content:"";position:absolute;bottom:4px;width:18px;border-radius:2px;height:3px;background:var(--sample,currentColor)}
#tip{padding:4px 6px;color:var(--muted);font-size:.9rem;font-weight:500;background:none;border:none}
#styles{width:min(94vw,440px)}
#closeStyle{border:none;padding:0;width:48px;font-size:28px;font-weight:400}
#nibs{margin:14px 0}
#nibs button{flex:auto;padding-inline:8px;font-size:.94rem}
#preview{border-radius:14px;background:var(--bg);margin-bottom:16px;overflow:hidden}
#swatch{display:block;width:100%}
#widthText{float:right;color:var(--accent)}
#size{width:100%;margin:0;accent-color:var(--accent);height:46px}
#colors{margin:6px 0 16px}
#colors button{width:48px;height:48px;padding:7px;border-radius:50%;background:transparent;border:2px solid transparent}
#colors button:before{content:"";display:block;width:100%;height:100%;border-radius:50%;background:var(--swatch)}
#colors button[aria-pressed=true]{border-color:var(--accent)}
#apply,#backPad{width:100%}
#done{padding-top:10px}
#sheet.erasing canvas{cursor:none}
@media (max-width:780px){#tip{order:3;width:100%;text-align:left;min-height:32px}}
#styles,#picker{width:min(94vw,500px);max-height:94dvh;padding:22px}
#colors{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;justify-items:center}
#colors button{position:relative;padding:6px}
#colors button:last-child:before{background:conic-gradient(#f25362,#ffbf48,#8cdc56,#2cd2c9,#4583ff,#af55e6,#f25362)}
#colors button:last-child:after{position:absolute;inset:12px;display:grid;place-items:center;content:"+";font-size:18px;background:var(--soft);color:var(--ink);border-radius:50%;line-height:1}
#colors button[aria-pressed=true]:last-child:after{content:"";background:var(--swatch);border:2px solid var(--soft)}
#colors button:not(:last-child)[aria-pressed=true]:after{content:"";position:absolute;inset:19px;border-radius:50%;background:var(--soft)}
#picker{width:min(94vw,440px)}
#spectrum{position:relative;margin:14px 0 10px;height:clamp(130px,29vh,220px);border-radius:12px;background:linear-gradient(transparent,#000),linear-gradient(to right,white,transparent),hsl(var(--h) 100% 50%);touch-action:none;cursor:crosshair}
#target{position:absolute;width:22px;height:22px;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 2px #0006,inset 0 0 0 1px #0005;border:3px solid white;pointer-events:none}
#hue{appearance:none;width:100%;height:48px;background:transparent;touch-action:none;margin:0}
#hue::-webkit-slider-runnable-track{background:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);height:16px;border-radius:9px}
#hue::-webkit-slider-thumb{appearance:none;background:transparent;border:3px solid white;border-radius:50%;height:24px;width:24px;margin-top:-4px;box-shadow:0 0 0 1px #0009}
#chip{display:block;width:48px;height:48px;border-radius:14px;border:1px solid var(--line)}
#hex{padding:10px;width:130px;min-height:48px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:18px monospace}
#hex[aria-invalid=true]{border-color:#d04b59}
#picker .tools{margin-top:16px}
#picker button{flex:1}
#inkTools svg{pointer-events:none}
#pen{touch-action:none;user-select:none;-webkit-user-select:none}
#tip{color:var(--accent);display:flex;align-items:center;gap:8px;padding:6px 12px;min-height:48px}
#tip svg{width:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
@media(max-width:480px){#colors{grid-template-columns:repeat(4,1fr)}#styles,#picker{padding:16px}}
@media(max-height:480px) and (min-width:610px){
 #styles,#picker{width:min(94vw,760px);padding:14px 18px;grid-template-columns:1fr 1fr;gap:8px 18px;align-items:center}
 #styles[open],#picker[open]{display:grid}
 #styles>.row,#picker>h2{grid-column:1/-1}
 #colors{grid-template-columns:repeat(4,1fr);grid-column:2;grid-row:2/span 2;margin:0}
 #preview{grid-column:1;grid-row:3;margin:0}
 #nibs{margin:0;gap:3px}#nibs button{font-size:14px;padding:3px}
 #styles label{grid-column:1}#size{grid-column:1}#apply{grid-row:4/span 2;grid-column:2}
 #spectrum{grid-column:1;grid-row:2/span 3;margin:0;height:45vh}
}

:host{display:block;--ink:var(--text);--soft:var(--panel);text-align:left;color:var(--text)}
#work{padding:0;gap:10px}
#work>:empty{display:none}
#styles #touch,#styles #apply{width:100%;min-height:48px;text-align:center}#styles #touch{margin:0 0 10px}
#keyboard{display:flex;align-items:center;gap:8px}
#keyboard svg{width:24px;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round}
#read{min-width:72px}
#learn{width:21px;height:21px;accent-color:var(--accent)}
label:has(#learn){display:flex;align-items:center;min-height:44px}
canvas{height:clamp(180px,35vh,370px);aspect-ratio:auto}
.primary,button[aria-pressed=true]{color:var(--onaccent)}
#inkTools #tip{border:1px solid var(--line);background:var(--soft)}
#tip svg{border-radius:50%;background:var(--sample);stroke:var(--panel)}
@media(max-width:940px){#keyboard span,small:not(#mode){display:none}#keyboard{padding:8px}#inkTools{gap:4px}#inkTools button{width:44px;height:46px;padding:7px}}
@media(max-height:510px){#work{gap:4px}canvas{height:158px}#work button{padding:5px}}
@media(max-width:350px){#inkTools button{width:38px}#keyboard{padding:5px}}
</style>
<section id="work">
<nav aria-label="Ferramentas de escrita">
<div class="tools" id="inkTools"><button id="pen" aria-label="Caneta" title="Caneta" aria-pressed="true" aria-haspopup="dialog" aria-describedby="tip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5l4 4M4 20l4.5-1 12-12a2 2 0 0 0 0-3l-.5-.5a2 2 0 0 0-3 0l-12 12L4 20zM5 15.5l3.5 3.5"/></svg></button><button id="eraser" aria-label="Borracha" title="Borracha" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17.5l-2-2a2 2 0 0 1 0-3l9.5-9.5a2 2 0 0 1 3 0l5.5 5.5a2 2 0 0 1 0 3L12.5 20H7.5L5 17.5zM8 8l8 8M12 20h9"/></svg></button><button id="undo" aria-label="Desfazer" title="Desfazer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l-6 6 6 6M3 11h11c4 0 6 2 6 6v2"/></svg></button><button id="clear" aria-label="Limpar" title="Limpar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>
<button id="tip" aria-label="Estilo da caneta" title="Estilo da caneta" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg></button>
</div>
<button id="keyboard" aria-label="Teclado"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h1m3 0h1m3 0h1m3 0h.1M6 12h1m3 0h1m3 0h1m3 0h.1M8 15h8"/></svg><span>Teclado</span></button></nav>
<p id="warning" role="alert"></p>
<div id="sheet"><canvas id="pad" aria-label="Pauta de quatro linhas para a caneta"></canvas><span id="ring" aria-hidden="true" hidden></span></div>
<div class="row"><b>Li isto</b><span lang="en" id="read" aria-live="polite"></span><button id="wrong">Li errado</button></div>

<div class="row"><label><input type="checkbox" id="learn"> É isso que escrevi</label><small>Só neste aparelho</small></div>
<small id="mode"></small><span hidden id="signal"></span>
</section>
<dialog id="styles" aria-labelledby="styleTitle">
<div class="row"><h2 id="styleTitle">Estilo da caneta</h2><button id="closeStyle" aria-label="Fechar">×</button></div>
<div id="nibs" class="tools" role="group" aria-label="Traço">
<button data-nib="0">Esferográfica</button><button data-nib="1">Tinteiro</button><button data-nib="2">Pincel</button>
</div>
<div id="preview"><svg viewBox="0 0 340 74" aria-hidden="true" id="swatch"></svg></div>
<label for="size">Espessura <output id="widthText"></output></label>
<input id="size" type="range" min="1" max="6" step=".5">
<div id="colors" class="tools" role="group" aria-label="Cor da tinta"></div>
<button id="touch" aria-pressed="false">Caneta que funciona como dedo</button>
<button id="apply" class="primary">Usar caneta</button>
</dialog>
<dialog id="picker" aria-labelledby="pickTitle">
<h2 id="pickTitle">Escolha sua cor</h2>
<div id="spectrum" tabindex="0" role="group"><span id="target"></span></div>
<input type="range" min="0" max="359" id="hue" aria-label="Matiz">
<div class="row"><span id="chip"></span><label for="hex">Hexadecimal</label><input id="hex" maxlength="7" spellcheck="false" autocomplete="off"></div>
<div class="tools"><button id="cancelColor">Voltar</button><button id="setColor" class="primary">Usar cor</button></div>
</dialog>
<dialog id="correct"><h2>O que você escreveu?</h2><p>Copie sua letra, mesmo se houver erros de inglês. Só confirme se estiver igual à pauta. Cada linha confirmada ensina sua letra neste aparelho.</p>
<label>Transcrição literal<textarea rows="4" maxlength="900" id="literal" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" lang="en"></textarea></label>
<div class="tools"><button id="cancel">Voltar</button><button id="confirm" class="primary">Confirmar transcrição</button></div></dialog>
`;
const $=id=>root.getElementById(id), pad=$("pad"), ctx=pad.getContext("2d");
const key="lm-caneta-en-v1", empty=()=>({items:[],ink:[],paused:false});
let state=empty(), ready=false, worker, tool=false, touch=false, active=null, scroll=null;
let ratio=1, undo=[], barrel=false, lastPen=-Infinity;
const lines=Array.from({length:4},()=>({rev:0,text:"",greedy:"",pending:false,ms:0}));
let sessionKey="",field,keyboard=false,reloadReader=false,revision=0,waiting=false;
const visible=()=>host.isConnected&&field?.isConnected;
function persist(){
 revision++;$("learn").checked=false;
 if(owner===profile()&&sessionKey)record("draft",state.ink.length?{key:sessionKey,ink:state.ink}:null).catch(warn);
}
function reset(){
 stop();worker?.terminate();worker=null;ready=false;reloadReader=false;
 state=empty();undo=[];revision++;setTool(false);$("learn").checked=false;
 for(const d of root.querySelectorAll("dialog[open]"))d.close();
 lines.forEach(l=>{l.rev++;clearTimeout(l.timer);l.pending=l.bad=false;l.text="";});
}
const value=()=>lines.map(l=>l.text).filter(Boolean).join(" ");
function buttons(){
 const pending=lines.some(l=>l.pending),bad=lines.some(l=>l.bad),blank=!state.ink.length;
 const blocked=!ready||!!active||blank;
 $("undo").disabled=!undo.length||!!active;$("clear").disabled=blank||!!active;
 $("wrong").disabled=blocked||pending;
 $("learn").disabled=blocked||pending||bad||$("learn").checked;
 $("read").textContent=pending?"Lendo…":bad?"Revise a leitura.":value()||"Escreva na pauta.";
 if(!visible())return;
 field.value=pending||bad?"":value();
 const next=document.querySelector("#enNext");
 if(next)next.disabled=blocked||waiting||(!pending&&(bad||!value().trim()));
}
async function check(done){
 if(!visible())return false;
 if(waiting||active)return true;
 const el=field,at=revision;waiting=true;buttons();
 try{
  while(lines.some(l=>l.pending)&&visible()&&field===el&&revision===at)await new Promise(r=>setTimeout(r,30));
  if(!active&&visible()&&field===el&&at===revision&&owner===profile()&&el.value.trim()&&shell.visible&&document.visibilityState==="visible"&&!root.querySelector("dialog[open]"))done();
 }finally{waiting=false;buttons();}
 return true;
}
$("wrong").onclick=()=>{
 $("literal").value=lines.filter((l,i)=>state.ink.some(s=>s.line===i)).map(l=>l.text).join("\n");
 $("correct").showModal();$("literal").focus();
};
$("cancel").onclick=()=>$("correct").close();
$("literal").oninput=()=>$("literal").setCustomValidity("");
$("confirm").onclick=()=>{
 const text=$("literal").value.split("\n"),used=lines.filter((_,i)=>state.ink.some(s=>s.line===i));
 if(used.length!==text.length||text.some(s=>!s.trim())){
  $("literal").setCustomValidity("Escreva uma linha para cada linha usada na pauta.");$("literal").reportValidity();return;
 }
 used.forEach((l,i)=>{l.text=text[i];l.bad=false;});
 $("correct").close();buttons();void rememberLines(text);
};
$("learn").onchange=()=>{
 if(!$("learn").checked)return;
 $("learn").disabled=true;
 void rememberLines(lines.map(l=>l.text).filter(Boolean));
};
function draw(){
  const w=pad.width/ratio,h=pad.height/ratio,scale=w/1000;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle=getComputedStyle(pad).getPropertyValue("--line");
  ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<4;i++){const y=(i+.76)*h/4;ctx.moveTo(8,y);ctx.lineTo(w-8,y);}
  ctx.moveTo(w*.04,0);ctx.lineTo(w*.04,h);ctx.stroke();
  ctx.strokeStyle=getComputedStyle(pad).getPropertyValue("--ink");
  ctx.lineJoin=ctx.lineCap="round";
  for(const {pts,line,base,inkStyle} of state.ink){
    ctx.strokeStyle=color(inkStyle?.color||0,inkStyle);
    // Escala uniforme para preservar a letra ao girar.
    const k=Math.min(scale,h/4/base),y=(line+.76)*h/4-(line+.76)*base*k;
    for(let j=0;j<pts.length;j+=3){
      const prev=Math.max(0,j-3);
      ctx.lineWidth=weight(inkStyle,pts[j+2],pts[j]-pts[prev],pts[j+1]-pts[prev+1]);
      ctx.beginPath();ctx.moveTo(pts[prev]*k,pts[prev+1]*k+y);
      ctx.lineTo(pts[j]*k+.02,pts[j+1]*k+y);ctx.stroke();
    }
  }
}
function fit(){
  ratio=Math.min(3,devicePixelRatio||1);
  pad.width=Math.round(pad.clientWidth*ratio);pad.height=Math.round(pad.clientHeight*ratio);draw();bounds();
}
new ResizeObserver(fit).observe(pad);
function read(line){
  const r=lines[line],rev=++r.rev;clearTimeout(r.timer);
  const ink=state.ink.filter(s=>s.line===line);
  Object.assign(r,{text:"",greedy:"",pending:!!ink.length,bad:false,ms:0});
  if(ready&&ink.length)r.timer=setTimeout(()=>{
    if(r.rev!==rev)return;
    r.timer=setTimeout(()=>{if(r.rev===rev){r.rev++;r.bad=true;r.pending=false;buttons();}},15000);
    worker.postMessage({line,rev,ink:ink.map(({pts,t0})=>({pts,t0}))});
  },500);
}
function reread(){lines.forEach((_,i)=>read(i));buttons();}
function fail(){
 ready=false;$("warning").textContent="O leitor não abriu. Use o teclado ou baixe o pacote de novo.";
 lines.forEach(l=>{l.rev++;clearTimeout(l.timer);l.pending=false;});buttons();bounds();
}
async function start(){
 const at=revision;
 $("warning").textContent="";$("mode").textContent="Preparando o leitor…";
 try{
  const w=worker=new Worker(src);
  w.onerror=fail;
  w.onmessage=({data:d})=>{
   if(w!==worker)return;
   if(d.ready){ready=true;$("mode").textContent=d.simd?"":"Leitura local em JavaScript";reread();bounds();return;}
   const r=lines[d.line];if(!r)return fail();
   if(d.rev!==r.rev)return;
   clearTimeout(r.timer);r.pending=false;r.bad=d.error||!d.text?.trim();r.text=d.text||"";
   $("mode").textContent=d.ms>500?"Leitura lenta · "+d.ms+" ms":"";buttons();
  };
  const [model,mem,draft]=await Promise.all([bytes(),history(),record("draft").catch(()=>null)]);
  if(w!==worker||owner!==profile())return;
  if(at===revision&&draft?.key===sessionKey){state.ink=draft.ink;draw();}
  w.postMessage({bytes:model,personal:mem.personal},[model.buffer]);
 }catch{if(at===revision)fail();}
}
function remember(){undo.push(state.ink.slice());if(undo.length>30)undo.shift();}
// O estilo é só visual. A leitura recebe os mesmos pontos e a pressão original.
const styleKey=key+"-estilo",night={get matches(){return parseInt(getComputedStyle(document.documentElement).backgroundColor.match(/\d+/)?.[0]||"0")<130;}};
const colors=[["Grafite","#182a2a","#f1f4ef"],["Azul","#1b56a8","#8fbeff"],["Verde","#107058","#6dddb2"],["Violeta","#703eaa","#c9a0ff"],["Carmim","#aa344b","#ff96a2"],["Laranja","#b04b0a","#ffa858"],["Turquesa","#00767a","#51d9da"],["Cor personalizada","#925700","#ffd16c"]];
const color=(i,s=style)=>i===7&&hexColor(s?.custom)?s.custom:colors[i][night.matches?2:1];
let style={nib:0,width:2.5,color:0},draftStyle,lastTap=-Infinity;
try{
 const v=JSON.parse(localStorage.getItem(styleKey));
 if([0,1,2].includes(v?.nib)&&Number.isInteger(v.color)&&colors[v.color]&&v.width>=1&&v.width<=6)style=v;
}catch{}
const hexColor=s=>/^#[a-f0-9]{6}$/i.test(s);
let hue=0,sat=1,val=1;
function hexHSV(){
 const c=val*sat,m=val-c,x=c*(1-Math.abs((hue/60)%2-1));
 return "#"+[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(hue/60)%6]
  .map(v=>Math.round((m+v)*255).toString(16).padStart(2,"0")).join("").toUpperCase();
}
function parseRGB(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 const max=Math.max(r,g,b),delta=max-Math.min(r,g,b);
 val=max;sat=max?delta/max:0;
 if(delta)hue=((max===r?(g-b)/delta:max===g?(b-r)/delta+2:(r-g)/delta+4)*60+360)%360;
}
function syncColor(fromHex=false){
 const hex=hexHSV();
 $("spectrum").style.setProperty("--h",hue);
 $("target").style.left=sat*100+"%";$("target").style.top=(1-val)*100+"%";
 $("hue").value=hue;
 $("chip").style.background=hex;
 if(!fromHex)$("hex").value=hex;
 $("hex").setAttribute("aria-invalid","false");$("setColor").disabled=false;
 $("spectrum").setAttribute("aria-label","Saturação "+Math.round(sat*100)+"%, brilho "+Math.round(val*100)+"%. Use as setas para ajustar.");
}
function customColor(){
 parseRGB(draftStyle.custom||"#FF9054");syncColor();$("picker").showModal();
}
function locate(e){
 const r=$("spectrum").getBoundingClientRect(),clamp=x=>Math.min(1,Math.max(0,x));
 sat=clamp((e.clientX-r.x)/r.width);val=1-clamp((e.clientY-r.y)/r.height);syncColor();
}
$("spectrum").onpointerdown=e=>{if(e.isPrimary){$("spectrum").setPointerCapture(e.pointerId);locate(e);}};
$("spectrum").onpointermove=e=>{if($("spectrum").hasPointerCapture(e.pointerId))locate(e);};
$("spectrum").onkeydown=e=>{
 const [a,b]=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]})[e.key]||[];
 if(a===undefined)return;
 e.preventDefault();sat=Math.min(1,Math.max(0,sat+a/100));val=Math.min(1,Math.max(0,val+b/100));syncColor();
};
$("hue").oninput=()=>{hue=+$("hue").value;syncColor();};
$("hex").oninput=()=>{
 const raw=$("hex").value.trim().replace(/^#?/,"#");
 if(hexColor(raw)){parseRGB(raw);syncColor(true);}
 else{$("hex").setAttribute("aria-invalid","true");$("setColor").disabled=true;}
};
$("cancelColor").onclick=()=>$("picker").close();
$("setColor").onclick=()=>{
 if($("setColor").disabled)return;
 draftStyle.color=7;draftStyle.custom=hexHSV();
 $("picker").close();repaint();
};

function weight(s,p,dx,dy){
 if(!s)return 1.45+1.7*p;
 const diagonal=Math.abs(dx+dy)/Math.max(1,Math.hypot(dx,dy));
 return s.width*(s.nib===1?.55+.6*diagonal:s.nib===2?.36+1.65*p:1);
}
function repaint(){
 $("tip").style.setProperty("--sample",color(style.color));
 $("pen").style.setProperty("--sample",style.color?color(style.color):"currentColor");
 if(!$("styles").open)return;
 for(const b of $("nibs").children)b.setAttribute("aria-pressed",String(+b.dataset.nib===draftStyle.nib));
 for(const [i,b] of [...$("colors").children].entries()){
  b.style.setProperty("--swatch",color(i,draftStyle));b.setAttribute("aria-pressed",String(i===draftStyle.color));
 }
 $("widthText").textContent=String(draftStyle.width).replace(".",",")+" px";
 const svg=$("swatch");svg.replaceChildren();svg.setAttribute("stroke",color(draftStyle.color,draftStyle));
 for(let i=0;i<295;i++){
  const y=x=>38+Math.sin(x*.052)*18+Math.cos(x*.106)*6;
  const segment=document.createElementNS("http://www.w3.org/2000/svg","path");
  segment.setAttribute("d","M"+(22+i)+" "+y(i)+" L"+(23+i)+" "+y(i+1));
  segment.setAttribute("stroke-linecap","round");
  segment.setAttribute("stroke-width",weight(draftStyle,.5+.42*Math.sin(i*.04),1,y(i+1)-y(i)));
  svg.append(segment);
 }
}
for(const [i,c] of colors.entries()){
 const b=document.createElement("button");b.setAttribute("aria-label",c[0]);b.title=c[0];
 if(i===7)b.setAttribute("aria-haspopup","dialog");
 b.onclick=()=>{if(i===7)return customColor();draftStyle.color=i;repaint();};$("colors").append(b);
}
for(const b of $("nibs").children)b.onclick=()=>{draftStyle.nib=+b.dataset.nib;repaint();};
function choose(){
 if($("styles").open||active)return;
 lastTap=-Infinity;draftStyle={...style};$("size").value=style.width;
 $("styles").showModal();repaint();bounds();
}
$("tip").onclick=choose;
$("closeStyle").onclick=()=>$("styles").close();
$("size").oninput=()=>{draftStyle.width=+$("size").value;repaint();};
$("apply").onclick=()=>{
 style={...draftStyle};setTool(false);repaint();$("styles").close();
 try{localStorage.setItem(styleKey,JSON.stringify(style));}catch{warn();}
};
new MutationObserver(()=>{draw();repaint();}).observe(document.documentElement,{attributes:true});repaint();
function tools(){
 const erasing=tool||barrel;
 $("eraser").setAttribute("aria-pressed",String(erasing));
 $("pen").setAttribute("aria-pressed",String(!erasing));
 $("sheet").classList.toggle("erasing",erasing);
 if(!erasing)$("ring").hidden=true;
}
function setTool(on){tool=on;barrel=false;tools();}
// Um toque real conta uma vez, mesmo se o WebView gerar um click depois.
const penButton=$("pen");
let tapped=-Infinity,down=null;
function tapPen(){
 if(active||(root.querySelector("dialog[open]")||document.querySelector("dialog[open]")||parent.document.querySelector("dialog[open]")))return;
 const now=performance.now();setTool(false);
 if(now-lastTap<=620)choose();else lastTap=now;
}
window.labPenTap=tapPen;
penButton.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 down=e.pointerId;penButton.setPointerCapture(e.pointerId);
};
penButton.onpointercancel=()=>{down=null;lastTap=-Infinity;};
penButton.onpointerup=e=>{
 if(e.pointerId!==down)return;
 down=null;tapped=performance.now();
 const b=penButton.getBoundingClientRect();
 if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)tapPen();
};
penButton.onclick=e=>{if(!e.detail||performance.now()-tapped>700)tapPen();};
penButton.ondblclick=e=>{e.preventDefault();choose();};
root.addEventListener("pointerdown",e=>{if(!penButton.contains(e.target))lastTap=-Infinity;},true);
$("eraser").onclick=()=>{lastTap=-Infinity;setTool(!tool);};
function cursor(side,x,y,w,h){
 if(barrel!==side){
  barrel=side;tools();$("signal").textContent=side?"Botão da caneta detectado.":"Botão solto.";
 }
 const ring=$("ring");
 ring.hidden=!(tool||side)||x<0||y<0||x>w||y>h;
 if(!ring.hidden)ring.style.transform="translate("+(x-11)+"px,"+(y-11)+"px)";
}
function hideCursor(){barrel=false;$("ring").hidden=true;tools();}
function hover(e){
 if(e.pointerType==="touch"&&!touch)return;
 const r=pad.getBoundingClientRect();
 cursor(e.pointerType==="pen"&&!!(e.buttons&34),e.clientX-r.left,e.clientY-r.top,r.width,r.height);
}
pad.onpointerleave=()=>{if(!active)hideCursor();};
$("touch").onclick=()=>{touch=!touch;$("touch").setAttribute("aria-pressed",String(touch));};
$("undo").onclick=()=>{if(undo.length){state.ink=undo.pop();reread();draw();persist();}};
$("clear").onclick=()=>{remember();state.ink=[];reread();draw();persist();};
function invalidate(i){
  const r=lines[i];r.rev++;clearTimeout(r.timer);r.pending=true;r.text=r.greedy="";
  active.dirty.add(i);
}
// A borracha remove traços tocados, inclusive pontos e segmentos amostrados longe um do outro.
function erase(x,y,w,h){
  state.ink=state.ink.filter(s=>{
    const k=Math.min(w/1000,h/4/s.base),off=(s.line+.76)*(h/4-s.base*k),p=s.pts;
    for(let i=0;i<p.length;i+=3){
      const j=Math.max(0,i-3),ax=p[j]*k,ay=p[j+1]*k+off,dx=p[i]*k-ax,dy=p[i+1]*k+off-ay;
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
      if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<10){invalidate(s.line);return false;}
    }
    return true;
  });
}
function sample(e,rect){
  const x=e.clientX-rect.left,y=e.clientY-rect.top,w=rect.width,h=rect.height;
  if(x<0||y<0||x>w||y>=h){active.stroke=null;return;}
  const side=e.pointerType==="pen"&&!!(e.buttons&34);
  cursor(side,x,y,w,h);
  if(side||tool){active.stroke=null;erase(x,y,w,h);return;}
  if(!active.stroke){
    const line=Math.floor(y*4/h),base=state.ink.find(s=>s.line===line)?.base||250*h/w;
    active.stroke={line,base,inkStyle:{...style},t0:Math.round(performance.timeOrigin+e.timeStamp),pts:[]};
    state.ink.push(active.stroke);invalidate(line);
  }
  const {base,pts,line}=active.stroke,k=Math.min(w/1000,h/4/base),off=(line+.76)*(h/4-base*k);
  const xx=Math.round(x/k*10)/10,yy=Math.round((y-off)/k*10)/10;
  if(pts.length&&xx===pts.at(-3)&&yy===pts.at(-2))return;
  pts.push(xx,yy,Math.round((e.pressure||.5)*100)/100);
}
function trace(e){
  const co=e.getCoalescedEvents?.()||[],rect=pad.getBoundingClientRect();
  for(const event of co)sample(event,rect);
  sample(e,rect);
  if(!active.frame)active.frame=requestAnimationFrame(()=>{if(active)active.frame=0;draw();});
}
function begin(e){
  if(e.pointerType==="pen"){lastPen=performance.now();scroll=null;}
  if(active||!ready||state.paused)return;
  if(e.pointerType==="touch"&&!touch){
    if(performance.now()-lastPen>350&&!scroll)scroll={id:e.pointerId,y:e.clientY};
    return;
  }
  if(e.pointerType==="mouse"&&e.button!==0)return;
  if(e.pointerId!==-2)pad.setPointerCapture(e.pointerId);
  lastTap=-Infinity;
  active={id:e.pointerId,dirty:new Set(),prev:state.ink.slice(),pen:e.pointerType==="pen"};
  trace(e);buttons();
};
pad.onpointerdown=begin;
pad.onpointermove=e=>{
  if(!active)hover(e);
  if(scroll?.id===e.pointerId&&!active){
    document.querySelector(".en-main")?.scrollBy(0,scroll.y-e.clientY);scroll.y=e.clientY;return;
  }
  if(active?.id===e.pointerId&&e.buttons)trace(e);
};
function stop(e){
  if(!e||e.pointerId===scroll?.id)scroll=null;
  if(!active||e&&active.id!==e.pointerId)return;
  const done=active;active=null;hideCursor();
  if(done.pen)lastPen=performance.now();
  if(done.frame)cancelAnimationFrame(done.frame);
  if(done.dirty.size){
    undo.push(done.prev);if(undo.length>30)undo.shift();
    for(const line of done.dirty)read(line);
    persist();
  }
  draw();buttons();
}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=stop;
pad.oncontextmenu=e=>e.preventDefault();
addEventListener("pagehide",()=>stop());
document.addEventListener("visibilitychange",()=>{if(document.hidden){stop();hideCursor();}bounds();});
// Coordenadas relativas à largura visível. Só a pauta aceita eventos da ponte.
function bounds(){
 if(!window.LabPad||!sessionKey&&!field)return;
 const r=pad.getBoundingClientRect(),v=parent.visualViewport,w=v?.width||parent.innerWidth,box=frameElement.getBoundingClientRect();
 const x=(v?.offsetLeft||0)-box.left,y=(v?.offsetTop||0)-box.top;
 const disabled=!shell.visible||!visible()||!ready||state.paused||document.hidden||(root.querySelector("dialog[open]")||document.querySelector("dialog[open]")||parent.document.querySelector("dialog[open]"))||!r.width;
 const a=$("pen").getBoundingClientRect();
 if(window.LabPad.penArea){
  if(disabled)window.LabPad.penArea(0,0,0,0);
  else window.LabPad.penArea((a.left-x)/w,(a.top-y)/w,(a.right-x)/w,(a.bottom-y)/w);
 }
 if(disabled)return window.LabPad.area(0,0,0,0);
 window.LabPad.area((r.left-x)/w,(r.top-y)/w,(r.right-x)/w,(r.bottom-y)/w);
}
for(const d of root.querySelectorAll("dialog"))
 new MutationObserver(bounds).observe(d,{attributes:true,attributeFilter:["open"]});
for(const target of [window,window.visualViewport])for(const ev of ["scroll","resize"])
 target?.addEventListener(ev,bounds,{passive:true});
new ResizeObserver(bounds).observe(document.body);
document.addEventListener("scroll",bounds,true);
new MutationObserver(bounds).observe(parent.document.body,{subtree:true,attributes:true,attributeFilter:["open","data-english-full"]});
window.labStylus=(action,pressed,points)=>{
 if(action==="end"||action==="cancel"){stop({pointerId:-2});hideCursor();return;}
 if(action==="exit"){hideCursor();return;}
 if(!visible()||!shell.visible||!ready||state.paused||document.hidden||(root.querySelector("dialog[open]")||document.querySelector("dialog[open]")||parent.document.querySelector("dialog[open]")))return;
 const viewport=parent.visualViewport,w=viewport?.width||parent.innerWidth,box=frameElement.getBoundingClientRect();
 const events=points.map(([x,y,pressure,timeStamp])=>({pointerId:-2,pointerType:"pen",buttons:pressed?33:1,
  clientX:x*w-box.left+(viewport?.offsetLeft||0),clientY:y*w-box.top+(viewport?.offsetTop||0),pressure,timeStamp}));
 const e=events.pop();if(!e)return;
 e.getCoalescedEvents=()=>events;
 if(action==="hover"){hover(e);return;}
 if(action==="start"){if(active?.id===-2)stop();begin(e);}
 else if(active?.id===-2)trace(e);
};
window.addEventListener("blur",()=>{stop();hideCursor();});
let keyNow="",input,typed="";
function open(){
 if(!input?.isConnected||!packs.state(id).ready)return;
 const page=input.closest(".en-page");
 if(!page||visible())return;
 changeProfile();
 page.restoreColumns?.();
 field=input;
 if(sessionKey!==keyNow||reloadReader){
  reset();sessionKey=keyNow;start();
 }
 typed=input.value;
 input.hidden=true;input.style.display="none";
 page.querySelector(".en-pen-mode")?.remove();
 const prompt=document.createElement("div");prompt.className="en-ink-prompt";
 prompt.append(...page.children);page.append(prompt,host);page.classList.add("en-ink-page");
 buttons();fit();requestAnimationFrame(fit);
}
let prompted=false;
async function offer(){
 const who=owner,el=input,s=packs.state(id);
 if(!shell.ask||s.running||s.ready||!el?.isConnected)return;
 prompted=true;
 try{localStorage.setItem("lmInkOffered","1");}catch{}
 const ok=await shell.ask({title:"Escrever com caneta?",text:"Escreva na pauta e veja o que o app leu. A leitura funciona sem internet e sua letra fica neste aparelho. O pacote é opcional ("+packs.size(id)+").",yes:s.got?"Continuar download":"Baixar escrita",no:"Agora não",middle:true});
 if(ok&&who===profile()&&el.isConnected&&!packs.state(id).ready&&!packs.state(id).running)try{await packs.start(id);}catch{warn();}
}
function toggle(){
 const b=document.createElement("button");b.type="button";b.className="en-btn en-pen-mode";b.textContent="Usar caneta";
 b.onclick=()=>{if(!packs.state(id).ready)return offer();keyboard=false;open();};
 input.after(b);
}
$("keyboard").onclick=()=>{
 const page=host.parentElement;
 stop();host.remove();bounds();keyboard=true;
 page.classList.remove("en-ink-page");page.firstElementChild.replaceWith(...page.firstElementChild.children);
 input.hidden=false;input.style.removeProperty("display");input.value=typed||input.value;
 toggle();layout();ripe();input.focus();
};
function mount(key,retry=false){
 changeProfile();keyNow=key;input=document.querySelector("#ans");
 if(!input||!key){
  if(!key&&sessionKey){reset();sessionKey="";}
  bounds();return;
 }
 if(!packs.state(id).ready){
  toggle();
  try{prompted=prompted||localStorage.getItem("lmInkOffered")==="1";}catch{}
  if(!prompted&&shell.visible&&!packs.state(id).got)void offer();
  return;
 }
 if(keyboard||!retry&&input.value&&sessionKey!==key)toggle();else open();
}
packs.watch((name,s)=>{
 if(name!==id)return;
 refresh();
 const b=document.querySelector(".en-pen-mode");
 if(b)b.disabled=Boolean(s.running);
 if(b)b.textContent=s.running?"Baixando escrita…":s.error?"Tentar baixar de novo":"Usar caneta";
 if(s.ready&&input?.isConnected&&!visible()&&!keyboard&&!input.value)open();
});
return {mount,settings,visible,check,bounds};
};
