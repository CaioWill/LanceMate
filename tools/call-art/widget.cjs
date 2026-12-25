// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The people of the call widget: the whole drawings of the call, still, as pictures for Android. The plain colour behind each
// one goes apart, to call_colors.xml: the widget paints it to its own edges, so nobody is cut or stretched in any size.
//   node tools/call-art/widget.cjs            draws them again (needs playwright and LANCE_CHROMIUM, as the browser tests do)
//   node tools/call-art/widget.cjs --conferir only says whether the drawings changed after the pictures were made
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),root=path.join(__dirname,"../..");
const Faces=require("../../app/core/call-faces.js");
const SIDE=640,CROP="-40 0 480 480",NOTE=path.join(__dirname,"widget.sha256");
const BACK=/<rect width='400' height='480' fill='(#[0-9a-f]{6})'\/>/;
const faces=Object.keys(Faces.JEITO).map(id=>{const svg=Faces.foto(id,{},CROP),back=svg.match(BACK);if(!back)throw Error("sem cor de fundo: "+id);return [id,svg.replace(BACK,""),back[1]];}),mark=crypto.createHash("sha256").update(JSON.stringify([SIDE,faces])).digest("hex");
if (process.argv.includes("--conferir")) {
  if (fs.readFileSync(NOTE,"utf8").trim()!==mark) {console.error("Os rostos da ligação mudaram: rode node tools/call-art/widget.cjs");process.exit(1);}
  console.log("Rostos do widget iguais aos da ligação.");
} else (async()=>{
  const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--mute-audio","--no-sandbox"]});
  try {
    const page=await browser.newPage(),out=path.join(root,"android/res/drawable-nodpi");fs.mkdirSync(out,{recursive:true});
    for (const [id,svg] of faces) {
      const data=await page.evaluate(async([svg,side])=>{
        const image=new Image();image.src="data:image/svg+xml,"+encodeURIComponent(svg.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg" width="'+side+'" height="'+side+'"'));await image.decode();
        const canvas=document.createElement("canvas");canvas.width=canvas.height=side;const pen=canvas.getContext("2d");
        pen.drawImage(image,0,0,side,side);return canvas.toDataURL("image/webp",.92).split(",")[1];
      },[svg,SIDE]);
      fs.writeFileSync(path.join(out,"call_"+id+".webp"),Buffer.from(data,"base64"));
    }
    fs.writeFileSync(path.join(root,"android/res/values/call_colors.xml"),'<?xml version="1.0" encoding="utf-8"?>\n<!-- SPDX-License-Identifier: AGPL-3.0-only -->\n<!-- tools/call-art/widget.cjs -->\n<resources>\n'+faces.map(([id,,back])=>`    <color name="call_${id}">${back}</color>\n`).join("")+"</resources>\n");
    fs.writeFileSync(NOTE,mark+"\n");console.log(faces.length+" rostos desenhados");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
