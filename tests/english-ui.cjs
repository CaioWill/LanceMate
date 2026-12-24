// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Peças que as suítes do inglês usam para ler a tela e responder.
exports.CERTA=/^\s*(Correto|Isso mesmo|Muito bem)!/;
/* tudo o que a tela de resultado e o rodapé dizem */
exports.said=p=>p.evaluate(()=>[...document.querySelectorAll(".en-res,.en-foot")].map(e=>e.innerText).join("\n"));
exports.title=p=>p.locator(".en-res h1, .en-main h1, .en-main h2").first().innerText();
/* escolher: o toque só marca (dá para trocar), e o botão grande responde */
exports.choose=async(p,at)=>{
  const o=(typeof at==="string"?p.locator(at):at).first();await o.click();
  if(await o.getAttribute("aria-pressed")!=="true"||await p.locator(".en-res").count())throw new Error("o toque tem de marcar, e só marcar");
  await p.locator("[data-a=confirm]").click();
};
