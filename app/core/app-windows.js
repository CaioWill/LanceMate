/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The app's own window that rises from the bottom, and what is made with it: the list that opens from any <select>.
   The <select> stays in the page and keeps the value: the choice is written in it and it sends input and change, as if
   the browser had done it. The page never knows which list was open. appAsk is the question of yes or no, in place of confirm(). */
/* The way back of every window: one round arrow beside the title, as on the screens. The button keeps its own work. */
function windowBack(button,head=button.parentElement) {
  head.classList.add("window-head");button.classList.add("window-back");
  button.setAttribute("aria-label",uiText("Voltar"));button.innerHTML=learnIcon("back",true);
  return button;
}
Object.assign(UI_MESSAGES,{
  "Descartar o que você escreveu?":["Discard what you wrote?","¿Descartar lo que escribiste?"],
  "O texto novo ainda não foi salvo.":["The new text has not been saved yet.","El texto nuevo aún no se guardó."],
  "Descartar":["Discard","Descartar"],"Continuar escrevendo":["Keep writing","Seguir escribiendo"],
  "Conquistas indisponíveis agora":["Achievements unavailable right now","Logros no disponibles ahora"],
  "Transmissões indisponíveis agora":["Broadcasts unavailable right now","Transmisiones no disponibles ahora"],
  "Voltar para Mais":["Back to More","Volver a Más"]
});
const appWindows=(()=>{
  const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>', DOUBLE=350;
  let count=0;

  /* A window: {title, label, className, closed()}. close(value) gives the value to closed; back, Esc, the area outside
     and pulling it down give nothing. */
  function open({title="",label=title,className="",closed=null,locked=false}={}) {
    const dialog=document.createElement("dialog"), grip=document.createElement("div"), body=document.createElement("div"), before=document.activeElement, id="appWindow"+(++count), at=performance.now();
    let result, over=false;
    dialog.className="app-window "+className;grip.className="app-window-grip";body.className="app-window-body";
    dialog.append(grip);
    if (title) {const heading=document.createElement("h2");heading.id=id;heading.textContent=title;dialog.append(heading);dialog.setAttribute("aria-labelledby",id);}
    else dialog.setAttribute("aria-label",label);
    dialog.append(body);
    // At once, without waiting for the browser to tell that it closed.
    const finish=()=>{
      if (over) return;
      over=true;dialog.remove();
      if (before?.isConnected&&!before.disabled) before.focus({preventScroll:true});
      closed?.(result);
    };
    const close=value=>{if (over) return;result=value;dialog.close();finish();};
    dialog.oncancel=event=>{if (event.target===dialog&&locked) event.preventDefault();};
    dialog.onclose=event=>{if (event.target===dialog) finish();};
    // The second touch of a double tap falls on what has just risen under the finger: it does not count.
    dialog.addEventListener("click",event=>{if (event.detail>0&&performance.now()-at<DOUBLE) {event.preventDefault();event.stopImmediatePropagation();}},true);
    // A key still held from opening it does not press the first button.
    dialog.addEventListener("keydown",event=>{if (event.repeat&&(event.key==="Enter"||event.key===" ")) event.preventDefault();});
    dialog.addEventListener("click",event=>{
      if (event.target!==dialog||locked) return;
      const box=dialog.getBoundingClientRect();
      if (event.clientY<box.top||event.clientX<box.left||event.clientX>box.right||event.clientY>box.bottom) close();
    });
    pull(dialog,grip,()=>{if (!locked) close();});
    document.body.append(dialog);dialog.showModal();
    return {dialog,body,close,get open() {return dialog.open;}};
  }
  /* The grip at the top can be pulled down with the finger. */
  function pull(dialog,grip,away) {
    let from=null, moved=0;
    const end=()=>{if (from===null) return;from=null;const far=moved>70;moved=0;dialog.style.transform="";if (far) away();};
    grip.onpointerdown=event=>{from=event.clientY;moved=0;grip.setPointerCapture(event.pointerId);};
    grip.onpointermove=event=>{if (from===null) return;moved=Math.max(0,event.clientY-from);dialog.style.transform=moved?"translateY("+moved+"px)":"";};
    grip.onpointerup=end;grip.onpointercancel=()=>{moved=0;end();};
  }

  /* ---------- the list of a <select> ---------- */
  const words=node=>node?node.textContent.replace(/\s+/g," ").trim():"";
  function nameOf(select) {
    const own=select.getAttribute("aria-label"), by=select.getAttribute("aria-labelledby");
    if (own) return own;
    if (by) {const text=by.split(/\s+/).map(id=>words(document.getElementById(id))).filter(Boolean).join(" ");if (text) return text;}
    for (const label of select.labels||[]) {
      const copy=label.cloneNode(true);copy.querySelectorAll("select,input,textarea,button,small,svg").forEach(node=>node.remove());
      const text=words(copy).replace(/\s*:$/,"");if (text) return text;
    }
    return select.title||words(select.closest("fieldset")?.querySelector("legend"))||uiText("Escolha uma opção");
  }
  let list=null;
  // iPhone and iPad open their own wheel on the touch itself, and no page can hold it: there the list is the system's.
  const system=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
  const ours=node=>{const select=node instanceof Element?node.closest("select"):null;return !system&&select&&!select.multiple&&select.size<2&&!select.matches(":disabled")?select:null;};
  /* What the page drew again while the list was open has the same id and the same option. */
  function write(select,value) {
    const target=select.isConnected?select:select.id?document.getElementById(select.id):null;
    if (!target||target.matches(":disabled")) return;
    const index=[...target.options].findIndex(option=>option.value===value&&!option.disabled);
    target.focus({preventScroll:true});
    if (index<0||index===target.selectedIndex) return;
    target.selectedIndex=index;
    target.dispatchEvent(new Event("input",{bubbles:true}));target.dispatchEvent(new Event("change",{bubbles:true}));
  }
  function choose(select) {
    if (list?.open) return;
    const title=nameOf(select);
    select.focus({preventScroll:true});
    list=open({title,className:"app-choice",closed:value=>{if (value!==undefined) write(select,value);}});
    const box=list.body, here=list;
    box.setAttribute("role","listbox");box.setAttribute("aria-label",title);
    const add=(option,parent)=>{
      if (option.hidden) return;
      const button=document.createElement("button"), text=document.createElement("span"), chosen=option.index===select.selectedIndex;
      button.type="button";button.setAttribute("role","option");button.setAttribute("aria-selected",String(chosen));button.tabIndex=-1;
      button.disabled=option.disabled||Boolean(option.parentElement?.disabled);button.dataset.value=option.value;
      text.textContent=option.label||option.text;text.dir="auto";button.append(text);if (chosen) button.insertAdjacentHTML("beforeend",CHECK);
      button.onclick=()=>here.close(option.value);parent.append(button);
    };
    for (const child of select.children) {
      if (child instanceof HTMLOptGroupElement) {
        const group=document.createElement("div"), name=document.createElement("strong");
        group.setAttribute("role","group");group.setAttribute("aria-label",child.label);name.textContent=child.label;name.setAttribute("aria-hidden","true");group.append(name);
        for (const option of child.children) add(option,group);box.append(group);
      } else if (child instanceof HTMLOptionElement) add(child,box);
    }
    const items=[...box.querySelectorAll("button:not(:disabled)")];
    const go=item=>{if (!item) return;items.forEach(other=>{other.tabIndex=other===item?0:-1;});item.focus({preventScroll:true});item.scrollIntoView({block:"nearest"});};
    let typed="", clock=0;
    box.onkeydown=event=>{
      const now=items.indexOf(document.activeElement), last=items.length-1;
      const next={ArrowDown:Math.min(last,now+1),ArrowUp:Math.max(0,now-1),Home:0,End:last,PageDown:Math.min(last,now+8),PageUp:Math.max(0,now-8)}[event.key];
      if (next!==undefined) {event.preventDefault();go(items[next]);return;}
      if (event.key==="Tab") {event.preventDefault();return;}
      if (event.key.length!==1||event.key===" "||event.ctrlKey||event.metaKey||event.altKey) return;
      clearTimeout(clock);clock=setTimeout(()=>{typed="";},700);typed+=plain(event.key);
      const order=[...items.slice(now+(typed.length===1?1:0)),...items.slice(0,now+1)];
      go(order.find(item=>plain(words(item)).startsWith(typed)));
    };
    const first=box.querySelector("[aria-selected=true]:not(:disabled)")||items[0];
    go(first);first?.scrollIntoView({block:"center"});
  }
  const plain=text=>text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  // The browser opens its own list as the button goes down, so it is held there, and ours opens when the touch is complete.
  document.addEventListener("mousedown",event=>{if (event.button===0&&ours(event.target)) event.preventDefault();},true);
  document.addEventListener("click",event=>{const select=ours(event.target);if (select) {event.preventDefault();choose(select);}},true);
  document.addEventListener("keydown",event=>{
    const select=ours(event.target);
    if (!select||event.ctrlKey||event.metaKey||!["Enter"," ","ArrowDown","ArrowUp","F4"].includes(event.key)) return;
    event.preventDefault();if (!event.repeat) choose(select);
  },true);

  /* ---------- the picture, the words and the buttons of a window that says one thing ---------- */
  const ICONS={away:"M7 18a4 4 0 0 1-.500-8A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.500 8.500zM12 10.500v3M12 15.700v.200",medal:"M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10M8.500 13l-1.500 8 5-3 5 3-1.500-8",ask:"M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18"};
  function say(body,{icon="ask",title,text,buttons}) {
    const ball=document.createElement("div"), heading=document.createElement("h2"), words=document.createElement("p"), row=document.createElement("div");
    ball.className="app-window-ball";ball.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICONS[icon]+'"/></svg>';
    heading.textContent=title;words.textContent=text;row.className="app-window-buttons"+(buttons.length===2?" two":"");
    for (const {label,main,act} of buttons) {
      const button=document.createElement("button");button.type="button";button.textContent=label;if (main) button.className="main";button.onclick=act;row.append(button);
    }
    body.replaceChildren(ball,heading,words,row);
    return {heading,words,row};
  }
  let asking=null;
  /* await ask({title,text,yes,no}): true with a touch on "yes", false on "no", null when it was only closed. One at a time:
     a second question is not asked.
     What was true before may have changed when the answer comes, so who asks looks again. */
  function ask({title,text,yes,no="Cancelar"}) {
    if (asking?.open) return Promise.resolve(null);
    return new Promise(answer=>{
      asking=open({label:uiText(title),className:"app-say app-ask",closed:value=>answer(value??null)});
      const here=asking, {words,row}=say(here.body,{title:uiText(title),text:uiText(text),buttons:[{label:uiText(no),act:()=>here.close(false)},{label:uiText(yes),main:true,act:()=>here.close(true)}]});
      words.id="appAskText";here.dialog.setAttribute("aria-describedby",words.id);
      row.firstElementChild.focus({preventScroll:true}); // a key pressed without looking never erases anything
    });
  }

  /* A window where the person writes: leaving with something new in it asks first. Gives back the way out for its own buttons. */
  function keepTyped(dialog,form,busy=()=>false) {
    const read=()=>[...form.elements].map(field=>field.value??"").join("\u0000"), first=read();
    const leave=async()=>{
      if (busy()) return;
      if (read()===first||await ask({title:"Descartar o que você escreveu?",text:"O texto novo ainda não foi salvo.",yes:"Descartar",no:"Continuar escrevendo"})&&dialog.open) dialog.close();
    };
    dialog.oncancel=event=>{if (event.target!==dialog) return;event.preventDefault();void leave();};
    return leave;
  }
  // A field that saves when it is left also saves when the app is.
  document.addEventListener("visibilitychange",()=>{const field=document.activeElement;if (document.hidden&&field?.matches("#studyNote,#libraryNote")) field.dispatchEvent(new Event("change"));});

  /* The same picture, words and buttons on a screen, for when something is not available: never only a sentence, always a way to go on. */
  function notice(host,{icon="away",title,text,buttons}) {
    const box=document.createElement("section");box.className="page-notice";host.append(box);
    const {heading,words,row}=say(box,{icon,title:uiText(title),text:uiText(text),buttons:buttons.map(button=>({...button,label:uiText(button.label)}))});
    heading.tabIndex=-1;words.setAttribute("role","status");
    [...row.children].forEach((button,index)=>{if (buttons[index].id) button.id=buttons[index].id;});
    return box;
  }

  return Object.freeze({open,choose,nameOf,say,ask,keepTyped,notice,ICONS});
})();
const appAsk=window.appFaultsAsk=appWindows.ask; // app-faults.js asks once whether it may tell the team about failures
