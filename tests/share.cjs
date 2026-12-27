// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The QR code the app shows is read back here, square by square, and must say the address written under it.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8"),source=read("app/core/share.js");
const url=/const SHARE_URL="([^"]+)"/.exec(source)[1],[,side,drawing]=/SHARE_QR=\{size:(\d+),path:"([^"]+)"\}/.exec(source),size=Number(side);
const grid=Array.from({length:size},()=>Array(size).fill(0));
for(const [stroke,x,y,width,back] of drawing.matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)){assert.equal(width,back,stroke);for(let k=0;k<width;k++)grid[y][+x+k]=1;}
assert.equal(drawing.replace(/M\d+ \d+h\d+v1h-\d+z/g,""),"","unknown stroke");
const version=(size-17)/4;
assert.equal(version,3,"this reader knows version 3, one block, medium correction");
// Format: 15 bits around the first corner, hidden by a fixed pattern.
const format=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]].reduce((bits,[y,x])=>bits<<1|grid[y][x],0)^0b101010000010010;
assert.equal(format>>13,0,"medium correction");
const mask=format>>10&7,hidden=[(y,x)=>(y+x)%2===0,y=>y%2===0,(y,x)=>x%3===0,(y,x)=>(y+x)%3===0,(y,x)=>(Math.floor(y/2)+Math.floor(x/3))%2===0,(y,x)=>y*x%2+y*x%3===0,(y,x)=>(y*x%2+y*x%3)%2===0,(y,x)=>((y+x)%2+y*x%3)%2===0][mask];
const reserved=(y,x)=>y<9&&x<9||y<9&&x>=size-8||y>=size-8&&x<9||y===6||x===6||Math.abs(y-22)<3&&Math.abs(x-22)<3;
const bits=[];
for(let right=size-1,up=true;right>0;right-=2,up=!up){
  if(right===6)right--;
  for(let step=0;step<size;step++)for(const x of [right,right-1]){const y=up?size-1-step:step;if(!reserved(y,x))bits.push(grid[y][x]^(hidden(y,x)?1:0));}
}
const number=(from,length)=>bits.slice(from,from+length).reduce((value,bit)=>value<<1|bit,0);
assert.equal(number(0,4),4,"byte mode");
const said=Buffer.from(Array.from({length:number(4,8)},(_,index)=>number(12+index*8,8))).toString("utf8");
assert.equal(said,url);
assert.match(url,/^https:\/\/[\w.-]+\/[\w-]+\/$/,"the address of the site, never of a file or a version");
assert.ok(read("android/java/br/com/lancecerto/app/ShareText.java").includes('"'+url+'"'),"Android sends the same address");
assert.ok(read("desktop/main.cjs").includes('SITE="'+url+'"')&&/openSite\(\) \{\s*return openOutside\(ShareText\.ADDRESS\);/.test(read("android/java/br/com/lancecerto/app/MainActivity.java")),"a touch on the code opens the same address");
// One place only: the site and the app read it from share.js.
for(const file of ["app/index.html","website/index.html","website/assets/site.js"])assert.ok(!read(file).includes(url),file+" writes the address again");
assert.ok(!/fetch\(|XMLHttpRequest|https?:\/\/(?!caiowill\.github\.io)/.test(source),"no outside service");
console.log("Compartilhar: o QR code diz "+said);
