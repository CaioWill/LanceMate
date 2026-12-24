/* SPDX-License-Identifier: AGPL-3.0-only */
/* Computer workspace layout, saved on this device. Without a choice the
 * designed default stays untouched; smaller screens never apply it. */
const workspaceLayout=(()=>{
  const KEY="lcLayout",MIN=280,MAX=640,BOARD_MIN=440,STEP=16;
  const GROUPS={
    status:["Situação da partida",["match","examPanel","gameResultSummary"]],
    actions:["Ações",["resultActions","gameTools","tools"]],
    analysis:["Análise e tutor",["rv"]],
    moves:["Lances",["gameScore"]],
    messages:["Mensagens",["msg"]]
  };
  const ORDER=Object.keys(GROUPS),WIDTHS=[["0","Padrão"],["300","Estreito"],["400","Médio"],["520","Largo"]];
  const DEFAULTS=Object.freeze({side:"right",width:0,order:ORDER,moves:true,evaluation:true});
  const desktop=window.matchMedia("(min-width:1100px)");
  let original=null,divider=null;

  function settings() {
    const saved=readSaved(KEY,{}),value=record(saved)?saved:{};
    const order=Array.isArray(value.order)&&value.order.length===ORDER.length&&
      ORDER.every(id=>value.order.includes(id))?value.order:ORDER;
    return {side:value.side==="left"?"left":"right",
      width:Number.isInteger(value.width)&&value.width>=MIN&&value.width<=MAX?value.width:0,
      order:[...order],moves:value.moves!==false,evaluation:value.evaluation!==false};
  }
  function configure(patch) {
    try {writeSaved(KEY,{...settings(),...patch});} catch (_) {return false;}
    apply();
    return true;
  }
  function reset() {
    try {localStorage.removeItem(KEY);} catch (_) {return false;}
    apply();
    return true;
  }
  const customized=value=>value.side!=="right"||value.width>0||value.order.join()!==ORDER.join()||!value.moves||!value.evaluation;

  // Blocks move in the document, so reading and focus order match what is shown.
  function reorder(order) {
    const panel=document.getElementById("sidePanel");
    original??=[...panel.children];
    const grouped=new Set(ORDER.flatMap(id=>GROUPS[id][1]));
    // A block that another screen is showing elsewhere, like the explanation of a move in the review, stays there.
    const here=original.filter(node=>node.parentElement===panel);
    const sequence=order.join()===ORDER.join()?here:
      [...here.filter(node=>!grouped.has(node.id)),...order.flatMap(id=>here.filter(node=>GROUPS[id][1].includes(node.id)))];
    const focused=panel.contains(document.activeElement)?document.activeElement:null;
    if(sequence.some((node,index)=>panel.children[index]!==node))panel.append(...sequence);
    // In the review the move list lives inside the analysis block.
    const review=document.getElementById("rv"),moves=document.getElementById("reviewMoves");
    const first=order.indexOf("moves")<order.indexOf("analysis");
    if(first?review.firstElementChild!==moves:review.lastElementChild!==moves)review[first?"prepend":"append"](moves);
    if(focused&&document.activeElement!==focused)focused.focus({preventScroll:true});
  }
  function apply() {
    const value=settings(),active=desktop.matches,body=document.body;
    reorder(active?value.order:ORDER);
    const flags={layoutSide:active&&value.side==="left"?"left":"",layoutWidth:active&&value.width?"custom":"",
      layoutMoves:active&&!value.moves?"hidden":"",layoutEvaluation:active&&!value.evaluation?"hidden":""};
    for(const [name,flag] of Object.entries(flags)){
      if(flag)body.dataset[name]=flag;else delete body.dataset[name];
    }
    if(active&&value.width)body.style.setProperty("--panel-width",value.width+"px");
    else body.style.removeProperty("--panel-width");
    describeDivider();
  }

  const limit=()=>Math.max(MIN,Math.min(MAX,document.getElementById("appMain").clientWidth-BOARD_MIN));
  const clamp=width=>Math.round(Math.max(MIN,Math.min(limit(),width)));
  const panelWidth=()=>Math.round(document.getElementById("sidePanel").getBoundingClientRect().width);
  function describeDivider() {
    if(!divider)return;
    const width=settings().width||panelWidth()||340;
    divider.setAttribute("aria-label",uiText("Largura do painel"));
    divider.setAttribute("aria-valuemin",String(MIN));
    divider.setAttribute("aria-valuemax",String(MAX));
    divider.setAttribute("aria-valuenow",String(Math.max(MIN,Math.min(MAX,width))));
    divider.title=uiText("Arraste para ajustar a largura do painel. Duplo clique restaura.");
  }
  function createDivider() {
    divider=document.createElement("div");
    divider.id="layoutDivider";divider.tabIndex=0;
    divider.setAttribute("role","separator");divider.setAttribute("aria-orientation","vertical");
    divider.setAttribute("aria-controls","sidePanel");
    let drag=null;
    divider.onpointerdown=event=>{
      if(event.button!==0)return;
      drag={x:event.clientX,width:panelWidth(),next:null};
      divider.setPointerCapture(event.pointerId);event.preventDefault();
    };
    divider.onpointermove=event=>{
      if(!drag)return;
      const direction=settings().side==="left"?1:-1;
      drag.next=clamp(drag.width+direction*(event.clientX-drag.x));
      document.body.dataset.layoutWidth="custom";
      document.body.style.setProperty("--panel-width",drag.next+"px");
    };
    divider.onpointerup=divider.onpointercancel=()=>{
      const next=drag?.next;drag=null;
      if(next)configure({width:next});
    };
    divider.ondblclick=()=>configure({width:0});
    divider.onkeydown=event=>{
      const grow=settings().side==="left"?"ArrowRight":"ArrowLeft",shrink=grow==="ArrowLeft"?"ArrowRight":"ArrowLeft";
      const width=settings().width||panelWidth();
      const next=event.key===grow?width+STEP:event.key===shrink?width-STEP:
        event.key==="Home"?MIN:event.key==="End"?limit():event.key==="Enter"?0:null;
      if(next===null)return;
      event.preventDefault();event.stopPropagation();
      configure({width:next&&clamp(next)});
    };
    divider.onfocus=describeDivider;
    document.getElementById("sidePanel").before(divider);
  }

  function settingsMarkup() {
    const value=settings();
    const select=(id,label,options,current)=>'<label><span>'+uiText(label)+'</span><select id="'+id+'">'+
      options.map(([v,text])=>'<option value="'+v+'"'+(v===current?" selected":"")+'>'+text+'</option>').join("")+'</select></label>';
    const widths=WIDTHS.map(([v,text])=>[v,uiText(text)]);
    if(!widths.some(([v])=>Number(v)===value.width))widths.push([String(value.width),uiText("Personalizado")]);
    const check=(id,label,checked)=>'<label class="layout-check"><input type="checkbox" id="'+id+'"'+(checked?" checked":"")+'><span>'+uiText(label)+'</span></label>';
    return '<section class="settings-card settings-preferences layout-settings"><h2>'+uiText("Painéis no computador")+'</h2>'+
      select("layoutSide","Posição do painel",[["right",uiText("Direita")],["left",uiText("Esquerda")]],value.side)+
      select("layoutWidth","Largura do painel",widths,String(value.width))+
      '<fieldset><legend>'+uiText("Ordem dos blocos")+'</legend><ol>'+value.order.map((id,index)=>{
        const name=uiText(GROUPS[id][0]);
        return '<li data-group="'+id+'"><span>'+name+'</span>'+[["up",-1,"Subir {name}","↑"],["down",1,"Descer {name}","↓"]].map(([way,step,label,arrow])=>
          '<button type="button" data-move="'+step+'" aria-label="'+escapeHTML(uiText(label,{name}))+'"'+
          (index+step<0||index+step>=value.order.length?" disabled":"")+'><span aria-hidden="true">'+arrow+'</span></button>').join("")+'</li>';
      }).join("")+'</ol></fieldset>'+
      check("layoutMovesShown","Mostrar os lances da partida",value.moves)+
      check("layoutEvaluationShown","Mostrar a barra de avaliação",value.evaluation)+
      '<button type="button" class="settings-action" id="layoutReset">'+uiText("Restaurar painéis padrão")+'</button></section>';
  }
  function redrawSettings(panel,focus) {
    const holder=document.createElement("div");holder.innerHTML=settingsMarkup();
    panel.querySelector(".layout-settings")?.replaceWith(holder.firstElementChild);
    bindSettings(panel);
    if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
  }
  function bindSettings(panel) {
    const root=panel.querySelector(".layout-settings");
    if(!root)return;
    const redraw=focus=>redrawSettings(panel,focus);
    root.querySelector("#layoutSide").onchange=event=>configure({side:event.target.value});
    root.querySelector("#layoutWidth").onchange=event=>configure({width:Number(event.target.value)});
    for(const button of root.querySelectorAll("[data-move]"))button.onclick=()=>{
      const id=button.parentElement.dataset.group,step=Number(button.dataset.move),order=settings().order;
      const from=order.indexOf(id),to=from+step;
      [order[from],order[to]]=[order[to],order[from]];
      configure({order});
      const row='.layout-settings [data-group="'+id+'"] ';
      redraw(row+(to===0?'[data-move="1"]':to===order.length-1?'[data-move="-1"]':'[data-move="'+step+'"]'));
    };
    root.querySelector("#layoutMovesShown").onchange=event=>configure({moves:event.target.checked});
    root.querySelector("#layoutEvaluationShown").onchange=event=>configure({evaluation:event.target.checked});
    root.querySelector("#layoutReset").onclick=()=>{reset();redraw("#layoutReset");};
  }

  createDivider();
  desktop.addEventListener("change",apply);
  window.addEventListener("resize",describeDivider);
  return Object.freeze({apply,settings,configure,reset,customized,settingsMarkup,bindSettings,redrawSettings,GROUPS});
})();
