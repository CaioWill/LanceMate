// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Letra do sistema aumentada no curso e na ligação: nome de botão não encosta nem sai, palavra não se parte, e o lugar de escrever aparece sem rolar.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),{inCourse}=require("./english-page.cjs"),{STATES,studied}=require("./english-states.cjs");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",want=["frase","dica-3","reconhecer","reconhecer-expressao","escrita-livre","escrita-u46"];
const zoom=z=>{const add=()=>{const e=document.createElement("style");e.textContent="html{-webkit-text-size-adjust:"+z+"%!important;text-size-adjust:"+z+"%!important}";document.documentElement.append(e);};document.documentElement?add():addEventListener("DOMContentLoaded",add);};
// letras de cada botão dentro dele e longe do vizinho; palavra inteira na mesma linha
const look=row=>{const bad=[],box=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect();};
  for(const r of document.querySelectorAll(row)){if(!r.checkVisibility())continue;const l=[...r.children].map(e=>({t:e.textContent.trim()||"microfone",a:Math.min(box(e).left||1e9,e.classList.contains("mic")?e.getBoundingClientRect().left:1e9),z:Math.max(box(e).right,e.classList.contains("mic")?e.getBoundingClientRect().right:0),r:e.getBoundingClientRect()}));
    l.forEach((x,i)=>{if(x.z>innerWidth||x.a<0)bad.push(x.t+" sai da tela");if(i&&x.r.top<l[i-1].r.bottom-1&&x.a<l[i-1].z)bad.push(l[i-1].t+" encosta em "+x.t);if(!r.matches(".lig-botoes")&&(x.a<x.r.left||x.z>x.r.right))bad.push(x.t+" passa da borda");});
    const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)for(const m of n.data.matchAll(/[\p{L}]{3,}/gu)){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);if(new Set([...g.getClientRects()].filter(b=>b.width>1).map(b=>Math.round(b.top))).size>1)bad.push("palavra partida: "+m[0]);}}
  if(document.documentElement.scrollWidth>innerWidth+1)bad.push("rola de lado");return bad;};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),bad=[];
  try{
    for(const z of [100,130,170]){
      const c=await browser.newContext({viewport:{width:360,height:760},isMobile:true,hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"});await c.addInitScript(zoom,z);
      await c.addInitScript(()=>{localStorage.setItem("lcCourse",'"english"');const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};});
      const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>bad.push(z+"%: "+e.message));await p.goto(EN);let n=0;
      for(const [name,data,act,fresh] of STATES){if(!want.includes(name))continue;n++;assert(!fresh);const d=studied();d.began=true;data?.(d);
        await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));await p.reload();await p.locator(".en-hero").waitFor();await act?.(p);await p.evaluate(()=>document.fonts.ready);
        for(const x of await p.evaluate(look,".en-seg,.en-opts"))bad.push(`${z}% ${name}: ${x}`);
        const field=await p.evaluate(()=>{const e=document.querySelector("#ans");if(!e)return "";const r=e.getBoundingClientRect(),f=document.querySelector(".en-foot").getBoundingClientRect();return r.top<0||r.bottom>f.top+1?`campo fora da vista: ${Math.round(r.top)} a ${Math.round(r.bottom)} de ${Math.round(f.top)}`:"";});if(field)bad.push(`${z}% ${name}: ${field}`);}
      assert.equal(n,want.length,"telas que esta prova precisa ver");await c.close();
      // ligação: os botões da conversa, com e sem a Ajuda aberta, em pé e deitada
      for(const [width,height] of [[360,760],[760,360]]){
        const q=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"}),t=await q.newPage();await q.addInitScript(zoom,z);await t.goto(base);
        await t.addStyleTag({url:base+"core/call.css"});
        for(const help of [false,true]){
          await t.evaluate(help=>{document.querySelector("#provaLig")?.remove();const b=t=>`<button type="button" class="bt"><svg class="lig-i"></svg>${t}</button>`,e=document.createElement("div");e.id="provaLig";e.className="lig";
            e.innerHTML=`<div class="lig-palco"></div><section class="lig-folha"><div class="lig-fala">${help?'<p class="m">Duas ideias. Fale do seu jeito.</p><div class="lig-ideias"><button><svg class="lig-i"></svg>I am good, and you?</button><button><svg class="lig-i"></svg>I am a little tired today.</button></div>':'<p class="pergunta">How are you today?</p>'}<form class="lig-esc"><input placeholder="Escreva em inglês"><button type="button"></button></form></div><div class="lig-botoes vez">${b("Repetir")+b("Devagar")}<span class="mic"></span>${b("Ajuda")+b("Desligar")}</div></section>`;document.body.append(e);},help);
          const where=`${z}% ligação ${width}×${height}${help?" com ajuda":""}: `;for(const x of await t.evaluate(look,".lig-botoes"))bad.push(where+x);
          const over=await t.evaluate(()=>{const r=document.querySelector(".lig-botoes").getBoundingClientRect(),i=document.querySelector(".lig-esc input").getBoundingClientRect(),m=document.querySelector(".lig .mic").getBoundingClientRect();return [r.bottom>innerHeight+1&&"botões cortados embaixo",m.top<i.bottom-1&&"microfone por cima do campo"].filter(Boolean);});bad.push(...over.map(x=>where+x));}
        await q.close();}
    }
    assert.deepEqual(bad,[]);console.log("Letra do sistema em 100%, 130% e 170%: exercícios e ligação, em pé e deitada, sem nome encostado, palavra partida ou campo escondido.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
