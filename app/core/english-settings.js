/* SPDX-License-Identifier: AGPL-3.0-only */
/* A seção "Inglês" das Configurações do app. O resto das Configurações é do app e vale para os dois cursos, e o
   cartão Vozes também (core/voices.js): aqui ele só ganha a linha "Voz devagar".
   Desenha na página do app, com os textos nas três línguas dela (uiText). */
(function(root){
"use strict";
root.EnglishSettings={attach(c){
  let wipe=false,sure=false,forgot=false,full=false;
  /* c.D() a cada mudança: o progresso pode ter sido trocado pelo que veio de outro aparelho com esta tela aberta. */
  function draw(box,focus){
    const D=c.D(),t=c.text,doc=box.ownerDocument,was=c.before();
    const select=(id,name,options,now)=>`<label><span>${t(name)}</span><select id="${id}">${options.map(([v,l])=>`<option value="${v}" ${v===now?"selected":""}>${t(l)}</option>`).join("")}</select></label>`;
    const toggle=(id,name,on)=>`<label class="switch-row"><span>${t(name)}</span><input type="checkbox" role="switch" id="${id}" ${on?"checked":""}></label>`;
    box.innerHTML=`<div class="settings-card settings-preferences"><h3>${t("Estudo")}</h3>${select("englishSize","Frases por sessão",[[5,"5"],[10,"10"],[20,"20"]],D.size)}${toggle("englishEffects","Efeitos sonoros",D.fx!==0)}${toggle("englishReads","Ler as palavras tocadas",D.ler!==0)}</div>
      ${c.canSpeak()?`<div class="settings-card"><h3>${t("Treino de fala")}</h3><p>${t("Você lê em voz alta e o app mostra o que entendeu.")}</p><button type="button" class="settings-action" id="englishSpeech">${t(c.spoken()?"Pacote de fala":"Baixar pacote de fala")}</button></div>`:""}
      ${c.calls()?`<div class="settings-card"><h3 id="englishCall" tabindex="-1">${t("Ligação")}</h3><p>${t("Para ligar, abra Aprender e depois Explorar, no inglês. Tudo acontece neste aparelho.")}</p><div class="settings-action-grid">${c.calls().holds()?`<button type="button" class="settings-action${sure?" danger":""}" id="englishCallErase">${t(sure?"Apagar mesmo? Toque de novo":"Apagar o pacote da ligação ({size} GB)",{size:String(c.calls().size()).replace(".",",")})}</button>`:""}${c.calls().remembers()?`<button type="button" class="settings-action" id="englishCallForget">${t("Esquecer o que lembram de mim")}</button>`:""}</div>${forgot&&!c.calls().remembers()?`<p role="status">${t("Pronto, esqueceram.")}</p>`:""}</div>`:""}
      <div class="settings-card"><h3>${t("Recomeçar")}</h3>${wipe?`<p role="alert"><strong>${t("Apagar todo o seu progresso do inglês? Se você usa conta, ele some nos outros aparelhos também. Por 7 dias, dá para desfazer aqui, neste aparelho.")}</strong></p><div class="settings-action-grid"><button type="button" class="settings-action" id="englishKeep">${t("Cancelar")}</button><button type="button" class="settings-action danger" id="englishWipe">${t("Apagar tudo")}</button></div>`:`${full?`<p role="alert">${t("Falta espaço neste aparelho para guardar o que você tem. Nada foi apagado. Libere espaço e tente de novo.")}</p>`:""}<p>${t("Volta para a primeira unidade. O xadrez não muda.")}</p><button type="button" class="settings-action" id="englishReset">${t("Começar o inglês do zero")}</button>`}${was&&!wipe?`<p>${t("O que você tinha antes de recomeçar está guardado até {day}.",{day:new Date(was.at+7*864e5).toLocaleDateString(doc.documentElement.lang||"pt-BR",{day:"numeric",month:"long"})})}</p><button type="button" class="settings-action" id="englishUndo">${t("Trazer de volta")}</button>`:""}</div>`;
    const at=id=>doc.getElementById(id),on=(id,work)=>{const b=at(id);if(b)b.onclick=work;};
    c.ink?.settings(box);
    c.addVoice(more=>{
      more.innerHTML=c.voice()?select("englishSlow","Voz devagar",[[1,"Devagar"],[2,"Bem devagar"]],D.slow===2?2:1):`<p>${t("Para ouvir as frases, baixe uma voz aqui ou instale uma voz em inglês no aparelho.")}</p>`;
      if(at("englishSlow"))at("englishSlow").onchange=e=>{const now=c.D();if(e.target.value==="2")now.slow=2;else delete now.slow;c.save();};
    });
    at("englishSize").onchange=e=>{c.D().size=+e.target.value;c.save();};
    for(const [id,k] of [["englishEffects","fx"],["englishReads","ler"]])at(id).onchange=e=>{const now=c.D();if(e.target.checked)delete now[k];else now[k]=0;c.save();};
    on("englishSpeech",()=>c.speech());
    on("englishCallErase",()=>{if(!sure){sure=true;draw(box,"englishCallErase");return;}sure=false;c.calls().erase().then(()=>draw(box,"englishCall"));});
    on("englishCallForget",()=>{c.calls().forget();forgot=true;draw(box,"englishCall");});
    on("englishReset",()=>{wipe=true;full=false;draw(box,"englishKeep");});
    on("englishUndo",()=>{c.undo();draw(box,"englishReset");});
    on("englishKeep",()=>{wipe=false;draw(box,"englishReset");});
    on("englishWipe",()=>{
      wipe=false;full=!c.reset();draw(box,"englishReset");
      if(!full)c.kept().then(ok=>{if(ok)return;c.unreset();full=true;if(box.isConnected)draw(box,"englishReset");});
    });
    if(focus)at(focus)?.focus();
  }
  return {draw:box=>{wipe=sure=forgot=full=false;draw(box);}};
}};
})(window);
