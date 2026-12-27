// SPDX-License-Identifier: AGPL-3.0-only
// The player's own pieces and board, from PNG images. They stay on this device and in the backup.
// The original file is never kept: the image is redrawn small, so a strange file cannot reach the board.
const OWN_LOOK_KEY="lcOwnLook";
const ownLook=(()=>{
  const ORDER=["k","q","b","n","r","p"],COLORS=["w","b"],SLOTS=COLORS.flatMap(color=>ORDER.map(type=>color+type));
  const NAMES={k:"Rei",q:"Dama",b:"Bispo",n:"Cavalo",r:"Torre",p:"Peão"};
  const FILE_LIMIT=2*1024*1024,SIDE_LIMIT=4096,PIECE_CHARS=45000,BOARD_CHARS=300000;
  const PIECES={id:"proprias",name:"Minhas peças",own:true},BOARD={id:"proprio",name:"Meu tabuleiro",own:true};
  const refuse=message=>Object.assign(new Error(uiText(message)),{own:true});

  // Only small images made by this file: a PNG or WebP signature in base64, nothing else.
  function image(value,limit) {
    if(typeof value!=="string"||value.length>limit)return null;
    return /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(value)||/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(value)?value:null;
  }
  const color=value=>typeof value==="string"&&/^#[0-9a-f]{6}$/.test(value)?value:null;
  function clean(value) {
    if(!value||typeof value!=="object"||Array.isArray(value))return null;
    const pieces={},result={};
    for(const slot of SLOTS){const found=image(value.pieces?.[slot],PIECE_CHARS);if(found)pieces[slot]=found;}
    if(Object.keys(pieces).length)result.pieces=pieces;
    const board=image(value.board?.image,BOARD_CHARS),light=color(value.board?.light),dark=color(value.board?.dark);
    if(board&&light&&dark)result.board={image:board,light,dark};
    return Object.keys(result).length?result:null;
  }
  let look=null;
  const place=(list,item,wanted)=>{const at=list.findIndex(other=>other.id===item.id);if(at>=0)list.splice(at,1);if(wanted)list.push(item);};
  // The choices exist in the lists only while there is something to show.
  function load() {
    try{look=clean(JSON.parse(localStorage.getItem(OWN_LOOK_KEY)));}catch(_){look=null;}
    if(look?.board)Object.assign(BOARD,{light:look.board.light,dark:look.board.dark});
    place(PIECE_SETS,PIECES,Boolean(look?.pieces));place(BOARD_PALETTES,BOARD,Boolean(look?.board));
  }
  function save(next) {
    const value=clean(next);
    if(value)localStorage.setItem(OWN_LOOK_KEY,JSON.stringify(value));else localStorage.removeItem(OWN_LOOK_KEY);
    load();
  }
  function paint(id) {
    const root=document.documentElement,shown=id===BOARD.id?look?.board:null;
    if(shown){
      root.dataset.ownBoard="";
      const url='url("'+shown.image+'")';
      if(root.style.getPropertyValue("--own-board")!==url)root.style.setProperty("--own-board",url);
    }else if("ownBoard" in root.dataset){delete root.dataset.ownBoard;root.style.removeProperty("--own-board");}
  }

  // ---- reading the chosen file
  async function read(file) {
    if(!file)return null;
    if(file.size>FILE_LIMIT)throw refuse("Esta imagem é grande demais. O limite é 2 MB.");
    const head=new DataView(await file.slice(0,24).arrayBuffer());
    if(head.byteLength<24||head.getUint32(0)!==0x89504e47||head.getUint32(4)!==0x0d0a1a0a||head.getUint32(12)!==0x49484452)throw refuse("Escolha uma imagem PNG.");
    const width=head.getUint32(16),height=head.getUint32(20);
    if(!width||!height||width>SIDE_LIMIT||height>SIDE_LIMIT)throw refuse("Esta imagem é grande demais. Use até 4096 pontos de lado.");
    let picture;
    try{picture=await createImageBitmap(new Blob([file],{type:"image/png"}));}catch(_){throw refuse("Esta imagem está com defeito. Escolha outra.");}
    return picture;
  }
  function canvas(width,height=width) {
    const item=document.createElement("canvas");item.width=width;item.height=height;
    const pen=item.getContext("2d",{willReadFrequently:true});pen.imageSmoothingQuality="high";
    return {item,pen};
  }
  function piece(picture,x=0,y=0,width=picture.width,height=picture.height) {
    for(const side of [128,96,64]){
      const {item,pen}=canvas(side),scale=side/Math.max(width,height),w=width*scale,h=height*scale;
      pen.drawImage(picture,x,y,width,height,(side-w)/2,(side-h)/2,w,h);
      const pixels=pen.getImageData(0,0,side,side).data;let drawn=0,solid=0;
      for(let at=3;at<pixels.length;at+=4){if(pixels[at]>40)drawn++;if(pixels[at]>250)solid++;}
      if(drawn<side*side*.02)throw refuse("Uma das peças ficou vazia. Confira a imagem.");
      const url=item.toDataURL("image/png");
      if(image(url,PIECE_CHARS))return {url,opaque:solid>side*side*.97};
    }
    throw refuse("Esta imagem é grande demais. Escolha uma mais simples.");
  }
  function sheet(picture) {
    const ratio=picture.width/picture.height;
    if(ratio<2.7||ratio>3.3)throw refuse("A imagem com todas precisa ter duas fileiras de seis peças.");
    const pieces={},w=picture.width/6,h=picture.height/2;let opaque=false;
    COLORS.forEach((side,row)=>ORDER.forEach((type,col)=>{const made=piece(picture,col*w,row*h,w,h);pieces[side+type]=made.url;opaque||=made.opaque;}));
    return {pieces,opaque};
  }
  function board(picture) {
    const ratio=picture.width/picture.height;
    if(ratio<.97||ratio>1.03)throw refuse("O tabuleiro precisa ser quadrado.");
    const {item,pen}=canvas(512);
    const measure=()=>{
      const pixels=pen.getImageData(0,0,512,512).data,cells=[];
      for(let row=0;row<8;row++)for(let col=0;col<8;col++){
        const sum=[0,0,0];let count=0,seen=0;
        for(let y=row*64+14;y<row*64+50;y+=3)for(let x=col*64+14;x<col*64+50;x+=3){const at=(y*512+x)*4;for(let part=0;part<3;part++)sum[part]+=pixels[at+part];seen+=pixels[at+3];count++;}
        cells.push({light:(row+col)%2===0,rgb:sum.map(part=>part/count),alpha:seen/count});
      }
      return cells;
    };
    const luma=({rgb:[r,g,b]})=>.299*r+.587*g+.114*b,mean=(list,of)=>list.reduce((sum,item)=>sum+of(item),0)/list.length;
    pen.drawImage(picture,0,0,512,512);
    let cells=measure();
    if(cells.some(cell=>cell.alpha<250))throw refuse("O tabuleiro não pode ter partes transparentes.");
    // The square on White's left (a1) is always dark: an inverted image is turned a quarter.
    if(mean(cells.filter(cell=>cell.light),luma)<mean(cells.filter(cell=>!cell.light),luma)){
      pen.setTransform(0,1,-1,0,512,0);pen.drawImage(picture,0,0,512,512);pen.setTransform(1,0,0,1,0,0);cells=measure();
    }
    const light=cells.filter(cell=>cell.light),dark=cells.filter(cell=>!cell.light),bright=mean(light,luma),dim=mean(dark,luma),middle=(bright+dim)/2;
    if(bright-dim<20||light.some(cell=>luma(cell)<=middle)||dark.some(cell=>luma(cell)>=middle))
      throw refuse("Não deu para separar as casas claras das escuras. Use só o tabuleiro, com 8 por 8 casas e sem moldura.");
    const hex=list=>"#"+[0,1,2].map(part=>Math.round(mean(list,cell=>cell.rgb[part])).toString(16).padStart(2,"0")).join("");
    for(const side of [512,384,256]){
      const small=canvas(side);small.pen.drawImage(item,0,0,side,side);
      for(const url of [small.item.toDataURL("image/png"),small.item.toDataURL("image/webp",.86)])if(image(url,BOARD_CHARS))return {image:url,light:hex(light),dark:hex(dark)};
    }
    throw refuse("Esta imagem é grande demais. Escolha uma mais simples.");
  }

  // ---- screen
  function open(kind,opener) {
    if(seasonalProtected())return;
    const pieces=kind==="pieces",dialog=document.createElement("dialog"),item=pieces?PIECES:BOARD;
    let draft=pieces?{...look?.pieces}:look?.board||null,busy=false;
    dialog.className="own-look";dialog.setAttribute("aria-labelledby","ownLookTitle");
    dialog.innerHTML='<div class="own-look-head"><button type="button" data-own="back"></button><h2 id="ownLookTitle">'+uiText(item.name)+'</h2></div>'+
      '<div class="own-look-board" role="img" aria-label="'+uiText("Prévia")+'">'+appearanceBoardPreview()+'</div>'+
      '<p>'+uiText(pieces?"Use uma imagem PNG com fundo transparente: brancas em cima, pretas embaixo, na ordem rei, dama, bispo, cavalo, torre e peão.":"Use uma imagem PNG quadrada, só com o tabuleiro: 8 por 8 casas, sem moldura.")+'</p>'+
      '<button type="button" class="settings-action" data-own="file">'+uiText(pieces?"Escolher imagem com todas":"Escolher imagem")+'</button>'+
      (pieces?'<h3>'+uiText("Ou troque uma por vez")+'</h3><div class="own-look-slots">'+SLOTS.map(slot=>'<button type="button" data-slot="'+slot+'" aria-label="'+escapeHTML(uiText(NAMES[slot[1]])+" · "+uiText(slot[0]==="w"?"Brancas":"Pretas"))+'"><span class="pc '+slot[0]+'"></span></button>').join("")+'</div>':"")+
      '<p class="own-look-status" role="status"></p><div class="own-look-actions"><button type="button" class="settings-action" data-own="remove">'+uiText("Remover")+'</button><button type="button" class="settings-action primary" data-own="use">'+uiText("Usar")+'</button></div>'+
      '<p class="own-look-note">'+uiText("As imagens ficam só neste aparelho e entram no backup.")+'</p><input type="file" accept="image/png" hidden>';
    const find=name=>dialog.querySelector('[data-own="'+name+'"]'),status=dialog.querySelector(".own-look-status"),input=dialog.querySelector("input"),preview=dialog.querySelector(".own-look-board");
    let slot=null;
    const some=()=>pieces?Object.keys(draft).length>0:Boolean(draft);
    const show=()=>{
      const chosen=pieces?look?.board&&prefs.board===BOARD.id?look.board:null:draft;
      const base=chosen||BOARD_PALETTES.find(entry=>entry.id===prefs.board);
      preview.style.setProperty("--lt",base.light);preview.style.setProperty("--dk",base.dark);
      preview.style.backgroundImage=chosen?'url("'+chosen.image+'")':"";preview.classList.toggle("with-image",Boolean(chosen));
      preview.querySelectorAll(".pc").forEach(node=>renderPiece(node,node.dataset.color,node.dataset.type,pieces?draft:prefs.pieces));
      dialog.querySelectorAll("[data-slot]").forEach(button=>renderPiece(button.firstChild,button.dataset.slot[0],button.dataset.slot[1],draft));
      find("use").disabled=busy||!some();find("remove").hidden=!(pieces?look?.pieces:look?.board);
    };
    const pick=name=>{if(busy)return;slot=name;input.value="";input.click();};
    find("back").onclick=()=>dialog.close();find("file").onclick=()=>pick(null);
    dialog.querySelectorAll("[data-slot]").forEach(button=>button.onclick=()=>pick(button.dataset.slot));
    input.onchange=async()=>{
      const file=input.files?.[0],target=slot;
      if(!file||busy)return;
      busy=true;status.textContent=uiText("Preparando a imagem…");show();
      let picture;
      try{
        picture=await read(file);let note="Confira a prévia e toque em Usar.",opaque=false;
        if(!pieces)draft=board(picture);
        else if(target){const made=piece(picture);draft={...draft,[target]:made.url};opaque=made.opaque;}
        else{const made=sheet(picture);draft=made.pieces;opaque=made.opaque;}
        if(opaque)note="Esta imagem não tem fundo transparente. A casa vai ficar coberta.";
        status.textContent=uiText(note);
      }catch(error){status.textContent=error.own?error.message:uiText("Não foi possível abrir esta imagem. Escolha outra.");}
      finally{picture?.close?.();busy=false;show();}
    };
    find("use").onclick=()=>{
      const before=localStorage.getItem(OWN_LOOK_KEY);
      try{save({...look,...(pieces?{pieces:draft}:{board:draft})});}
      catch(_){try{if(before!==null)localStorage.setItem(OWN_LOOK_KEY,before);}catch(_){ }load();status.textContent=uiText("Não há espaço para guardar esta imagem neste aparelho.");return;}
      prefs[kind]=item.id;finish();
    };
    find("remove").onclick=()=>{
      const next={...look};delete next[kind];save(next);
      if(prefs[kind]===item.id)prefs[kind]=DEFAULT_PREFS[kind];
      finish();
    };
    const finish=()=>{savePrefs();applyPrefs();updateSettingsPreview();dialog.close();};
    dialog.onclose=()=>{dialog.remove();opener?.focus?.({preventScroll:true});};
    windowBack(dialog.querySelector("[data-own=back]"));document.body.append(dialog);show();dialog.showModal();
  }
  /* A short mark of what is on the board now: another picture gives another mark, even with the same choice. */
  function key(pieces,board) {
    const text=(pieces===PIECES.id&&look?.pieces?SLOTS.map(slot=>look.pieces[slot]??"").join("|"):"")+(board===BOARD.id&&look?.board?look.board.light+look.board.dark:"");
    let sum=0;for (let i=0;i<text.length;i++) sum=Math.imul(sum,31)+text.charCodeAt(i)|0;
    return text&&(sum>>>0).toString(36);
  }
  return {load,clean,paint,open,key,has:kind=>Boolean(look?.[kind]),
    // A set is the saved one ("proprias") or the draft of the preview. Whatever is missing comes from the standard pieces.
    source:(set,slot)=>(typeof set==="object"?set:look?.pieces)?.[slot]||null};
})();
Object.assign(UI_MESSAGES,{
  "Rei":["King","Rey"],"Reis":["Kings","Reyes"],"Damas":["Queens","Damas"],"Torres":["Rooks","Torres"],"Bispos":["Bishops","Alfiles"],"Cavalos":["Knights","Caballos"],"Peões":["Pawns","Peones"],"Peão":["Pawn","Peón"],"Usar":["Use","Usar"],
  "Minhas peças":["My pieces","Mis piezas"],"Meu tabuleiro":["My board","Mi tablero"],
  "Criar minhas peças":["Make my own pieces","Crear mis piezas"],"Mudar minhas peças":["Change my pieces","Cambiar mis piezas"],
  "Criar meu tabuleiro":["Make my own board","Crear mi tablero"],"Mudar meu tabuleiro":["Change my board","Cambiar mi tablero"],
  "Use uma imagem PNG com fundo transparente: brancas em cima, pretas embaixo, na ordem rei, dama, bispo, cavalo, torre e peão.":["Use a PNG image with a transparent background: White on top, Black below, in the order king, queen, bishop, knight, rook and pawn.","Usa una imagen PNG con fondo transparente: blancas arriba, negras abajo, en el orden rey, dama, alfil, caballo, torre y peón."],
  "Use uma imagem PNG quadrada, só com o tabuleiro: 8 por 8 casas, sem moldura.":["Use a square PNG image of the board only: 8 by 8 squares, no frame.","Usa una imagen PNG cuadrada solo con el tablero: 8 por 8 casillas, sin marco."],
  "Escolher imagem com todas":["Choose an image with all of them","Elegir una imagen con todas"],"Escolher imagem":["Choose image","Elegir imagen"],
  "Ou troque uma por vez":["Or change one at a time","O cambia una por una"],
  "As imagens ficam só neste aparelho e entram no backup.":["The images stay on this device and are part of the backup.","Las imágenes se quedan en este dispositivo y entran en la copia de seguridad."],
  "Preparando a imagem…":["Preparing the image…","Preparando la imagen…"],"Confira a prévia e toque em Usar.":["Check the preview and tap Use.","Revisa la vista previa y toca Usar."],
  "Esta imagem não tem fundo transparente. A casa vai ficar coberta.":["This image has no transparent background. It will cover the square.","Esta imagen no tiene fondo transparente. Cubrirá la casilla."],
  "Esta imagem é grande demais. O limite é 2 MB.":["This image is too large. The limit is 2 MB.","Esta imagen es demasiado grande. El límite es 2 MB."],
  "Esta imagem é grande demais. Use até 4096 pontos de lado.":["This image is too large. Use up to 4096 pixels per side.","Esta imagen es demasiado grande. Usa hasta 4096 píxeles por lado."],
  "Esta imagem é grande demais. Escolha uma mais simples.":["This image is too large. Choose a simpler one.","Esta imagen es demasiado grande. Elige una más sencilla."],
  "Escolha uma imagem PNG.":["Choose a PNG image.","Elige una imagen PNG."],
  "Esta imagem está com defeito. Escolha outra.":["This image is damaged. Choose another one.","Esta imagen está dañada. Elige otra."],
  "Não foi possível abrir esta imagem. Escolha outra.":["This image could not be opened. Choose another one.","No se pudo abrir esta imagen. Elige otra."],
  "Uma das peças ficou vazia. Confira a imagem.":["One of the pieces came out empty. Check the image.","Una de las piezas quedó vacía. Revisa la imagen."],
  "A imagem com todas precisa ter duas fileiras de seis peças.":["The image with all of them needs two rows of six pieces.","La imagen con todas necesita dos filas de seis piezas."],
  "O tabuleiro precisa ser quadrado.":["The board must be square.","El tablero debe ser cuadrado."],
  "O tabuleiro não pode ter partes transparentes.":["The board cannot have transparent parts.","El tablero no puede tener partes transparentes."],
  "Não deu para separar as casas claras das escuras. Use só o tabuleiro, com 8 por 8 casas e sem moldura.":["The light and dark squares could not be told apart. Use the board only, 8 by 8 squares and no frame.","No se distinguen las casillas claras de las oscuras. Usa solo el tablero, con 8 por 8 casillas y sin marco."],
  "Não há espaço para guardar esta imagem neste aparelho.":["There is no space to keep this image on this device.","No hay espacio para guardar esta imagen en este dispositivo."]
});
