/* SPDX-License-Identifier: AGPL-3.0-only */
/* A code of six numbers, in squares: the same in the Administration and in "Criar conta". The squares are only a drawing.
   Over them lies one real field, so pasting, autofill and the screen reader work anywhere on the row.
   full(): the sixth number arrived. typed(): something was written. */
function codeSquares(label,full,typed=()=>{}) {
  const make=tag=>document.createElement(tag),row=make("label"),name=make("span"),code=make("input"),drawing=make("span");
  row.className="adm-squares";name.className="adm-hidden";name.textContent=label;drawing.className="adm-cells";
  Object.assign(code,{type:"text",name:"code",inputMode:"numeric",autocomplete:"one-time-code",required:true,spellcheck:false});
  code.enterKeyHint="go";
  const cells=Array.from({length:6},()=>make("i"));
  drawing.append(...cells.slice(0,3),make("b"),...cells.slice(3));drawing.setAttribute("aria-hidden","true");
  row.append(name,code,drawing);
  const paint=()=>cells.forEach((cell,index)=>{cell.textContent=code.value[index]??"";cell.classList.toggle("next",index===code.value.length);});
  const digits=words=>String(words??"").replace(/\D/g,"");
  const write=value=>{code.value=value.slice(0,6);paint();if(code.value)typed();if(code.value.length===6)full();};
  // A whole code that arrives at once, pasted or from the keyboard's own suggestion, replaces what was already there.
  code.onpaste=event=>{const found=digits(event.clipboardData?.getData("text"));if(code.readOnly||found.length<6)return;event.preventDefault();write(found);};
  code.oninput=event=>{const whole=digits(event.data);write(whole.length>=6?whole:digits(code.value));};
  // Numbers are always added at the end, wherever the finger falls.
  code.onclick=()=>{if(code.selectionStart===code.selectionEnd)code.setSelectionRange(code.value.length,code.value.length);};
  paint();
  return {row,code,clear(){code.value="";paint();}};
}
