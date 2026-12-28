// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The people of the call widget: the whole drawings of the call, still, as pictures for Android. The plain colour behind each
// one goes apart, to call_colors.xml: the widget paints it to its own edges, so nobody is cut or stretched in any size.
// A blink and a soft smile go in two layers over the picture: only the piece that changes, in its place (an inset in fractions), so the
// launcher keeps little in memory.
//   node tools/call-art/widget.cjs            draws them again (needs playwright and LANCE_CHROMIUM, as the browser tests do)
//   node tools/call-art/widget.cjs --conferir only says whether the drawings changed after the pictures were made
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),root=path.join(__dirname,"../..");
const Faces=require("../../app/core/call-faces.js");
const SIDE=640,CROP="-40 0 480 480",NOTE=path.join(__dirname,"widget.sha256");
const BACK=/<rect width='400' height='480' fill='(#[0-9a-f]{6})'\/>/;
const LAYERS=[["blink",{olhos:"fechados"}],["smile",{olhos:"sorrindo"}]];
const faces=Object.keys(Faces.JEITO).map(id=>{const svg=Faces.foto(id,{},CROP),back=svg.match(BACK);if(!back)throw Error("sem cor de fundo: "+id);return [id,svg.replace(BACK,""),back[1],...LAYERS.map(([,look])=>Faces.foto(id,look,CROP).replace(BACK,""))];}),mark=crypto.createHash("sha256").update(JSON.stringify([SIDE,faces])).digest("hex");
if (process.argv.includes("--conferir")) {
  if (fs.readFileSync(NOTE,"utf8").trim()!==mark) {console.error("Os rostos da ligação mudaram: rode node tools/call-art/widget.cjs");process.exit(1);}
  console.log("Rostos do widget iguais aos da ligação.");
} else (async()=>{
  const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--mute-audio","--no-sandbox"]});
  try {
    const page=await browser.newPage(),out=path.join(root,"android/res/drawable-nodpi");fs.mkdirSync(out,{recursive:true});
    for (const [id,svg,,...looks] of faces) {
      const data=await page.evaluate(async([svg,side])=>{
        const image=new Image();image.src="data:image/svg+xml,"+encodeURIComponent(svg.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg" width="'+side+'" height="'+side+'"'));await image.decode();
        const canvas=document.createElement("canvas");canvas.width=canvas.height=side;const pen=canvas.getContext("2d");
        pen.drawImage(image,0,0,side,side);return canvas.toDataURL("image/webp",.92).split(",")[1];
      },[svg,SIDE]);
      fs.writeFileSync(path.join(out,"call_"+id+".webp"),Buffer.from(data,"base64"));
      for (const [index,[name]] of LAYERS.entries()) {
        const {x,y,w,h,data}=await page.evaluate(async([still,look,side])=>{
          const pixels=async svg=>{const image=new Image();image.src="data:image/svg+xml,"+encodeURIComponent(svg.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg" width="'+side+'" height="'+side+'"'));await image.decode();
            const canvas=document.createElement("canvas");canvas.width=canvas.height=side;const pen=canvas.getContext("2d",{willReadFrequently:true});pen.drawImage(image,0,0,side,side);return pen.getImageData(0,0,side,side);};
          const one=await pixels(still),two=await pixels(look),far=5,keep=new Uint8Array(side*side);let x=side,y=side,right=0,low=0;
          // What changed, and a little around it: a pixel of difference in the size of the widget shows nothing.
          for (let n=0;n<side*side;n++) if ([0,1,2,3].some(k=>Math.abs(one.data[n*4+k]-two.data[n*4+k])>3)) {
            const cx=n%side,cy=(n-cx)/side;
            for (let j=Math.max(0,cy-far);j<=Math.min(side-1,cy+far);j++) for (let i=Math.max(0,cx-far);i<=Math.min(side-1,cx+far);i++) if ((i-cx)**2+(j-cy)**2<=far*far) keep[j*side+i]=1;
            x=Math.min(x,cx-far);y=Math.min(y,cy-far);right=Math.max(right,cx+far+1);low=Math.max(low,cy+far+1);
          }
          for (let n=0;n<side*side;n++) if (!keep[n]) two.data[n*4+3]=0;
          const canvas=document.createElement("canvas");canvas.width=right-x;canvas.height=low-y;canvas.getContext("2d").putImageData(two,-x,-y);
          return {x,y,w:right-x,h:low-y,data:canvas.toDataURL("image/webp",.95).split(",")[1]};
        },[svg,looks[index],SIDE]);
        const part=n=>+(n/SIDE*100).toFixed(4)+"%";
        fs.writeFileSync(path.join(out,`call_${id}_${name}_part.webp`),Buffer.from(data,"base64"));
        fs.writeFileSync(path.join(root,`android/res/drawable/call_${id}_${name}.xml`),'<?xml version="1.0" encoding="utf-8"?>\n<!-- SPDX-License-Identifier: AGPL-3.0-only -->\n<!-- tools/call-art/widget.cjs -->\n'+
          `<inset xmlns:android="http://schemas.android.com/apk/res/android" android:drawable="@drawable/call_${id}_${name}_part" android:insetLeft="${part(x)}" android:insetTop="${part(y)}" android:insetRight="${part(SIDE-x-w)}" android:insetBottom="${part(SIDE-y-h)}" />\n`);
      }
    }
    fs.writeFileSync(path.join(root,"android/res/values/call_colors.xml"),'<?xml version="1.0" encoding="utf-8"?>\n<!-- SPDX-License-Identifier: AGPL-3.0-only -->\n<!-- tools/call-art/widget.cjs -->\n<resources>\n'+faces.map(([id,,back])=>`    <color name="call_${id}">${back}</color>\n`).join("")+"</resources>\n");
    fs.writeFileSync(NOTE,mark+"\n");console.log(faces.length+" rostos desenhados");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
