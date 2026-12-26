/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The windows of the Android update, drawn by the page. AndroidUpdates.java keeps the search, the download, the signature and
   the installer: here there is only the picture and the answer, and an answer never skips a check. Each window has a number,
   Java takes one answer for it, and if the page does not draw it Android shows its own. */
const appUpdates=(()=>{
  const LOGO="./raw/lancemate-monogram.svg", SEEN="lcVersionSeen";
  Object.assign(appWindows.ICONS,{ok:"M5 13l4 4L19 7",key:"M14 7a4 4 0 1 1 3 3.900L10.500 17.500H8V20H5v-3l7.100-6.100",net:"M3 9a14 14 0 0 1 18 0M6 12.500a9.500 9.500 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 19.500h.01M4 4l16 16",find:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.200 16.200 21 21"});
  const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
  let now=null;

  // "Atualizar" on its own is also the button that reads a list again, which is another word in English.
  const word=text=>text==="Atualizar"&&uiLanguage==="en"?"Update":uiText(text);
  // The signed text of a release is in Portuguese. In another language it is not shown: the first opening tells the news in the language of the person.
  const KINDS={
    offer:s=>{
      const read=uiLanguage==="pt-BR", text=uiText("Você usa a {installed}. São {mb} MB, e nada do que você salvou se perde.",s);
      return {title:uiText("Chegou a versão {version}",s),text:read?text:text+" "+uiText("Ao abrir a versão nova, o app conta o que mudou."),yes:"Atualizar",no:"Agora não",logo:true,notes:read?s.notes:""};
    },
    checking:()=>({icon:"find",title:uiText("Procurando atualizações"),text:uiText("Só um momento."),no:"Cancelar"}),
    downloading:s=>({title:uiText("Baixando a versão {version}",s),text:uiText("Pode usar outro app enquanto baixa."),no:"Cancelar",logo:true,locked:true,progress:true}),
    ready:()=>({icon:"ok",title:uiText("Tudo pronto"),text:uiText("O Android vai pedir para você confirmar. Toque em “Atualizar” na tela dele."),yes:"Instalar",no:"Depois"}),
    permission:()=>({icon:"key",title:uiText("Falta uma permissão"),text:uiText("O Android só deixa o LanceMate se atualizar se você permitir. É uma vez só."),yes:"Abrir configurações",no:"Agora não",steps:["Toque em Abrir configurações","Ligue a chave do LanceMate","Volte, e a instalação continua"]}),
    failed:s=>s.reason==="download"||s.reason==="network"
      ?{icon:"net",title:uiText(s.reason==="download"?"Não deu para baixar":"Não deu para procurar"),text:uiText("Confira a internet e tente de novo. O seu app continua funcionando normalmente."),yes:"Tentar de novo",no:"Fechar"}
      :{icon:"net",title:uiText("Não deu para atualizar"),text:s.text,yes:"Tentar de novo",no:"Fechar"},
    current:s=>({icon:"ok",title:uiText("Você está em dia"),text:uiText("A {installed} é a versão mais nova.",s),no:"Fechar"}),
    message:s=>({icon:"ask",title:uiText("Atualizações"),text:s.text,no:"Fechar"})
  };
  const known=s=>s!==null&&typeof s==="object"&&Number.isInteger(s.id)&&Object.hasOwn(KINDS,s.kind)&&["version","installed","notes","text","reason"].every(key=>s[key]===undefined||typeof s[key]==="string")&&(s.mb===undefined||Number.isFinite(s.mb));

  /* The signed text of the release: lines with a dot are the list, the others are what comes between them. */
  function news(box,lines,language) {
    const title=document.createElement("strong"), list=document.createElement("ul");
    title.textContent=uiText("O que mudou");list.lang=language;
    for (const line of lines) {
      const item=document.createElement("li"), text=document.createElement("span"), point=/^\s*[•*-]\s+(.*)$/.exec(line);
      text.textContent=point?point[1]:line;if (point) item.innerHTML=CHECK;else item.className="plain";item.append(text);list.append(item);
    }
    box.className="app-update-news";box.tabIndex=0;box.setAttribute("role","region");box.setAttribute("aria-label",title.textContent);box.append(title,list);
    return box;
  }
  const linesOf=notes=>String(notes||"").split("\n").map(line=>line.trim()).filter(Boolean).slice(0,60);

  function build(view,buttons,closed) {
    const here=appWindows.open({label:view.title,className:"app-say app-update",locked:view.locked,closed});
    const {heading,words,row}=appWindows.say(here.body,{icon:view.icon,title:view.title,text:view.text,buttons:buttons(here)});
    if (view.logo) {const logo=document.createElement("img");logo.src=LOGO;logo.alt="";logo.className="app-update-logo";here.body.firstElementChild.replaceWith(logo);}
    words.id="appUpdateText";here.dialog.setAttribute("aria-describedby",words.id);
    heading.tabIndex=-1;heading.focus({preventScroll:true}); // heard first, and a key pressed without looking updates nothing
    return {here,words,row};
  }
  /* The buttons of an update are one under the other, the main one first. */
  function draw(state) {
    if (!known(state)) return false;
    hide();
    const view=KINDS[state.kind](state), mine={id:state.id,state,window:null};
    now=mine;
    const {here,words,row}=build(view,()=>[view.yes&&{label:word(view.yes),main:true,act:()=>mine.window.close("yes")},view.no&&{label:uiText(view.no),act:()=>mine.window.close("no")}].filter(Boolean),reply=>{
      if (now!==mine) return;
      now=null;window.LanceFiles?.answerUpdate?.(mine.id,reply||"no");
    });
    mine.window=here;row.classList.remove("two");
    if (view.notes&&linesOf(view.notes).length) words.after(news(document.createElement("div"),linesOf(view.notes),"pt-BR"));
    if (view.steps) {
      const steps=document.createElement("ol");steps.className="app-update-steps";
      for (const step of view.steps) {const item=document.createElement("li");item.textContent=uiText(step);steps.append(item);}
      words.after(steps);
    }
    if (view.progress) {
      const part=document.createElement("div");part.className="app-update-progress";
      part.innerHTML='<strong></strong><div role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><small></small>';
      part.children[1].setAttribute("aria-label",view.title);words.after(part);progress(state.id,0);
    }
    return true;
  }
  function progress(id,percent) {
    if (now?.id!==id||now.state.kind!=="downloading") return;
    const part=now.window?.body.querySelector(".app-update-progress"), value=Math.max(0,Math.min(100,Math.round(Number(percent)||0)));
    if (!part) return;
    const [number,bar,amount]=part.children, mb=now.state.mb||0;
    number.textContent=value+"%";bar.setAttribute("aria-valuenow",value);bar.firstElementChild.style.width=value+"%";
    amount.textContent=value===100?uiText("Quase pronto. Conferindo o arquivo."):uiText("{done} de {total} MB",{done:Math.round(mb*value/100),total:mb});
  }
  /* Java took it back, or another window comes in its place: nobody answered. */
  function hide(id) {
    if (!now||id!==undefined&&now.id!==id) return;
    const here=now.window;now=null;here?.close();
  }

  /* ---------- the first opening after an update ---------- */
  const installed=()=>{try {const version=JSON.parse(window.LanceFiles?.deviceState?.()||"{}").version;return typeof version==="string"&&/^\d+(\.\d+){1,3}/.test(version)?version:"";} catch(_) {return "";}};
  const parts=version=>version.split(/[.-]/).slice(0,3).map(Number);
  const newer=(one,other)=>{const a=parts(one), b=parts(other);for (let k=0;k<3;k++) if ((a[k]||0)!==(b[k]||0)) return (a[k]||0)>(b[k]||0);return false;};
  function start() {
    const version=installed();if (!version) return;
    const saved=readSaved(SEEN,""), seen=typeof saved==="string"?saved:"";
    const keep=()=>{try {writeSaved(SEEN,version);} catch(_) {}};
    if (seen?!newer(version,seen):window.LanceFiles.initialInstallation?.()!==false) {if (seen!==version) keep();return;}
    const has=window.LANCE_NEWS?.version===version;
    const tell=()=>appNotice.show({id:"updatedNotice",title:uiText("App atualizado"),body:uiText(has?"Você está na {version}. Toque para ver o que mudou.":"Você está na {version}.",{version}),icon:"check",
      act:()=>{keep();if (has) showNews();},gone:keep,waited:()=>setTimeout(tell,5000)});
    tell();
  }
  function showNews() {
    const {version,items}=window.LANCE_NEWS, language={en:1,es:2}[uiLanguage]||0;
    const {here,words,row}=build({title:uiText("Você está na {version}",{version}),text:uiText("Tudo o que você salvou continua aqui."),logo:true},here=>[{label:uiText("Fechar"),act:()=>here.close()}]);
    words.after(news(document.createElement("div"),items.map(item=>"• "+item[language]),document.documentElement.lang));row.classList.remove("two");
    return here;
  }

  /* ---------- the app in the browser ---------- */
  /* A new version waits, whole, while this page goes on with its own files. It comes in when the person touches the notice, or alone when the page
     is out of sight; never in the middle of a game, a lesson or a window. */
  function site(registration) {
    const HOUR=3600000;let looked=Date.now(), told=null, changing=false;
    // What is being read aloud, and what was typed and not sent, are also the person's.
    const typed=()=>[...document.querySelectorAll("textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden])")].some(field=>field.offsetParent&&field.value!==field.defaultValue);
    const quiet=()=>window.lanceUpdateSafe()&&!window.speechSynthesis?.speaking&&!typed();
    // why: the person touched the notice, so what keeps the new version waiting is said.
    const later=body=>{told=null;appNotice.show({id:"siteNotice",title:uiText("A versão nova espera"),body:uiText(body),icon:"down"});};
    function change(why) {
      if (!registration.waiting) return;
      if (!quiet()) {if (why===true) later("Termine o que está fazendo ou escrevendo. O aviso volta depois.");return;}
      const {port1,port2}=new MessageChannel();
      port1.onmessage=({data})=>{if (data===false) {changing=false;if (why===true) later("Feche as outras abas do LanceMate. O aviso volta depois.");}};
      changing=true;registration.waiting.postMessage("lancemate-change-version",[port2]);
    }
    navigator.serviceWorker.addEventListener("controllerchange",()=>{if (changing&&quiet()) location.reload();});
    function ready() {
      if (!registration.waiting||!navigator.serviceWorker.controller) return;
      if (document.hidden) return change();
      if (told===registration.waiting) return;
      told=registration.waiting;
      const tell=()=>appNotice.show({id:"siteNotice",title:uiText("Versão nova pronta"),body:uiText("Toque para abrir. Nada do que você salvou se perde."),icon:"down",act:()=>change(true),waited:()=>setTimeout(tell,5000)});
      tell();
    }
    const follow=worker=>worker?.addEventListener("statechange",()=>{if (worker.state==="installed") ready();});
    registration.addEventListener("updatefound",()=>follow(registration.installing));follow(registration.installing);
    document.addEventListener("visibilitychange",()=>{
      ready();
      if (document.hidden||Date.now()-looked<HOUR&&Date.now()>=looked) return;
      looked=Date.now();registration.update().catch(()=>{});
    });
    ready();
  }

  Object.assign(UI_MESSAGES,{
    "A versão nova espera":["The new version is waiting","La versión nueva espera"],
    "Termine o que está fazendo ou escrevendo. O aviso volta depois.":["Finish what you are doing or writing. The notice comes back later.","Termina lo que estás haciendo o escribiendo. El aviso vuelve después."],
    "Feche as outras abas do LanceMate. O aviso volta depois.":["Close the other LanceMate tabs. The notice comes back later.","Cierra las otras pestañas de LanceMate. El aviso vuelve después."],
    "Versão nova pronta":["New version ready","Versión nueva lista"],
    "Toque para abrir. Nada do que você salvou se perde.":["Tap to open it. Nothing you saved is lost.","Toca para abrirla. No se pierde nada de lo que guardaste."],
    "Ao abrir a versão nova, o app conta o que mudou.":["When you open the new version, the app tells you what changed.","Al abrir la versión nueva, la app te cuenta qué cambió."]
  });
  window.lanceUpdateWindow=draw;
  window.lanceUpdateProgress=progress;
  window.lanceUpdateWindowClose=hide;
  return Object.freeze({draw,progress,hide,start,showNews,site,get open() {return Boolean(now);}});
})();
