/* SPDX-License-Identifier: AGPL-3.0-only */
/* O "!" do curso de inglês. A janela, a lista e o envio são do app (content-report.js); daqui sai só o que está na tela:
   {unit,item,part,place,text,want,mine,ask,kinds}. "mine" é a resposta da pessoa e só vai junto se ela disser que estava certa;
   "ask" avisa que ela ainda não respondeu, e a janela não mostra a resposta do curso. */
(function(root){
"use strict";
const KINDS=["resposta","portugues","ingles","desenho","som","outro"];
/* o lugar em palavras: "Unidade 3, frase 12" */
function place(a,unitName){
  const n=/\.([A-E])(\d+)$/.exec(a.item);
  return [a.unit&&unitName(a.unit),n?"frase "+(20*(n[1].charCodeAt(0)-65)+ +n[2]):a.part].filter(Boolean).join(", ").replace(/^./,x=>x.toUpperCase());
}
/* só oferece o que existe na tela: sem desenho, não pergunta do desenho; sem som, não pergunta do som */
function kinds(a,seen){
  return KINDS.filter(k=>k==="resposta"?a.mine||seen(".fala-res"):k==="desenho"?seen(".en-main .art"):k==="som"?seen(".en-focus :is([data-a=say],[data-a=falaminha])"):true);
}
function subject(a,unitName,seen){
  return {unit:a.unit||"",item:a.item||"",part:a.part||"",place:place(a,unitName),text:a.text||"",want:a.want||"",mine:a.mine||"",ask:Boolean(a.ask),kinds:kinds(a,seen)};
}
root.EnglishReport={KINDS,subject,place,kinds};
if(typeof module!=="undefined")module.exports=root.EnglishReport;
})(typeof window!=="undefined"?window:globalThis);
