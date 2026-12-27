/* SPDX-License-Identifier: AGPL-3.0-only */
// Share the app: one address and its QR code, already drawn here. Nothing is asked from any service and nothing about the player goes along.
// The site is built with the same two values. After changing the address run: node tools/build-share-qr.cjs
const SHARE_URL="https://caiowill.github.io/LanceMate/";
const SHARE_QR={size:29,path:"M0 0h7v1h-7zM9 0h1v1h-1zM11 0h1v1h-1zM13 0h4v1h-4zM18 0h2v1h-2zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM12 1h1v1h-1zM14 1h3v1h-3zM19 1h2v1h-2zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h1v1h-1zM12 2h1v1h-1zM18 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h2v1h-2zM13 3h1v1h-1zM15 3h1v1h-1zM19 3h2v1h-2zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM12 4h4v1h-4zM17 4h3v1h-3zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h1v1h-1zM14 5h2v1h-2zM18 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h1v1h-1zM12 7h1v1h-1zM15 7h3v1h-3zM19 7h1v1h-1zM0 8h1v1h-1zM2 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM11 8h2v1h-2zM17 8h1v1h-1zM19 8h2v1h-2zM24 8h1v1h-1zM27 8h1v1h-1zM3 9h3v1h-3zM12 9h2v1h-2zM16 9h1v1h-1zM20 9h1v1h-1zM22 9h1v1h-1zM25 9h1v1h-1zM28 9h1v1h-1zM0 10h2v1h-2zM4 10h3v1h-3zM8 10h2v1h-2zM14 10h1v1h-1zM18 10h1v1h-1zM20 10h4v1h-4zM26 10h3v1h-3zM0 11h3v1h-3zM7 11h9v1h-9zM17 11h4v1h-4zM22 11h1v1h-1zM24 11h1v1h-1zM27 11h1v1h-1zM2 12h3v1h-3zM6 12h1v1h-1zM11 12h2v1h-2zM14 12h1v1h-1zM16 12h2v1h-2zM21 12h2v1h-2zM25 12h1v1h-1zM27 12h2v1h-2zM1 13h1v1h-1zM4 13h2v1h-2zM7 13h1v1h-1zM10 13h2v1h-2zM14 13h1v1h-1zM16 13h1v1h-1zM20 13h3v1h-3zM25 13h1v1h-1zM28 13h1v1h-1zM0 14h1v1h-1zM4 14h3v1h-3zM9 14h5v1h-5zM17 14h1v1h-1zM23 14h3v1h-3zM27 14h2v1h-2zM1 15h2v1h-2zM5 15h1v1h-1zM7 15h2v1h-2zM10 15h1v1h-1zM12 15h1v1h-1zM15 15h5v1h-5zM23 15h3v1h-3zM27 15h1v1h-1zM3 16h4v1h-4zM9 16h1v1h-1zM12 16h1v1h-1zM15 16h8v1h-8zM25 16h1v1h-1zM27 16h2v1h-2zM2 17h4v1h-4zM8 17h1v1h-1zM10 17h4v1h-4zM15 17h2v1h-2zM20 17h3v1h-3zM25 17h2v1h-2zM28 17h1v1h-1zM0 18h1v1h-1zM4 18h1v1h-1zM6 18h2v1h-2zM14 18h1v1h-1zM17 18h1v1h-1zM21 18h1v1h-1zM23 18h2v1h-2zM27 18h2v1h-2zM1 19h1v1h-1zM4 19h2v1h-2zM7 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM13 19h6v1h-6zM20 19h2v1h-2zM23 19h1v1h-1zM25 19h1v1h-1zM27 19h1v1h-1zM0 20h1v1h-1zM2 20h2v1h-2zM5 20h2v1h-2zM8 20h3v1h-3zM14 20h1v1h-1zM16 20h1v1h-1zM20 20h5v1h-5zM8 21h3v1h-3zM12 21h1v1h-1zM14 21h1v1h-1zM16 21h1v1h-1zM19 21h2v1h-2zM24 21h1v1h-1zM26 21h3v1h-3zM0 22h7v1h-7zM10 22h1v1h-1zM12 22h2v1h-2zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h2v1h-2zM0 23h1v1h-1zM6 23h1v1h-1zM11 23h1v1h-1zM17 23h1v1h-1zM20 23h1v1h-1zM24 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM16 24h2v1h-2zM20 24h5v1h-5zM27 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM11 25h1v1h-1zM16 25h2v1h-2zM19 25h2v1h-2zM23 25h2v1h-2zM26 25h3v1h-3zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h7v1h-7zM16 26h1v1h-1zM18 26h2v1h-2zM23 26h3v1h-3zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM12 27h3v1h-3zM16 27h5v1h-5zM22 27h1v1h-1zM24 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h4v1h-4zM13 28h1v1h-1zM15 28h3v1h-3zM20 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM27 28h2v1h-2z"};
// Always dark on white with its own margin, also in the dark theme: that is what cameras read.
const shareQR=()=>{
  const side=SHARE_QR.size+8;
  return '<svg class="share-qr" viewBox="-4 -4 '+side+' '+side+'" role="img" aria-label="'+escapeHTML(uiText("QR code do endereço {address}",{address:SHARE_URL}))+'" shape-rendering="crispEdges">'+
    '<path fill="#fff" d="M-4-4h'+side+'v'+side+'h-'+side+'z"/><path fill="#000" d="'+SHARE_QR.path+'"/></svg>';
};
// Android has its own sharing, reached by the bridge; the browser may have another. Without them the button does not appear.
const shareSender=()=>typeof window.LanceFiles?.share==="function"?async text=>{if(!window.LanceFiles.share(text+" "+SHARE_URL))throw new Error("share");}:
  !window.LanceFiles&&typeof navigator.share==="function"?text=>navigator.share({title:"LanceMate",text,url:SHARE_URL}):null;
async function shareCopy(text,dialog) {
  try {await navigator.clipboard.writeText(text);return true;} catch (_) {}
  const area=document.createElement("textarea");
  area.value=text;area.readOnly=true;area.className="share-copy";dialog.append(area);area.select();
  try {return document.execCommand("copy");} catch (_) {return false;} finally {area.remove();}
}
// The page never leaves by itself on Android and on the desktop: each one opens the address it has written inside.
const OUTSIDE_PAGES={team:"openTeam",site:"openSite"};
function bindOutsidePage(link,name,failed) {
  if (!window.LanceFiles&&!window.LanceDesktopSupport) return; // in the browser it is a common link
  link.onclick=async event=>{
    event.preventDefault();failed(false);
    try {if ((window.LanceFiles?window.LanceFiles[OUTSIDE_PAGES[name]]?.():await window.LanceDesktopSupport[name]?.())!==true) throw new Error();}
    catch (_) {failed(true);}
  };
}
function openShare() {
  document.getElementById("shareApp")?.remove();
  const dialog=document.createElement("dialog"),send=shareSender();
  dialog.id="shareApp";dialog.lang=uiLanguage;dialog.setAttribute("aria-labelledby","shareTitle");
  dialog.innerHTML='<div class="share-head"><button type="button" id="shareBack">'+uiText("Voltar")+'</button><h2 id="shareTitle">'+uiText("Compartilhar")+'</h2></div>'+
    '<div class="share-code"><a class="share-open" id="shareOpen" target="_blank" rel="noopener noreferrer" href="'+SHARE_URL+'" aria-label="'+escapeHTML(uiText("QR code: abrir {address} no navegador",{address:SHARE_URL}))+'">'+shareQR()+'</a><p>'+uiText("Aponte a câmera do outro celular ou toque no código para abrir o site.")+'</p><p class="share-address">'+SHARE_URL+'</p></div>'+
    '<div class="share-actions">'+(send?'<button type="button" id="shareSend" class="primary">'+uiText("Enviar link")+'</button>':"")+
    '<button type="button" id="shareCopy">'+uiText("Copiar link")+'</button></div><p id="shareStatus" role="status"></p>';
  windowBack(dialog.querySelector("#shareBack"));
  document.body.append(dialog);
  dialog.addEventListener("close",()=>dialog.remove(),{once:true});
  const status=dialog.querySelector("#shareStatus");
  dialog.querySelector("#shareBack").onclick=()=>dialog.close();
  bindOutsidePage(dialog.querySelector("#shareOpen"),"site",failed=>{if (dialog.open) status.textContent=failed?uiText("Não deu para abrir. Copie o link e cole no navegador."):"";});
  dialog.querySelector("#shareSend")?.addEventListener("click",async()=>{
    status.textContent="";
    try {await send(uiText("LanceMate: aprenda e jogue xadrez, grátis e sem anúncio."));}
    // Closing the phone's own sheet is a choice, not a problem.
    catch (error) {if (dialog.open&&error?.name!=="AbortError") status.textContent=uiText("Não foi possível abrir o envio. Copie o link.");}
  });
  dialog.querySelector("#shareCopy").onclick=async()=>{
    const copied=await shareCopy(SHARE_URL,dialog);
    if (dialog.open) status.textContent=uiText(copied?"Link copiado.":"Não foi possível copiar. O endereço está escrito acima.");
  };
  dialog.showModal();
}
Object.assign(UI_MESSAGES,{
  "Compartilhar":["Share","Compartir"],
  "Compartilhar o LanceMate":["Share LanceMate","Compartir LanceMate"],
  "Link e QR code":["Link and QR code","Enlace y código QR"],
  "QR code do endereço {address}":["QR code for the address {address}","Código QR de la dirección {address}"],
  "Aponte a câmera do outro celular ou toque no código para abrir o site.":["Point the other phone’s camera here, or tap the code to open the site.","Apunta con la cámara del otro celular o toca el código para abrir el sitio."],
  "QR code: abrir {address} no navegador":["QR code: open {address} in the browser","Código QR: abrir {address} en el navegador"],
  "Não deu para abrir. Copie o link e cole no navegador.":["It could not be opened. Copy the link and paste it into the browser.","No se pudo abrir. Copia el enlace y pégalo en el navegador."],
  "Enviar link":["Send link","Enviar enlace"],
  "Copiar link":["Copy link","Copiar enlace"],
  "Link copiado.":["Link copied.","Enlace copiado."],
  "LanceMate: aprenda e jogue xadrez, grátis e sem anúncio.":["LanceMate: learn and play chess, free and with no ads.","LanceMate: aprende y juega ajedrez, gratis y sin anuncios."],
  "Não foi possível abrir o envio. Copie o link.":["Sharing could not be opened. Copy the link.","No se pudo abrir el envío. Copia el enlace."],
  "Não foi possível copiar. O endereço está escrito acima.":["It could not be copied. The address is written above.","No se pudo copiar. La dirección está escrita arriba."]
});
