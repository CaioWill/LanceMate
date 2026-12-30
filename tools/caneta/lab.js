// SPDX-License-Identifier: AGPL-3.0-only
const phrases=[
  "I went home at six.",
  "I goed home at six.",
  "He doesn't like rain.",
  "He don't like rain.",
  "I can do it.",
  "I cantoswim.",
  "Did you recieve my note?",
  "Did you receive my note?",
  "My name is Jo.",
  "We're ready, aren't we?",
  "Their house is blue.",
  "There house is blue.",
  "I saw a blackbird.",
  "I saw a black bird.",
  "Can I have two, please?",
  "The quick brown fox jumps.",
  "A lazy dog sleeps by the van.",
  "Zoe packed five red boxes.",
  "Jazz starts at 8:45 p.m.",
  "Maya paid $12.50.",
  "Keep 3, 6, 7 and 9.",
  "Is it 10% or 20%?",
  "I'll call Kai on Friday.",
  "The shop is closed today.",
  "The shop is closd today.",
  "It was a well-known place.",
  "Please write \"Yes\" or \"No\".",
  "I read the book yesterday.",
  "She go to school every day.",
  "I wish I had more time."
];
const $=id=>document.getElementById(id), pad=$("pad"), ctx=pad.getContext("2d");
const key="lm-caneta-lab-v1", empty=()=>({items:[],ink:[],paused:false});
let state=empty(), ready=false, worker, tool=false, touch=false, active=null, scroll=null;
let ratio=1, undo=[], barrel=false, lastPen=-Infinity;
const lines=Array.from({length:4},()=>({rev:0,text:"",greedy:"",pending:false,ms:0}));
const warn=()=>$("warning").textContent="Armazenamento indisponível. Não feche esta página, o teste está só na memória.";
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&Array.isArray(saved.items)&&Array.isArray(saved.ink))state=saved;
}catch{warn();}
const scratchKey=key+"-livre";
function finished(){return state.items.length===phrases.length;}
function loadScratch(){
 state.ink=[];state.paused=false;
 try{const ink=JSON.parse(localStorage.getItem(scratchKey));if(Array.isArray(ink))state.ink=ink;}catch{warn();}
}
if(finished())loadScratch();
function persist(){
  if(finished()){try{localStorage.setItem(scratchKey,JSON.stringify(state.ink));}catch{warn();}return;}
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{warn();}
}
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
matchMedia("(prefers-color-scheme:dark)").addEventListener("change",draw);
const value=field=>lines.map(l=>l[field]).filter(Boolean).join("\n");
function buttons(){
  const pending=lines.some(l=>l.pending),bad=lines.some(l=>l.bad),blank=!state.ink.length;
  $("undo").disabled=!undo.length||!!active;$("clear").disabled=blank||!!active;
  $("save").disabled=!ready||pending||bad||!!active||!value("text").trim()||state.paused;
  $("wrong").disabled=!ready||pending||blank||!!active||state.paused;
  $("read").textContent=value("text")||(pending?"Lendo…":blank?"Escreva na pauta.":"Não consegui ler. Tente novamente.");
  $("raw").textContent="Sem o modelo de caracteres: "+(value("greedy")||"—");
  if(pending)$("time").textContent="Lendo a última alteração…";
  else if(bad)$("time").textContent="Uma linha não foi lida. Reescreva ou transcreva.";
  else if(blank)$("time").textContent=finished()?"Pauta livre · sem avaliação":"Conferência automática desligada";
}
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
  ready=false;
  $("mode").textContent="O leitor não abriu. Reabra o arquivo em um navegador atualizado.";
  lines.forEach(r=>{r.rev++;clearTimeout(r.timer);r.pending=false;});buttons();
}
function start(){
  try{
    const url=URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"}));
    worker=new Worker(url);URL.revokeObjectURL(url);
    worker.onerror=fail;
    worker.onmessage=({data:d})=>{
      if(d.ready){
        ready=true;bounds();$("mode").textContent=d.simd?"Leitura local · SIMD":"Leitura local · JavaScript";
        reread();return;
      }
      const r=lines[d.line];if(!r)return fail();
      if(d.rev!==r.rev)return;
      clearTimeout(r.timer);
      r.pending=false;r.bad=d.error||!d.text?.trim();
      r.text=d.text||"";r.greedy=d.greedy||"";r.ms=d.ms||0;
      $("time").textContent="Última linha · "+r.ms+" ms após a pausa de 500 ms"+(r.ms>500?" · leitura lenta":"");
      buttons();
    };
    const bytes=Uint8Array.from(atob(model64),c=>c.charCodeAt(0));
    worker.postMessage({bytes},[bytes.buffer]);
  }catch{fail();}
}
function remember(){undo.push(state.ink.slice());if(undo.length>30)undo.shift();}
// O estilo é só visual. A leitura recebe os mesmos pontos e a pressão original.
const styleKey=key+"-estilo",night=matchMedia("(prefers-color-scheme:dark)");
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
night.addEventListener("change",repaint);repaint();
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
 if(active||document.querySelector("dialog[open]"))return;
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
document.addEventListener("pointerdown",e=>{if(!penButton.contains(e.target))lastTap=-Infinity;},true);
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
$("results").onclick=()=>$("summary").showModal();
$("backPad").onclick=()=>$("summary").close();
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
    window.scrollBy(0,scroll.y-e.clientY);scroll.y=e.clientY;return;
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
 if(!window.LabPad)return;
 const r=pad.getBoundingClientRect(),v=window.visualViewport,w=v?.width||innerWidth;
 const x=v?.offsetLeft||0,y=v?.offsetTop||0;
 const disabled=!ready||state.paused||document.hidden||document.querySelector("dialog[open]")||!r.width;
 const a=$("pen").getBoundingClientRect();
 if(window.LabPad.penArea){
  if(disabled)window.LabPad.penArea(0,0,0,0);
  else window.LabPad.penArea((a.left-x)/w,(a.top-y)/w,(a.right-x)/w,(a.bottom-y)/w);
 }
 if(disabled)return window.LabPad.area(0,0,0,0);
 window.LabPad.area((r.left-x)/w,(r.top-y)/w,(r.right-x)/w,(r.bottom-y)/w);
}
for(const d of document.querySelectorAll("dialog"))
 new MutationObserver(bounds).observe(d,{attributes:true,attributeFilter:["open"]});
for(const target of [window,window.visualViewport])for(const ev of ["scroll","resize"])
 target?.addEventListener(ev,bounds,{passive:true});
new ResizeObserver(bounds).observe(document.body);
window.labStylus=(action,pressed,points)=>{
 if(action==="end"||action==="cancel"){stop({pointerId:-2});hideCursor();return;}
 if(action==="exit"){hideCursor();return;}
 if(!ready||state.paused||document.hidden||document.querySelector("dialog[open]"))return;
 const viewport=window.visualViewport,w=viewport?.width||innerWidth;
 const events=points.map(([x,y,pressure,timeStamp])=>({pointerId:-2,pointerType:"pen",buttons:pressed?33:1,
  clientX:x*w+(viewport?.offsetLeft||0),clientY:y*w+(viewport?.offsetTop||0),pressure,timeStamp}));
 const e=events.pop();if(!e)return;
 e.getCoalescedEvents=()=>events;
 if(action==="hover"){hover(e);return;}
 if(action==="start"){if(active?.id===-2)stop();begin(e);}
 else if(active?.id===-2)trace(e);
};
window.addEventListener("blur",()=>{stop();hideCursor();});

function distance(a,b){
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=0;i<a.length;i++){
    let diag=row[0];row[0]++;
    for(let j=0;j<b.length;j++){
      const old=row[j+1];row[j+1]=Math.min(old+1,row[j]+1,diag+Number(a[i]!==b[j]));diag=old;
    }
  }
  return row[b.length];
}
function show(){
  const n=state.items.length,end=n===phrases.length,paused=!end&&state.paused;
  $("done").hidden=!end;$("prompt").hidden=end;
  $("save").hidden=$("wrong").hidden=end;
  $("pause").hidden=end||paused;
  $("work").hidden=paused;$("rest").hidden=!paused;
  $("resume").hidden=end;$("progress").textContent=Math.min(n+1,phrases.length)+" de "+phrases.length;
  $("phrase").textContent=phrases[n]||"";
  $("restTitle").textContent=end?"Teste concluído, sem treino":"Teste pausado";
  const total=state.items.reduce((s,i)=>s+i.literal.length,0);
  const metrics=k=>{
    const dif=state.items.reduce((s,i)=>s+distance(i[k],i.literal),0);
    return state.items.filter(i=>i[k]===i.literal).length+" de "+n+" exatas · "+(dif*100/total).toFixed(1).replace(".",",")+"% de erro por caractere";
  };
  const times=state.items.flatMap(i=>i.times).sort((a,b)=>a-b);
  $("finished").textContent=$("stats").textContent=$("score").textContent=n?
    "Com modelo de caracteres: "+metrics("read")+". Sem ele: "+metrics("raw")+". "+
    (times.length?"Leitura mediana por linha: "+times[Math.floor(times.length/2)]+" ms. ":"")+"Espaços e maiúsculas contam.":"Nenhuma frase confirmada.";
  reread();fit();
}
function add(literal){
  if(!ready||state.items.length>=phrases.length||!literal.trim()||!state.ink.length||state.paused||active||lines.some(r=>r.pending))return;
  state.items.push({literal,read:value("text"),raw:value("greedy"),ink:state.ink,times:lines.filter(r=>r.text).map(r=>r.ms)});
  state.ink=[];undo=[];setTool(false);
  if(finished()){
    try{localStorage.setItem(key,JSON.stringify(state));}catch{warn();}
    loadScratch();
  }else persist();
  show();
}
$("save").onclick=()=>add(value("text"));
$("wrong").onclick=()=>{$("literal").value=value("text");$("correct").showModal();};
$("cancel").onclick=()=>$("correct").close();
$("confirm").onclick=()=>{if($("literal").value.trim()){add($("literal").value);$("correct").close();}};
$("correct").onclose=()=>{$("literal").value="";};
$("pause").onclick=()=>{stop();state.paused=true;persist();show();};
$("resume").onclick=()=>{state.paused=false;persist();show();};
$("eraseAll").onclick=()=>$("remove").showModal();
$("keep").onclick=()=>$("remove").close();
$("removeOK").onclick=()=>{
  stop();state=empty();undo=[];setTool(false);
  try{localStorage.removeItem(key);localStorage.removeItem(scratchKey);localStorage.removeItem(styleKey);style={nib:0,width:2.5,color:0};repaint();}catch{warn();}
  $("remove").close();show();
};
show();start();
