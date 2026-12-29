/* SPDX-License-Identifier: AGPL-3.0-only */
/* Quando algo dá errado, o app guarda o ponto que falhou e conta à equipe, com a permissão da pessoa.
   Entra: o tipo do erro, o arquivo e a linha do programa, a versão, o modelo do aparelho e o Android. Nunca entra nome, conta,
   partida, texto digitado ou voz: o que vem entre aspas numa mensagem de erro é tirado antes de guardar.
   ok: null (ainda não perguntou), true ou false. Quem é da equipe e já abriu a Administração aqui manda sem a pergunta.
   Carrega antes dos outros arquivos, para ver também o que falhar na abertura; o envio só roda depois. */
(function(root){
"use strict";
const PATH="/rest/v1/rpc/lance_report_fault",KEY="lcFaults",SENDER="lcFaultSender",KEEP=20,RUNS=5,PER_DAY=8,UUID=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const day=t=>new Date(t).toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"});
const hex=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,"0")).join("");
/* mensagem sem nada que a pessoa possa ter escrito: aspas, endereços, e-mails, códigos compridos */
function clean(text,max=160){
  return String(text??"").replace(/[\u0000-\u001f\u007f]+/g," ").replace(/"[^"]*"|“[^”]*”|`[^`]*`/g,"“…”").replace(/(^|[^\p{L}])'[^']*'/gu,"$1“…”")
    .replace(/\b(?:https?|blob|data|file|content):\S+/gi,"(endereço)").replace(/\S+@\S+/g,"(e-mail)").replace(/[A-Za-z0-9_-]{25,}/g,"(código)").replace(/\d{6,}/g,"(número)")
    .replace(/\s+/g," ").trim().slice(0,max).trim();
}
/* core/arquivo.js:12:3, só de arquivos do app */
function spots(stack){
  return [...String(stack??"").matchAll(/(?:\/|^|\()((?:core|raw|runtime)\/[\w./-]{1,80}\.(?:m?js|html)|index\.html|sw\.js)(?:\?[^:\s)]*)?:(\d{1,7})(?::(\d{1,7}))?/gm)].map(m=>m[1]+":"+m[2]+(m[3]?":"+m[3]:""));
}
/* o que não é defeito: a pessoa cancelou, ficou sem internet, ou o navegador só avisou */
const calm=(name,message)=>/^(AbortError|TimeoutError|NotAllowedError|NetworkError)$/.test(name)||/ResizeObserver loop|Failed to fetch|Load failed|NetworkError|Network request failed|The play\(\) request|user gesture|Script error/i.test(message);
function create({store,now=Date.now,facts=()=>({}),token=()=>"",team=()=>false,config=async()=>null,transport=()=>null,language=()=>"pt-BR"}){
  function read(){let x=null;try{x=JSON.parse(store.getItem(KEY)||"null");}catch(e){}
    x=x&&typeof x==="object"&&!Array.isArray(x)?x:{};return {ok:x.ok===true||x.ok===false?x.ok:null,list:Array.isArray(x.list)?x.list.filter(f=>f&&typeof f==="object").slice(0,KEEP):[],out:x.out&&typeof x.out==="object"?x.out:null,runs:Array.isArray(x.runs)?x.runs.slice(0,RUNS):[],seen:Number.isFinite(x.seen)?x.seen:0,wait:x.wait&&typeof x.wait==="object"?x.wait:null,sent:x.sent&&typeof x.sent==="object"?x.sent:null};}
  const save=x=>{try{store.setItem(KEY,JSON.stringify(x));return true;}catch(e){return false;}};
  function note(tipo,nome,onde="",detalhe="",at=now()){
    const f={tipo,nome:clean(nome)||"sem nome",onde:clean(onde),detalhe:clean(detalhe,600),vezes:1,dia:day(at)},x=read();
    if(x.ok===false)return null;
    const same=x.list.find(o=>o.tipo===f.tipo&&o.nome===f.nome&&o.onde===f.onde);
    if(same){same.vezes=Math.min(9999,(+same.vezes||1)+1);same.dia=f.dia;}else if(x.list.length<KEEP)x.list.push(f);else return null;
    save(x);return f;
  }
  function error(e){
    const name=String(e?.name||"Error"),message=String(e?.message??e??"");if(calm(name,message))return null;
    const at=spots(e?.stack);return note("error",name+": "+message,at[0]||"",at.slice(0,8).join(" < "));
  }
  /* os fechamentos que o Android conta: quebrou, travou, ou a tela parou */
  function exits(list){
    const x=read();let last=x.seen;const fresh=(Array.isArray(list)?list:[]).filter(e=>Number.isFinite(e?.at)&&e.at>x.seen&&/^(closed|frozen|screen)$/.test(e.kind));
    for(const e of fresh){last=Math.max(last,e.at);if(x.seen)note(e.kind,e.name||{closed:"O app fechou",frozen:"O app travou",screen:"A tela parou"}[e.kind],e.place||"","",e.at);}
    const y=read();y.seen=Math.max(last,x.seen||now());save(y);return fresh.length;   // na primeira vez só marca a hora: fechamento antigo não conta
  }
  const head=(origem,extra)=>{const f=facts(),cut=(v,n)=>clean(v,n);return {v:1,id:hex(),origem,versao:/^[0-9A-Za-z.+-]{1,20}$/.test(f.version||"")?f.version:"0",aparelho:cut(f.model,60),sistema:cut(f.system,30),navegador:cut(f.browser,30),idioma:language(),...extra};};
  /* resultado dos testes do app: só a equipe abre aquela tela */
  function run(passed,total,failed){
    const x=read();if(!total)return false;
    x.runs=[...x.runs,head("test",{passou:passed,total,falhas:failed.slice(0,20).map(f=>({tipo:"test",nome:clean(f.id)||"teste",onde:clean(f.area),detalhe:clean(f.detail,600),vezes:1,dia:day(now())}))})].slice(-RUNS);
    return save(x);
  }
  const may=x=>x.ok===true||x.ok===null&&team();
  const waiting=()=>{const x=read();return Boolean(x.out||x.list.length||x.runs.length);};
  /* perguntar uma vez, e só quando há o que contar */
  const asks=()=>{const x=read();return x.ok===null&&!team()&&x.list.length>0;};
  function choose(ok){const x=read();x.ok=Boolean(ok);if(!ok){x.list=[];x.out=null;x.runs=[];}save(x);return x.ok;}
  function sender(){let id="";try{id=store.getItem(SENDER)||"";}catch(e){}if(UUID.test(id))return id;id=crypto.randomUUID();try{store.setItem(SENDER,id);}catch(e){}return id;}
  let busy=null;
  async function send(){
    let x=read();const today=day(now());
    if(!waiting())return "none";if(x.wait&&(x.wait.day===today||now()-x.wait.at>=0&&now()-x.wait.at<6e5))return "later";
    const who=token();if(!may(x)&&!(x.runs.length&&who))return "ask";
    const c=await config();if(!c)return "off";
    const post=transport(c),id=sender();let count=0;
    for(;;){
      x=read();let pack=x.out,kind="out";
      if(!pack&&x.runs.length&&who){pack=x.runs[0];kind="run";}
      if(!pack&&may(x)&&x.list.length){
        // um aparelho com defeito repetido não ocupa a fila de todos
        const sent=x.sent?.day===today?x.sent.n:0;if(sent>=PER_DAY&&!who)return "daily";
        pack=x.out=head("use",{falhas:x.list});x.list=[];x.sent={day:today,n:sent+1};save(x);
      }
      if(!pack)return count?"sent":"none";
      let answer,data=null;
      try{answer=await post(PATH,JSON.stringify({sender_code:id,report:pack}),who);if(answer.status===401&&who&&kind!=="run")answer=await post(PATH,JSON.stringify({sender_code:id,report:pack}),"");data=await answer.json().catch(()=>null);}
      catch(e){x=read();x.wait={at:now()};save(x);return "later";}
      x=read();const drop=()=>{if(kind==="run")x.runs=x.runs.filter(r=>r.id!==pack.id);else x.out=null;};
      if(answer.ok&&/^(sent|repeated)$/.test(data?.status)){drop();x.wait=null;save(x);count++;continue;}
      if(answer.ok&&/^(daily|full)$/.test(data?.status)){x.wait={at:now(),day:today};save(x);return data.status;}
      if(answer.status===400&&/^(22023|22P05|22P02)$/.test(data?.code)||kind==="run"&&(answer.status===403||data?.code==="42501")){drop();save(x);continue;}   // o servidor não aceita: não insiste
      x.wait={at:now()};save(x);return "later";
    }
  }
  const flush=()=>busy??=send().catch(()=>"later").finally(()=>{busy=null;});
  return {note,error,exits,run,asks,choose,flush,waiting,choice:()=>read().ok,on:()=>may(read())};
}
root.AppFaults={PATH,create,clean,spots,calm};
if(typeof module!=="undefined")module.exports=root.AppFaults;
if(typeof window==="undefined"||!root.document)return;
/* ---------- no app ---------- */
/* a área dos testes do app erra de propósito: nada dali é guardado */
if(root!==root.top&&root.frameElement?.lanceTestArea){const quiet=()=>null;root.appFaults=Object.freeze({watch:quiet,run:quiet,flush:quiet,start:quiet,settingsMarkup:()=>"",bindSettings:quiet});return;}
const TEXT={
  title:["Avisar a equipe quando o app falhar","Tell the team when the app fails","Avisar al equipo cuando la app falle"],
  what:["Vão o ponto do programa que falhou, a versão, o modelo do aparelho e o Android. Nunca vão seu nome, sua conta, partidas, o que você escreve ou sua voz.",
    "It sends the point of the program that failed, the version, the device model and the Android version. Your name, account, games, what you write and your voice are never sent.",
    "Se envían el punto del programa que falló, la versión, el modelo del dispositivo y el Android. Nunca se envían tu nombre, tu cuenta, tus partidas, lo que escribes ni tu voz."],
  ask:["O app teve um problema. Podemos avisar a equipe?","The app had a problem. May we tell the team?","La app tuvo un problema. ¿Podemos avisar al equipo?"],
  yes:["Pode avisar","Yes, tell them","Sí, avisar"],no:["Não","No","No"],change:["Dá para mudar em Configurações, Conta e dados.","You can change this in Settings, Account and data.","Puedes cambiarlo en Configuración, Cuenta y datos."]
};
const say=k=>lessonText(TEXT[k]);
const native=()=>{try{return JSON.parse(root.LanceFiles?.deviceState?.()||"{}");}catch(e){return {};}};
const facts=()=>{const n=native(),agent=navigator.userAgent;return {version:n.version||root.LANCE_VERSION||(typeof CR_VERSION==="string"?CR_VERSION:""),model:n.model||(/Linux/.test(agent)&&!/Android/.test(agent)?"Linux":/Windows/.test(agent)?"Windows":/iPhone|iPad/.test(agent)?"iPhone ou iPad":/Mac/.test(agent)?"Mac":"Navegador"),
  system:n.android?"Android "+n.android:"",browser:(/Electron\/[\d]+/.exec(agent)||/(?:Firefox|Chrome)\/\d+/.exec(agent)||["Outro"])[0].replace("/"," ")};};
const staff=()=>{const s=typeof onlineRoom==="undefined"||onlineRoom.lan?null:onlineRoom.session;return s?.userId&&readSaved("lcAdminEntry","")===s.userId?s.token:"";};
const wasStaff=()=>{try{return Boolean(JSON.parse(localStorage.getItem("lcAdminEntry")||'""'));}catch(e){return false;}};
const memory={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const core=create({store:memory,facts,token:staff,team:wasStaff,language:()=>typeof uiLanguage==="string"?uiLanguage:"pt-BR",
  config:()=>root.LanceReports?.config()??null,transport:c=>root.LanceReports.transport(c)});
let started=false,soon=0;
const later=()=>{if(!started||soon)return;soon=setTimeout(()=>{soon=0;if(navigator.onLine)void core.flush();},8000);};
/* a página do app e a do curso de inglês, que mora numa moldura */
function watch(page){
  page.addEventListener("error",event=>{
    const target=event.target;
    if(target&&target!==page&&target.nodeType===1){
      const file=/(?:core|raw|runtime)\/[\w./-]+$/.exec((target.src||target.href||"").split(/[?#]/)[0])?.[0];
      if(file&&navigator.onLine!==false)core.note("file","Arquivo que não carregou",file);
    }else if(event.error)core.error(event.error);
    else if(event.message&&!calm("",event.message))core.note("error",event.message,spots((event.filename||"")+":"+(event.lineno||0)+":"+(event.colno||0))[0]||"");
    later();
  },true);
  page.addEventListener("unhandledrejection",event=>{const e=event.reason;if(e instanceof Error||e instanceof page.Error||e?.name&&e?.message)core.error(e);later();});
}
watch(root);
async function start(){
  if(started)return;started=true;
  let list=[];try{list=JSON.parse(root.LanceFiles?.exits?.()||"[]");}catch(e){}
  core.exits(list);
  // nunca por cima de uma partida, de uma aula ou de outra janela: fica para a próxima abertura
  if(core.asks()&&root.lanceUpdateSafe?.()&&root.LanceReports&&await root.LanceReports.config()&&typeof root.appFaultsAsk==="function"){
    const answer=await root.appFaultsAsk({title:say("ask"),text:say("what")+" "+say("change"),yes:say("yes"),no:say("no")}).catch(()=>null);
    if(answer===true||answer===false)core.choose(answer);
  }
  if(navigator.onLine)void core.flush();
}
addEventListener("online",later);
const settingsMarkup=()=>'<div class="settings-card settings-preferences" id="faultSettings" hidden><label class="switch-row"><span><strong>'+say("title")+'</strong><small>'+say("what")+'</small></span><input type="checkbox" role="switch" id="faultChoice"></label></div>';
function bindSettings(panel){
  const card=panel.querySelector("#faultSettings"),box=panel.querySelector("#faultChoice");if(!box)return;
  box.checked=core.on();box.onchange=()=>{core.choose(box.checked);if(box.checked)later();};
  // sem servidor de relatos, não há o que escolher
  void Promise.resolve(root.LanceReports?.config()).then(c=>{if(card.isConnected)card.hidden=!c;});
}
root.appFaults=Object.freeze({watch,run:(...a)=>{const kept=core.run(...a);later();return kept;},flush:core.flush,start,settingsMarkup,bindSettings});
})(typeof window==="undefined"?globalThis:window);
