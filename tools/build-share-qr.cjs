// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Draws the QR code of the address in app/core/share.js and writes it in the same file, ready to show without internet.
// Needs the qrencode command only when the address changes. tests/share.cjs reads the drawing back.
const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process");
const file=path.join(__dirname,"../app/core/share.js"),source=fs.readFileSync(file,"utf8");
const address=/const SHARE_URL="([^"]+)"/.exec(source)[1];
const rows=execFileSync("qrencode",["-l","M","-m","0","-t","ASCIIi","-8",address],{encoding:"utf8"}).trimEnd().split("\n");
const size=rows.length,dark=rows.map(row=>Array.from({length:size},(_,x)=>row[x*2]!=="#"));
// Runs of dark squares become one stroke each.
let drawing="";
dark.forEach((row,y)=>{for(let x=0;x<size;x++){if(!row[x])continue;const start=x;while(row[x+1])x++;drawing+="M"+start+" "+y+"h"+(x-start+1)+"v1h-"+(x-start+1)+"z";}});
fs.writeFileSync(file,source.replace(/const SHARE_QR=\{[^}]*\}/,'const SHARE_QR={size:'+size+',path:"'+drawing+'"}'));
console.log("QR code de "+size+" quadrados para "+address);
